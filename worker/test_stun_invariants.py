#!/usr/bin/env python3
"""Stun/ailment buildup invariants over the whole fixture corpus, derived from PoB2's own formula, not a reference build.

PoB2 5b1fd93, src/Modules/CalcOffence.lua:5568-5588, for each ailment X in HeavyStun, Freeze, Electrocute, Pin:

    threshold_X = floor(monsterPoiseThresholdTable[env.enemyLevel] * enemy PoiseThreshold MORE/INC product)
    BuildupAvg_X = poiseAvg_X * DamageScale_X / threshold_X * (1 + INC/100) * MORE * 100

poiseAvg is built from the per-type HitAverage/CritAverage, which already include the enemy's resist, penetration and
damage-taken multiplier (CalcOffence.lua:4373-4391). Boss tiers and enemy level move those mitigation inputs too, so this
file pins them with explicit config (an explicit input wins over a tier's placeholder), as test_workbench.py does. None
is not compared: every boss tier makes the enemy Unique (Condition:Unique, RareOrUnique, CurseEffectOnSelf and
ExposureEffectOnSelf MORE -50, ConfigOptions.lua:2017-2024), which a build's own mods can key on (more damage against
Unique enemies, a curse that lowers the enemy's threshold). With mitigation pinned, Boss and Pinnacle differ only in the
PoiseThreshold MORE mods (and Condition:PinnacleBoss, which only "pinnacle atlas boss in your presence" mods read), and
level differs only in monsterPoiseThresholdTable[level] (and armour/evasion, also pinned). Then, for every skill row:

  1. BuildupAvg_X * threshold_X is the same at every enemy level and every boss tier (within the 4-decimal rounding of
     headless_calc.lua's collectStunAilment). This is checked across enemyLevel 1/60/85 x enemyIsBoss Boss/Pinnacle
     for every row whose average hit is the same in both scenarios. A skill whose damage reads the enemy's own stats
     (Fiery Death, monster explosions: a share of the enemy's life, which rises with level) changes its hit with the
     enemy, so for that row buildup x threshold must move the same way as its average hit instead.
  2. A buildup that is 0 in one scenario is 0 in all of them (0 comes from no hit / Cannot<X> / no source type, none of
     which depend on the enemy once mitigation is pinned).
  3. threshold_X rises with enemy level (monsterPoiseThresholdTable is increasing) under a fixed tier, so an explicit
     enemyLevel override actually reached env.enemyLevel. PoB's Pinnacle tier only sets a level *placeholder*
     (ConfigOptions.lua:2078), which an explicit input wins over (ConfigTab.lua:1160).
  4. At a fixed level, Pinnacle/Boss thresholds follow the tiers' PoiseThreshold MORE mods (ConfigOptions.lua:2024-2025
     and 2066-2067: Boss MORE 500 and 213, Pinnacle MORE 500 and 838, ratio 9.38 / 3.13), allowing for the floor on
     each side.

Every check is soft (same pattern as test_workbench.py): failures are collected with actual values and reported at the
end. Runs against a live worker: python3 worker/test_stun_invariants.py --endpoint http://127.0.0.1:8080
"""

import argparse
import base64
import json
import math
from pathlib import Path
import urllib.error
import urllib.request
import zlib

KEYS = ("HeavyStun", "Freeze", "Electrocute", "Pin")
LEVELS = (1, 60, 85)  # 85 is data.misc.MaxEnemyLevel at 5b1fd93; the worker caps there too.
TIERS = ("Boss", "Pinnacle")
# Everything a tier or level changes besides the poise threshold (ConfigOptions.lua:2015-2130), held fixed. Uber is
# excluded: its enemy DamageTaken MORE -70 (ConfigOptions.lua:2088) scales hit damage, so buildup, by 0.3; test_workbench.py
# checks that ratio.
PIN_MITIGATION = {
    "enemyFireResist": 10, "enemyColdResist": 10, "enemyLightningResist": 10, "enemyChaosResist": 10,
    "enemyArmour": 1000, "enemyEvasion": 1000, "enemyPhysicalOverwhelm": 0,
    "enemyFirePen": 0, "enemyColdPen": 0, "enemyLightningPen": 0,
}
PINNACLE_OVER_BOSS = (1 + 838 / 100) / (1 + 213 / 100)  # ConfigOptions.lua:2066-2067 over 2024-2025 (MORE 500 cancels)
ROUND = 0.00005  # collectStunAilment rounds to 4 decimals: |reported - true| <= 0.5e-4

