#!/usr/bin/env python3
"""
PoB2 Build Studio — Live Headless PoB2 Engine HTTP Worker
Runs PathOfBuilding-PoE2 headlessly via LuaJIT on demand (keeping idle RAM ~18 MB
well inside Render Free's 512 MB cap) with an in-memory SHA-256 LRU response cache.
"""

from collections import OrderedDict
import hashlib
import json
import os
import subprocess
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("PORT", "8080"))
POB2_DIR = os.environ.get("POB2_DIR", "/opt/PathOfBuilding-PoE2")
API_TOKEN = os.environ.get("API_TOKEN", "").strip()
ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "*").strip()
CALC_TIMEOUT = int(os.environ.get("CALC_TIMEOUT", "90"))
MAX_BODY_BYTES = 1_500_000
MAX_CACHE_ENTRIES = 64
LUA_DRIVER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "headless_calc.lua")

# Serialize LuaJIT runs so 512 MB instances never spawn two concurrent LuaJIT processes (prevents OOM)
CALC_LOCK = threading.Lock()
RESULT_CACHE = OrderedDict()


def run_pob2_luajit(xml_text: str, what_if_mods: list, options=None) -> dict:
    options = options or {}
    clean_mods = [str(m).strip() for m in (what_if_mods or []) if str(m).strip()]
    cache_key = hashlib.sha256((json.dumps([xml_text, clean_mods, options], sort_keys=True)).encode("utf-8")).hexdigest()

    with CALC_LOCK:
        if cache_key in RESULT_CACHE:
            RESULT_CACHE.move_to_end(cache_key)
            return RESULT_CACHE[cache_key]

        with tempfile.TemporaryDirectory(prefix="pob2_calc_") as tmpdir:
            xml_path = os.path.join(tmpdir, "build.xml")
            mods_path = os.path.join(tmpdir, "what_if.txt")
            with open(xml_path, "w", encoding="utf-8") as f:
                f.write(xml_text)
            with open(mods_path, "w", encoding="utf-8") as f:
                f.write("\n".join(clean_mods))

            src_dir = os.path.join(POB2_DIR, "src")
            env = os.environ.copy()
            env["POB2_XML_PATH"] = xml_path
            env["POB2_WHAT_IF_PATH"] = mods_path
            if options.get("analysis"):
                options_path = os.path.join(tmpdir, "options.json")
                with open(options_path, "w", encoding="utf-8") as f:
                    json.dump(options, f)
                env["POB2_ANALYSIS_PATH"] = options_path

            proc = subprocess.run(
                ["luajit", LUA_DRIVER],
                cwd=src_dir,
                env=env,
                capture_output=True,
                text=True,
                timeout=CALC_TIMEOUT,
            )
            if proc.returncode != 0:
                raise RuntimeError(f"LuaJIT exited {proc.returncode}: {(proc.stderr or proc.stdout)[-400:]}")

            marker = "__POB2_JSON_START__"
            out = proc.stdout or ""
            idx = out.rfind(marker)
            if idx == -1:
                raise RuntimeError("Worker did not emit JSON payload marker.")
            result = json.loads(out[idx + len(marker):].strip())

            RESULT_CACHE[cache_key] = result
            if len(RESULT_CACHE) > MAX_CACHE_ENTRIES:
                RESULT_CACHE.popitem(last=False)
            return result


def analysis_options(p):
    if not p.get("analysis"):
        return {}
    auto = p.get("auto_config", False)
    if auto not in (False, "apply", "suggest"):
        raise ValueError("Invalid auto_config")
    full = p.get("full_dps", "export")
    if full not in ("export", "all", "custom"):
        raise ValueError("Invalid full_dps")
    overrides = p.get("overrides", {})
    if not isinstance(overrides, dict) or len(overrides) > 64 or any(not isinstance(k, str) or not k.isalnum() or type(v) not in (bool, int, float, str) or len(str(v)) > 128 for k,v in overrides.items()):
        raise ValueError("Invalid overrides")
    trials = p.get("trials", 10)
    if type(trials) is not int or not 0 <= trials <= 40:
        raise ValueError("Invalid trial budget")
    indices = p.get("full_dps_groups", [])
    if not isinstance(indices, list) or len(indices) > 100 or any(type(i) is not int or not 1 <= i <= 100 for i in indices):
        raise ValueError("Invalid group indices")
    measure = p.get("measure", [])
    if not isinstance(measure, list) or len(measure) > 5 or any(not isinstance(m, dict) or set(m) != {"key"} or not isinstance(m["key"], str) for m in measure):
        raise ValueError("Invalid measure list")
    if p.get("what_if_mods"):
        raise ValueError("Use the legacy endpoint mode for what-if modifiers")
    return dict(analysis=True, include_groups=p.get("include_groups") is True, auto_config=auto, catalog=p.get("catalog") is True, trials=trials, overrides=overrides, full_dps=full, full_dps_groups=indices, measure=measure)


class WorkerHandler(BaseHTTPRequestHandler):
    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", ALLOWED_ORIGIN)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, HEAD, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")

    def _send_json(self, status: int, payload: dict):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self._send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _check_auth(self) -> bool:
        if not API_TOKEN:
            return True
        return self.headers.get("Authorization", "") == f"Bearer {API_TOKEN}"

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors_headers()
        self.end_headers()

    def do_HEAD(self):
        self.send_response(200)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self):
        if self.path.rstrip("/") == "/health":
            self._send_json(200, {
                "status": "ok",
                "engine": "PathOfBuilding-PoE2",
                "pob2_src_present": os.path.isdir(os.path.join(POB2_DIR, "src")),
                "cached_builds": len(RESULT_CACHE),
                "analysis_schema": 2,
            })
            return
        self._send_json(404, {"error": "Not found"})

    def do_POST(self):
        if self.path.rstrip("/") != "/api/calc":
            self._send_json(404, {"error": "Not found"})
            return
        if not self._check_auth():
            self._send_json(401, {"error": "Unauthorized"})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_json(400, {"error": "Invalid Content-Length"})
            return

        if length <= 0 or length > MAX_BODY_BYTES:
            self._send_json(413, {"error": f"Payload size must be between 1 and {MAX_BODY_BYTES} bytes."})
            return

        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception as exc:
            self._send_json(400, {"error": f"Invalid JSON body: {exc}"})
            return

        xml_text = str(payload.get("xml", "")).strip()
        if not xml_text or "<PathOfBuilding" not in xml_text:
            self._send_json(400, {"error": "Missing valid PoB2 XML in 'xml' field."})
            return

        what_if_mods = payload.get("what_if_mods") or []
        try:
            options = analysis_options(payload)
        except ValueError as exc:
            self._send_json(400, {"error": str(exc)})
            return
        try:
            result = run_pob2_luajit(xml_text, what_if_mods, options)
            self._send_json(200, result)
        except subprocess.TimeoutExpired:
            self._send_json(504, {"error": f"PoB2 calculation timed out after {CALC_TIMEOUT}s."})
        except Exception as exc:
            self._send_json(500, {"error": str(exc)})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", PORT), WorkerHandler)
    print(f"PoB2 Live Engine Worker listening on 0.0.0.0:{PORT}", flush=True)
    server.serve_forever()
