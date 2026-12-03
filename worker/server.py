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
from pathlib import Path

from workbench_request import OPERATIONS, validate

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
JOB_SLOTS = threading.BoundedSemaphore(3)
CONTRACT_VERSION = 1
try:
    POB_PIN = (Path(POB2_DIR) / ".workbench-pin").read_text().strip()
except OSError:
    POB_PIN = None


def run_pob2_luajit(xml_text: str, what_if_mods: list, include_groups=True, workbench=None) -> dict:
    clean_mods = [str(m).strip() for m in (what_if_mods or []) if str(m).strip()]
    cache_input = (CONTRACT_VERSION, POB_PIN, xml_text, clean_mods, include_groups, workbench)
    cache_key = hashlib.sha256(
        json.dumps(cache_input, sort_keys=True, separators=(",", ":")).encode("utf-8")
    ).hexdigest()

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
            env["POB2_INCLUDE_GROUPS"] = str(include_groups).lower()
            if workbench is not None:
                request_path = Path(tmpdir) / "request.json"
                request_path.write_text(json.dumps(workbench, ensure_ascii=False), encoding="utf-8")
                env["POB2_REQUEST_PATH"] = str(request_path)

            proc = subprocess.run(
                ["luajit", LUA_DRIVER],
                cwd=src_dir,
                env=env,
                capture_output=True,
                text=True,
                timeout=CALC_TIMEOUT,
            )
            if proc.returncode != 0:
                print(f"LuaJIT calculation exited with code {proc.returncode}.", flush=True)
                raise RuntimeError("PoB could not complete this calculation. Check build compatibility and retry.")

            marker = "\n__POB2_JSON_START__\n"
            _, separator, result_text = ("\n" + proc.stdout).rpartition(marker)
            if not separator:
                raise RuntimeError("Worker did not emit JSON payload marker.")
            try:
                result = json.loads(result_text)
            except json.JSONDecodeError as exc:
                raise RuntimeError("Worker emitted an invalid calculation response.") from exc

            result["engine"] = "native-luajit"
            result["pob_commit"] = POB_PIN
            result["contract_version"] = CONTRACT_VERSION
            if workbench is None or workbench["operation"] != "apply":
                RESULT_CACHE[cache_key] = result
                if len(RESULT_CACHE) > MAX_CACHE_ENTRIES:
                    RESULT_CACHE.popitem(last=False)
            return result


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
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass  # The user stopped waiting or closed the app.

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
                "pob_commit": POB_PIN,
                "contract_version": CONTRACT_VERSION,
                "workbench_operations": OPERATIONS,
            })
            return
        self._send_json(404, {"error": "Not found"})

    def do_POST(self):
        path = self.path.rstrip("/")
        if path not in ("/api/calc", "/api/workbench"):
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

        try:
            if path == "/api/workbench":
                workbench = validate(payload)
                xml_text, what_if_mods, include_groups = workbench["xml"], [], False
            else:
                workbench = None
                if not isinstance(payload, dict):
                    raise ValueError("Expected a JSON object.")
                xml_text = payload.get("xml")
                if not isinstance(xml_text, str) or "<PathOfBuilding" not in xml_text:
                    raise ValueError("Missing valid PoB2 XML in 'xml' field.")
                what_if_mods = payload.get("what_if_mods") or []
                if (not isinstance(what_if_mods, list) or len(what_if_mods) > 40
                        or any(not isinstance(mod, str) or len(mod) > 1_000 for mod in what_if_mods)):
                    raise ValueError("Invalid what-if modifier list.")
                include_groups = payload.get("include_groups") is not False
        except ValueError as exc:
            self._send_json(400, {"error": str(exc)})
            return

        if not JOB_SLOTS.acquire(blocking=False):
            self._send_json(503, {"error": "The worker is busy. Retry after the current calculations finish."})
            return
        try:
            result = run_pob2_luajit(xml_text, what_if_mods, include_groups, workbench)
            self._send_json(200, result)
        except subprocess.TimeoutExpired:
            self._send_json(504, {"error": f"PoB2 calculation timed out after {CALC_TIMEOUT}s."})
        except RuntimeError as exc:
            self._send_json(500, {"error": str(exc)})
        finally:
            JOB_SLOTS.release()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", PORT), WorkerHandler)
    print(f"PoB2 Live Engine Worker listening on 0.0.0.0:{PORT}", flush=True)
    server.serve_forever()