DEFAULT_CORPUS = Path(__file__).resolve().parent.parent / "tests" / "fixtures" / "corpus"


def fixture(path):
    code = path.read_bytes().strip()
    return zlib.decompress(base64.urlsafe_b64decode(code + b"=" * (-len(code) % 4))).decode()


class Soft:
    def __init__(self):
        self.failures = []
        self.passed = 0

    def __call__(self, ok, label, actual=None):
        if ok:
            self.passed += 1
        else:
            self.failures.append(f"{label} (actual: {actual!r})")
        return ok

    def run(self, label, fn):
        try:
            return fn()
        except Exception as exc:  # noqa: BLE001 - every failure is reported at the end
            self.failures.append(f"{label}: {type(exc).__name__}: {exc}")
            return None


def calc(endpoint, xml, overrides):
    payload = json.dumps({"xml": xml, "include_groups": True, "overrides": overrides}).encode()
    request = urllib.request.Request(endpoint.rstrip("/") + "/api/calc", data=payload,
                                     headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=180) as result:
            return json.load(result)
    except urllib.error.HTTPError as error:
        raise AssertionError(f"/api/calc {overrides} returned HTTP {error.code}: {error.read().decode()}") from error


def main_skill(endpoint, xml):
    """The review baseline's main group and skill, and whether PoB wrote its TotalDPS (it writes none for a skill it cannot run)."""
    payload = json.dumps({"xml": xml, "operation": "review"}).encode()
    request = urllib.request.Request(endpoint.rstrip("/") + "/api/workbench", data=payload,
                                     headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=180) as result:
        baseline = json.load(result)["baseline"]
    return {"main_group": baseline["main_group"], "main_skill": baseline["main_skill"], "runs": "TotalDPS" in baseline["stats"]}


def finite_block(block):
    return isinstance(block, dict) and all(
        isinstance(block.get(k), (int, float)) and not isinstance(block.get(k), bool) and math.isfinite(block[k])
        and block[k] >= 0 for k in KEYS)


def products_agree(a, b):
    """a, b: (buildup, threshold). True if buildup*threshold agree within the rounding of both buildups."""
    (ba, ta), (bb, tb) = a, b
    pa, pb = ba * ta, bb * tb
    return abs(pa - pb) <= ROUND * (ta + tb) + 1e-9 * max(abs(pa), abs(pb))


