#!/usr/bin/env python3
"""
PoB2 Build Studio — Live Headless PoB2 Engine HTTP Worker
Runs PathOfBuilding-PoE2 headlessly via LuaJIT (HeadlessWrapper.lua) and exposes:
  - GET  /health    -> worker readiness & LuaJIT status
  - POST /api/calc  -> evaluates --groups (TotalDPS vs CombinedDPS + showAverage),
                       live defences, and optional what-if custom modifiers.
"""

import json
import os
import subprocess
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("PORT", "8080"))
POB2_DIR = os.environ.get("POB2_DIR", "/opt/PathOfBuilding-PoE2")
API_TOKEN = os.environ.get("API_TOKEN", "").strip()
ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "*")
CALC_TIMEOUT = int(os.environ.get("CALC_TIMEOUT", "25"))
MAX_BODY_BYTES = 1_500_000  # 1.5 MB XML safety cap
LUA_DRIVER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "headless_calc.lua")


def run_pob2_luajit(xml_text: str, what_if_mods: list) -> dict:
    """Invoke LuaJIT with HeadlessWrapper.lua on a temporary XML file and return JSON output."""
    with tempfile.TemporaryDirectory(prefix="pob2_calc_") as tmpdir:
        xml_path = os.path.join(tmpdir, "build.xml")
        mods_path = os.path.join(tmpdir, "what_if.txt")
        with open(xml_path, "w", encoding="utf-8") as f:
            f.write(xml_text)
        with open(mods_path, "w", encoding="utf-8") as f:
            f.write("\n".join(str(m).strip() for m in (what_if_mods or []) if str(m).strip()))

        src_dir = os.path.join(POB2_DIR, "src")
        env = os.environ.copy()
        env["POB2_XML_PATH"] = xml_path
        env["POB2_WHAT_IF_PATH"] = mods_path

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
        raw_json = out[idx + len(marker):].strip()
        return json.loads(raw_json)


class WorkerHandler(BaseHTTPRequestHandler):
    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", ALLOWED_ORIGIN)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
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
        auth = self.headers.get("Authorization", "")
        return auth == f"Bearer {API_TOKEN}"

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
            result = run_pob2_luajit(xml_text, what_if_mods)
            self._send_json(200, result)
        except subprocess.TimeoutExpired:
            self._send_json(504, {"error": f"PoB2 calculation timed out after {CALC_TIMEOUT}s."})
        except Exception as exc:
            self._send_json(500, {"error": str(exc)})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", PORT), WorkerHandler)
    print(f"PoB2 Live Engine Worker listening on 0.0.0.0:{PORT}")
    server.serve_forever()
