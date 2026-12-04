#!/usr/bin/env python3
"""Lua-side state-restore regression tests.

Drives the persistent LuaJIT daemons directly (no HTTP) with test-only fault injection, forcing a throw partway
through work that mutates the live build, and checks the numbers reported in the same response match a clean run:

- Workbench compare: a candidate's trial throws after its swap is applied; the swap must be undone before the
  next candidate is calculated.
- Auto-config catalog (legacy analysis, auto_config=suggest): a config trial throws while its input is set; the
  input must be restored before the response's stats are taken.
- Auto-config engine clean-baseline probe: a throw fails the request, but the long-lived daemon must answer the
  next request exactly as before.

Needs LuaJIT, both PoB2 trees and POB2_FAULT_INJECTION=1 (which arms the hooks), i.e. the worker image:
    docker run --rm -e POB2_FAULT_INJECTION=1 -v "$PWD":/repo:ro -w /repo/worker pob2-live-worker \
        python3 -m unittest -v test_lua_restore
Skips cleanly anywhere else.
"""

import json
import os
import shutil
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET

WORKER_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WORKER_DIR)

POB2_DIR = os.environ.get("POB2_DIR", "/opt/PathOfBuilding-PoE2")
WORKBENCH_POB2_DIR = os.environ.get("WORKBENCH_POB2_DIR", POB2_DIR)
READY = (
    os.environ.get("POB2_FAULT_INJECTION") == "1"
    and shutil.which("luajit")
    and os.path.isdir(os.path.join(POB2_DIR, "src"))
    and os.path.isdir(os.path.join(WORKBENCH_POB2_DIR, "src"))
)

# Headline numbers the UI shows: damage, EHP, max hits, resists, pools.
STAT_KEYS = (
    "FullDPS", "TotalDPS", "CombinedDPS", "TotalEHP", "Life", "EnergyShield", "Mana", "Armour", "Evasion",
    "PhysicalMaximumHitTaken", "FireMaximumHitTaken", "ColdMaximumHitTaken", "LightningMaximumHitTaken",
    "ChaosMaximumHitTaken", "FireResist", "ColdResist", "LightningResist", "ChaosResist",
)


def pick(stats):
    return {k: stats.get(k) for k in STAT_KEYS}


@unittest.skipUnless(READY, "needs the worker image (LuaJIT, PoB2 trees) and POB2_FAULT_INJECTION=1")
class LuaStateRestoreTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        import server  # noqa: E402 (reads the PoB2 dirs at import)
        from smoke_test import sample_xml

        cls.server = server
        cls.xml = sample_xml("SAMPLE_XML")

    @classmethod
    def tearDownClass(cls):
        cls.server.DAEMON.shutdown()
        cls.server.WORKBENCH_DAEMON.shutdown()

    def send(self, daemon, op, fault=None, **fields):
        """One daemon request with an optional armed fault. Raises RuntimeError on a daemon-reported error."""
        with daemon.lock, tempfile.TemporaryDirectory(prefix="pob2_restore_") as tmp:
            xml_path = os.path.join(tmp, "build.xml")
            with open(xml_path, "w", encoding="utf-8") as f:
                f.write(self.xml)
            if op == "workbench":
                req_path = os.path.join(tmp, "request.json")
                with open(req_path, "w", encoding="utf-8") as f:
                    json.dump({"xml": self.xml, **fields}, f)
                req = {"op": op, "request_path": req_path}
            else:
                req = {"op": op, "xml_path": xml_path, **fields}
            if fault:
                req["fault"] = fault
            return daemon._send_locked(req)

    def compare(self, candidates, fault=None):
        return self.send(self.server.WORKBENCH_DAEMON, "workbench", fault, operation="compare",
                         profiles={"mapping": {}, "boss": {}}, candidates=candidates)

    def test_workbench_compare_undoes_swap_when_trial_throws(self):
        build = ET.fromstring(self.xml)
        helmet_id = build.find('./Items/ItemSet/Slot[@name="Helmet"]').get("itemId")
        helmet = {"kind": "gear", "slot": "Helmet", "raw": build.find(f'./Items/Item[@id="{helmet_id}"]').text.strip()}
        upgrade = {"kind": "gear", "slot": "Weapon 1", "target": True}

        # Control: the upgrade really moves the numbers, so a swap left in place would show in the next row.
        control = self.compare([upgrade, helmet])["results"]
        self.assertGreater(control[0]["profiles"]["boss"]["delta"]["FullDPS"], 0, control[0])

        clean = self.compare([helmet])
        faulted = self.compare([upgrade, helmet], fault={"point": "workbench_trial", "at": 1})
        broken, after = faulted["results"]
        self.assertEqual(broken.get("error"), "injected fault: workbench_trial", broken)
        self.assertNotIn("profiles", broken)
        self.assertEqual(faulted["baselines"], clean["baselines"])
        # Re-equipping the same helmet after the failed upgrade must be the unchanged build again.
        self.assertEqual(after["profiles"], clean["results"][0]["profiles"])
        for profile in ("mapping", "boss"):
            self.assertEqual(pick(after["profiles"][profile]["stats"]), pick(faulted["baselines"][profile]), profile)

    def test_autoconfig_catalog_restores_input_when_trial_throws(self):
        options = {"analysis": True, "include_groups": True, "auto_config": "suggest", "trials": 4}
        clean = self.send(self.server.DAEMON, "native_analysis", options=options)
        faulted = self.send(self.server.DAEMON, "native_analysis", options=options,
                            fault={"point": "autoconfig_trial", "at": 1})
        self.assertEqual(faulted["autoConfig"].get("catalogError"), "injected fault: autoconfig_trial")
        self.assertIsNone(clean["autoConfig"].get("catalogError"))
        self.assertEqual(pick(faulted["stats"]), pick(clean["stats"]))
        self.assertEqual(faulted["fullDps"]["total"], clean["fullDps"]["total"])
        self.assertEqual([(g.get("skill"), g.get("total_dps")) for g in faulted["groups"]],
                         [(g.get("skill"), g.get("total_dps")) for g in clean["groups"]])

    def test_autoconfig_probe_throw_leaves_daemon_clean(self):
        clean = self.send(self.server.DAEMON, "autoconfig_inspect")
        with self.assertRaisesRegex(RuntimeError, "injected fault: autoconfig_probe"):
            self.send(self.server.DAEMON, "autoconfig_inspect", fault={"point": "autoconfig_probe", "at": 1})
        again = self.send(self.server.DAEMON, "autoconfig_inspect")
        self.assertEqual(again["imported_summary"], clean["imported_summary"])
        self.assertEqual(again["evidence"], clean["evidence"])

    def test_fault_field_is_inert_without_env(self):
        daemon = self.server.LuaJitDaemon(POB2_DIR, self.server.LUA_DRIVER, runtime_lock=self.server.RUNTIME_LOCK)
        self.server.DAEMON.shutdown()
        self.server.WORKBENCH_DAEMON.shutdown()
        saved = os.environ.pop("POB2_FAULT_INJECTION")
        try:
            result = self.send(daemon, "autoconfig_inspect", fault={"point": "autoconfig_probe", "at": 1})
        finally:
            os.environ["POB2_FAULT_INJECTION"] = saved
            daemon.shutdown()
        self.assertIn("imported_summary", result)


if __name__ == "__main__":
    unittest.main(verbosity=2)