def check_fixture(soft, endpoint, name, xml):
    results = {}
    main = main_skill(endpoint, xml)
    for tier in TIERS:
        for level in LEVELS:
            scenario = f"{name} {tier} L{level}"
            res = soft.run(scenario, lambda t=tier, lv=level: calc(endpoint, xml, {**PIN_MITIGATION, "enemyIsBoss": t, "enemyLevel": lv}))
            if res is None:
                continue
            poise = res.get("enemy_poise")
            if not soft(finite_block(poise) and all(poise[k] >= 1 for k in KEYS),
                        f"{scenario}: enemy_poise present, finite, >= 1", poise):
                continue
            rows = {}
            for row in res.get("groups") or []:
                block = row.get("stun_ailment")
                key = (row.get("group"), row.get("active"))
                # PoB writes no *BuildupAvg for a skill it cannot run (skillFlags.disable, e.g. a weapon-type mismatch): the
                # block is empty exactly when the row reports disabled, with PoB's reason.
                disabled = row.get("disabled")
                soft((block == {}) == (disabled is True) and isinstance(disabled, bool),
                     f"{scenario} {row.get('skill')!r} {key}: empty stun_ailment iff disabled", (block, disabled))
                soft(bool(row.get("disabled_reason")) == (disabled is True),
                     f"{scenario} {row.get('skill')!r} {key}: disabled_reason iff disabled", (disabled, row.get("disabled_reason")))
                if soft(finite_block(block) or block == {},
                        f"{scenario} {row.get('skill')!r} {key}: stun_ailment finite, >= 0, or empty", block):
                    rows[key] = (row.get("skill"), block, row.get("average_damage"))
            main_rows = [r for r in res.get("groups") or []
                         if r.get("group") == main["main_group"] and r.get("skill") == main["main_skill"]]
            if soft(bool(main_rows), f"{scenario}: a row for the main group and skill", (main["main_group"], main["main_skill"])):
                soft(all(r.get("disabled") is (not main["runs"]) for r in main_rows),
                     f"{scenario}: baseline TotalDPS is missing iff the main group's row is disabled",
                     (main["runs"], [r.get("disabled") for r in main_rows]))
            soft(bool(rows), f"{scenario}: at least one groups[] row", len(rows))
            results[(tier, level)] = (poise, rows)

    if len(results) < 2:
        return

    # 3. Threshold rises with enemy level at a fixed tier (the override reached env.enemyLevel).
    for tier in TIERS:
        seq = [results[(tier, lv)][0] for lv in LEVELS if (tier, lv) in results]
        for k in KEYS:
            values = [p[k] for p in seq]
            soft(all(x < y for x, y in zip(values, values[1:])),
                 f"{name} {tier}: enemy_poise.{k} strictly rises over enemyLevel {LEVELS}", values)

    # 4. Pinnacle/Boss threshold ratio at each level follows the tiers' PoiseThreshold MORE products.
    for level in LEVELS:
        if ("Boss", level) not in results or ("Pinnacle", level) not in results:
            continue
        base, pin = results[("Boss", level)][0], results[("Pinnacle", level)][0]
        for k in KEYS:
            # base = floor(X), pin = floor(X*P) for the same X >= base: pin in [floor(base*P), floor((base+1)*P)].
            lo, hi = math.floor(base[k] * PINNACLE_OVER_BOSS), math.floor((base[k] + 1) * PINNACLE_OVER_BOSS)
            soft(lo <= pin[k] <= hi, f"{name} L{level}: Pinnacle enemy_poise.{k} in [{lo}, {hi}] from Boss {base[k]}",
                 pin[k])

    # 1 + 2. Per row and ailment: buildup*threshold invariant, and zero-ness invariant, across all scenarios.
    scenarios = sorted(results)
    ref_scenario = scenarios[0]
    ref_poise, ref_rows = results[ref_scenario]
    for key, (skill, ref_block, ref_avg) in ref_rows.items():
        for scenario in scenarios[1:]:
            poise, rows = results[scenario]
            if key not in rows:
                soft(False, f"{name} {skill!r} {key}: row present under {scenario}", sorted(rows))
                continue
            block, avg = rows[key][1], rows[key][2]
            if ref_block == {} or block == {}:
                # Whether PoB can run a skill does not depend on the enemy's tier or level.
                soft(ref_block == block, f"{name} {skill!r} {key}: empty in {ref_scenario} iff empty in {scenario}",
                     (ref_block, block))
                continue
            for k in KEYS:
                a, b = (ref_block[k], ref_poise[k]), (block[k], poise[k])
                label = f"{name} {skill!r} {key} {k}: {ref_scenario} vs {scenario}"
                if ref_block[k] == 0 or block[k] == 0:
                    # A true 0 stays 0; a tiny nonzero can round to 0 at a high threshold, so allow that case.
                    soft(ref_block[k] == block[k] or products_agree(a, b), f"{label}: zero-ness invariant",
                         (a, b))
                elif isinstance(ref_avg, (int, float)) and isinstance(avg, (int, float)) and not math.isclose(
                        ref_avg, avg, rel_tol=1e-6, abs_tol=1e-6):
                    # The hit itself moved with the enemy: buildup x threshold follows it (same sign of change).
                    pa, pb = a[0] * a[1], b[0] * b[1]
                    soft(products_agree(a, b) or (pb > pa) == (avg > ref_avg),
                         f"{label}: buildup x threshold moves with the average hit ({ref_avg} -> {avg})", (a, b))
                else:
                    soft(products_agree(a, b), f"{label}: buildup x threshold invariant", (a, b))


def check(corpus, endpoint):
    soft = Soft()
    fixtures = sorted(corpus.glob("*.code.txt"))
    if not fixtures:
        raise AssertionError(f"no *.code.txt fixtures in {corpus}")
    for path in fixtures:
        name = path.name[:-len(".code.txt")]
        soft.run(name, lambda p=path, n=name: check_fixture(soft, endpoint, n, fixture(p)))
        print(f"{name}: done ({soft.passed} passed, {len(soft.failures)} failed so far)")
    print(f"{soft.passed} checks passed, {len(soft.failures)} failed")
    if soft.failures:
        raise AssertionError("Stun invariant checks failed:\n  - " + "\n  - ".join(soft.failures))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("corpus", type=Path, nargs="?", default=DEFAULT_CORPUS)
    parser.add_argument("--endpoint", default="http://127.0.0.1:8080")
    args = parser.parse_args()
    check(args.corpus, args.endpoint)
    print("Stun invariant checks passed.")
