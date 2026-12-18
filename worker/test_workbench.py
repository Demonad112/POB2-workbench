#!/usr/bin/env python3
"""Run the native Workbench integration checks with Disco's public fixture corpus.

Every check is soft: a failure is recorded with its actual value and the run continues, so one drift cannot hide the
checks after it. The run fails at the end with the full list. The PoB2 pin is 01b8050 (ADR-0001, ADR-0004).

The checks are invariants that hold for any build, run over every `*.code.txt` fixture in the folder given on the command line
(tests/fixtures/corpus, real-builds or pobr). Forecast = actual (poe2brain adoption item 2): the #1 ranked support and a gear
upgrade target are applied for real and recalculated, and must equal their forecast; every ranking op leaves the build's
stats unchanged; and the build as PoB saves it (export) loads back to identical stats. Expected values come from the fixture's own XML, from one response compared with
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

STUN_KEYS = ("HeavyStun", "Freeze", "Electrocute", "Pin")
TIERS = ("None", "Boss", "Pinnacle", "Uber")
# Fixes everything a boss tier changes besides its threshold and its enemy mods, so buildup x threshold can be compared
# across tiers. The tiers otherwise move enemy level, resists, penetration, armour and evasion (ConfigOptions.lua:2015-2130).
# Boss, Pinnacle and Uber also make the enemy Unique (Condition:Unique, RareOrUnique, CurseEffectOnSelf and
# ExposureEffectOnSelf MORE -50), which a build's own mods can key on, so None is compared with nothing: Pinnacle is
# compared with Boss (same enemy mods but Condition:PinnacleBoss) and Uber with Pinnacle (same but DamageTaken MORE -70).
PIN_LEVEL = 80
# A second enemy level for the table check: a build's threshold mods scale the table value, so the ratio of two levels'
# thresholds is the table's ratio whatever the build.
LOW_LEVEL = 70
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
    """First filled non-flask, non-charm slot of the active item set, with the item's own raw text.

    Only slots PoB shows count: with useSecondWeaponSet the "Weapon 1/2" slots are hidden and the "Swap" ones live, and
    the other way round without it (ItemsTab.lua). The workbench refuses an edit to a hidden slot."""
    items = root.find("Items")
    sets = items.findall("ItemSet")
    active = next((s for s in sets if s.get("id") == items.get("activeItemSet")), sets[0])
    second = (active.get("useSecondWeaponSet") or items.get("useSecondWeaponSet")) == "true"
    for slot in active.findall("Slot"):
        name, item_id = slot.get("name", ""), slot.get("itemId", "0")
        if item_id == "0" or name.startswith(("Flask", "Charm")):
            continue
        if name.startswith("Weapon") and name.endswith(" Swap") != second:
            continue
        item = items.find(f'Item[@id="{item_id}"]')
        if item is not None and (item.text or "").strip():
            return name, item_id, item.text.strip()
    return None


FAKE_NODE = "999999"  # no PoE2 passive tree node has this id (ids fit in 16 bits)
FAKE_BASE = "Workbench Test Nonexistent Base"


def broken_copy(root):
    """A copy of the build with one fake passive node id and the first equipped item on a base that does not exist.

    Both must come back as import warnings: PoB skips an unknown node id (PassiveSpec ImportFromNodeList) and does not
    load an item whose base it cannot resolve (ItemsTab.lua: only an item with item.base is kept)."""
    copy = ET.fromstring(ET.tostring(root))
    tree = copy.find("Tree")
    specs = tree.findall("Spec")
    spec = specs[min(int(tree.get("activeSpec") or 1), len(specs)) - 1]
    spec.set("nodes", ",".join(filter(None, [spec.get("nodes", ""), FAKE_NODE])))
    picked = gear_candidate(copy)
    if picked:
        slot, item_id, _ = picked
        item = copy.find("Items").find(f'Item[@id="{item_id}"]')
        item.text = f"Rarity: NORMAL\n{FAKE_BASE}\n"
        for child in list(item):
            item.remove(child)
    return ET.tostring(copy, encoding="unicode"), picked and picked[0]


# Sustained-boss audit (roadmap R4): imported settings the boss profile must strip, and what it must strip them to.
# Pinnacle resistances are PoB's placeholders (ConfigOptions.lua:2071-2074); Endgame penalty is -60 (:113).
BOSS_STRIP_INPUTS = {"buffOnslaught": ("boolean", "true", False), "resistancePenalty": ("number", "0", -60),
                     "enemyLightningResist": ("number", "-20", 50)}


def with_inputs(root, inputs):
    """A copy of the build with these <Input>s set in its active ConfigSet (replacing any of the same name)."""
    copy = ET.fromstring(ET.tostring(root))
    node = active_config_inputs(copy)
    for el in [el for el in node.findall("Input") if el.get("name") in inputs]:
        node.remove(el)
    for key, (kind, text, _) in inputs.items():
        ET.SubElement(node, "Input", {"name": key, kind: text})
    return ET.tostring(copy, encoding="unicode")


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
        nonce = iter(range(1, 10_000))

        def fresh(text):
            """The same build under a new cache key (trailing newlines), so the worker recalculates instead of replaying."""
            return text + "\n" * next(nonce)

        # Read-only: every ranking op leaves the worker's build untouched, so a later recalculation of the same XML gives
        # identical stats (the daemon keeps one Lua state across requests).
        reference = workbench("parity", fresh(xml))["baseline"]["stats"]

        def untouched(after):
            now = workbench("parity", fresh(xml))["baseline"]["stats"]
            changed = sorted(k for k in set(reference) | set(now) if reference.get(k) != now.get(k))
            soft(not changed, label(f"stats are identical before and after {after}"),
                 {k: (reference.get(k), now.get(k)) for k in changed[:5]})

        def rank(trials):
            """Trials ranked the way the Workbench ranks them: boss FullDPS delta, highest first."""
            ok = [row for row in trials if "profiles" in row]
            return sorted(ok, key=lambda row: -row["profiles"]["boss"]["delta"].get("FullDPS", 0))

        def forecast_equals_actual(what, change, trial):
            """Apply the ranked change for real and recalculate: each profile's stats equal the trial's forecast."""
            applied = workbench("apply", xml, edit=change)["xml"]
            actual = workbench("review", applied, manual=profiles)["profiles"]
            for pname, forecast in trial["profiles"].items():
                for key in ("FullDPS", "TotalEHP"):
                    if finite(forecast["stats"].get(key)):
                        soft.close(actual[pname]["stats"].get(key), forecast["stats"][key], rel=1e-4, abs=0.01,
                                   label=label(f"{what}: applied {pname} {key} equals the forecast"))
            soft.applied("forecast_equals_actual", name)

        review = workbench("review", xml)
        base = review["baseline"]["stats"]
        main_group = review["baseline"]["main_group"]
        soft(review["engine"] == "native-luajit", label("review engine is native-luajit"), review.get("engine"))
        soft(review["pob_commit"] == health["pob2_commit"], label("review pob_commit equals /health (one pin)"),
             review["pob_commit"])
        # PoB writes no TotalDPS when its main skill cannot run (skillFlags.disable, e.g. a weapon-type mismatch): it is then
        # absent, never NaN. check_stun ties that to the main group's row being reported disabled.
        soft(all(finite(base.get(k)) and base[k] >= 0 for k in ("FullDPS", "TotalEHP"))
             and ("TotalDPS" not in base or finite(base["TotalDPS"]) and base["TotalDPS"] >= 0),
             label("baseline FullDPS/TotalEHP finite and >= 0, TotalDPS finite and >= 0 or absent"),
             {k: base.get(k) for k in ("FullDPS", "TotalDPS", "TotalEHP")})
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
        soft(("TotalDPS" in parity["baseline"]["stats"]) == ("TotalDPS" in base), label("parity has TotalDPS iff review has it"),
             parity["baseline"]["stats"].get("TotalDPS"))
        for key in [k for k in ("FullDPS", "TotalDPS", "TotalEHP") if k in base]:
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
        # A row's gem is the gem its active skill comes from, not the skill's own name: a minion gem shows "<gem> Minion"
        # and a gem's extra granted effect can be unnamed (Mirage Deadeye). (The first active skill of a group; later
        # ones, like Projectile on Staggering Palm, are granted, not socketed.)
        firsts = [r for r in rows if r.get("xml_index") and r["active"] == 1]
        soft(all(r.get("gem") in names(r["xml_index"]) for r in firsts),
             label("each group's first skill comes from a gem of the XML skill its xml_index names"),
             [(r["group"], r["xml_index"], r.get("gem"), r["skill"]) for r in firsts if r.get("gem") not in names(r["xml_index"])][:3])
        # review lists every live group; /api/calc only those with an active skill (a weapon-swap group has none), so the
        # two agree on the groups they share, and review lists every group /api/calc does.
        review_pairs = {row["group"]: row["xml_index"] for row in review["groups"] if row.get("group") and row.get("xml_index")}
        soft(all(review_pairs.get(group) == xi for group, xi in pairs),
             label("review's groups carry the same xml_index mapping as /api/calc"), (sorted(review_pairs.items()), pairs))

        # Import integrity (worker/import_integrity.lua, one module for every entry point): main skill must match the build's
        # own mainSocketGroup (checked against xml_index below), and all three entry points must agree on import_warnings.
        # Note: PoE2 1.0 (01b8050) changed PassiveTreeJewelDistanceMultiplier from 1.2 to 0.84, so legacy 0_5 fixtures using
        # radius jewels (e.g. Controlled Metamorphosis) legitimately drop out-of-radius nodes on 1.0; the negative check below
        # verifies that injecting a fake node id increases nodes_dropped by exactly 1.
        for what, result in (("review", review), ("verify", again), ("/api/calc", saved)):
            warnings = result.get("import_warnings")
            soft(isinstance(warnings, list) and all({"code", "count", "message"} <= set(w) for w in warnings),
                 label(f"{what} carries import_warnings[] with code, count and message"), warnings)
            codes = {w.get("code") for w in warnings or []}
            soft("main_group_mismatch" not in codes,
                 label(f"{what}: no main-skill mismatch on import"), warnings)
        soft(review.get("import_warnings") == again.get("import_warnings") == saved.get("import_warnings"),
             label("review, verify and /api/calc report the same import_warnings"),
             (review.get("import_warnings"), saved.get("import_warnings")))
        baseline_dropped = next(
            (w["count"] for w in (review.get("import_warnings") or []) if w.get("code") == "nodes_dropped"),
            0,
        )
        # Negative: the same build with a fake node id and an item on a fake base must say both were lost.
        broken, lost_slot = broken_copy(root)
        found = {w["code"]: w for w in calc(broken, include_groups=False).get("import_warnings") or []}
        soft("nodes_dropped" in found and FAKE_NODE in found["nodes_dropped"].get("detail", "").split(",")
             and found["nodes_dropped"]["count"] == baseline_dropped + 1,
             label(f"a fake passive node id increases nodes_dropped by 1 (expected {baseline_dropped + 1})"),
             found.get("nodes_dropped"))
        if lost_slot:
            soft("items_unresolved" in found and lost_slot in found["items_unresolved"].get("detail", "").split(","),
                 label(f"an item on a fake base is reported as items_unresolved ({lost_slot})"), found.get("items_unresolved"))
            soft.applied("import_negative_item", name)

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
        # Scoping out a group that is not in Full DPS changes nothing (most imported builds include no group at all).
        excluded = [row for row in listed if row.get("group") and row.get("xml_index") and not row.get("included")]
        for row in excluded[:1]:
            scoped = workbench("review", xml, scope={str(row["xml_index"]): False})["baseline"]
            soft.close(scoped["stats"]["FullDPS"], base["FullDPS"], rel=1e-9, abs=0.01,
                       label=label(f"scoping out group {row['xml_index']}, not in Full DPS, leaves FullDPS"))
            soft(scoped["main_group"] == main_group, label("scope keeps the main group"), scoped["main_group"])
        if included or excluded:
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

        # Sustained boss (R4): imported Onslaught, an Act 1 penalty and an enemy resist override are stripped in the boss
        # profile only, and inflation_pct equals the FullDPS you get by putting the imported value back, in % of boss FullDPS.
        if len(soft.exercised.get("boss_strip", [])) < 2 and active_config_inputs(root) is not None:
            inflated = with_inputs(root, BOSS_STRIP_INPUTS)
            stripped = workbench("review", inflated)
            by_key = {d["key"]: d for d in stripped["profiles"]["boss"]["decisions"]}
            for key, (_, text, expected) in BOSS_STRIP_INPUTS.items():
                decision = by_key.get(key) or {}
                soft(decision.get("value") == expected, label(f"boss profile strips imported {key}={text} to {expected}"), decision)
            mapping_keys = {d["key"] for d in stripped["profiles"]["mapping"]["decisions"]}
            soft(not mapping_keys & set(BOSS_STRIP_INPUTS), label("the mapping profile keeps the imported settings"), mapping_keys)
            onslaught = by_key.get("buffOnslaught") or {}
            boss_dps = stripped["profiles"]["boss"]["stats"]["FullDPS"]
            if finite(onslaught.get("inflation_pct")) and boss_dps > 0:
                restored = workbench("review", inflated, manual={"boss": {"buffOnslaught": True}})
                soft.close(onslaught["inflation_pct"],
                           (restored["profiles"]["boss"]["stats"]["FullDPS"] - boss_dps) / boss_dps * 100, rel=1e-6, abs=1e-6,
                           label=label("buffOnslaught inflation_pct equals restoring it, in % of boss FullDPS"))
                soft(onslaught["inflation_pct"] >= 0, label("forcing Onslaught never lowers FullDPS"), onslaught["inflation_pct"])
            soft.applied("boss_strip", name)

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
            untouched("support_options + support compare")
            ranked = rank(trials)
            if ranked:
                forecast_equals_actual(f"#1 support ({ranked[0]['name']})", edits[ranked[0]["index"] - 1], ranked[0])
            edit = edits[0]
            soft.applied("support", name)

        # Gear: swapping in the slot's own item is a zero delta; bad input errors; repeats are deterministic.
        gear = gear_candidate(root)
        if gear:
            slot, item_id, raw = gear
            item = {"kind": "gear", "slot": slot, "raw": raw}
            trials = workbench("compare", xml, profiles=profiles,
                               candidates=[item, {**item, "raw": "Not an item"}, item])["results"]
            if soft(all("profiles" in trials[i] for i in (0, 2)), label(f"same {slot} item trials have profiles"), trials[0]):
                soft(abs(trials[0]["profiles"]["boss"]["delta"]["FullDPS"]) < 0.01,
                     label(f"same {slot} item is a zero delta"), trials[0]["profiles"]["boss"]["delta"]["FullDPS"])
                soft(trials[2]["profiles"] == trials[0]["profiles"], label("repeat trial is deterministic"), None)
            soft(bool(trials[1].get("error")), label("invalid item reports an error"), trials[1])
            swapped = ET.fromstring(workbench("apply", xml, edit=item)["xml"])
            soft(swapped.find(f'./Items/ItemSet/Slot[@name="{slot}"]').get("itemId") != item_id,
                 label("applied item gets a new item id"), None)
            soft.applied("gear", name)
            edit = edit or item
            untouched("gear compare")

        # Gear upgrade target ("top rolls on the equipped rare"): the first slot that has one, forecast = actual.
        for slot in review["slots"]:
            target = {"kind": "gear", "slot": slot, "target": True}
            row = workbench("compare", xml, profiles=profiles, candidates=[target])["results"][0]
            if "profiles" in row:
                forecast_equals_actual(f"{slot} upgrade target", target, row)
                soft.applied("gear_target", name)
                break
        untouched("gear target compares")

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

        # Round trip: the build as PoB saves it loads back to identical stats.
        exported = workbench("export", xml)["xml"]
        back = workbench("review", exported)["baseline"]
        drift = sorted(k for k in set(base) | set(back["stats"])
                       if not (base.get(k) == back["stats"].get(k)
                               or finite(base.get(k)) and finite(back["stats"].get(k))
                               and math.isclose(base[k], back["stats"][k], rel_tol=1e-9, abs_tol=1e-9)))
        soft(not drift, label("export -> fresh load gives identical stats"),
             {k: (base.get(k), back["stats"].get(k)) for k in drift[:5]})
        soft((back["main_group"], back["context"]["class_name"], back["context"]["ascendancy_name"])
             == (main_group, review["baseline"]["context"]["class_name"], review["baseline"]["context"]["ascendancy_name"]),
             label("export -> fresh load keeps the main group, class and ascendancy"), back["main_group"])

        check_stun(name, xml, saved, rows, main_group, review["baseline"].get("main_skill"), "TotalDPS" in base)
        untouched("scan, what-if and the tier calcs")

    def check_stun(name, xml, saved, rows, main_group, main_skill, main_runs):
        """Per fixture and per row: the four buildup keys, enemy_poise, tier invariance, and the main-group block."""
        label = lambda text: f"[{name}] {text}"  # noqa: E731
        blocks = [("top-level stun_ailment", saved["stun_ailment"])] + [
            (f"row {r['group']}.{r['active']} stun_ailment", r["stun_ailment"]) for r in rows]
        # PoB writes the four *BuildupAvg keys for every skill it calculates and none for one it cannot run, so a block
        # has all four keys or none; a row with none deals no damage.
        for where, block in blocks:
            soft(all(finite(block.get(k)) and block[k] >= 0 for k in STUN_KEYS) or block == {},
                 label(f"{where} has four finite keys >= 0, or is empty"), block)
        # PoB's own disable flag (skillFlags.disable, with its disableReason) is reported per row, and it is exactly what
        # leaves the block empty and the row without damage.
        for r in rows:
            where = f"row {r['group']}.{r['active']}"
            disabled = r.get("disabled")
            soft(isinstance(disabled, bool), label(f"{where} reports disabled as a boolean"), disabled)
            soft((r["stun_ailment"] == {}) == (disabled is True), label(f"{where} has an empty stun_ailment iff it is disabled"),
                 (r["stun_ailment"], disabled))
            soft(bool(r.get("disabled_reason")) == (disabled is True), label(f"{where} has a disabled_reason iff it is disabled"),
                 (disabled, r.get("disabled_reason")))
            if disabled:
                soft(not r.get("total_dps"), label(f"{where} is disabled and has no DPS"), r.get("total_dps"))
        # The review baseline's TotalDPS is PoB's main-skill output: missing iff the main group's row for that skill is disabled.
        main_rows = [r for r in rows if r["group"] == main_group and r["skill"] == main_skill]
        if soft(bool(main_rows), label("groups[] has a row for the baseline's main group and skill"), (main_group, main_skill)):
            soft(all(r.get("disabled") is (not main_runs) for r in main_rows),
                 label("baseline TotalDPS is missing iff the main group's row is disabled"),
                 (main_runs, [r.get("disabled") for r in main_rows]))
        soft((saved["stun_ailment"] != {}) == main_runs, label("top-level stun_ailment is empty iff the baseline has no TotalDPS"),
             (saved["stun_ailment"], main_runs))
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
            soft(all(math.isclose(r["stun_ailment"].get(k, 0), expected[k], abs_tol=1e-4) for k in STUN_KEYS),
                 label(f"row {r['group']}.{r['active']} stun_ailment equals the scan row's PoB *BuildupAvg"),
                 (r["stun_ailment"], expected))

        # Tiers at a pinned level and pinned enemy mitigation. PoB's threshold is floor(table[level] x the enemy's
        # PoiseThreshold mods), and those include the build's own (an aura or curse that lowers the enemy's threshold).
        per_tier = {tier: calc(xml, {**PIN_ENEMY, "enemyIsBoss": tier}) for tier in TIERS}
        poise = {tier: per_tier[tier]["enemy_poise"] for tier in TIERS}
        low = calc(xml, {**PIN_ENEMY, "enemyLevel": LOW_LEVEL, "enemyIsBoss": "None"}, include_groups=False)["enemy_poise"]
        table, table_low = MONSTER_POISE_THRESHOLD[PIN_LEVEL - 1], MONSTER_POISE_THRESHOLD[LOW_LEVEL - 1]
        level_ratio = table_low / table
        tier_ratio = math.prod(1 + v / 100 for v in TIER_POISE_MORE["Pinnacle"]) / math.prod(1 + v / 100 for v in TIER_POISE_MORE["Boss"])
        for k in STUN_KEYS:
            # Each side is floored, so the scaled value may be off by the ratio plus one.
            soft(abs(low[k] - poise["None"][k] * level_ratio) <= 1 + level_ratio,
                 label(f"enemy_poise {k} at level {LOW_LEVEL} = level {PIN_LEVEL} x table[{LOW_LEVEL}] / table[{PIN_LEVEL}]"),
                 (low[k], poise["None"][k] * level_ratio))
            soft(abs(poise["Pinnacle"][k] - poise["Boss"][k] * tier_ratio) <= 1 + tier_ratio,
                 label(f"enemy_poise {k} under Pinnacle = Boss x the tiers' PoiseThreshold MORE ratio"),
                 (poise["Pinnacle"][k], poise["Boss"][k] * tier_ratio))
            # A key the build leaves alone at None is exactly PoB's table value times each tier's MORE mods.
            if poise["None"][k] == table:
                for tier in TIERS:
                    expected = poise_threshold(PIN_LEVEL, tier)
                    soft(abs(poise[tier][k] - expected) <= 1,
                         label(f"enemy_poise {k} under {tier} = floor(table[{PIN_LEVEL}] x tier MORE)"), (poise[tier][k], expected))
                soft.applied("poise_table", name)
        soft(poise["Uber"] == poise["Pinnacle"], label("Uber enemy_poise equals Pinnacle"), (poise["Uber"], poise["Pinnacle"]))

        def product(tier, row_pick, k):
            data = per_tier[tier]
            block = data["stun_ailment"] if row_pick is None else next(
                r for r in data["groups"] if (r["group"], r["active"]) == row_pick)["stun_ailment"]
            return block.get(k, 0) * data["enemy_poise"][k], data["enemy_poise"][k]

        # buildup x threshold is hit damage x PoB's scale, so it does not move with the tier's threshold. Rounding of the
        # four-decimal buildup bounds the error at 0.00005 x threshold per side. Uber also takes 70% less damage. (A build
        # mod keyed on a pinnacle boss being present would also move Pinnacle against Boss.)
        for pick in [None] + [(r["group"], r["active"]) for r in rows]:
            where = "top-level" if pick is None else f"row {pick[0]}.{pick[1]}"
            for k in STUN_KEYS:
                ref, ref_t = product("Boss", pick, k)
                value, t = product("Pinnacle", pick, k)
                soft(abs(value - ref) <= 0.00005 * (t + ref_t) + 1e-4 * max(value, ref),
                     label(f"{where} {k}: buildup x threshold under Pinnacle equals Boss"), (value, ref))
                uber, ut = product("Uber", pick, k)
                pinn, pt = product("Pinnacle", pick, k)
                scale = 1 + UBER_DAMAGE_TAKEN_MORE / 100
                soft(abs(uber - pinn * scale) <= 0.00005 * (ut + pt) + 1e-4 * max(uber, pinn),
                     label(f"{where} {k}: Uber buildup x threshold = Pinnacle x {scale:g}"), (uber, pinn * scale))
        soft.applied("stun_tiers", name)

    names = sorted(path.name[:-len(".code.txt")] for path in corpus.glob("*.code.txt"))
    if not names:
        raise AssertionError(f"no *.code.txt fixtures in {corpus}")
    for name in names:
        soft.run(f"corpus {name}", lambda name=name: check_build(name))

    # A conditional invariant must have had something to check somewhere in the corpus, or it proves nothing.
    for invariant in ("scope", "on_minus_off", "support", "gear", "gear_target", "forecast_equals_actual", "import_negative_item",
                      "explicit_config", "what_if_hit", "stun_tiers", "poise_table", "boss_strip"):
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
