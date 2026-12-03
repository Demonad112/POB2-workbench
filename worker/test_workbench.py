#!/usr/bin/env python3
"""Run the native Workbench integration checks with Disco's public fixture corpus."""

import argparse
import base64
import json
import math
from pathlib import Path
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
import zlib


def fixture(corpus, name):
    code = (corpus / f"{name}.code.txt").read_bytes().strip()
    return zlib.decompress(base64.urlsafe_b64decode(code + b"=" * (-len(code) % 4))).decode()


def check(corpus, endpoint):
    monk = fixture(corpus, "monk-configured")

    def calculate(operation, xml=monk, **fields):
        payload = json.dumps({"xml": xml, "operation": operation, **fields}).encode()
        request = urllib.request.Request(
            endpoint.rstrip("/") + "/api/workbench", data=payload,
            headers={"Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(request, timeout=105) as result:
                return json.load(result)
        except urllib.error.HTTPError as error:
            raise AssertionError(f"{operation} returned HTTP {error.code}: {error.read().decode()}") from error

    review = calculate("review")
    base = review["baseline"]["stats"]
    assert review["engine"] == "native-luajit"
    assert math.isclose(base["FullDPS"], 1593648.1072191, rel_tol=1e-8)
    assert math.isclose(base["TotalDPS"], 420111.45, abs_tol=0.01)
    assert math.isclose(base["TotalEHP"], 20451.92, abs_tol=0.01)
    reimport = calculate("verify")
    assert reimport["pob_commit"] == review["pob_commit"]
    assert reimport["baseline"]["context"] == review["baseline"]["context"]
    assert reimport["baseline"]["stats"]["FullDPS"] == base["FullDPS"]
    parity = calculate("parity")
    with urllib.request.urlopen(endpoint.rstrip("/") + "/health", timeout=15) as result:
        health = json.load(result)
    assert parity["pob_commit"] == health["pob2_commit"]
    assert parity["baseline"]["context"]["groups"]
    assert parity["baseline"]["stats"]["TotalEHP"] > 0
    evidence = calculate("evidence")["profiles"]["sustained_boss"]
    assert evidence["conditionEnemyOnProfaneGround"]["evidence"]
    boss_decisions = {row["key"]: row for row in review["profiles"]["boss"]["decisions"]}
    assert boss_decisions["enemyIsBoss"]["imported_default"]
    ground = boss_decisions["conditionEnemyOnProfaneGround"]
    assert ground["borderline"] and ground["value"] is False
    assert math.isclose(ground["on_minus_off"]["FullDPS"], 178558.60, abs_tol=0.01)
    manual = calculate("review", manual={"boss": {"conditionEnemyOnProfaneGround": True}})
    assert math.isclose(manual["profiles"]["boss"]["stats"]["FullDPS"], 1772206.70, abs_tol=0.02)

    scan = calculate("scan")["groups"]
    names = [row["skill"] for row in scan]
    assert {"Cast on Critical", "Profane Ritual", "Charged Shockwave"} <= set(names)
    assert names.count("Hollow Resonance") == 2
    scope = calculate("review", scope={"15": False})["baseline"]
    assert scope["stats"]["FullDPS"] < base["FullDPS"]
    assert scope["main_group"] == review["baseline"]["main_group"]

    profiles = {name: value["overlay"] for name, value in review["profiles"].items()}
    supports = calculate("support_options", group=15, position=2)["candidates"]
    assert len(supports) >= 12
    edits = [{"kind": "support", "group": 15, "position": 2, "id": candidate["id"]}
             for candidate in supports[:12]]
    support_trials = calculate("compare", profiles=profiles, candidates=edits)["results"]
    assert all("profiles" in row for row in support_trials)
    saved = calculate("apply", edit=edits[0])["xml"]
    recalculated = calculate("review", saved, manual=profiles)
    assert math.isclose(recalculated["profiles"]["boss"]["stats"]["FullDPS"],
                        support_trials[0]["profiles"]["boss"]["stats"]["FullDPS"], rel_tol=1e-8)

    build = ET.fromstring(monk)
    slot = "Helmet"
    original_id = build.find(f'./Items/ItemSet/Slot[@name="{slot}"]').get("itemId")
    raw = build.find(f'./Items/Item[@id="{original_id}"]').text.strip()
    item = {"kind": "gear", "slot": slot, "raw": raw}
    invalid = {**item, "raw": "Not an item"}
    gear_trials = calculate("compare", profiles=profiles, candidates=[item, invalid, item])["results"]
    assert abs(gear_trials[0]["profiles"]["boss"]["delta"]["FullDPS"]) < 0.01
    assert gear_trials[1]["error"]
    assert gear_trials[2]["profiles"] == gear_trials[0]["profiles"]
    upgraded = calculate("compare", profiles=profiles,
                         candidates=[{"kind": "gear", "slot": "Weapon 1", "target": True}])["results"][0]
    assert upgraded["profiles"]["boss"]["delta"]["FullDPS"] > 0
    saved = ET.fromstring(calculate("apply", edit=item)["xml"])
    assert saved.find(f'./Items/ItemSet/Slot[@name="{slot}"]').get("itemId") != original_id

    explicit = monk.replace("</ConfigSet>",
                            '<Input name="conditionKilledRecently" boolean="false"/>'
                            '<Input name="multiplierRage" number="0"/></ConfigSet>', 1)
    config = ET.fromstring(calculate("apply", explicit, edit=edits[0])["xml"]).find("./Config/ConfigSet")
    assert config.find('Input[@name="conditionKilledRecently"]').get("boolean") == "false"
    assert config.find('Input[@name="multiplierRage"]').get("number") == "0"

    for name in ("attack", "spell-fireball", "minion-zombie", "dot-contagion"):
        baseline = calculate("review", fixture(corpus, name))["baseline"]
        assert baseline["stats"] and baseline["export_stats"]

    fireball = ET.fromstring(fixture(corpus, "spell-fireball"))
    config = fireball.find("./Config")
    if config is None:
        config = ET.SubElement(fireball, "Config")
    active = config.find(f'ConfigSet[@id="{config.get("activeConfigSet", "1")}"]')
    if active is None:
        active = config
    ET.SubElement(active, "Input", name="conditionCritRecently", boolean="true")
    ET.SubElement(active, "Input", name="conditionKilledRecently", boolean="true")
    review = calculate("review", ET.tostring(fireball, encoding="unicode"))
    boss = {row["key"]: row for row in review["profiles"]["boss"]["decisions"]}
    assert boss["conditionCritRecently"]["imported"] is True
    assert boss["conditionCritRecently"]["borderline"]
    assert boss["conditionCritRecently"]["value"] is False
    assert boss["conditionKilledRecently"]["value"] is False


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("corpus", type=Path, help="Path to disco-pob-calc/fixtures/corpus")
    parser.add_argument("--endpoint", default="http://127.0.0.1:8080")
    args = parser.parse_args()
    check(args.corpus, args.endpoint)
    print("Native Workbench integration checks passed.")
