#!/usr/bin/env python3
"""Run the native Workbench integration checks with Disco's public fixture corpus.

Every check is soft: a failure is recorded with its actual value and the run continues, so one drift cannot hide the
checks after it. The run fails at the end with the full list. The PoB2 pin is 5b1fd93 (ADR-0001).

The checks are invariants that hold for any build, run over every corpus fixture (attack, spell-fireball, dot-contagion,
minion-zombie, monk-configured). Expected values come from the fixture's own XML, from one response compared with
another, or from PoB's own numbers (poise_reference.py); none come from a reference build's recorded output.

Lua equals WASM is not checked here (this file only reaches the native worker). The `parity` op below pins the Lua half to
the review baseline, and tests/e2e/wasm-worker.test.cjs plus js/parity-compare.js compare WASM with Lua."""

import argparse
import base64
import json
import math
import traceback
from pathlib import Path
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
import zlib

from poise_reference import MONSTER_POISE_THRESHOLD, TIER_POISE_MORE, UBER_DAMAGE_TAKEN_MORE, poise_threshold

CORPUS = ("attack", "spell-fireball", "dot-contagion", "minion-zombie", "monk-configured")
STUN_KEYS = ("HeavyStun", "Freeze", "Electrocute", "Pin")
TIERS = ("None", "Boss", "Pinnacle", "Uber")
# Fixes everything a boss tier changes besides its threshold, so buildup x threshold can be compared across tiers. The
# tiers otherwise move enemy level, resists, penetration, armour and evasion (ConfigOptions.lua:2015-2130).
PIN_LEVEL = 80
PIN_ENEMY = {
    "enemyLevel": PIN_LEVEL, "enemyFireResist": 10, "enemyColdResist": 10, "enemyLightningResist": 10,
    "enemyChaosResist": 10, "enemyArmour": 1000, "enemyEvasion": 1000, "enemyPhysicalOverwhelm": 0,
    "enemyFirePen": 0, "enemyColdPen": 0, "enemyLightningPen": 0,
}


def fixture(corpus, name):
    code = (corpus / f"{name}.code.txt").read_bytes().strip()
    return zlib.decompress(base64.urlsafe_b64decode(code + b"=" * (-len(code) % 4))).decode()


DEFAULT_CORPUS = Path(__file__).resolve().parent.parent / "tests" / "fixtures" / "corpus"


class Soft:
    """Collects failed checks instead of stopping at the first one."""

    def __init__(self):
        self.failures = []
        self.passed = 0
        self.exercised = {}

    def __call__(self, ok, label, actual=None):
        if ok:
            self.passed += 1
        else:
            self.failures.append(f"{label} (actual: {repr(actual)[:300]})")
        return ok

    def close(self, *values, rel=None, abs=0.0, label=""):
        actual, expected = values
        ok = isinstance(actual, (int, float)) and math.isclose(actual, expected, rel_tol=rel or 1e-9, abs_tol=abs)
        return self(ok, f"{label} ≈ {expected}", actual)

    def run(self, label, fn):
        """Run a block; an exception (missing key, HTTP error) is recorded and later blocks still run."""
        try:
            return fn()
        except Exception as exc:  # noqa: BLE001 - every failure is reported at the end
            where = traceback.extract_tb(exc.__traceback__)[-1]
            self.failures.append(f"{label}: {type(exc).__name__}: {str(exc)[:300]} (line {where.lineno})")
            return None

    def applied(self, invariant, name):
        """Records that a conditional invariant had something to check on this build."""
        self.exercised.setdefault(invariant, []).append(name)


