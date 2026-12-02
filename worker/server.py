#!/usr/bin/env python3
"""
PoB2 Build Studio — Live Headless PoB2 Engine HTTP Worker
Maintains a warm persistent LuaJIT daemon running PathOfBuilding-PoE2 HeadlessWrapper.lua
(booting PoB2 data ONCE instead of per-request) plus an in-memory SHA-256 LRU cache.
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


class WarmLuaJITDaemon:
    def __init__(self):
        self.lock = threading.Lock()
        self.proc = None
        self.ready = False
        self.cache = OrderedDict()

    def _start_locked(self):
        if self.proc and self.proc.poll() is None and self.ready:
            return
        self._kill_locked()
        src_dir = os.path.join(POB2_DIR, "src")
        self.proc = subprocess.Popen(
            ["luajit", LUA_DRIVER, "--daemon"],
            cwd=src_dir,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1,
        )
        # Wait for __POB2_READY__
        while True:
            line = self.proc.stdout.readline()
            if not line:
                rc = self.proc.poll()
                raise RuntimeError(f"LuaJIT daemon failed during boot (exit {rc})")
            if "__POB2_READY__" in line:
                self.ready = True
                print("Warm LuaJIT PoB2 daemon ready.", flush=True)
                return

    def _kill_locked(self):
        self.ready = False
        if self.proc:
            try:
                self.proc.kill()
                self.proc.wait(timeout=3)
            except Exception:
                pass
            self.proc = None

    def prewarm_async(self):
        def _bg():
            with self.lock:
                try:
                    self._start_locked()
                except Exception as exc:
                    print(f"Prewarm failed (will retry on first request): {exc}", flush=True)
        threading.Thread(target=_bg, daemon=True).start()

    def calculate(self, xml_text: str, what_if_mods: list) -> dict:
        clean_mods = [str(m).strip() for m in (what_if_mods or []) if str(m).strip()]
        cache_key = hashlib.sha256((xml_text + "\n---\n" + "\n".join(clean_mods)).encode("utf-8")).hexdigest()

        with self.lock:
            if cache_key in self.cache:
                self.cache.move_to_end(cache_key)
                return self.cache[cache_key]

            self._start_locked()

            with tempfile.TemporaryDirectory(prefix="pob2_calc_") as tmpdir:
                xml_path = os.path.join(tmpdir, "build.xml")
                mods_path = os.path.join(tmpdir, "what_if.txt")
                with open(xml_path, "w", encoding="utf-8") as f:
                    f.write(xml_text)
                with open(mods_path, "w", encoding="utf-8") as f:
                    f.write("\n".join(clean_mods))

                try:
                    self.proc.stdin.write(f"{xml_path}\t{mods_path}\n")
                    self.proc.stdin.flush()

                    while True:
                        line = self.proc.stdout.readline()
                        if not line:
                            self._kill_locked()
                            raise RuntimeError("LuaJIT daemon exited unexpectedly during calculation.")
                        if line.startswith("__POB2_RESULT__"):
                            result = json.loads(line[len("__POB2_RESULT__"):].strip())
                            self.cache[cache_key] = result
                            if len(self.cache) > MAX_CACHE_ENTRIES:
                                self.cache.popitem(last=False)
                            return result
                        if line.startswith("__POB2_ERROR__"):
                            raise RuntimeError(line[len("__POB2_ERROR__"):].strip())
                except Exception:
                    self._kill_locked()
                    raise


DAEMON = WarmLuaJITDaemon()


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
                "daemon_warm": DAEMON.ready,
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
            result = DAEMON.calculate(xml_text, what_if_mods)
            self._send_json(200, result)
        except Exception as exc:
            self._send_json(500, {"error": str(exc)})


if __name__ == "__main__":
    DAEMON.prewarm_async()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), WorkerHandler)
    print(f"PoB2 Live Engine Worker listening on 0.0.0.0:{PORT}", flush=True)
    server.serve_forever()
