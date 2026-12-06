# poe2brain cross-check: consolidated decision document

Date 2026-12-05. Workbench `main` @ `22a681b`, PoB2 pin `5b1fd93cb70fa032c8ad8643bf7cd9b8d55d55c1`. poe2brain 0.3.3, patch 0.5.5, PoB2 `97b8e1d340ec2a498ac15818885033a1c6370236`.

**Tags:** `MEASURED` calc result in an answers file · `SOURCE` code I read (file:line) · `CLAIM` poe2brain text, unchecked · `INFERENCE` my reasoning.
PoB2 SOURCE cites are from `wasm/pob2-data.tar.gz` (the pinned `5b1fd93` tree the Workbench ships), extracted to the scratchpad. I did **not** have the `97b8e1d` tree, so the pin diff is taken from your validation report (§2).

**Files used:** `00-validation-report`, `DOC1-answers`, `DOC1b-answers`, `DOC2-answers`, `DOC3-answers`, `DOC4-answers`, and the question docs DOC1, DOC1b, DOC2, DOC3, DOC4. All answer files are now present.
**Scope of the answers:** DOC2, DOC3 and DOC4 ran on b0 only. DOC1b ran on b1–b6 (load, export, core numbers, damage type, buildup, block, minion). DOC2–DOC4 have not been re-run on b1–b6, and the Workbench has not run any of b1–b6.
**Fixtures B1–B6:** per your instruction I did not decode the codes. Fixture facts come from the DOC1b question table and DOC1b answers only.

---

## 1. TL;DR

