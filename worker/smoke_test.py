#!/usr/bin/env python3
"""Container smoke test: wait for /health, then run /api/calc (legacy + native analysis) and a
Workbench review on the bundled sample build.

Usage: python3 worker/smoke_test.py [endpoint] [--timeout SECONDS]
Stdlib only. Exits non-zero on any failure.
"""

import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def sample_xml():
    with open(os.path.join(REPO_ROOT, "js", "sample-build.js"), encoding="utf-8") as f:
        match = re.search(r"const SAMPLE_XML = `([\s\S]*?)`;", f.read())
    if not match:
        sys.exit("Could not find SAMPLE_XML in js/sample-build.js")
    return match.group(1)


def request(url, body=None, timeout=30):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"} if data else {})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.status, json.loads(resp.read().decode())


def post(base, path, body):
    try:
        status, data = request(f"{base}{path}", body, timeout=300)
    except urllib.error.HTTPError as err:
        sys.exit(f"{path} failed: {err.code} {err.read().decode(errors='replace')[:2000]}")
    assert status == 200, f"{path}: {status}"
    return data


def wait_for_health(base, timeout):
    deadline = time.monotonic() + timeout
    last = None
    while time.monotonic() < deadline:
        try:
            status, data = request(f"{base}/health", timeout=5)
            if status == 200 and data.get("status") == "ok":
                return data
            last = f"{status} {data}"
        except (urllib.error.URLError, ConnectionError, OSError, ValueError) as exc:
            last = exc
        time.sleep(2)
    sys.exit(f"/health not ready after {timeout}s: {last}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("endpoint", nargs="?", default="http://127.0.0.1:8080")
    parser.add_argument("--timeout", type=int, default=120)
    args = parser.parse_args()
    base = args.endpoint.rstrip("/")

    health = wait_for_health(base, args.timeout)
    assert health.get("pob2_src_present") is True, f"PoB2 source missing: {health}"
    print(f"/health ok (pob2 {health.get('pob2_commit_short')}, workbench {health.get('workbench_pob2_commit', '')[:7]})")

    try:
        status, data = request(f"{base}/api/calc", {"xml": sample_xml()}, timeout=300)
    except urllib.error.HTTPError as err:
        sys.exit(f"/api/calc failed: {err.code} {err.read().decode(errors='replace')[:2000]}")
    assert status == 200, status
    groups = data.get("groups") or []
    stats = data.get("defences_live") or data.get("stats") or {}
    assert groups, f"/api/calc returned no groups: {json.dumps(data)[:2000]}"
    assert stats, f"/api/calc returned no stats: {json.dumps(data)[:2000]}"
    assert any((g.get("total_dps") or 0) > 0 for g in groups), f"No group has DPS: {groups}"
    print(f"/api/calc ok: {len(groups)} groups, {len(stats)} stats, "
          f"top skill {max(groups, key=lambda g: g.get('total_dps') or 0).get('skill')}")

    # Native analysis path: strict Spec parsing (needs class ids), auto-config trials, FullDPS.
    data = post(base, "/api/calc", {"xml": sample_xml(), "analysis": True, "include_groups": True, "trials": 2})
    assert data.get("schema_version"), f"analysis returned no schema_version: {json.dumps(data)[:2000]}"
    assert data.get("stats"), f"analysis returned no stats: {json.dumps(data)[:2000]}"
    assert data.get("groups"), f"analysis returned no groups: {json.dumps(data)[:2000]}"
    print(f"/api/calc analysis ok: schema {data.get('schema_version')}, {len(data['groups'])} groups")

    # Workbench review runs on the separately pinned workbench PoB2 tree.
    data = post(base, "/api/workbench", {"xml": sample_xml(), "operation": "review"})
    baseline = data.get("baseline") or {}
    assert baseline.get("stats"), f"review returned no baseline stats: {json.dumps(data)[:2000]}"
    assert data.get("groups"), f"review returned no groups: {json.dumps(data)[:2000]}"
    assert data.get("contract_version") == 1, f"unexpected contract_version: {data.get('contract_version')}"
    print(f"/api/workbench review ok: main skill {baseline.get('main_skill')}, {len(data['groups'])} groups")


if __name__ == "__main__":
    main()
