# poe2brain cross-reference: validation report

*Do not upload this file to the MCP. It is for you.*

- **Validated:** 2026-12-05.
- **Workbench:** `main` at `22a681b`. The cross-ref was written at `9dd90a4`, two PRs earlier.
- **PoB2 source:** fresh shallow fetch at `5b1fd93` and `97b8e1d`.
- **poe2brain:** live tool schemas and three read-only calls in this session: `poe2_status`, `poe2_explain_mechanic` and `poe2_ninja_snapshots`.
- No poe2brain checkout was available, so cites into poe2brain's Python and Lua source could not be re-read. They are marked **unverifiable here**.

## 1. What the Workbench does with a PoB2 code (as built, ignoring repo rules)

1. **Decode (JS, instant).** `js/pob2-decoder.js` turns base64url and zlib into XML and parses it: class, level, tree, items, gems, config and the saved `PlayerStat` values. The page renders the Build Codex from **saved** stats (`js/app.js`) across 10 tabs: Overview & Defences, Full DPS & Config, Progression Advisor, AutoConfig, Boss Readiness, Skills & Optimizer, Gear, Tree/Config/Notes, Timeline, Export.
2. **Quick calc (browser WASM, Lua 5.2).** `js/pob2-wasm-worker.js` boots PoB2 `HeadlessWrapper.lua` at `5b1fd93`. Ops are `calc`, `parity`, `stat_weights`, `passive_top_nodes`, `support_ranker`, `test_item` and `suggest_upgrade`. `calc` returns `groups`, `defences_live`, `flasks_off_defences` and `what_if_results` (`:560`). There are no overrides and no buildup.
3. **In-depth calc (native LuaJIT worker on Render).**
   - **`POST /api/calc`** goes to `headless_calc.lua` `evaluateBuild`. It returns:
     - per skill group, from `GetMiscCalculator`: `total_dps`, `combined_dps`, `average_damage`, `speed`, `show_average` and **per-group `stun_ailment`**;
     - `defences_live` (8 stats) and `flasks_off_defences`;
     - `what_if_results` (custom-mod deltas);
     - global `stun_ailment` (the four `*BuildupAvg`) and **`enemy_poise`** (the thresholds, recomputed with the same expression as `CalcOffence.lua:5570`);
     - `overrides_applied`. Overrides are validated, at most 64 keys (`server.py:593`).
   - **`POST /api/workbench`** goes to `workbench.lua`. Operations are `review` (default), `verify`, `parity`, `evidence`, `support_options`, `compare`, `scan` and `apply`. Its baseline `snapshot()` returns **PoB's entire `mainOutput` scalar table** (`stats(out)` with no key filter, `workbench.lua:36-42,206-231`). It also returns export stats, `SkillDPS` contributions, main-hand/off-hand stats, minion stats, and Mapping/Boss profile reviews.
   - **`/autoconfig/{inspect,plan,apply,compare,export}`** goes to `autoconfig_engine.lua` (5 profiles, per-condition decisions).
4. **Go deeper (`js/go-deeper.js`).** It runs per-card WASM or Lua under 11 scenario presets (exact maps are in DOC3 E-M). It shows "hits to Heavy Stun", burst windows and a ranking check.

**Teaching headroom (interpretation):** `/api/workbench` already ships every PoB output the UI does not show. Surfacing more needs UI work, not engine work. DOC2 O1 gives the matching inventory from poe2brain.

## 2. Verdicts on the cross-ref