def finite(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def active_skills(root):
    """The decoder's <Skill> list (active SkillSet only): its 1-based position is the group's xml_index."""
    skills = root.find("Skills")
    sets = skills.findall("SkillSet")
    active = [s for s in sets if s.get("id") == skills.get("activeSkillSet")] or sets[:1] or [skills]
    return active[0].findall("Skill")


def active_config_inputs(root):
    config = root.find("Config")
    node = config.find(f'ConfigSet[@id="{config.get("activeConfigSet", "1")}"]')
    if node is None:
        node = config.find("ConfigSet")
    return node


def input_attrs(node):
    return {el.get("name"): dict(el.attrib) for el in node.findall("Input")}


def gear_candidate(root):
    """First filled non-flask, non-charm slot of the active item set, with the item's own raw text."""
    items = root.find("Items")
    sets = items.findall("ItemSet")
    active = next((s for s in sets if s.get("id") == items.get("activeItemSet")), sets[0])
    for slot in active.findall("Slot"):
        name, item_id = slot.get("name", ""), slot.get("itemId", "0")
        if item_id == "0" or name.startswith(("Flask", "Charm")):
            continue
        item = items.find(f'Item[@id="{item_id}"]')
        if item is not None and (item.text or "").strip():
            return name, item_id, item.text.strip()
    return None


def check(corpus, endpoint):
    soft = Soft()
    base_url = endpoint.rstrip("/")

    def post(path, payload, timeout=105):
        request = urllib.request.Request(base_url + path, data=json.dumps(payload).encode(),
                                         headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request, timeout=timeout) as result:
                return json.load(result)
        except urllib.error.HTTPError as error:
            raise AssertionError(f"{path} returned HTTP {error.code}: {error.read().decode()[:300]}") from error

    def workbench(operation, xml, **fields):
        return post("/api/workbench", {"xml": xml, "operation": operation, **fields})

    def calc(xml, overrides=None, **fields):
        return post("/api/calc", {"xml": xml, "overrides": overrides or {}, **fields})

    with urllib.request.urlopen(base_url + "/health", timeout=15) as result:
        health = json.load(result)
    soft(not any(k.startswith("workbench_") and k != "workbench_operations" for k in health),
         "/health reports no second workbench pin", sorted(health))

    def check_build(name):
        xml = fixture(corpus, name)
        root = ET.fromstring(xml)
        skills = active_skills(root)
        label = lambda text: f"[{name}] {text}"  # noqa: E731

        review = workbench("review", xml)
        base = review["baseline"]["stats"]
        main_group = review["baseline"]["main_group"]
        soft(review["engine"] == "native-luajit", label("review engine is native-luajit"), review.get("engine"))
        soft(review["pob_commit"] == health["pob2_commit"], label("review pob_commit equals /health (one pin)"),
             review["pob_commit"])
        soft(all(finite(base.get(k)) and base[k] >= 0 for k in ("FullDPS", "TotalDPS", "TotalEHP")),
             label("baseline FullDPS/TotalDPS/TotalEHP finite and >= 0"), {k: base.get(k) for k in ("FullDPS", "TotalDPS", "TotalEHP")})
        soft(base["TotalEHP"] > 0, label("baseline TotalEHP > 0"), base["TotalEHP"])
        declared = root.find("Build")
        soft((review["baseline"]["context"]["class_name"], review["baseline"]["context"]["ascendancy_name"])
             == (declared.get("className"), declared.get("ascendClassName")),
             label("resolved class/ascendancy equal the XML's own"), review["baseline"]["context"]["class_name"])

        # verify (a re-import) equals review; parity (the Lua half of WASM parity) equals the review baseline.
        again = workbench("verify", xml)
        soft(again["pob_commit"] == review["pob_commit"], label("verify pob_commit equals review"), again["pob_commit"])
        soft(again["baseline"]["context"] == review["baseline"]["context"], label("verify context equals review"), None)
        soft(again["baseline"]["stats"]["FullDPS"] == base["FullDPS"], label("verify FullDPS equals review"),
             again["baseline"]["stats"]["FullDPS"])
        parity = workbench("parity", xml)
        soft(parity["pob_commit"] == health["pob2_commit"], label("parity pob_commit equals /health"), parity["pob_commit"])
        soft(parity["baseline"]["main_group"] == main_group, label("parity main_group equals review"),
             parity["baseline"]["main_group"])
        for key in ("FullDPS", "TotalDPS", "TotalEHP"):
            soft.close(parity["baseline"]["stats"].get(key), base[key], rel=1e-4, abs=0.1, label=label(f"parity {key} equals review"))

        # Group numbering: xml_index is the decoder's <Skill> number; PoB drops ghost groups, so live numbers can be lower.
        saved = calc(xml)
        rows = saved["groups"]
        # A live group PoB cannot match to an XML <Skill> has no xml_index (the key is absent); the rest must map cleanly.
        by_group = {}
        for row in rows:
            by_group.setdefault(row["group"], set()).add(row.get("xml_index"))
        pairs = sorted((group, next(iter(idx))) for group, idx in by_group.items() if next(iter(idx)))
        soft(all(len(idx) == 1 for idx in by_group.values()), label("every live group has exactly one xml_index"), by_group)
        soft(len({xi for _, xi in pairs}) == len(pairs), label("xml_index mapping is unique (injective)"), pairs)
        soft([xi for _, xi in pairs] == sorted(xi for _, xi in pairs), label("xml_index increases with the live group"), pairs)
        soft(all(1 <= xi <= len(skills) for _, xi in pairs) and len(pairs) <= len(skills),
             label("xml_index within the XML's skills; ghost groups dropped, never added"), (pairs, len(skills)))
        names = lambda xi: {gem.get("nameSpec") for gem in skills[xi - 1].findall("Gem")}  # noqa: E731
        # (The first active skill of a group; later ones, like Projectile on Staggering Palm, are granted, not socketed.)
        firsts = [r for r in rows if r.get("xml_index") and r["active"] == 1]
        soft(all(r["skill"] in names(r["xml_index"]) for r in firsts),
             label("each group's first skill is a gem of the XML skill its xml_index names"),
             [(r["group"], r["xml_index"], r["skill"]) for r in firsts if r["skill"] not in names(r["xml_index"])][:3])
        soft({(row["group"], row["xml_index"]) for row in review["groups"] if row.get("group") and row.get("xml_index")} == set(pairs),
             label("review's groups carry the same xml_index mapping as /api/calc"), pairs)

        # main_group comes from the build's own mainSocketGroup (XML numbering), mapped through xml_index.
        xml_main = int(declared.get("mainSocketGroup", "1"))
        soft({g for g, xi in pairs if xi == xml_main} == {main_group},
             label("main_group equals the group the XML's own mainSocketGroup maps to"), (xml_main, main_group, pairs))

        # Scope: scoping a group out of Full DPS never raises it, and keeps the main group.
        listed = review["groups"]
        included = [row for row in listed if row.get("included") and row.get("xml_index")]
        for row in included[:3]:
            scoped = workbench("review", xml, scope={str(row["xml_index"]): False})["baseline"]
            soft(scoped["stats"]["FullDPS"] <= base["FullDPS"] * (1 + 1e-9) + 0.01,
                 label(f"scoping out group {row['xml_index']} does not raise FullDPS"), scoped["stats"]["FullDPS"])
            soft(scoped["main_group"] == main_group, label("scope keeps the main group"), scoped["main_group"])
        if included:
            soft.applied("scope", name)

        # Boss decisions: a borderline switch's on_minus_off equals the FullDPS you get by forcing it on.
        boss = review["profiles"]["boss"]
        borderline = next((d for d in boss["decisions"] if d.get("borderline") and d.get("value") is False
                           and "FullDPS" in (d.get("on_minus_off") or {})), None)
        if borderline:
            forced = workbench("review", xml, manual={"boss": {borderline["key"]: True}})
            soft.close(forced["profiles"]["boss"]["stats"]["FullDPS"] - boss["stats"]["FullDPS"],
                       borderline["on_minus_off"]["FullDPS"], abs=0.02, rel=1e-8,
                       label=label(f"forcing {borderline['key']} on moves boss FullDPS by its on_minus_off"))
            soft.applied("on_minus_off", name)

        # Supports: a ranked candidate, applied, recalculates to its ranked FullDPS.
        profiles = {pname: value["overlay"] for pname, value in review["profiles"].items()}
        support = None
        for group, xml_index in [(g, xi) for g, xi in pairs if g == main_group] + [(g, xi) for g, xi in pairs if g != main_group]:
            # Socket positions follow the XML <Gem> order; a support gem's skillId starts with "Support".
            gems = skills[xml_index - 1].findall("Gem")
            for position in [i for i, gem in enumerate(gems, start=1) if (gem.get("skillId") or "").startswith("Support")][:2]:
                try:
                    options = workbench("support_options", xml, group=group, position=position)["candidates"]
                except AssertionError:
                    continue
                if options:
                    support = (group, position, options)
                    break
            if support:
                break
        edit = None
        if support:
            group, position, options = support
            edits = [{"kind": "support", "group": group, "position": position, "id": c["id"]} for c in options[:12]]
            trials = workbench("compare", xml, profiles=profiles, candidates=edits)["results"]
            soft(all("profiles" in row for row in trials), label("every support trial has profiles"), trials[:1])
            applied_xml = workbench("apply", xml, edit=edits[0])["xml"]
            again = workbench("review", applied_xml, manual=profiles)
            soft.close(again["profiles"]["boss"]["stats"]["FullDPS"], trials[0]["profiles"]["boss"]["stats"]["FullDPS"],
                       rel=1e-8, abs=0.02, label=label("applied support recalculates to its ranked FullDPS"))
            edit = edits[0]
            soft.applied("support", name)

        # Gear: swapping in the slot's own item is a zero delta; bad input errors; repeats are deterministic.
        gear = gear_candidate(root)
        if gear:
            slot, item_id, raw = gear
            item = {"kind": "gear", "slot": slot, "raw": raw}
            trials = workbench("compare", xml, profiles=profiles,
                               candidates=[item, {**item, "raw": "Not an item"}, item])["results"]
            soft(abs(trials[0]["profiles"]["boss"]["delta"]["FullDPS"]) < 0.01,
                 label(f"same {slot} item is a zero delta"), trials[0]["profiles"]["boss"]["delta"]["FullDPS"])
            soft(bool(trials[1]["error"]), label("invalid item reports an error"), trials[1])
            soft(trials[2]["profiles"] == trials[0]["profiles"], label("repeat trial is deterministic"), None)
            swapped = ET.fromstring(workbench("apply", xml, edit=item)["xml"])
            soft(swapped.find(f'./Items/ItemSet/Slot[@name="{slot}"]').get("itemId") != item_id,
                 label("applied item gets a new item id"), None)
            soft.applied("gear", name)
            edit = edit or item

        # Explicit false/zero config survives an apply, compared against the fixture's own XML, plus two injected keys.
        injected = xml.replace("</ConfigSet>", '<Input name="conditionKilledRecently" boolean="false"/>'
                                               '<Input name="multiplierRage" number="0"/></ConfigSet>', 1)
        if edit:
            before = input_attrs(active_config_inputs(ET.fromstring(injected)))
            after = input_attrs(active_config_inputs(ET.fromstring(workbench("apply", injected, edit=edit)["xml"])))
            soft(after.get("conditionKilledRecently", {}).get("boolean") == "false", label("apply keeps injected explicit false"),
                 after.get("conditionKilledRecently"))
            soft(after.get("multiplierRage", {}).get("number") == "0", label("apply keeps injected explicit zero"),
                 after.get("multiplierRage"))
            lost = {k: v for k, v in before.items() if after.get(k) != v}
            soft(not lost, label("apply keeps every imported input exactly as the fixture has it"), list(lost.items())[:3])
            soft.applied("explicit_config", name)

        # What-If "100% more damage": never lowers DPS, and raises it for a skill that hits (PoB writes buildup only for hits).
        whatif = calc(xml, include_groups=False, what_if_mods=["100% more Damage"])["what_if_results"][0]
        hits = any(row["stun_ailment"].get(k, 0) > 0 for row in rows if row["group"] == main_group for k in STUN_KEYS)
        soft(finite(whatif["new_dps"]) and whatif["dps_delta_pct"] >= 0, label("100% more damage never lowers DPS"), whatif)
        if hits:
            soft(whatif["dps_delta_pct"] > 0, label("100% more damage raises DPS for a hit skill"), whatif)
            soft.applied("what_if_hit", name)

        check_stun(name, xml, saved, rows, main_group)

    def check_stun(name, xml, saved, rows, main_group):
        """Per fixture and per row: the four buildup keys, enemy_poise, tier invariance, and the main-group block."""
        label = lambda text: f"[{name}] {text}"  # noqa: E731
        blocks = [("top-level stun_ailment", saved["stun_ailment"])] + [
            (f"row {r['group']}.{r['active']} stun_ailment", r["stun_ailment"]) for r in rows]
        for where, block in blocks:
            soft(all(finite(block.get(k)) and block[k] >= 0 for k in STUN_KEYS), label(f"{where} has four finite keys >= 0"), block)
        soft(all(finite(saved["enemy_poise"].get(k)) and saved["enemy_poise"][k] > 0 for k in STUN_KEYS),
             label("enemy_poise has four finite keys > 0"), saved["enemy_poise"])

        # The top-level block is PoB's mainSocketGroup output: it equals one row of the main group.
        soft(any(r["stun_ailment"] == saved["stun_ailment"] for r in rows if r["group"] == main_group),
             label("top-level stun_ailment equals a row of PoB's main group"), (saved["stun_ailment"], main_group))

        # Each row's block is that row's own PoB output: the scan row's raw stats carry the same four *BuildupAvg values.
        scan = {(r["group"], r["active"]): r for r in workbench("scan", xml)["groups"]}
        for r in rows:
            raw = scan.get((r["group"], r["active"]), {}).get("stats", {})
            expected = {k: round(max(0, raw.get(f"{k}BuildupAvg", 0)), 4) for k in STUN_KEYS}
            soft(all(math.isclose(r["stun_ailment"][k], expected[k], abs_tol=1e-4) for k in STUN_KEYS),
                 label(f"row {r['group']}.{r['active']} stun_ailment equals the scan row's PoB *BuildupAvg"),
                 (r["stun_ailment"], expected))
            # CalcOffence only writes buildup when skillFlags.hit is set, so a row with no hit damage at all has none.
            # (Freeze is not cold-only: *CanFreeze flags let other damage types build it, so no per-type claim is made.)
            hit_types = ("Physical", "Lightning", "Cold", "Fire", "Chaos")
            if raw and not any(raw.get(f"{t}HitAverage") or raw.get(f"{t}CritAverage") for t in hit_types):
                soft(all(v == 0 for v in r["stun_ailment"].values()), label(f"row {r['group']}.{r['active']} has no hit damage and no buildup"),
                     r["stun_ailment"])
                soft.applied("no_hit_no_buildup", name)

        # Tiers at a pinned level and pinned enemy mitigation.
        per_tier = {}
        for tier in TIERS:
            data = calc(xml, {**PIN_ENEMY, "enemyIsBoss": tier})
            per_tier[tier] = data
            for k in STUN_KEYS:
                expected = poise_threshold(PIN_LEVEL, tier)
                soft(abs(data["enemy_poise"].get(k, -1) - expected) <= 1,
                     label(f"enemy_poise {k} under {tier} = floor(table[{PIN_LEVEL}] x tier MORE)"),
                     (data["enemy_poise"].get(k), expected))
        soft(per_tier["Uber"]["enemy_poise"] == per_tier["Pinnacle"]["enemy_poise"], label("Uber enemy_poise equals Pinnacle"),
             (per_tier["Uber"]["enemy_poise"], per_tier["Pinnacle"]["enemy_poise"]))
        soft(MONSTER_POISE_THRESHOLD[PIN_LEVEL - 1] == per_tier["None"]["enemy_poise"]["HeavyStun"],
             label("None-tier threshold equals PoB's table value (no other threshold mods on this build)"),
             per_tier["None"]["enemy_poise"])

        def product(tier, row_pick, k):
            data = per_tier[tier]
            block = data["stun_ailment"] if row_pick is None else next(
                r for r in data["groups"] if (r["group"], r["active"]) == row_pick)["stun_ailment"]
            return block[k] * data["enemy_poise"][k], data["enemy_poise"][k]

        # buildup x threshold is hit damage x PoB's scale, so it does not move with the tier's threshold. Rounding of the
        # four-decimal buildup bounds the error at 0.00005 x threshold per side. Uber also takes 70% less damage.
        for pick in [None] + [(r["group"], r["active"]) for r in rows]:
            where = "top-level" if pick is None else f"row {pick[0]}.{pick[1]}"
            for k in STUN_KEYS:
                ref, ref_t = product("None", pick, k)
                for tier in ("Boss", "Pinnacle"):
                    value, t = product(tier, pick, k)
                    soft(abs(value - ref) <= 0.00005 * (t + ref_t) + 1e-4 * max(value, ref),
                         label(f"{where} {k}: buildup x threshold under {tier} equals None"), (value, ref))
                uber, ut = product("Uber", pick, k)
                pinn, pt = product("Pinnacle", pick, k)
                scale = 1 + UBER_DAMAGE_TAKEN_MORE / 100
                soft(abs(uber - pinn * scale) <= 0.00005 * (ut + pt) + 1e-4 * max(uber, pinn),
                     label(f"{where} {k}: Uber buildup x threshold = Pinnacle x {scale:g}"), (uber, pinn * scale))
        soft.applied("stun_tiers", name)

    for name in CORPUS:
        soft.run(f"corpus {name}", lambda name=name: check_build(name))

    # A conditional invariant must have had something to check somewhere in the corpus, or it proves nothing.
    for invariant in ("scope", "on_minus_off", "support", "gear", "explicit_config", "what_if_hit", "no_hit_no_buildup", "stun_tiers"):
        soft(bool(soft.exercised.get(invariant)), f"conditional invariant '{invariant}' ran on at least one fixture",
             soft.exercised)
    print("conditional invariants ran on:", {k: v for k, v in sorted(soft.exercised.items())})

    print(f"{soft.passed} checks passed, {len(soft.failures)} failed")
    if soft.failures:
        raise AssertionError("Workbench checks failed:\n  - " + "\n  - ".join(soft.failures))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("corpus", type=Path, nargs="?", default=DEFAULT_CORPUS,
                        help="Fixture corpus (default: tests/fixtures/corpus, copied from disco-pob-calc)")
    parser.add_argument("--endpoint", default="http://127.0.0.1:8080")
    args = parser.parse_args()
    check(args.corpus, args.endpoint)
    print("Native Workbench integration checks passed.")