1. **Parity: PASS on B0, UNPROVEN everywhere else.** Every comparable B0 value matches (EHP, Life, ES, 5 max hits, 6 groups' DPS, FullDPS, per-skill DPS). Only one build ran on both engines, and the one place the engines differ (spell block) is not exercised by it.
2. **Replace the sample build.** `js/sample-build.js` has nodes `101…215` (115 consecutive IDs). poe2brain keeps 2 (`DOC3` header, `DOC2` header). `Expert Waxed Jacket`, `Expert Gauze Wraps` and `Expert Hunting Shoes` are not PoB2 bases: `src/Data/Bases` has `Waxed Jacket` / `Runeforged …` / `Runemastered …` and `Hunting Shoes` / `Runeforged …`, and zero `Expert …` bases (SOURCE). The saved stats equal poe2brain's stripped-calc output to all 14 digits (§2). **Real tree-`0_5` builds don't have this problem:** all six DOC1b builds load with 0 nodes and 0 items lost (loaded nodes ≥ raw by 0–4; MEASURED). The loss is specific to B0.
3. **Add an import-loss warning.** The Workbench counts raw `nodes=` entries as allocated (`js/pob2-decoder.js:519-540`). No code in `js/` or `worker/` checks for unresolved nodes or items. poe2brain emits `import_warnings: []` on a build that lost 113 nodes and 3 items (MEASURED). It *does* emit a warning for skills granted by an item and also socketed standalone (B1, B3–B6; DOC1b L1), which the Workbench has no equivalent of (grep). Since all six real builds are lossless, the warning will rarely fire, so build it as a cheap guard, not a headline feature.
4. **Invariants hold, with one exception.** INV2 (level × tier), N2 (delirium), E3 (resistancePenalty) and the tier ordering are all within 0.03% of the formula (MEASURED). **INV1 is off:** "100% more Damage" gave CombinedDPS ×2.0847, HeavyStun ×2.1234, FullDPS ×2.1530, while Freeze was ×2.0000 (§4). Don't ship a "doubling damage doubles buildup" test until that is explained.
5. **The Workbench already has most of what poe2brain lacks.** Per-skill FullDPS contributions, main/off-hand and minion stats, flasks-off defences and enemy poise (`worker/workbench.lua:208-229`, `worker/headless_calc.lua:182-334`, `js/app.js:1571-1590`). The gap is UI exposure, not engine work. poe2brain is better only on Life provenance, `ablate` (config/gem/item/node), the dewater audit and `hc_audit`.
6. **The boss-matrix thresholds have no source.** `js/pob2-boss-matrix.js:13-47` carries no citation. DOC4 M2 (MEASURED) classifies all 9 matrix numbers and 8 more `hc_audit` constants HEURISTIC. Only the 75% resist cap and a measured mana cost are sourced, and neither is a matrix number. Label them "rule of thumb" or replace them.
7. **Fixtures: B1–B6 are all usable; two need relabels, and two archetypes are still missing.** KEEP: B2 (cold bow, Freeze 20.954113222369), B4 (physical spell crit, Pin 3.3577455286923), B5 (lightning spell), B6 (minion). KEEP-RELABEL: B1 "Fire" is a lightning bow attack; B3 "Shock" is a **chaos spell** (97.7% chaos, Electrocute 0). Still missing: a real Electrocute build (Electrocute is 0 on all of b0–b6) and a spell build with passive block (BlockChance and SpellBlockChance are 0 on all six, B5 included), so the `97b8e1d` vs `5b1fd93` spell-block difference stays unmeasured.
8. **Optimizer rankings agree where comparable; magnitudes don't, because the operation differs.** On the 4 supports both engines scored, the order is identical (Lightning Penetration > Concentrated Area > Rapid Attacks II > Supercritical). poe2brain adds a hypothetical 6th support (+19.44% for Lightning Penetration). The Workbench replaces the gem at position 6 (+7.88%). Compare like with like before reading either number (§6). Also don't copy poe2brain's silent no-ops (`add_mod_lines` without `edit_slot`; unknown query names return empty).

---

## 2. Engine parity

Workbench values: `js/sample-build.js` saved `PlayerStat` rows (unrounded, baked at `5b1fd93`) and `tests/fixtures/go-deeper/sample-calc.json` (native LuaJIT `/api/calc` at `5b1fd93`, rounded to 2 dp). poe2brain values: DOC2 / DOC3. Build: **b0 only**. B1–B6 never ran on either engine.

| Metric | Build | Workbench | poe2brain | Match? | Note |
|---|---|---|---|---|---|
| FullDPS | b0 | 7701.8838128113 (sample-build.js:117) | 7701.8838128113 (DOC2 O1/O3) | **Exact** | |
| Falling Thunder FullDPS part | b0 | 3747.1278427697 (:119) | 3747.1278427697 (DOC2 O2 g2) | Exact | |
| Storm Wave part | b0 | 2871.5904783883 (:120) | 2871.5904783883 (O2 g1) | Exact | |
| Tempest Bell part | b0 | 1083.1654916532 (:121) | 1083.1654916532 (O2 g3) | Exact | |
| TotalEHP | b0 | 2224.7757511206 (:56) | 2224.7757511206 (O1) | Exact | |
| Life | b0 | 1385 (:68) | 1385.0 | Exact | |
| EnergyShield | b0 | 626 (:81) | 626.0 | Exact | |
| Phys / Fire / Cold / Lightning / Chaos max hit | b0 | 2011 / 3408 / 1952 / 2718 / 3538 (sample-calc.json) | same (O1) | Exact | |
| g1 TotalDPS / CombinedDPS / AvgDmg / Speed | b0 | 2871.59 / 2871.59 / 2363.45 / 1.215 | 2871.5904783883 / same / 2363.448953406 / 1.215 | Match at 2 dp | |
| g2 | b0 | 3747.13 / 3747.13 / 4283.41 / 0.875 | 3747.1278427697 / same / 4283.4108856536 / 0.8748 | Match at tool rounding | 0.875 is 3 dp of 0.8748 |
| g3 | b0 | 1083.17 / 1083.17 / 557.18 / 1.944 | 1083.1654916532 / same / 557.18389488334 / 1.944 | Match | |
| g4 Charged Staff | b0 | 0 / 0 / 0 / 1.62 | 0 / 0 / 0 / 1.62 | Match | |
| g5 Herald of Thunder | b0 | 0 / 0 / 107.55 / 0 | 0 / 0 / 107.5476 / 0 | Match | |
| g6 Quarterstaff Strike | b0 | 3907.06 / 3907.06 / 2411.77 / 1.62 | 3907.0615304762 / same / 2411.7663768371 / 1.62 | Match | |
| **g4 second active skill "Charged Shockwave"** | b0 | **370.06 combined, avg 228.43** (sample-calc.json `groups[4]`, `sub_count` 2) | **not reported** | **Coverage gap, not a value mismatch** | poe2brain's `skill_group` selects one active skill per group. It reported g4 as 0 and never reached the sub-skill. `includeInFullDPS` is false for g4, so FullDPS is unaffected |
| Enemy-config buildup (HeavyStun / Freeze / Electrocute / Pin) | b0 | **no recorded Workbench value** (`sample-calc.json` predates `stun_ailment`: key absent) | 0.017848557061559 / 0.00098642022661794 / 0 / 0 (DOC3 E-M saved) | **Not comparable yet** | Needs a fresh `/api/calc` run on B0 |
| Spell block / block max | b0 | not recorded | BlockChance 0, SpellBlockChance 0, SpellBlockChanceMax 50 (DOC2 H1/H2) | Not comparable | B0 has no block, so it cannot show the pin difference |
| Fixtures B1–B6 | b1–b6 | not run | see table above | **Not comparable yet** | Needs a Workbench `/api/calc` run on each code |

- **b1–b6 reference values (poe2brain only; Workbench never run).** Use these as the expected values for the first Workbench run. Source: DOC1b L3, MEASURED, `skill_group` = the build's main group.

| Build | CombinedDPS | TotalEHP | Life / ES | Phys / Fire / Cold / Lightning / Chaos max hit | Speed |
|---|---|---|---|---|---|
| B1 | 6912388.1632362 | 7580.8053450196 | 1628 / 110 | 3759 / 13212 / 13213 / 12204 / 3524 | 4.4226 |
| B2 | 2027574.4844095 | 43838.556679324 | 1537 / 8002 | 11314 / 37853 / 37853 / 37853 / 24613 | 2.5245 |
| B3 | 2364997.4819372 | 13600.054767134 | 1525 / 5654 | 6443 / 26910 / 26910 / 26910 / 4657 | 2.75 |
| B4 | 232702.47159732 | 134315.02926752 | 2850 / 7166 | 11159 / 31700 / 30819 / 29197 / 25040 | 2.74 |
| B5 | 587965.2569182 | 75162.960699829 | 1428 / 5161 | 6050 / 20054 / 20054 / 20054 / 12138 | 3.2857142857143 |
| B6 | 0 (player); minion 1023858.1203203 | 13286.292404599 | 1711 / 4309 | 5881 / 20690 / 20717 / 20690 / 13598 | 0 |

  FullDPS is 0 on all six (`includeInFullDPS` unset). Group-level values were identical across two poe2brain passes.
- **Per build:** b0 = PASS (all comparable values). b1–b6 = poe2brain values only (above); **no Workbench value exists**, so parity is UNPROVEN for them.
- **Overall:** engines agree wherever they were compared. This says nothing about builds with passive block, Electrocute, Pin, minions or non-Monk classes.
- **Trust:** I trust the equality because the saved stats are unrounded at 14 digits and match. I do not read it as the engine being right, because the build is stripped (TL;DR 2).
- **Pin diff (CLAIM from your report):** only `CalcDefence.lua` spell block differs. At `5b1fd93` the code is `SpellBlockChance = round(Sum BASE SpellBlockChance × (1+INC BlockChance) × More BlockChance)`, capped by `SpellBlockChanceMax = min(BaseSpellBlockChanceMax + SpellBlockChanceMax)` (SOURCE `src/Modules/CalcDefence.lua:1043,1055`). poe2brain's `97b8e1d` additionally adds passive `BlockChance` / `BlockChanceMax` (your report). I did not diff the two trees.

---

## 3. Fixture set

DOC1b (poe2brain `97b8e1d`, MEASURED, all values identical across two passes). All six load whole: 0 nodes and 0 items lost, main skill matches, and level / `mainSocketGroup` match the exported XML.

| ID | Label as given | Verdict | Archetype the calc shows | Class / Ascendancy | Lvl | Main grp | Main skill | Dominant damage | CombinedDPS | TotalEHP | Freeze / Electrocute / Pin / HeavyStun | Nodes raw → loaded | Items |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B1 | Fire | **KEEP-RELABEL** → lightning bow attack | Lightning Arrow, attack | Witch / Infernalist | 98 | 10 | Lightning Arrow | not supported for attacks | 6912388.1632362 | 7580.8053450196 | 1.7701291739159 / 0 / 0 / 9.550139465848 | 156 → 159 | 29 → 29 |
| B2 | Ice | **KEEP** | Ice Shot, cold attack, highest Freeze | Ranger / Deadeye | 98 | 11 | Ice Shot | not supported for attacks | 2027574.4844095 | 43838.556679324 | 20.954113222369 / 0 / 0 / 1.5522972990823 | 132 → 133 | 20 → 20 |
| B3 | Shock | **KEEP-RELABEL** → chaos spell | Ember Fusillade via Cast on Dodge | Mercenary / Gemling Legionnaire | 97 | 2 | Ember Fusillade | Chaos 97.73875207155773% | 2364997.4819372 | 13600.054767134 | 0.16646723113523 / 0 / 0 / 5.0141423516348 | 132 → 132 | 21 → 21 |
| B4 | Pin | **KEEP** | Thrashing Vines via Cast on Critical, physical spell crit | Witch / Blood Mage | 98 | 3 | Thrashing Vines | Physical 86.48862604882642% | 232702.47159732 | 134315.02926752 | 2.0650577027512 / 0 / 3.3577455286923 / 0.67301667682162 | 157 → 157 | 20 → 20 |
| B5 | Spell | **KEEP** (no block) | Spark, lightning spell | Sorceress / Stormweaver | 100 | 11 | Spark | Lightning 82.64185709323225% | 587965.2569182 | 75162.960699829 | 0.36461953453402 / 0 / 0 / 0.67723767204547 | 145 → 147 | 26 → 26 |
| B6 | Minion | **KEEP** | Skeletal Sniper minion; player skill 0 | Witch / Lich | 100 | 7 | Skeletal Sniper Minion | none (player all 0) | 0 (minion 1023858.1203203) | 13286.292404599 | 0 / 0 / 0 / 0 | 135 → 139 | 32 → 32 |

**Proof details**
- **B2:** Freeze > 0 as expected. Echoing Frost and Thin Ice notables allocated (named only, not ablated).
- **B3:** Electrocute 0, correct: no Electrocute text in gems, items or tree (poe2brain search). Hit: Fire 928, Cold 1392, Chaos 100278.2145, Lightning 0.
- **B4 Pin (poe2brain attribution, now SOURCE-verified here):** node 26563 **Bone Chains**, "Physical Spell Critical Hits build Pin" (`src/TreeData/0_5/tree.lua:70441,70451`), amplified by **Pin and Run**, "30% increased Pin Buildup" (`tree.lua:129898`). The parser rule is `ModParser.lua:3840`. poe2brain could not measure Pin removal by calc (`what_if` returns only DPS / EHP: removing node 26563 gave `effective_dps_delta` −8507.81, −3.66%), so the attribution rests on PoB2 data text, not a calc.
- **B4 Freeze 2.0650577027512 with no cold hit** (HitAverage Cold = 0): source is the item mod "Physical damage from Hits Contributes to Chill Magnitude and Freeze Buildup" (Vestige of Darkness, Runemastered Tenebrous Crown). SOURCE: `ModParser.lua:3948` sets `PhysicalCanFreeze`. See §4 INV3.
- **B5:** Spark grants no Electrocute. BlockChance 0, SpellBlockChance 0, SpellBlockChanceMax 50 (only the two base-50 rows). **B5 does not qualify as a block fixture.**
- **B6:** `minion_skill_dps` 1023858.1203203. `MinionDPS`, `Minion.TotalDPS`, `Minion.Life` and friends return nothing: **NOT SUPPORTED** in poe2brain. The Workbench has `output.minion` stats (`worker/workbench.lua:224`).
- **B1 / B2 per-type hit:** NOT SUPPORTED in poe2brain for attacks. `MainHand` returns an unserialised Lua table pointer (`"table: 0x7f3e0f514d40"`). The Workbench ships `main_hand` / `off_hand` stats (`worker/workbench.lua:228-229`), so the B1 relabel rests only on the skill name until a Workbench run confirms it.
- **Spirit over-reserved** on B1 (−95) and B4 (−169) (DOC1b L1 notes). Warning text for item-granted + standalone skills (Eternal Rage, Cast on Dodge, Cast on Critical ×2, Wolf Pack) is poe2brain's.

**Archetypes still missing**

| Missing | Why it matters |
|---|---|
| Real Electrocute build (Electrocute > 0) | Electrocute is 0 on all seven builds (b0–b6), so its formula path has no non-zero subject (§4) |
| Spell build with **passive** block (BlockChance > 0) | The only place the two PoB2 commits differ (`CalcDefence.lua` spell block). B1–B6 all have 0 (DOC1b L6) |
| Fire hit main skill | B1's label "Fire" is Lightning Arrow. No fire-damage fixture exists (B3 is mostly chaos) |
| Lightning hit that can Electrocute | B3 was meant to be this and is not |
| Non-Monk build with a melee attack | B1–B2 are bow attacks; all other attack coverage is the Monk |

**Selection rule for the missing builds (SOURCE).** Electrocute and Pin gate on a `*CanElectrocute` / `*CanPin` flag, not on damage type alone. `canDoAilment` returns true only for the ailment's default types or when `<Type>Can<Ailment>` / `Can<Ailment>` is set (`CalcOffence.lua:4999-5016`). `data.buildupTypes.Electrocute.ScalesFrom` is empty (`src/Modules/Data.lua:420-424`), `Freeze.ScalesFrom` = Cold (`:425-429`), `HeavyStun.ScalesFrom` starts with Physical (`:430-432`). B4 proves the Pin path (Bone Chains). Choose the Electrocute build by the support or mod that sets the flag, not by skill name (DOC1 F1: Electrocute, Pin I–III and Freeze are supports in the knowledge DB).

---

## 4. Invariants

All b0, `skill_group` 1, poe2brain, two identical runs each (DOC3). Expected values come from PoB2 formulas, not from a reference build.

### INV2: tier and level with mitigation pinned (SOURCE formula `CalcOffence.lua:5568-5588`)

| Check | Measured (HeavyStun / Freeze) | Expected | Off by |
|---|---|---|---|
| (a) Uber÷Pinnacle, L1 | 0.29999999999999616 / 0.3 | 0.3 | ~0 |
| (a) L60 | 0.2999999999999978 / 0.29999999999999805 | 0.3 | ~0 |
| (a) L85 | 0.2999999999999966 / 0.3000000000000064 | 0.3 | ~0 |
| (b) None÷Pinnacle, L1 | 56.266666666666154 / 56.266666666666595 | 56.28 | −0.0237% |
| (b) L60 | 56.27999046029117 / 56.27999046029079 | 56.28 | −0.0000% |
| (b) L85 | 56.27999705676761 / 56.27999705676884 | 56.28 | −0.0000% |
| (c) L1÷L85, None | 9060.333333333248 / 9060.333333333318 | 9060.3 | +0.0004% |
| (c) L1÷L85, Pinnacle | 9062.479857819906 / 9062.4798578201 | 9060.3 | **+0.0241%** |
| (c) L1÷L85, Uber | 9062.479857819893 / 9062.479857819908 | 9060.3 | +0.0241% |
| (c′) L60÷L85, None | 32.41235392320509 / 32.412353923204925 | 32.41 | +0.0073% |
| (c′) L60÷L85, Pinnacle | 32.41235772219879 / 32.412357722199545 | 32.41 | +0.0073% |
| (c′) L60÷L85, Uber | 32.41235772219893 / 32.41235772219865 | 32.41 | +0.0073% |

- **Over 1%: none.** The largest deviation is +0.0241%. It is the poise-threshold `floor` (INFERENCE, consistent with DOC3 notes).
- **Formula inputs (SOURCE):** `monsterPoiseThresholdTable` has 100 entries: L1 = 30, L60 = 8386, L85 = 271810 (`Misc.lua:14`; 271810÷30 = 9060.33, 271810÷8386 = 32.41). The Pinnacle tier adds PoiseThreshold MORE 500 and MORE 838 (`ConfigOptions.lua:2066-2067`), product 6 × 9.38 = 56.28. Uber has DamageTaken MORE −70 (`:2106`), so ×0.3.
- **FullDPS:** None = Pinnacle = 13881.837292762, Uber = 4164.5511878287 (= 0.3×). Level does not move DPS.
- **Electrocute and Pin were 0 in all 9 runs**, so those two formula paths have no ratio data.

### N2: delirium (expected from `ConfigOptions.lua:2142-2158`, DamageTaken MORE −16 / −48 / −80)

| Level | FullDPS ratio | HeavyStun ratio | Freeze ratio | Expected | Off by |
|---|---|---|---|---|---|
| 20% | 0.840000000000001 | 0.8400000000000247 | 0.8400000000000005 | 0.84 | <0.0001% |
| 60% | 0.5200000000000031 | 0.5200000000000068 | 0.5200000000000014 | 0.52 | <0.0001% |
| 100% | 0.20000000000000517 | 0.2 | 0.20000000000000204 | 0.2 | <0.0001% |

Pass. Delirium also lowers TotalEHP (2224.7757511206 → 2085.8537172734 → 1850.3926429561 → 1658.4013054358).

### E3: `resistancePenalty` (SOURCE `CalcSetup.lua:972-974`: player Fire/Cold/Lightning BASE, `or -60`)

| Value | Fire / Cold / Lightning res | Fire / Cold / Lightning max hit | TotalEHP | FullDPS |
|---|---|---|---|---|
| 0 | 75 / 57 / 75 | 7182 / 4372 / 7182 | 3572.51513019 | 7701.8838128113 |
| −60 (= saved, key absent) | 44 / −3 / 29 | 3408 / 1952 / 2718 | 2224.7757511206 | 7701.8838128113 |

- **FullDPS invariant holds.** Phys and Chaos max hit are unchanged.
- **Dewater does not touch it** (DOC3 A1).
- **Product consequence (INFERENCE):** a build imported with an old Act value shows inflated resists, EHP and max hits. At 0 vs −60 this build's EHP is +60.6%.

### INV1: buildup linearity — **FLAGGED, off by more than 1%**

`edit_slot: "Amulet"`, `add_mod_lines: ["100% more Damage"]`:

| Metric | Ratio modded ÷ base | Expected | Off by |
|---|---|---|---|
| Freeze | 2.000000000000021 | 2.0 | ~0 |
| CombinedDPS | 2.0847053579651855 | 2.0 | **+4.24%** |
| HeavyStun | 2.1234355629829027 | 2.0 | **+6.17%** |
| FullDPS | 2.153040752452114 | 2.0 | **+7.65%** (groups 2–3 also scale) |

- **Shock is ruled out:** the shock-off control gives the same ratios (CombinedDPS 2.084705357965192).
- **Observation:** the cold-only metric is exactly ×2, while the non-cold metrics are above ×2. `Freeze` reads cold damage only (`Data.lua:425-429`). `poiseAvg` is a crit-weighted sum over the damage types that can do the ailment (`CalcOffence.lua:5068-5100`).
- **Cause: unknown.** No tool output identifies it. Candidates (INFERENCE):
  - the `edit_slot` re-parse of a unique amulet changed other mods;
  - a non-linear term in the non-cold damage path.
- **Action:** do not encode ×2 for CombinedDPS or HeavyStun. Freeze-linearity is safe to assert. Follow-up prompt G2 settles it.

### INV3: damage-type rule violations (b0 from DOC3; b1–b6 from DOC1b L4/L5)

| Rule | Subject | Measured | Violation? |
|---|---|---|---|
| Freeze 0 when no cold hit | b0 (cold from ring's added cold) | Freeze 0.00098642022661794 | No |
| | B1 (added cold on 2 rings, 31–55) | 1.7701291739159 | No |
| | B2 (Ice Shot) | 20.954113222369 | No |
| | B3 / B5 (cold hit portion 1392 / 5999.7) | 0.16646723113523 / 0.36461953453402 | No |
| | **B4 (Cold HitAverage 0)** | **2.0650577027512** | **Rule as worded is violated; the rule is wrong, not the engine.** Source: an item mod makes physical damage contribute to Freeze buildup (`PhysicalCanFreeze`, `ModParser.lua:3948`) |
| | B6 (minion) | 0 | No |
| Electrocute 0 when no source | b0, B1–B6 | 0 on all seven | No violation, **but vacuous**: no build has a source, so the non-zero path is never exercised |
| Pin 0 when no source | b0, B1, B2, B3, B5, B6 | 0 | No |
| Pin > 0 with a source | B4 (Bone Chains) | 3.3577455286923 | No. First non-zero Pin subject |
| All four 0 for a non-hit main skill | B6 | 0 / 0 / 0 / 0 | No |

**Violations: none by engine behaviour.** The Freeze rule must be stated as: *Freeze > 0 only if a hit has cold damage or a `*CanFreeze` source is present* (`canDoAilment`, `CalcOffence.lua:4999-5016`). A test that asserts "Freeze = 0 when ColdHitAverage = 0" would fail on B4. Note that `calc_breakdown` matches query names by prefix (`ColdMin` returned `ColdMindOverMatter`), so use exact stat names in tests.

### N1 and the saved-config quirk

- `enemyDamageType` changed nothing under either the saved Pinnacle boss or `enemyIsBoss: None` (identical TotalEHP, all five values). SOURCE: with a boss selected, `enemyIsBoss` overwrites and disables `enemyDamageType` (`ConfigOptions.lua:2228-2232`). The `None` case is unexplained (DOC3 flags it as not proven).
- **Do not expose `enemyDamageType` as a preset on this evidence.**

---

## 5. Encounter presets

The Workbench's 10 presets (`js/go-deeper.js:22-37`) are exactly the DOC3 E-M maps (verified key by key). All measured on b0 at skill_group 1 (poe2brain, DOC3 E-M). Same runs on the Workbench worker: **not run**.

| Preset | set_config | FullDPS | CombinedDPS | TotalEHP | Fire / Lightning max hit | HeavyStun | Freeze |
|---|---|---|---|---|---|---|---|
| saved | `{}` | 7701.8838128113 | 2871.5904783883 | 2224.7757511206 | 3408 / 2718 | 0.017848557061559 | 0.00098642022661794 |
| None | enemyIsBoss None | 13757.040132784 | 5814.4538344667 | 2432.8911647425 | 3591 / 2832 | 1.6593056567103 | 0.098268221445274 |
| Boss | Boss | 10560.3805806 | 4182.3354448664 | 2369.2870215846 | 3591 / 2832 | 0.064387400400183 | 0.0036628203297244 |
| Pinnacle | Pinnacle | 7701.8838128113 | 2871.5904783883 | 2224.7757511206 | 3408 / 2718 | 0.017848557061559 | 0.00098642022661794 |
| Uber | Uber | 2436.1361639113 | 897.96410891271 | 2174.2914384787 | 3142 / 2546 | 0.0054873201776853 | 0.00029821199837366 |
| Pinnacle85 | Pinnacle + level 85 | 7305.3649174507 | 2756.3113302445 | 2204.4822244364 | 3408 / 2718 | 0.015201762312337 | 0.00085310594837603 |
| Unresisted | Pinnacle + 0 ele res | 12714.971412489 | 5435.1842430779 | 2224.7757511206 | 3408 / 2718 | 0.032909311597704 | 0.0019728404532359 |
| CappedRes | Pinnacle + 75 ele res | 5195.3400129724 | 1589.7935960435 | 2224.7757511206 | 3408 / 2718 | 0.010318179793487 | 0.00049321011330897 |
| HeavyStunned | conditionEnemyHeavyStunned | 7701.8838128113 | 2871.5904783883 | 2224.7757511206 | 3408 / 2718 | 0.017848557061559 | 0.00098642022661794 |
| ShockOff | conditionEnemyShocked false | 6418.2365106761 | 2392.9920653236 | 2224.7757511206 | 3408 / 2718 | 0.014873797551299 | 0.00082201685551495 |

**Reading it:**
- **Tiers:** FullDPS order None > Boss > Pinnacle (= saved, because `enemyIsBoss` is absent and PoB2 defaults to Pinnacle) > Uber.
- **Max hits** move only with the boss tier. Phys 2011, Cold 1952 and Chaos 3538 never move.
- **HeavyStunned** is a no-op on this build (nothing in it keys off the condition).
- **ShockOff** gives 0.8333333333333355× FullDPS.
- **Electrocute and Pin** are 0 in all 10 presets.
- **INFERENCE:** these deltas describe the stripped B0. The Workbench must compute them from each player's build, never from this table.

**poe2brain's own scenario matrix (E4) → ours** (`what_if include_scenario_matrix`; values rounded to 2 dp by the tool; it does not list its config keys, so the keys below come from its source per DOC3):

| poe2brain scenario | Keys it sets | Our closest | Difference |
|---|---|---|---|
| `as_configured` | none | saved / Pinnacle | none (7701.88) |
| `sustainable_pinnacle` | dewater: unsets conditionEnemyShocked, usePowerCharges, multiplierPowerCharges (FullDPS 5984.89; also in A1: 5984.8902616249) | no preset. Closest is Pinnacle + ShockOff (6418.2365106761) | also strips power charges. This is an audit view, not an enemy preset |
| `mapping_clear` | `enemyIsBoss: None`, `conditionKilledRecently: true`, `conditionCritRecently: true` | None (13757.04, identical) | the two condition keys add 0 on b0 |

poe2brain has no counterpart for Uber, Boss, Pinnacle85, Unresisted, CappedRes or HeavyStunned. It returns no CombinedDPS, max hits or buildup in the matrix. **Gap owner for a "sustainable" view: the Workbench has none** (`/autoconfig/*` plans conditions per profile, which is related but not the same). See action 9.

---

## 6. Optimizers and mechanics (DOC4)

DOC4 ran on **b0 only**, so every number is for the stripped B0 (2 of 115 nodes, empty Body Armour / Gloves / Boots). Both runs were identical except the order of tied stat weights and one swapped pair of modifier rows (DOC4 header). `b1–b6` are not covered.

### R1: support ranking (`pob_supports`, group_index 1 = Storm Wave, ranked by FullDPS, MEASURED)

| Rank | Normal: support | FullDPS Δ % | Dewater: support | FullDPS Δ % |
|---|---|---|---|---|
| 1 | Rakiata's Flow (lineage) | 66.570564474768 | Rakiata's Flow | 65.361191782279 |
| 2 | Zerphi's Infamy (lineage) | 20.023795801375 | Zerphi's Infamy | 19.980036982013 |
| 3 | Esh's Radiance (lineage) | 19.704168235397 | Esh's Radiance | 19.203635749006 |
| 4 | Lightning Penetration | 19.443585424206 | Lightning Penetration | 19.042572997562 |
| 5 | Concentrated Area | 11.969964292049 | Concentrated Area | 11.934994009107 |
| 6 | Poison II | 11.834712103397 | Rapid Attacks II | 9.2422819479206 |
| 7 | Poison III | 11.834712103397 | Bleed III | 8.5467909215296 |
| 8 | Inhibitor | 11.754563816258 | Bleed II | 8.5010841637453 |
| 9 | Bleed III | 11.736727526003 | Supercritical | 8.4250946963374 |
| 10 | Bleed II | 11.694106795356 | Bleed I | 8.4036067501832 |

- **Facts:** `group_index` is 1-based and equals the load's skill-group index (`active_skill_label` "Storm Wave"). `dps_before` = 7701.8838128113 (normal) and 5984.8902616249 (dewater), the FullDPS values from DOC2/DOC3. Order identical across runs. `total_valid` 246.
- **Caveat (verbatim warning):** "Active skill already has 5/5 support sockets filled (PoE2 6-link max); unreplaced candidates simulate a hypothetical extra socket. Pass --replace-slot / --replace-gem or --best-swap for legal 6-link replacements." Every candidate is a hypothetical 6th support, not a legal swap.
- **Current supports, each removed:** Lightning Attunement −6.89966803031%, Pinpoint Critical −1.3265498491639%, and 0.0% for Branching Fissures II, Magnified Area II and Culmination II. Those three are reported as "dead or unmodeled" by `ablate` (R4).

**Workbench cross-check (MEASURED in `tests/fixtures/go-deeper/ranking-check.json`, native Lua at `5b1fd93`, same B0 XML).** It *replaces* the gem at `position: 6` of group 1 and scores FullDPS from the baseline 7701.8838128113:

| Candidate | Workbench Δ (replace pos 6) | Workbench Δ % | poe2brain Δ % (add 6th, normal) | poe2brain Δ % (dewater) |
|---|---|---|---|---|
| Lightning Penetration | +606.6414 → 8308.5252065689 | +7.877 | +19.443585424206 | +19.042572997562 |
| Concentrated Area | +230.8398 → 7932.7237 | +2.997 | +11.969964292049 | +11.934994009107 |
| Rapid Attacks II | +53.6421 → 7755.5259 | +0.696 | not in top 10 | +9.2422819479206 |
| Supercritical | +8.7425 → 7710.6263 | +0.114 | not in top 10 | +8.4250946963374 |
| Elemental Armament II | −23.7278 → 7678.156 | −0.308 | not in top 10 | not in top 10 |

- **Order agrees** on all candidates both engines scored, against the dewater list (LP > CA > RA II > Supercritical; EA II last in the Workbench and absent from poe2brain's top 10).
- **Magnitudes do not agree, and should not.** The Workbench removes Lightning Attunement (worth −6.9%) when it replaces it. poe2brain keeps it and adds a hypothetical 6th. This is an operation difference, not an engine disagreement (INFERENCE). Not directly comparable until poe2brain runs `--replace-slot` / `best_swap` (follow-up G6).
- **Lineage:** the Workbench candidate list (241) includes Rakiata's Flow, Zerphi's Infamy and Esh's Radiance (verified in the fixture). poe2brain's `total_valid` is 246. The 5-candidate count difference is unexplained.

### R2: stat weights (`pob_stat_weights`, MEASURED)

- **Objectives:** `balanced`, `dps`/`FullDPS`, `ehp`/`TotalEHP` (verbatim error: `Unsupported objective '__invalid__' (expected 'balanced', 'dps'/'FullDPS', or 'ehp'/'TotalEHP').`). Other aliases (offence, defence, tank, hybrid …) come from poe2brain source and are CLAIM.
- **Method (from poe2brain, read from PoB2 `TradeQueryGenerator.lua` per DOC4):** each modifier is tested on a blank rare item that replaces the slot. `per_unit = (blank+mod − blank) / probe`, probe = `ceil((roll_max − roll_min) × 0.5 + roll_min)`. Weights are **blank-slot-relative**, not build-relative. DOC4 example: Helmet `+12 Str/Dex` is +148.55 FullDPS over a blank Kamasan Tiara but +248.54 when added to the current Gloom Visor, and removing the helmet costs −2200.04.
- **Counts:** Body Armour 29 / 3 / 27 modifiers (balanced / dps / ehp), Helmet 25 / 7 / 20, Amulet 35 / 15 / 25.
- **Top FullDPS weights (verification rows):** Amulet `+1 to Level of all Skills` 320.129 per +1 (measured 320.1294348); Amulet `+2 to Level of all Melee Skills` 574.896 (574.8956314); Body Armour `+12 Str/Dex` 248.544 (248.5401063); Helmet `+12 Str/Dex` 148.548 (148.5509138).
- **Verification:** 10 of 12 probe rows reproduce within the tool's 3-dp rounding when replayed as blank-item swaps. The two failing rows are the implicit `all Elemental Resistances` entries (roll range null, so the probe size is a guess; resist caps make the response non-linear). Body Armour: expected ΔEHP 217.88 vs measured 187.543481. Helmet: expected 112.61 vs measured 108.8526874.
- **The literal verify call in the question fails:** `what_if add_mod_lines` without `edit_slot` returns ΔDPS 0.0 / ΔEHP 0.0 every time (same silent no-op as DOC3 INV1). With `edit_slot`, the delta is vs the current item, a different number again (Helmet `+12 Str/Dex`: 248.54 / 30.51).
- **Compare with the Workbench:** the Workbench's `stat_weights` (`js/pob2-wasm-worker.js:571-657`) uses its own fixed `probes` list added to the saved build and returns `base_dps` / `base_ehp`. It is build-relative; poe2brain's is slot-blank-relative. I did not run the Workbench side on B0, so there is no numeric agreement figure. **Not comparable as designed.**

### R3: passive nodes (`suggest_nodes perPoint`, max_path_dist 5, MEASURED)

| Stat | # | Node | Name | Path length | Path Δ | Δ per point |
|---|---|---|---|---|---|---|
| FullDPS | 1 | 49220 | Flow Like Water | 5 | 899.54955925816 (11.679604381487%) | 179.90991185163 (2.3359208762975%) |
| FullDPS | 2 | 48198 | Step Like Mist | 5 | 123.85541541456 (1.608118460688%) | 24.771083082911 (0.32162369213759%) |
| TotalEHP | — | none returned (`count` 0) | | | | |

- **Verified:** `what_if alloc_node_ids` with the #1 path gives FullDPS 8601.4333720694, Δ 899.5495593 (matches `full_path_delta`); #2 gives 123.8554154 (matches). Allocating only node 49220 gives the same Δ, so `what_if` paths the travel nodes itself.
- **Limits:** only 2 notables were found within 5 points because B0's tree is the 2-node stripped tree. The TotalEHP ranking returns nothing even though the same paths raise TotalEHP by +37.8333999 and +43.93556118, so the EHP ranking appears to score notables only (INFERENCE). Not a statement about real builds.
- **Workbench side:** `passive_top_nodes` exists (`js/pob2-wasm-worker.js:668`). Not run on B0 here. No agreement figure.

### R4: ablation (`pob_ablate`, MEASURED)

| Kind | Biggest dependency | DPS % | EHP % | Notes |
|---|---|---|---|---|
| gem | Lightning Attunement (support) | −6.9 | 0.0 | Branching Fissures II, Magnified Area II, Culmination II: 0.0 ("dead or unmodeled") |
| item | Weapon 1: Tempest Spire | −100.0 | 0.0 | Largest EHP dependency: Helmet Gloom Visor −32.07 (DPS −28.56). Others: Ring 2 Kraken Loop −17.8 / −31.06, Ring 1 Blight Band −19.14 / −27.52, Belt Ingenuity −13.73 / −24.76, Amulet Sol Locket −20.52 / −2.08 (Spirit −59). Flask 1 and Jewel 2491: 0.0 |
| node | none | | | `0/0 evaluated`: "No ablation candidates found for kind='node'", because only 2 nodes survive |

Gem rows match R1's `current_support_impacts` (7701.8838128113 → 7170.4793976471, −6.89966803031%).

### I1: item test (Ruby Ring, Ring 1 on b0, MEASURED)

- **Base:** `inspect_base` Ruby Ring implicit `+(20-30)% to Fire Resistance`, so 25 is inside the range. `parse_item` accepted the text unchanged (no fix, no warning); 6 mods parsed with the expected values.
- **`eval_item` vs `what_if equip_items`:** identical `full_dps_after` 6875.0056441085 and `total_ehp_after` 2553.592791196.

| Stat | Before | After | Δ |
|---|---|---|---|
| FullDPS | 7701.8838128113 | 6875.0056441085 | −826.8781687028004 (−10.736050929869%) |
| TotalEHP | 2224.7757511206 | 2553.592791196 | +328.81704007543 (+14.779783531433%) |
| Life | 1385 | 1360 | −25 |
| Phys / Fire / Cold / Lightning / Chaos max hit | 2011 / 3408 / 1952 / 2718 / 3538 | 1986 / 7093 / 4138 / 2579 / 2118 | −25 / +3685 / +2186 / −139 / −1420 |
| Fire / Cold / Lightning / Chaos res | 44 / −3 / 29 / 52 | 75 / 55 / 26 / 21 | +31 / +58 / −3 / −31 |
| Str / Dex / Int | 7 / 51 / 35 | 7 / 76 / 35 | 0 / +25 / 0 |

- **Reading it:** the "loss" is mostly the replaced Blight Band (chaos res 52 → 21, life, DPS). Warnings: "Cold Resistance uncapped (55% < 75%)", "Lightning Resistance uncapped (26% < 75%)", and `what_if`: "Unmet Attribute requirements after mutation (Str 7/15, Dex 76/157, Int 35/107)."
- **poe2brain quirks:** `eval_item` returns only aggregate elemental max-hit Δ (627.0), not per-type max hits or attributes, and flags `is_brick: true` while EHP rises 14.78% (because `uncaps_resists` is true). Use `what_if` for the full table.
- **Workbench side:** `test_item` exists (`js/live-engine.js:456`, `pob2-wasm-worker.js:1161`, with Str/Dex/Int shortage warnings at `:1085-1091`). Not run on this item here, so no agreement figure.

### M1: mechanics register (17 topics → 19 facts, MEASURED verdicts; fact text is CLAIM)

| Slug | Verdict | Evidence |
|---|---|---|
| passive_block_cap_50_and_active_block | CONFIRMED-BY-CALC (50% base, 90% hard cap); 210° arc UNTESTED | `BaseBlockChanceMax` BASE 50; `+60% to maximum Block chance` → 90 (110 clamped). SOURCE: `BlockChanceCap = 90` (`src/Modules/Data.lua:253`) |
| shock_chill_freeze_electrocute_thresholds | CONFIRMED-BY-CALC (0.5 × max Life threshold, 20% base shock); chill range UNTESTED | AilmentThreshold 693 vs 0.5 × 1385 = 692.5. Shock off: 6418.2365106761 / 7701.8838128113 = 1.2 |
| ignite_flammability_system | CONFIRMED-BY-CALC (4 s duration); 0.20 × hit UNTESTED | IgniteDuration 4, IgniteDPS 95.205930310813 on a scratch edit |
| armour_formula_and_before_resistances | CONFIRMED-BY-CALC | Predicted 2106.467870 / 2425.545862 vs PoB2 2106 / 2425 at armour 1000 / 5000. SOURCE: `ArmourRatio = 10` (`Data.lua:261`). 90% cap not reached |
| evasion_spells_and_acrobatics | CONFIRMED-BY-CALC (consistent, not reproduced) | Evade 10.0% at 1007, 35.0% at 5007: fits one enemy accuracy in [2098.1, 2195.0]; accuracy not exposed |
| deflection_0_5_formula | CONFIRMED-BY-CALC (consistent) | Deflect 8.0% at +1000, 33.0% at +5000; with the evasion points all four fit one accuracy in [2098.1, 2169.2]. SOURCE: `BasePercentDamageDeflected = 40` (`Misc.lua:112`) |
| energy_shield_chaos_2x_and_bleed_poison_bypass | CONFIRMED-BY-CALC (2× ES vs chaos); bypass UNTESTED | 3538 = (1385 + 626/2) / 0.48 = 3537.5; without 2× it would be 4189.58 |
| keystone_chaos_inoculation | CONFIRMED-BY-CALC (Life 1, chaos immune); bleed immunity UNTESTED | life 1.0, chaos_immune true, chaos_max_hit 0.0, TotalEHP 808.93736805067 |
| base_crit_damage_bonus_100 | CONFIRMED-BY-CALC (base 100) | 1 + (1.00 + 0.26) × 0.70 = 1.882. SOURCE: `base_critical_hit_damage_bonus = 100` (`Misc.lua:160`). (1 + Inc) not exercised (Inc = 0) |
| spirit_reservation_and_weapon_sets | CONFIRMED-BY-CALC (sum, no increase) | 44 + 15 + 40 + 30 + 30 = 159; weapon-set split UNTESTED |
| **keystone_eldritch_battery** | **CONTRADICTED-BY-CALC** (mana cost ×2) | ES 626 → 0, Mana 500 → 1157, `mana_cost` 151 → 151. The claim "Doubles all Skill Mana Costs" is false in PoB2. SOURCE: `CalcOffence.lua:2396` handles it as ES added to the mana pool, with no doubling (read by grep, not a full trace) |
| light_stun_vs_heavy_stun_mechanics | **UNTESTED by poe2brain (inconclusive); CONFIRMED by SOURCE here** (physical ×1.5, melee ×1.5) | See below |
| meta_gems_energy_mechanics, atlas_masters_and_pinnacles_0_5, quality_multiplicative_more, armour_and_shield_movement_speed_penalties, keystone_glancing_blows, grim_feast_minion_revival_rework, leech_one_second_and_40k_hit_cap | UNTESTED | No tool exposes the input (Energy, per-weapon damage, sprint, leech cap, minions) or b0 has no subject. The `pin` topic returned the unrelated Atlas fact, so the DB has **no Pin fact** |

Totals: 10 CONFIRMED-BY-CALC, 1 CONTRADICTED, 8 UNTESTED (19 facts). Every verdict ran twice with identical results.

**The stun-multiplier fact (SOURCE, resolves poe2brain's inconclusive test).** Player constants at the pin: `physical_hit_damage_stun_multiplier_+%_final_from_ot = 50` and `melee_hit_damage_stun_multiplier_+%_final_from_ot = 50` (`src/Data/Misc.lua:189-190`; the monster values 33 / 100 are at `:262-263`). `CalcSetup.lua:998-999` adds both: `PhysicalHeavyStunBuildup` MORE and `EnemyHeavyStunBuildup` MORE with `ModFlag.Melee`. So the fact's "physical ×1.5 and melee ×1.5 (2.25× combined)" holds at `5b1fd93`. **poe2brain's own note says the PoB2 source has "no player melee stun multiplier" (CalcSetup L998 only). At our pin that is wrong:** `:999` is the melee one. The registry's `PhysMeleeStunMult = 2.25` claim stays CLAIM until a calc isolates it. poe2brain could not, because `<T>HitAverage` returns nothing.

**Register quality (INFERENCE):** source_refs cite "PoB2 v0.23.1" or "RePoE keywords" with no commit SHA, and none cite a line at `97b8e1d`. Treat poe2brain's `poe2_live_rule` text as CLAIM unless a calc confirms it. The Workbench ships none of these claims (no hits for Eldritch Battery, Glancing Blows, Grim Feast or Chaos Inoculation in `js/` or `worker/`), so the contradicted EB fact needs no fix here.

### M2: boss-matrix thresholds (MEASURED by DOC4; all HEURISTIC)

`hc_audit` on b0 uses its own constants; none carries a source except the label "HC Arbiter/Xesht slam benchmark" (a label, not a citation). `search_knowledge` for "T15 map boss", "Pinnacle" and "Uber Pinnacle" returned no max-hit number (only the culling thresholds 35/20/10/5% and boss names).

| Number | Where | Class |
|---|---|---|
| 8000 / 20000 / 12000 | Workbench T15 map boss Phys / Ele / Chaos (`js/pob2-boss-matrix.js:13-47`) | **HEURISTIC** |
| 12000 / 32000 / 18000 | Workbench Pinnacle Phys / Ele / Chaos | **HEURISTIC** (Phys 12000 equals `hc_audit`'s 12000, but both are unsourced) |
| 16500 / 45000 / 26000 | Workbench Uber Phys / Ele / Chaos | **HEURISTIC** |
| 12000 (phys), 12000 (chaos), 2000 (Life), 6000 (warning) | `hc_audit` | HEURISTIC |
| 8000 (phys critical), 7500 (chaos critical), 10000 (low chaos mitigation), 1600 (bleed critical) | `hc_audit` source, per DOC4 (CLAIM: not from tool output) | HEURISTIC |
| 75 | elemental resist cap | **SOURCED** (PoB2 calc: resist + `missing_*_resist` = 44+31, −3+78, 29+46) |
| 183.465 | mana per second cost | **SOURCED** (PoB2 output `mana_per_second_cost`; a measured value, not a constant) |

**Result:** 0 of the 9 Workbench matrix numbers are SOURCED. What *is* sourced, and already used by the Workbench, is the PoB2 enemy modifiers (poise MORE 500/838 `ConfigOptions.lua:2066-2067`; Uber DamageTaken −70 `:2106`). Those are not these thresholds.

---

## 7. Capability matrix

| Capability | Workbench (where) | poe2brain (tool) | Gap owner |
|---|---|---|---|
| Full PoB output table | `/api/workbench` baseline returns `stats(out)` with no key filter (`worker/workbench.lua:206-231`, per your report); UI shows a subset | `poe2_pob_stats full=true`: 82 keys, a curated summary (DOC2 O1) | **Workbench UI** |
| Per-skill FullDPS contributions | `workbench.lua:208-224`; `js/workbench.js:128-137` | None (DOC2 O3: NOT SUPPORTED; sum of groups 1–3 reproduces FullDPS) | poe2brain |
| Per-group DPS | `headless_calc.lua` `groups[]` (7 rows on b0 incl. sub-skill) | `calc_breakdown skill_group` (6 rows; one skill per group) | poe2brain (sub-skills) |
| Per-group buildup | `stun_ailment` per group (`headless_calc.lua:247`) | `calc_breakdown <X>BuildupAvg` (values only; no modifier rows) | none |
| Enemy poise threshold | `enemy_poise` (`headless_calc.lua:334`) | NOT SUPPORTED (DOC2 S4) | poe2brain |
| Flasks-off defences | `flasks_off_defences` (`js/app.js:1571-1590`) | NOT SUPPORTED (DOC2 O5: `what_if` rejects empty `equip_items`: "Item text cannot be empty.") | poe2brain |
| Main/off-hand stats | `workbench.lua:228-229` | NOT SUPPORTED (DOC2 O5: Lua table ref) | poe2brain |
| Minion stats | `workbench.lua:224`; `js/workbench.js:163` | `minion_skill_dps` 1023858.1203203 on B6 only; `MinionDPS` / `Minion.*` / minion life NOT SUPPORTED (DOC1b L7) | poe2brain. Workbench side not run on B6 |
| Per-type hit damage, **attacks** | `main_hand` / `off_hand` (`workbench.lua:228-229`); not run on B1/B2 | NOT SUPPORTED (`MainHand` returns a Lua table pointer; DOC1b L4). Spells work via `<T>HitAverage` | poe2brain |
| Per-type hit damage, spells | not seen in UI | `<T>HitAverage` / `Min` / `Max` (B3–B5; DOC1b L4) | Workbench UI |
| Import warnings for duplicate granted skills | none (grep) | `import_warnings` text for item-granted + standalone skills (B1, B3–B6) | Workbench |
| Modifier provenance ("why is my number this") | **None found.** No breakdown call in `js/` or `worker/` | `calc_breakdown` modifier rows + formula text, e.g. Life: 8 rows, 1319 × 1.05 = 1385 (DOC2 O4) | **Workbench** |
| Dewater / sustainable audit | none (`autoconfig_engine.lua` plans per-condition decisions per profile) | `poe2_pob_audit apply_dewater`: unsets 3 inputs (DOC3 A1) | Workbench (action 9) |
| Ablation | none | `poe2_pob_ablate` config / gem / item / node | Workbench (optional) |
| Config-flip what-if | overrides on `/api/calc` (≤64 keys, `server.py:593` per your report) | `what_if set_config` | none |
| Unknown-input handling | n/a | silent: empty result or no-op (DOC2 S4, DOC3 INV1) | poe2brain (don't copy) |
| Import-loss detection | **None** (`pob2-decoder.js:519-540` counts raw nodes) | none (`import_warnings: []`, DOC2 O1) | **Both; Workbench first** |
| Spell block at the newer pin | `5b1fd93` code, no passive block in spell block | `97b8e1d` (your report) | unmeasured (action 4) |
| Block / spell block in UI | Block % shown (`js/app.js:536`); spell block not shown | `spell_block_chance`, `block_chance_max` in stats | Workbench UI |
| Boss max-hit thresholds | hard-coded, unsourced (`pob2-boss-matrix.js:13-47`) | `hc_audit` unsourced (DOC3 A1) | **Workbench** (cite or label) |
| Mechanics text | `js/levels.js` (none of the DOC4 claims appear in `js/` / `worker/`) | `explain_mechanic`: 19 facts, 10 calc-confirmed, 1 contradicted (Eldritch Battery ×2 mana cost), 8 untested; no commit SHA in source_refs; no Pin fact (DOC4 M1) | poe2brain (don't import its text unverified) |
| Support ranking | `support_ranker` WASM + `compare` replace-at-position (`ranking-check.json`) | `pob_supports`: hypothetical 6th support by default; `--replace-slot` / `best_swap` for legal swaps (DOC4 R1) | none. Operations differ |
| Stat weights | `stat_weights` build-relative probes (`pob2-wasm-worker.js:571`) | `pob_stat_weights`: blank-slot-relative, per modifier, with trade filter text (DOC4 R2) | none. Different definitions |
| Node suggestions | `passive_top_nodes` (`pob2-wasm-worker.js:668`) | `suggest_nodes perPoint`, verified by `what_if alloc_node_ids` (DOC4 R3) | none |
| Ablation (gem / item / node) | none | `pob_ablate` (DOC4 R4) | Workbench (optional) |
| Item test | `test_item` (`js/live-engine.js:456`) | `eval_item` + `what_if equip_items`; identical FullDPS / TotalEHP (DOC4 I1) | none |

---

## 8. Action list (ranked by player impact)

| # | Action | Why | Files to touch | How to verify | Size |
|---|---|---|---|---|---|
| 1 | **Import-loss warning (guard, not headline).** After load, compare raw `nodes=` and item counts with what the calc accepted. Show "N of M passive nodes and K items were not recognised; numbers are for a partial build". Also surface item-granted + standalone duplicate skills (poe2brain's warning in B1, B3–B6) | MEASURED: B0 loses 113 of 115 nodes and 3 of 12 items with zero warnings in both engines. SOURCE: the UI counts raw nodes as allocated (`pob2-decoder.js:519-540`). MEASURED (DOC1b L1): six real tree-`0_5` builds lose nothing (loaded nodes ≥ raw by 0–4), so it fires only on stale or placeholder codes. Lower priority than it looked before DOC1b | `worker/headless_calc.lua` (report accepted nodes/items), `worker/server.py`, `js/pob2-decoder.js`, `js/app.js`, `js/pob2-wasm-worker.js` | Unit test: B0 shows "2 of 115 nodes, 9 of 12 items" (poe2brain's figures). B1–B6 show no banner (allow ±4 nodes for class-start/ascendancy nodes) | M |
| 2 | **Replace the sample build** with a real PoB2 export at tree `0_5` whose nodes and items all resolve. Candidates already proven to load whole: B2 (cold bow), B5 (lightning spell), B4 (Blood Mage), B1. Prefer a different class from the Monk. Re-bake saved stats, `sample-calc.json` and `ranking-check.json` | MEASURED + SOURCE: placeholder nodes `101–215` and non-existent `Expert …` bases. Every number in the demo, the tests and this cross-check describes a stripped character. DOC1b shows real builds load fine | `js/sample-build.js`, `tests/fixtures/go-deeper/*.json`, `tests/e2e/wasm-worker.test.cjs`, `tests/fixtures/README.md` | Load: allocated ≈ raw, no empty slots, `import_warnings` empty; action 1's banner stays silent | M |
| 3 | **Fixture corpus + invariant tests.** Add B1–B6 (all KEEP / KEEP-RELABEL) to `tests/fixtures/corpus/` with the correct labels: B1 lightning bow attack, B2 cold bow attack, B3 chaos spell, B4 physical spell crit + Pin, B5 lightning spell, B6 minion. Extend `test_stun_invariants.py` / `test_workbench.py` with: (a) tier ratio 0.3, (b) 56.28, (c) level ratios, delirium ×0.84/0.52/0.20, `resistancePenalty` FullDPS invariance, Freeze-linear. **State the Freeze rule as "cold hit or a `*CanFreeze` source"**, not "no cold → 0" (B4 has Freeze 2.0650577027512 with Cold HitAverage 0). Add Pin > 0 on B4 and all-zero on B6 | MEASURED: tier/level/delirium pass at ≤0.03% on b0; DOC1b gives six varied subjects. Electrocute still has no non-zero subject. Today's corpus is 5 codes, one Invoker Monk family (your report §2). Rule: validate by formula across varied builds | `tests/fixtures/corpus/`, `worker/test_stun_invariants.py`, `worker/test_workbench.py` | Tests pass on ≥5 distinct classes. A conditional invariant must have had a non-zero subject somewhere (Pin: B4 yes; Electrocute: none yet) | M |
| 4 | **H2 block check.** Obtain a passive-block + spell build (none of B0–B6 has any block: BlockChance and SpellBlockChance are 0 on all, DOC1b L6). Run on both pins: `BlockChance`, `SpellBlockChance`, `SpellBlockChanceMax` and their terms; recompute the old value from `97b8e1d` terms | Pin diff is spell block only (your report §2; SOURCE `CalcDefence.lua:1043,1055`). No fixture exercises it, so it is unmeasured. Wrong spell block moves EHP / max hits | fixture + `worker/test_workbench.py`; follow-up prompt G1 | Differences appear only on spell-block builds; EHP unchanged on block-free builds (B0, B1–B6: nothing to compare) | S (build supply is the blocker) |
| 5 | **Show more of the PoB output table players already receive.** Add an "All outputs" panel (searchable) and per-group buildup. Add spell block, deflection, block max, mana sustain, spirit, attribute-met (poe2brain's O1 key list is a shopping list) | SOURCE: `/api/workbench` returns the whole `mainOutput`; UI shows a subset. No engine work | `js/workbench.js`, `js/app.js`, `js/levels.js` | Every stat in poe2brain's 82-key O1 list is reachable in the UI, with the same values as O1 on B0 | M |
| 6 | **Modifier provenance ("why is my number this").** Surface source rows and the formula line for Life, max hits and DPS, as poe2brain does for Life (8 rows + `1319 (base) × 1.05 = 1385`) | MEASURED (DOC2 O4): the only place poe2brain beats us. No equivalent in repo | `worker/workbench.lua` (return breakdown tables), `js/workbench.js` | Life rows sum to the base: 1144 + 84 + 57 + 20 + 14 = 1319, ×1.05 = 1385 | M |
| 7 | **Cite or label the boss-matrix thresholds.** Replace "T15 / Pinnacle / Uber" max-hit numbers with a visible "rule of thumb, not game data" label. Move to PoB2-derived values only where available (poise/damage-taken mods are SOURCE) | MEASURED (DOC4 M2): 0 of 9 matrix numbers sourced; `hc_audit` constants unsourced too. `js/pob2-boss-matrix.js:13-47` has no citation | `js/pob2-boss-matrix.js`, `js/app.js` | The label is shown on every verdict that uses a threshold. Re-classify if a source is found | S |
| 8 | **Resistance-penalty awareness.** Read `resistancePenalty` from the XML; show "your resists assume −60 (default) / saved Act N". Warn if the saved value ≠ −60 on a level ≥ 65 build | MEASURED (E3): changing it moves EHP +60.6% on b0 and leaves FullDPS unchanged. SOURCE `CalcSetup.lua:972-974` | `js/pob2-decoder.js`, `js/app.js` | b0 with 0 vs −60: EHP 3572.51513019 vs 2224.7757511206, FullDPS identical | S |
| 9 | **"Sustainable" damage view.** Show which saved config inputs carry the damage and what DPS is without them (shock −16.67%, power charges −6.75% on b0) | MEASURED (A2, A1): 2 of 11 keys matter; dewater gives 5984.8902616249 vs 7701.8838128113. `autoconfig_engine.lua` plans conditions but does not show an ablation | `worker/autoconfig_engine.lua`, `js/autoconfig-ui.js` | A single `set_config` flip reproduces each delta | M |
| 10 | **Sub-skill rows.** Keep the Workbench's per-active-skill rows (Charged Shockwave 370.06) and label them. Do not follow poe2brain's one-skill-per-group | Coverage gap: poe2brain never reached the sub-skill (§2) | `worker/headless_calc.lua` (already done), UI | The 7 rows on B0 remain | S |
| 11 | **Guard against silent no-ops** in our own what-if overlay: reject unknown override keys and unknown query names | poe2brain returns empty or no-op on both (DOC2 S4, DOC3 INV1) | `worker/server.py:593`, `worker/workbench_request.py` | A bogus key returns an error | S |
| 12 | **Resolve the INV1 anomaly** before adding any "×2" test | MEASURED: ratios 2.08–2.15 vs expected 2.0 (§4) | tests only, after G2 | G2 results | S |
| 13 | **Compare support rankings like for like.** Keep the Workbench's replace-at-position scoring and show the removed gem's contribution. Do not adopt poe2brain's default "extra 6th socket" numbers | MEASURED: same order on the 4 shared picks, magnitudes differ (+7.88% vs +19.44% for Lightning Penetration) because poe2brain keeps the gem the Workbench replaces (§6) | `js/go-deeper.js`, `worker/workbench.lua` (`supportOptions`) | poe2brain `--replace-slot` / `best_swap` on B0 gives the same Δ as `ranking-check.json` (follow-up G6) | S |
| 14 | **Stat-weight wording.** If the Workbench ever shows per-modifier weights, state whether they are build-relative (ours) or blank-slot-relative (poe2brain's). Helmet `+12 Str/Dex` is 148.55 vs a blank and 248.54 on the current item | MEASURED (DOC4 R2) | `js/pob2-optimizer.js`, UI copy | Same modifier, same item: both definitions reproduce by `what_if` | S |
| 15 | **Add a Heavy Stun multiplier test from PoB2 source, not from the register.** Assert physical ×1.5 and melee ×1.5 via `CalcSetup.lua:998-999` constants | SOURCE (`Misc.lua:189-190`); poe2brain could not test it | `worker/test_stun_invariants.py` | Compare HeavyStun buildup for a physical melee hit vs a non-physical non-melee hit with the same pre-mitigation damage | S |
| 16 | **Per-type hit damage panel for spells and attacks.** poe2brain exposes it for spells only (`<T>HitAverage`: B3 chaos 97.7%, B4 physical 86.5%, B5 lightning 82.6%); the Workbench already carries `main_hand` / `off_hand` for attacks. Show the damage-type split so players can see what a label really means (B1 "Fire" = lightning, B3 "Shock" = chaos) | MEASURED (DOC1b L4) + SOURCE (`workbench.lua:228-229`) | `js/workbench.js`, `js/app.js` | Split sums to the hit; B3 shows chaos ≈ 97.7% | S |
---

## 9. Open questions / not yet run

| Item | What is unmeasured | What settles it |
|---|---|---|
| Workbench on B1–B6 | Whether the Workbench loads and calcs B1–B6 to the DOC1b values (§2 table) and shows no false import warning | Fresh `/api/calc` + `/api/workbench` run on each code; compare with §2 |
| B1 / B2 damage split | Per-type hit of the two attack builds (poe2brain: NOT SUPPORTED) | Workbench `main_hand` stats on B1 / B2 (action 16) |
| B4 Pin by calc | Pin attribution to Bone Chains is data text, not a calc | Workbench or poe2brain run with node 26563 removed, reading `PinBuildupAvg` (`what_if` only returns DPS / EHP) |
| Real Electrocute build | Electrocute > 0 formula path | User-supplied build with an Electrocute support or mod; DOC1b-style proof |
| DOC4 on B1–B6 | DOC4 ran on b0 only (stripped): rankings, weights, nodes, ablation and item test on real builds | Re-run DOC4 with `DOC1b-answers.md` attached (G7) |
| Workbench-side optimizer numbers | `stat_weights`, `passive_top_nodes`, `test_item` on B0 (only `ranking-check.json` for supports exists) | Fresh WASM / worker run on B0; compare with §6 |
| Legal support swaps in poe2brain | Whether replace-at-position matches the Workbench's Δ | G6 |
| Melee ×1.5 stun multiplier by calc | poe2brain could not isolate it (`<T>HitAverage` returns nothing) | Workbench `/api/workbench` hit outputs, action 15 |
| DOC2/DOC3 on B1–B6 | Per-group outputs, INV1 / INV2 / N2 / E3 on real builds; Pin ratios on B4 | Re-run DOC2 and DOC3 with `DOC1b-answers.md` attached (G8) |
| Workbench-side numbers | Workbench buildup values and the 10 presets on B0 (`sample-calc.json` predates `stun_ailment`) | Fresh `/api/calc` + `/api/workbench` run on the current worker; compare with §5 |
| Pin difference | `97b8e1d` vs `5b1fd93` spell block (DOC4 M1 confirmed only the 50% / 90% block caps on b0, not the spell-block formula) | A passive-block spell build (action 4); G1 |
| INV1 anomaly | Why non-cold buildup scales > ×2 | G2 |
| `97b8e1d` source | I did not have the tree | Fetch `97b8e1d`, diff `CalcDefence.lua` |
| Sample B (level 96) | Not run on either engine (`js/sample-build.js` second spec) | Same load check as B0 |
| Which nodes were dropped on B0 | Only the count (2 of 115) is known | G3 (b0 only now; B1–B6 lost nothing) |
| N1 under `enemyIsBoss: None` | Why `enemyDamageType` is inert | G4 on b1–b6 (real builds) |

---

## 10. Follow-up MCP prompt

Both are now present. Attach `DOC1b-answers.md` (it holds the six codes, in the manifest section). Use as a new chat. Paste the codes into the chat, or ask the user to attach DOC1b-answers.md.

````text
You are answering questions for the PoB2 Workbench project with the poe2brain MCP tools. Work through every question in this file, in order, and only these questions.

1. Tools only. Every answer comes from a tool call you make in this session. If no tool can answer, write NOT SUPPORTED and paste the exact error text. Never answer from memory.
2. Read-only and offline. No trade, price, market, crafting, filter, farming, OAuth or poe.ninja tools. Use poe2_pob_what_if with "apply": false unless a question says scratch. Never change b0-b6 after loading.
3. Verify: run each numeric call twice; results must be identical. Mark each answer MEASURED, CLAIM, NOT SUPPORTED or ERROR.
4. Report values unrounded with the slot and skill_group used, plus the exact tool name and JSON.
5. Write DOC5-answers.md in the same format as DOC1-DOC4 (run header, summary, one section per ID with Calls / Result / Answer / Verification / Status / Notes, machine-readable JSON) and send it back as a file. Chat text is one line.

Builds: b0 (the Workbench sample, code in DOC1) and b1-b6 from DOC1b-answers.md (use each build's main skill_group).

G1: Block, both pins. DOC1b L6 found BlockChance and SpellBlockChance = 0 on b0-b6, so no build qualifies. Run this only on a passive-block spell build the user supplies as b7 (load it with its main skill_group). Run calc_breakdown for SpellBlockChance, SpellBlockChanceMax, BlockChance and BlockChanceMax and report every modifier row (stat, type, value, source) and the output values. If no b7 is supplied, write NOT RUN.

G2: Linearity by damage type. On scratch (reloaded each time), for each of b1-b6 and for the main skill_group: apply poe2_pob_what_if edit_slot "Amulet" with add_mod_lines ["100% more Damage"], apply true. Report modded / base for CombinedDPS, HeavyStun, Freeze, Electrocute and Pin BuildupAvg. Then repeat with add_mod_lines ["100% more Cold Damage"], ["100% more Lightning Damage"], ["100% more Physical Damage"]. Also report whether the Amulet's other mods are unchanged after the edit (compare edited_item_text with the original item text from poe2_pob_export fmt xml). Explain any ratio that is not 2.0 +/- 1%.

G3: Dropped passives on b0. From poe2_pob_export fmt xml, count Spec nodes and items; report allocated_nodes and the item slots that loaded. List the node ids of the raw Spec that did not load, if any tool can show them (try poe2_pob_tree). Otherwise write NOT SUPPORTED. (b1-b6 already lost nothing in DOC1b L1.)

G4: Damage-type inertness. For each of b1-b6 with enemyIsBoss "None": set_config enemyDamageType in Average, Melee, Projectile, Spell, SpellProjectile. Report TotalEHP and the five MaximumHitTaken values for each. Say if any value differs.

G5: Sub-skills. For each build and group with more than one active skill (check poe2_pob_export fmt xml), say whether any poe2_pob_* tool reports the second active skill's DPS (for b0 group 4, the skill after Charged Staff). Quote the call and result, or write NOT SUPPORTED.

G6: Legal support swaps. For b0 and for each of b1-b6: poe2_pob_supports {"slot": "bN", "group_index": <main group>, "top_n": 10, "best_swap": true}, then the same with the main-group slot that holds Lightning Attunement (b0) given as the replace slot and the gem removed. Report rank | support gem | replaced gem | FullDPS change % | dps_before -> dps_after. For b0 also report the candidates Lightning Penetration, Concentrated Area, Rapid Attacks II, Supercritical and Elemental Armament II when each replaces the gem at socket position 6 of group 1. Say whether group_index and the replace slot are 1-based.

G7: Re-run DOC4 R1-R4, I1 and M1 on b1-b6 (DOC1b answers attached). Add one row per build to each table. For M1, test the facts that were UNTESTED on b0 where a build now has the subject (minions on b6, leech, meta gems on b3-b5).

G8: Re-run DOC2 (O1-O5, S2, H1) and DOC3 (E-M, E3, N2, INV1, INV2, INV3) on b1-b6. For INV3 state the Freeze rule as "cold hit or a CanFreeze source" and report, per build, which source it found. Also read B4 Pin with node 26563 removed on scratch (poe2_pob_what_if apply true, then poe2_pob_calc_breakdown PinBuildupAvg) so the Bone Chains attribution is measured, not read.
````

---

*No pushes, PRs or GitHub comments were made. The PoB2 tree extracted for SOURCE checks is in the session scratchpad, not the repo.*