| Cross-ref item | Verdict | Evidence |
|---|---|---|
| §2.3 pin diff: only `CalcDefence.lua` (4 lines) + spec | **Confirmed** | `git diff --stat 5b1fd93 97b8e1d`: 2 files. The change adds `BlockChance` into `SpellBlockChance` and adds `BlockChanceMax` BASE into `SpellBlockChanceMax` (`CalcDefence.lua:1043,1055`) |
| §2.3 effect: "EHP/max-hit differ on block + spell builds" | **Confirmed, sharpened** | The direct output that moves is `SpellBlockChance`/`SpellBlockChanceMax`. DOC2 H2 asks for the raw terms so we can recompute the old-pin value |
| `Data/Misc.lua:14` poise table, 10,819 → 26,703 at level 64 → 65 | **Confirmed** | Table has 100 entries. Level 1 = 30, level 60 = 8,386, level 85 = 271,810 |
| `ConfigOptions.lua:1708,1852`, `CalcOffence.lua:5568-5590` | **Confirmed** | Lines match |
| **Row 4 / TL;DR #4 / E3 / step 4: `resistancePenalty` as an enemy preset gap** | **Wrong framing** | `resistancePenalty` is the **player's** campaign elemental-res penalty: list Act 1 0% … Endgame −60%, `defaultIndex = 7` (`ConfigOptions.lua:113`). It is applied as player Fire/Cold/Lightning Resist BASE, **defaulting to −60 when unset** (`CalcSetup.lua:972-974`). It never touches DPS. The presets omitting it is correct. The real question is whether an imported level-65+ build saved an earlier Act value, which inflates player resists, EHP and max hits. Rewritten as DOC3 E3, with a DPS-invariance check |
| §4 row 9 / negative finding: no boss numbers in poe2brain | **Plausible, re-asked** | DOC3 E1. PoB2 itself carries tier poise MORE mods (`ConfigOptions.lua:2024-2025` Map Boss 500/213; `:2066-2067,2107-2108` Pinnacle/Uber 500/838) and Uber DamageTaken −70 (`:2106`). The Workbench already uses these |
| §5.1 "`/api/calc` carries groups, 8 `defences_live`, `stun_ailment` only" | **Stale / incomplete** | It also returns `enemy_poise`, per-group `stun_ailment` (#47), `flasks_off_defences`, `what_if_results` and `overrides_applied`. `/api/workbench` returns the full output table |
| §5.3 / row 20 / step 8: `docs/plans/stun-buildup-followups.md` missing | **Resolved** | Added in `22a681b` (#47). Follow-ups 1–3 (linearity, damage-type rules, corpus) map to DOC3 INV1, INV3 and DOC1 F1 |
| Row 6 / TL;DR #3: ablation = feature 2 "What your damage depends on" | **Partly** | Feature 2 is specifically about toggling saved enemy-condition config keys (`encounter-widening-decisions.md` §Features 2). That maps to `ablate kind=config` (DOC3 A2). Gem/item/node ablation is extra (DOC4 R4) |
| §2.5 / §5.2: MCP needs bootstrap | **Confirmed, live** | `poe2_status`: `gamedata_db_ready: true`, `pob2_runtime_ready: false`, `pob2_commit: null`, `game_realm: null`, `auto_update_enabled: false`. `poe2_ninja_snapshots` fails without PoB2 TreeData. Every `pob_*`/`ninja_*` question needs the bootstrap; DOC1 P1 gates on it |
| §3 tool count 57 | **Confirmed** | 57 `poe2_*` tools exposed |
| §3 `ninja_search` inputs "class, support, unique, weapon" | **Imprecise** | Real names: `class_name`, `support_gem`, `unique_item`, `weapon_type`, plus `exclude_uniques`, `max_uniques`, `ssf_viable_first`, `refresh_live_top`. `preset` ∈ sleeper/zoom_mapper/league_start/boss_killer/hc_tank; `sort_by` ∈ dps/ehp/level/es/life/sleeper/mobility |
| §3 `supports`, `compare` | **Missing params** | Both have `dewater`; `supports` has `best_swap`. Used in DOC4 R1 |
| Row 11: mechanics facts cite "PoB2 v0.23.1" | **Partly** | The live `heavy stun poise` fact cites `"RePoE keywords.min.json … & PoB2 Data/Misc.lua"`, `patch_verified 0.5.5`. That is not v0.23.1, but it is still no SHA. It also omits `HeavyStunDamageScale = 0.58` (`Misc.lua:49`), which is the core buildup scale. Conclusion holds: claims, not sources (DOC4 M1) |
| Row 1: parity 206/206 across 23 builds | **Confirmed** | `docs/adr/0001-single-pin-parity-oracle.md:8` |
| Row 15: corpus = 5 codes, same Invoker Monk | **Confirmed (by repo docs)** | `scenario-presets.md:62`, `tests/fixtures/README.md` |
| Boss matrix numbers uncited | **Confirmed** | `js/pob2-boss-matrix.js:13-47`. The values are in DOC4 M2 |
| `stats.lua:968-996` dewater, `hc_audit.py:173` vs `audit.py:1282`, `what_if.py:307-309` | **Unverifiable here** | No poe2brain checkout. Re-asked through tool output (DOC3 A1/E4, DOC4 M2) |
| Licence §2.2 / §7.1 | **Not re-checked** | The server banner confirms GPL-3.0-only plus attribution. The rest stands as written |

Minor, outside the cross-ref: `worker/test_stun_invariants.py:42` cites `ConfigOptions.lua:2088` for Uber DamageTaken −70. At `5b1fd93` it is on `:2106`.

## 3. Question bank: what changed

| Old | New | Change |
|---|---|---|
| (none) | DOC1 P1–P4 | **Added** preflight: runtime, realm, pin SHA, index state. It gates everything else |
| F1–F3 | DOC1 F1–F3 | Exact param names; a gem-stat proof step; buildup proof per archetype; a block + spell build (old H2) and a control build added |
| S2 | DOC2 S2 | Per skill group, not just main (matches the #47 per-group rows) |
| S4 | DOC2 S4 | Also asks for the enemy level used |
| H1 | DOC2 H1 | Adds `SpellBlockChance`, `SpellBlockChanceMax`, resists, armour/evasion/deflection |
| (none) | DOC2 O1–O5, H2 | **Added:** full output inventory, per-group DPS, contributions, provenance, raw spell-block terms, capability check |
| E2, A1 | DOC3 A1 | Merged; must list every key changed, including `resistancePenalty` |
| E3 | DOC3 E3 | **Rewritten** (player-side, DPS invariant) |
| E4 | DOC3 E4 | Kept; map to the Workbench presets |
| (none) | DOC3 E-M | **Added:** the Workbench's 10 exact preset maps |
| (none) | DOC3 N1, N2 | **Added:** deferred features 3 (enemy damage type) and 4 (delirium), free to measure locally |
| (none) | DOC3 INV1–INV3 | **Added:** the stun follow-ups our worker can't run yet (linearity, tier and level ratios with mitigation pinned, damage-type rules) |
| A2 | DOC3 A2 | Kept; adds a flip-to-verify step |
| E1 | DOC3 E1 | Kept |
| R1 | DOC4 R1 | Adds `dewater` and the group-index semantics |
| R2 | DOC4 R2 | Adds the objective list and a what-if verify |
| (none) | DOC4 R3, R4 | **Added:** node ranking with alloc verify; gem/item/node ablation |
| I1, I2 | DOC4 I1 | A concrete item (Ruby Ring base and implicit confirmed at `Data/Bases/ring.lua:26-29`), with parse, base check and a cross-tool verify |
| S1 | DOC4 M1 | Verbatim register plus a calc-test verdict per fact |
| Row 14, 17 | DOC4 M2 | SOURCED / HEURISTIC classification |
| S3 | DOC3 E-M (HeavyStunned, ShockOff rows) | Folded in |

## 4. When the answers come back

- **B0 native reference:** `tests/fixtures/go-deeper/sample-calc.json`, recorded at `5b1fd93` with no overrides, for the same XML. Example values: TotalEHP 2224.78; Life 1385; ES 626; Phys / Fire / Cold / Lightning / Chaos max hit 2011 / 3408 / 1952 / 2718 / 3538; Storm Wave group 1 CombinedDPS 2871.59. Offence should match exactly. Defence should match unless B0 has passive block plus spell block.
- **Expected values were kept out of the MCP docs on purpose**, except the formula-derived invariant targets in DOC3, so the answers aren't anchored.
- **Run order:** DOC1 first, alone. Then attach `DOC1-answers.md` with each of DOC2–DOC4, one document per chat turn.
- **Before running:** in the poe2brain folder, run `uv run poe2 bootstrap pob2`, then restart the MCP server. Optionally set `POE2BRAIN_NO_AUTO_UPDATE=1` so the pin can't move mid-run.

## 5. DOC1 answers: review (2026-12-05)

**Facts**
- Engine ready at `97b8e1d`, realm international, auto-update **on**. The pin can move between DOC runs: compare `pob2_commit` in every answers header.
- B0 loads as a level 94 Invoker with main group 1 (Storm Wave) and 6 groups, matching the Workbench sample. P3 is consistent with `sample.xml`.
- P4 and F1–F3 were skipped because you told the MCP not to use poe.ninja. **No B1–B6 builds exist**, so DOC2–DOC4 run on b0 only. Their builds sections already handle that case.

**Correction to DOC1 F1's note.** It says to pick Freeze, Electrocute and Pin builds by support gem. Per the PoB2 source at `5b1fd93`:
- **Freeze** builds from any cold hit. `buildupTypes.Freeze.ScalesFrom = {Cold}` (`Modules/Data.lua:425`), and Freeze's `associatedType = "Cold"`. It needs no support.
- **Electrocute** and **Pin** have empty `ScalesFrom` (`Data.lua:421,439`). They build only with a `*CanElectrocute` / `*CanPin` flag (`canDoAilment`, `CalcOffence.lua:4999-5016`). That flag comes from a support, a gem stat or a mod (for example `ModParser.lua:3307` "projectile damage builds pin"). So the support-gem route is right for those two only.
- DOC3 INV3 now states these rules and asks the MCP to name the source.

**Effect of having B0 only (interpretation).** B0 is a lightning spell build with no passive block, so with B0 alone:
- the Freeze and Pin paths never run;
- H2 (the only engine difference between the two pins) has nothing to measure;
- INV3's non-hit control can't run.

What remains is a single-build check. That falls short of the "general engine" goal.

**Recommended action:**
1. Run DOC2–DOC4 on B0 now. The outputs inventory, presets, INV1/INV2 invariants and the mechanics register are all valid on one build.
2. To cover the missing paths without poe.ninja, supply 5 PoB codes of your own (cold hit, lightning with an Electrocute support, a Pin source, a block spell build, a minion/DoT build). I can then build a DOC1b that loads and proves them through F2 alone.

**DOC2 S4 updated.** PoB2's buildup breakdown prints `Enemy level:` and `Enemy poise:` (`CalcOffence.lua:5590-5594`). S4 now asks for those lines instead of predicting `NOT SUPPORTED`.

## 6. DOC2 answers: review (2026-12-05)

### Facts (checked here against `js/sample-build.js` SAMPLE_XML and PoB2 at `5b1fd93`)
- **B0 is a synthetic build, and both engines strip it the same way.**
  - The Spec `nodes` are the sequential placeholder IDs `101…215` (115 IDs). Only 2 of them survive the load.
  - Body Armour, Gloves and Boots use bases that don't exist in PoB2's `Data/Bases`: `Expert Waxed Jacket`, `Expert Gauze Wraps` and `Expert Hunting Shoes`. The flask name `Seething Ultimate Life Flask of the Brewer` also doesn't resolve as a base, but the flask still loads.
  - The saved `PlayerStat` values in the XML (FullDPS 7701.8838128113, CombinedDPS 2871.5904783883, TotalEHP 2224.7757511206, Life 1385, ES 626) were baked from that stripped calc.
- **The two engines match exactly on B0.** poe2brain (`97b8e1d`) and our recorded native calc (`tests/fixtures/go-deeper/sample-calc.json`, `5b1fd93`) give the same TotalEHP, Life, ES, all five max hits and Storm Wave CombinedDPS. That fits the pin diff, which only touches passive block, and B0 has none. H2 stays unmeasured.
- **FullDPS 7701.88 = groups 1+2+3** (`includeInFullDPS` true). Group 6 (`nil`) is excluded, as in PoB.
- **S2 is consistent with the PoB2 rules.** Electrocute and Pin are 0 in every group (no `Can*` flag). Freeze is non-zero only where cold damage exists. Units are % of enemy poise per hit: HeavyStun 0.01785 means about 5,600 hits to Heavy Stun, which is a degenerate number for teaching.

### poe2brain vs Workbench capability (interpretation)
| Capability | poe2brain | Workbench |
|---|---|---|
| Full PoB output table | No: `stats full=true` returns an 82-key summary | Yes: `/api/workbench` snapshot returns all of `mainOutput` |
| Per-skill FullDPS contributions | Not supported | Yes (`SkillDPS`) |
| Enemy poise and enemy level | Not supported (breakdown text not surfaced) | Yes: `/api/calc` `enemy_poise` |
| Buildup provenance (mod rows) | None returned | None today |
| Flasks off | Rejected (empty item text) | Yes: `flasks_off_defences` |
| Per-weapon stats | Not supported (returns a Lua table ref) | Yes: workbench main/off-hand stats |
| Life / defence provenance | Yes: rows plus formula | Partial |
| Unknown query names | Fail silently (empty result) | n/a |

### Recommended actions (not done; repo untouched)
1. **Replace the sample build** (`js/sample-build.js`, and its baked `tests/fixtures/go-deeper/*`) with a real export: real node IDs and bases that exist in PoB2. Today the Workbench advertises a level 94 Invoker while calculating a 2-node character with 3 empty armour slots, unmet attributes and −3% cold resistance. Every test anchored to it measures that degenerate character.
2. **Add an import-loss warning.** Neither engine warns when nodes or items are dropped, and a grep found no detection in `js/` or `worker/`. After calc, compare the decoded XML's node count and item slots with `build.spec.allocNodes` and the equipped slots, and show "N passives / M items not recognised by PoB2 at <pin>". Real player codes from a newer patch will hit this.
3. **DOC3 and DOC4 can run as written.** Their results describe the stripped B0, which is still valid for the invariant checks (INV1/INV2/N2 ratios) and the preset matrix, but not for any "is this build good" reading.

## 7. DOC4 answers: review (2026-12-06)

All DOC4 results are on the stripped b0 (2 nodes, no Body/Gloves/Boots). Treat the rankings as tool-behaviour evidence only, not build advice.

### Facts
- **R1 supports:** ranked by FullDPS; `group_index` counts from 1 and matches the load. Every candidate is scored as a **hypothetical 6th support** (warning: "5/5 support sockets filled"), not as a legal swap. Use `best_swap` for real advice. Three current supports measure 0% (Branching Fissures II, Magnified Area II, Culmination II). R4 gem ablation agrees.
- **R2 stat weights:** each modifier is probed on a blank item, so the weights are **relative to an empty slot, not to the current build** (Helmet +12 Str/Dex: +148.55 vs blank, +248.54 on the real helmet). 10/10 explicit probes reproduce. `add_mod_lines` **without `edit_slot` is silently ignored (Δ 0)**. This also invalidates **DOC3 INV1** (the "100% more Damage" linearity check) as written: rerun it with `edit_slot`.
- **R3 nodes:** what_if reproduces the #1 path exactly (Δ 899.5495593). The TotalEHP ranking returns no candidates even though the path nodes add EHP: it ranks notables only.
- **I1 item:** eval_item and what_if give identical FullDPS/TotalEHP deltas. eval_item doesn't return the per-type elemental max hits or attributes, and sets `is_brick: true` whenever any resist is uncapped, even when EHP goes up.
- **M2:** every Workbench boss-matrix threshold is **HEURISTIC**. poe2brain's hc_audit constants (12000 phys/chaos, 2000 Life, 6000 warning) are unsourced too. The one match (Pinnacle phys 12000) is two heuristics agreeing, not a source.

### Corrections to DOC4's M1 verdicts (PoB2 source at `5b1fd93`)
| Fact | DOC4 verdict | Source check | Corrected verdict |
|---|---|---|---|
| keystone_eldritch_battery: mana cost ×2 | CONTRADICTED-BY-CALC | Tree 0_5 keystone stats: "Convert 100% of maximum Energy Shield to maximum Mana" plus "Mana Costs are Doubled". The latter parses to `ManaCost MORE 100` (`Data/ModCache.lua:8549`). | **Test artifact.** PoB2 models the doubling. Adding "Eldritch Battery" as an amulet line, and then reading the summary `mana_cost`, doesn't show it. Retest with the keystone node allocated, reading the skill's ManaCost breakdown. |
| light_stun_vs_heavy_stun: physical ×1.5, melee ×1.5 | UNTESTED; note claims "no player melee multiplier" | `CalcSetup.lua:998-999`: `PhysicalHeavyStunBuildup MORE 50` and `EnemyHeavyStunBuildup MORE 50` (Melee flag); player constants are 50/50 (`Data/Misc.lua:189-190`). | **CONFIRMED-BY-SOURCE.** DOC4's note is wrong. Its phys-vs-lightning ratio test (1.18) mixed in damage changes, so it isn't a valid test. |

Final M1 tally after the corrections: **11 confirmed (10 by calc, 1 by source), 0 contradicted, 8 untested.**

### What this means for the Workbench (interpretation)
- The Workbench's support ranker, stat weights and item test should state their baseline ("hypothetical extra socket" vs "legal swap"; "vs empty slot" vs "vs your current item"). poe2brain's numbers differ by about 40–70% depending on that choice alone.
- The boss matrix needs either a "heuristic" label in the UI or real sourced numbers. No source exists in poe2brain or in PoB2.
- Every DOC4 number has to be rerun on the DOC1b fixtures before it can serve as a cross-check.

## 8. DOC1b + DOC5 answers: review (2026-12-06)

### Fixture verdicts (facts, DOC1b)
| ID | New label | Verdict | Covers |
|---|---|---|---|
| B1 | Lightning bow attack (Lightning Arrow) | KEEP-RELABEL | Attack DPS, low-EHP / uncapped resists |
| B2 | Cold bow attack (Ice Shot) | KEEP | Freeze (20.95), boss-condition mods |
| B3 | Chaos spell (Ember Fusillade via Cast on Dodge), 97.7% chaos | KEEP-RELABEL | Trigger skill, conversion |
| B4 | Pin (Thrashing Vines via Cast on Crit) | KEEP | Pin (Bone Chains + Pin and Run), phys→Freeze item mod |
| B5 | Lightning spell (Spark) | KEEP | Spell hit split |
| B6 | Minion (Skeletal Sniper) | KEEP | Minion DPS only |

- All six load whole: 0 items lost. Loaded node counts are 0–4 **above** raw, never below.
- Every build has FullDPS 0 because no group sets includeInFullDPS, so CombinedDPS is the comparison key.
- 5 of 6 builds warn that the same skill is both item-granted and a standalone group, with both enabled. B1 and B4 have Spirit over-reserved.

### Check results (DOC5)
| Check | Result | Verdict |
|---|---|---|
| Q2 linearity (×2 damage) | 2.0000–2.0054 on every build and buildup | CONFIRMED |
| Q3 level ratios | 9061.6–9062.5 vs 9060.3; 32.412 vs 32.41 | CONFIRMED (0.02%) |
| Q3 Uber/Pinnacle | 0.300 on both builds | CONFIRMED |
| Q3 None/Pinnacle | B4 56.280 ✔; B2 53.37 (stun) / 53.75 (freeze) ✘ | EXPLAINED, not a bug (see below) |
| Q4 delirium | 0.84 / 0.52 / 0.20 exact | CONFIRMED |
| Q5 resistancePenalty | CombinedDPS unchanged on all six; resists move only on uncapped B1/B4 | CONFIRMED |
| Q6 damage-type rules | 0 violations; Electrocute 0 everywhere, with no source in any build | CONFIRMED (negative case only) |
| Q8 Eldritch Battery | ManaCost 127 → 255; `ManaCost MORE 100 (Eldritch Battery #57513)` row present | CONFIRMED. Overturns the DOC4 "contradicted" result |
| Q1 spell block | No fixture has block | UNTESTED |
| Q7 minion | Only minion_skill_dps; no Minion.* breakdown | TOOL LIMIT |
| Q9 support swaps | Ranked lists returned | MEASURED, but suspect (see below) |

### Interpretation
- **B2 None/Pinnacle gap.** Setting a boss tier does more than raise poise:
  - Any boss tier adds `Condition:RareOrUnique` and `CurseEffectOnSelf` / `ExposureEffectOnSelf` MORE −50 (`ConfigOptions.lua:2018-2020`). "None" adds neither.
  - B2 is a Deadeye with Freezing Mark and Herald of Ice, so its damage changes with the tier on top of the poise change. B4 has no such interactions and lands at exactly 56.280.
  - So the engine's poise scaling is correct. The 56.28 expectation only holds for a build with no curse, exposure or rare/unique conditions.
  - One-call confirm: B2 CombinedDPS at None vs Pinnacle should differ by about 5%.
- **Q9 is skewed by Fork and Pierce.**
  - On B1, Minion Pact II, Rageforged I and Rageforged II all give exactly +35.4039%. None of them can help a bow attack, so +35.4% is simply the gain from removing Fork.
  - The real gains are therefore Zerphi's Infamy at about +10.6% and Ferocity at about +2.6% on top of that baseline.
  - B5 shows the same pattern with Pierce III. The single-target calc gives utility supports (Fork, Pierce) no value, or a penalty, so `best_swap` will always name them as the gem to drop.
- **Node counts above raw** are benign (class start, ascendancy or jewel-added nodes). Only a count below raw means something was dropped.

### Recommended actions (Workbench)
1. Fixture set: adopt B1–B6 with the new labels, and replace the synthetic `js/sample-build.js` with one of them (B5 or B4).
2. Import warning: flag a node or item count **below** raw, plus a skill that is both item-granted and socketed. poe2brain's warning text is a good model.
3. Still missing fixtures (2):
   - a build with real block, ideally spell block from passives, for the only engine diff between the two PoB2 pins;
   - a real Electrocute build (a `*CanElectrocute` source).
4. Support ranker:
   - baseline each candidate against "slot emptied", not "current gem";
   - label utility supports (Fork, Pierce, Chain, area) as "not valued by single-target DPS".
5. Boss tier: the UI or docs should say that changing the tier also halves curse and exposure effect and turns on rare/unique conditions, not just raises poise.
6. Minion parity can't be checked through poe2brain (no breakdown). It needs our own engine run on B6.

### Overall tally (DOC1–DOC5)
- 17 confirmed (11 from DOC4 plus Q2, Q3, Q4, Q5, Q6 and Q8, with Q8 replacing the former EB contradiction).
- 0 engine contradictions.
- Open:
  - spell block (no fixture);
  - Electrocute positive case (no fixture);
  - minion internals (tool limit);
  - attack per-type split (tool limit: per-hand tables aren't serialised).
