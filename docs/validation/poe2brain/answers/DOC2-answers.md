# DOC2 answers

## Run header
| Field | Value |
|---|---|
| Date (UTC) | 2026-12-05 |
| poe2brain version | 0.3.3 |
| Patch | 0.5.5 |
| pob2_commit (full SHA) | 97b8e1d340ec2a498ac15818885033a1c6370236 |
| pob2_commit_matches_pinned | true |
| Realm | international |
| Builds run | b0 only. `DOC1-answers.md` has no fixtures (B1–B6 were skipped because the user excluded poe.ninja), so b1–b6 were not run. |

> **Read this first: B0 does not survive the load intact on this engine.** The B0 code is tree version `0_1`. In the raw code the Spec has **115** nodes; after `poe2_pob_load` the exported XML (`poe2_pob_export fmt=xml`) has **2** (`allocated_nodes: 2`). The raw code has 12 items; the export has 9. Body Armour (Expert Waxed Jacket), Gloves (Expert Gauze Wraps) and Boots (Expert Hunting Shoes) are missing, so `empty_slots_summary` reads "Empty slots: Body Armour, Gloves, Boots". The engine emits no import warning for either loss. Every b0 number below describes this stripped character (FullDPS 7701.88, `attributes_met: false`), not the build the code was saved from. The Workbench (PoB2 `5b1fd93…`) may decode it differently.

Every call went to the poe2brain MCP server over stdio (`tools/call`) with the exact JSON shown. Each numeric call was made twice. All 64 distinct calls returned byte-identical results on both runs.

## Summary
| ID | Build(s) | Status | One-line answer |
|---|---|---|---|
| O1 | b0 | MEASURED | 82 keys returned; both runs identical. |
| O2 | b0 | MEASURED | The tool computes every group via `skill_group`; group 1 (main) matches O1 exactly. |
| O3 | b0 | MEASURED | FullDPS 7701.8838128113. No tool lists per-skill contributions (NOT SUPPORTED); FullDPS equals the sum of groups 1–3 TotalDPS. |
| S2 | b0 | MEASURED | All BuildupAvg queries accepted. Electrocute and Pin are 0 everywhere. The tool returns no modifier rows for any BuildupAvg. |
| S4 | b0 | NOT SUPPORTED | EnemyPoiseThreshold, HeavyStunThreshold and EnemyLevel match nothing. PoiseThreshold returns only one modifier row (BASE 693, "Base"), with no output value. |
| H1 | b0 | MEASURED | All requested defences reported. SpellBlockChanceMax 50 comes from calc_breakdown. |
| H2 | b0 | MEASURED | b0 BlockChance is 0 (not required); terms reported anyway: only BASE 50 caps, no chance terms. No B5. |
| O4 | b0 | MEASURED | Life: 8 modifier rows plus a formula. CombinedDPS: 0 modifier rows. PhysicalMaximumHitTaken: formula text only. |
| O5 | b0 | NOT SUPPORTED | 1 flasks off: NOT SUPPORTED (error). 2 switch group: supported. 3 minions: untestable (no minion build). 4 per-weapon: NOT SUPPORTED. |

## O1: Full output inventory
- **Calls:**
  - `poe2_pob_stats {"slot": "b0", "full": true}`
  - `poe2_pob_stats {"slot": "b0", "full": true}` (repeat)
- **Result:** b0, every key as returned (82 keys):

| Key | Value |
|---|---|
| class_name | Monk |
| ascendancy_name | Invoker |
| level | 94 |
| main_skill | Storm Wave |
| source_skill_group | 1 |
| source_main_skill | Storm Wave |
| skill_group_confirmed | false |
| skill_groups | {"1": "Storm Wave", "2": "Falling Thunder", "3": "Tempest Bell", "4": "Charged Staff", "5": "Herald of Thunder", "6": "Quarterstaff Strike"} |
| calculated_skill_group | 1 |
| weapon_set | 1 |
| item_tab_weapon_set | 1 |
| stats_source | pob2_calculation |
| full_dps | 7701.8838128113 |
| total_dps | 2871.5904783883 |
| combined_dps | 2871.5904783883 |
| effective_dps | 7701.8838128113 |
| effective_dps_source | full_dps |
| player_skill_dps | 2871.5904783883 |
| minion_skill_dps | null |
| total_ehp | 2224.7757511206 |
| life | 1385.0 |
| life_unreserved | 1385.0 |
| life_regen | 0.0 |
| energy_shield | 626.0 |
| es_recharge | 78.3 |
| mana | 500.0 |
| mana_unreserved | 500.0 |
| mana_regen | 20.0 |
| mana_cost | 151.0 |
| mana_per_second_cost | 183.465 |
| mana_net_sustain | -163.47 |
| mana_payable | true |
| mana_sustainable | false |
| spirit_calculated | true |
| spirit_total | 159 |
| spirit_reserved | 30 |
| spirit_unreserved | 129 |
| fire_resist | 44.0 |
| cold_resist | -3.0 |
| lightning_resist | 29.0 |
| missing_fire_resist | 31.0 |
| missing_cold_resist | 78.0 |
| missing_lightning_resist | 46.0 |
| chaos_resist | 52.0 |
| chaos_immune | false |
| phys_max_hit | 2011.0 |
| fire_max_hit | 3408.0 |
| cold_max_hit | 1952.0 |
| lightning_max_hit | 2718.0 |
| chaos_max_hit | 3538.0 |
| block_chance | 0.0 |
| effective_block_chance | 0.0 |
| block_chance_max | 50.0 |
| spell_block_chance | 0.0 |
| deflection_chance | 0.0 |
| deflect_chance | 0.0 |
| evade_chance | 0.0 |
| evasion | 7.0 |
| armour | 0.0 |
| physical_damage_reduction | 0.0 |
| str_total | 7 |
| dex_total | 51 |
| int_total | 35 |
| req_str | 15 |
| req_dex | 157 |
| req_int | 107 |
| attributes_met | false |
| movement_speed_mod | 1.0 |
| movement_speed_while_using_skill | 0.3 |
| item_rarity_pct | 0.0 |
| attack_cast_speed | 1.215 |
| crit_chance | 59.52 |
| crit_multiplier | 1.88 |
| allocated_nodes | 2 |
| active_skills | ["Storm Wave", "Falling Thunder", "Tempest Bell", "Charged Staff", "Herald of Thunder", "Quarterstaff Strike"] |
| keystones | [] |
| notables | [] |
| ascendancy_notables | [] |
| unresolved_equipment_slots | [] |
| import_warnings | [] |
| empty_slots_summary | Empty slots: Body Armour, Gloves, Boots (Weapon 2 occupied by 2H Quarterstaff) |
| slot | b0 |

- **Answer:** `poe2_pob_stats full=true` returns 82 keys for b0, listed above, zeros included.
- **Verification:** Ran twice; the two payloads were identical.
- **Status:** MEASURED
- **Notes:** `skill_group_confirmed: false` (the load passed no `skill_group`). `full: true` returned the same 82-key set as the `poe2_pob_load` payload (compared key by key), with no extra raw-PoB output keys. `stats_source: pob2_calculation`.

## O2: DPS per skill group
- **Calls:** for g in 1..6, for Q in TotalDPS, CombinedDPS, AverageDamage, Speed: `poe2_pob_calc_breakdown {"slot": "b0", "query": "<Q>", "skill_group": g}`, each made twice (48 calls).
- **Result:**

| Group | Active skill | TotalDPS | CombinedDPS | AverageDamage | Speed |
|---|---|---|---|---|---|
| 1 | Storm Wave | 2871.5904783883 | 2871.5904783883 | 2363.448953406 | 1.215 |
| 2 | Falling Thunder | 3747.1278427697 | 3747.1278427697 | 4283.4108856536 | 0.8748 |
| 3 | Tempest Bell | 1083.1654916532 | 1083.1654916532 | 557.18389488334 | 1.944 |
| 4 | Charged Staff | 0 | 0 | 0 | 1.62 |
| 5 | Herald of Thunder | 0 | 0 | 107.5476 | 0 |
| 6 | Quarterstaff Strike | 3907.0615304762 | 3907.0615304762 | 2411.7663768371 | 1.62 |

- **Answer:** `calc_breakdown` computes each group, not just the main one: `skill_group` switches the active skill for that query (`active_skill_name` changes to match). Groups 4 (Charged Staff) and 5 (Herald of Thunder) have TotalDPS 0.
- **Verification:** Group 1 (main) TotalDPS 2871.5904783883 equals O1 `total_dps`, CombinedDPS 2871.5904783883 equals O1 `combined_dps`, and Speed 1.215 equals O1 `attack_cast_speed`. O1 has no AverageDamage key. Both runs identical.
- **Status:** MEASURED
- **Notes:** The Speed query also returns these keys for every group: ActionSpeedMod 1, EffectiveMovementSpeedMod 1, MovementSpeedMod 1, WeaponSwapSpeed 0, WeaponSwapSpeedMod 1. Group 1 additionally returns MovementSpeedWhileUsingSkill 0.3 and MovementSpeedWhileUsingSkillPercent 30. TotalDPS formula lines for group 1: `2363.4 (average damage)`, `x 1.22 (attack rate)`, `= 2871.6`. Herald of Thunder has AverageDamage 107.5476 with Speed 0.

## O3: Full DPS and contributions
- **Calls:**
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "FullDPS"}`
  - the same call (repeat)
- **Result:**

| Field | Value |
|---|---|
| FullDPS | 7701.8838128113 |
| AverageDamage | 2363.448953406 |
| CombinedDPS | 2871.5904783883 |
| Speed | 1.215 |
| TotalDPS | 2871.5904783883 |
| modifiers | ColdDamage MORE −50 (Skill: Lightning Attunement); FireDamage MORE −50 (Skill: Lightning Attunement) |
| per-skill contributions | not returned |

- **Answer:** FullDPS = 7701.8838128113 (skill_group 1 context). No tool returns per-skill contributions (name, DPS, count), so that part is NOT SUPPORTED.
- **Verification:** FullDPS equals O1 `full_dps`. Cross-check on tool outputs: group 1 + 2 + 3 TotalDPS = 2871.5904783883 + 3747.1278427697 + 1083.1654916532 = 7701.8838128112, the same as FullDPS to the last printed digit. XML `includeInFullDPS` is true for groups 1–3, false for 4–5 and `nil` for 6 (6's 3907.0615304762 is not counted). Both runs identical.
- **Status:** MEASURED
- **Notes:** The matched outputs alongside FullDPS (AverageDamage, CombinedDPS, Speed, TotalDPS) are group 1's values, not an aggregate.

## S2: Poise buildup per skill group
- **Calls:** for g in 1..6, for X in HeavyStun, Freeze, Electrocute, Pin: `poe2_pob_calc_breakdown {"slot": "b0", "query": "<X>BuildupAvg", "skill_group": g}`, each made twice (48 calls).
- **Result:**

| Group | Skill | HeavyStunBuildupAvg | FreezeBuildupAvg | ElectrocuteBuildupAvg | PinBuildupAvg | Top 5 modifiers |
|---|---|---|---|---|---|---|
| 1 | Storm Wave | 0.017848557061559 | 0.00098642022661794 | 0 | 0 | none returned (`modifier_count_total: 0`) |
| 2 | Falling Thunder | 0.036425310931999 | 0 | 0 | 0 | none returned (`modifier_count_total: 0`) |
| 3 | Tempest Bell | 0.0054174458984912 | 0.00054825903645335 | 0 | 0 | none returned (`modifier_count_total: 0`) |
| 4 | Charged Staff | 0 | 0 | 0 | 0 | none returned (`modifier_count_total: 0`) |
| 5 | Herald of Thunder | 0.00040340450579325 | 0.00034517521283449 | 0 | 0 | none returned (`modifier_count_total: 0`) |
| 6 | Quarterstaff Strike | 0.024283560393202 | 0.0017280569629985 | 0 | 0 | none returned (`modifier_count_total: 0`) |

- **Answer:** All four query names are accepted for every group. Electrocute and Pin are 0 for every group. HeavyStun and Freeze are non-zero for groups 1, 2 (HeavyStun only), 3, 5 and 6, and 0 for group 4.
- **Verification:** Both runs identical for all 24 values.
- **Status:** MEASURED
- **Notes:** The tool returns no modifier rows, source totals or formula lines for any `*BuildupAvg` query, so the "top 5 modifiers" column cannot be filled. The values are small fractions (for example 0.017848557061559); the tool gives no unit or explanation of the scale. Freeze is non-zero on lightning skills (Storm Wave 0.00098642022661794).

## S4: Enemy poise threshold and enemy level
- **Calls:** each made twice:
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "EnemyPoiseThreshold"}`
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "PoiseThreshold"}`
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "HeavyStunThreshold"}`
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "EnemyLevel"}`
- **Result:**

| Query | matched_stats | modifiers |
|---|---|---|
| EnemyPoiseThreshold | [] | [] |
| PoiseThreshold | [] | [{"stat_name": "PoiseThreshold", "mod_type": "BASE", "value": 693, "source_type": "Base", "source_label": "Base", "flags": ""}] |
| HeavyStunThreshold | [] | [] |
| EnemyLevel | [] | [] |

- **Answer:** NOT SUPPORTED. No query returns the enemy poise threshold or the enemy level the calc used. `PoiseThreshold` returns a single BASE 693 modifier (source "Base") with no output value; the tool does not say whose modifier database it read. Do not take 693 as the enemy threshold.
- **Verification:** Both runs identical. No error text: the tool returns empty `matched_stats` instead of rejecting unknown names.
- **Status:** NOT SUPPORTED
- **Notes:** Unknown query names fail silently (empty result, no error), so a typo cannot be told apart from an unsupported output.

## H1: Defences
- **Calls:** `poe2_pob_stats {"slot": "b0", "full": true}` (O1); `poe2_pob_calc_breakdown {"slot": "b0", "query": "SpellBlockChanceMax"}`; `poe2_pob_calc_breakdown {"slot": "b0", "query": "Life", "max_mods": 40}`; `poe2_pob_calc_breakdown {"slot": "b0", "query": "PhysicalMaximumHitTaken", "max_mods": 40}`
- **Result:** b0:

| Stat | Value | Source key |
|---|---|---|
| TotalEHP | 2224.7757511206 | O1 `total_ehp` |
| Life | 1385.0 | O1 `life` |
| EnergyShield | 626.0 | O1 `energy_shield` |
| Mana | 500.0 | O1 `mana` |
| PhysicalMaximumHitTaken | 2011.0 | O1 `phys_max_hit` |
| FireMaximumHitTaken | 3408.0 | O1 `fire_max_hit` |
| ColdMaximumHitTaken | 1952.0 | O1 `cold_max_hit` |
| LightningMaximumHitTaken | 2718.0 | O1 `lightning_max_hit` |
| ChaosMaximumHitTaken | 3538.0 | O1 `chaos_max_hit` |
| Armour | 0.0 | O1 `armour` |
| Evasion | 7.0 | O1 `evasion` |
| Deflection | 0.0 | O1 `deflection_chance` |
| BlockChance | 0.0 | O1 `block_chance` |
| SpellBlockChance | 0.0 | O1 `spell_block_chance` |
| FireResist | 44.0 | O1 `fire_resist` |
| ColdResist | -3.0 | O1 `cold_resist` |
| LightningResist | 29.0 | O1 `lightning_resist` |
| ChaosResist | 52.0 | O1 `chaos_resist` |
| SpellBlockChanceMax | 50 | calc_breakdown `SpellBlockChanceMax` |

- **Answer:** All requested defences are reported above. b0 has 2224.7757511206 EHP, 0 block, 0 armour and 7 evasion, and cold resistance is −3.
- **Verification:** calc_breakdown Life = 1385 matches O1 `life`. PhysicalMaximumHitTaken = 2011 matches O1 `phys_max_hit`. calc_breakdown BlockChance 0 and SpellBlockChance 0 match O1. All repeats identical.
- **Status:** MEASURED
- **Notes:** O1 also has `deflect_chance` (0.0, same as `deflection_chance`), `effective_block_chance` 0.0 and `block_chance_max` 50.0.

## H2: Spell Block terms
- **Calls:** each made twice:
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "SpellBlockChance"}`
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "SpellBlockChanceMax"}`
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "BlockChance"}` (for the BlockChance and BlockChanceMax terms)
- **Result:** b0:

| Term | Value as returned |
|---|---|
| BASE SpellBlockChance sum | no BASE SpellBlockChance modifier rows (output SpellBlockChance = 0; lines `Max: 50%`, `Total: 0%`) |
| INC BlockChance | no rows |
| MORE BlockChance | no rows |
| BlockChance | 0 (lines `Base: 0%`, `Max: 50%`, `Total: 0%`) |
| BaseSpellBlockChanceMax | BASE 50 (source "Base") |
| SpellBlockChanceMax BASE | no `SpellBlockChanceMax` BASE row; output SpellBlockChanceMax = 50 |
| BlockChanceMax BASE | `BaseBlockChanceMax` BASE 50 (source "Base"); output BlockChanceMax = 50 |
| Block cap | 50 (BlockChanceMax and SpellBlockChanceMax outputs) |

- **Answer:** b0 has BlockChance 0, so H2 is not required for it (the question targets BlockChance > 0, always B5, and B5 does not exist). The terms are reported above anyway: only the two BASE 50 cap modifiers exist, with no chance terms.
- **Verification:** Both runs identical. BlockChance and SpellBlockChance match O1 (0.0).
- **Status:** MEASURED
- **Notes:** The other outputs returned by the BlockChance query are all 0: EffectiveAverageBlockChance, EffectiveBlockChance, EffectiveProjectileBlockChance, EffectiveSpellBlockChance, EffectiveSpellProjectileBlockChance, ProjectileBlockChance, ShieldBlockChance, SpellProjectileBlockChance, BlockChanceOverCap and SpellBlockChanceOverCap. This output cannot show the 97b8e1d-vs-5b1fd93 difference, because there is no passive block to feed into it.

## O4: Where the numbers come from
- **Calls:** each made twice:
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "CombinedDPS", "max_mods": 40, "skill_group": 1}`
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "Life", "max_mods": 40}`
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "PhysicalMaximumHitTaken", "max_mods": 40}`
- **Result:**

**CombinedDPS** (group 1): value 2871.5904783883; `modifier_count_total: 0`; no modifier rows and no formula lines.

**Life**: value 1385; formula lines `1319 (base)`, `x 1.05 (increased/reduced)`, `= 1385`. Modifier rows (8 of 8):

| Stat | Type | Value | Source type | Source |
|---|---|---|---|---|
| Life | BASE | 1144 | Base | Base |
| Life | BASE | 84 | Item | Blight Band, Breach Ring (Ring 1) |
| Life | BASE | 57 | Many Sources | 68% Ring 1 Bonus Effect |
| MaxLifeLeechRate | BASE | 20 | Base | Base |
| Life | BASE | 20 | Quest | Quest:Act 1: Ogham Manor |
| Life | BASE | 14 | Strength | Strength |
| MaxLifeLeechInstance | BASE | 10 | Base | Base |
| Life | INC | 5 | Quest | Quest:Interlude 2: Khari Crossing |

Source totals: Base BASE 1174 (3 mods); Item BASE 84 (1); Many Sources BASE 57 (1); Quest BASE 20, INC 5 (2); Strength BASE 14 (1).

**PhysicalMaximumHitTaken**: value 2011; no modifier rows. Formula text verbatim: `Maximum hit is calculated in reverse -` / `from health pools, via damage reductions, to the max hit:` / `2011 (used pool)` / `= 2011 maximum survivable enemy damage` / `Such a hit would drain the following resources:` / `626 Energy Shield (0 remaining)` / `1385 Life (0 remaining)`.

- **Answer:** Life gets full provenance (8 rows plus a formula). PhysicalMaximumHitTaken gets formula text only. CombinedDPS gets nothing: the tool matches modifier rows by stat name, and no modifier is named `CombinedDPS`.
- **Verification:** Both runs identical. Life BASE rows: 1144 + 84 + 57 + 20 + 14 = 1319, matching the `1319 (base)` line. Base×1.05 = 1384.95, which PoB2 shows as 1385.
- **Status:** MEASURED
- **Notes:** The Life query also returns 21 related outputs (recoup, leech, flask recovery and so on), e.g. LifeFlaskRecovery 1104, MaxLifeLeechRate 277 (`1385 (maximum life)` / `x 20% …` / `= 277.0`).

## O5: Capability check
- **Calls:** each made twice:
  - `poe2_pob_what_if {"slot": "b0", "equip_items": {"Flask 1": "", "Flask 2": "", "Charm 1": "", "Charm 2": "", "Charm 3": ""}, "apply": false}`
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "TotalDPS", "skill_group": 2}` (from O2)
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "MainHand"}`
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "OffHand"}`
  - `poe2_pob_calc_breakdown {"slot": "b0", "query": "MainHand.TotalDPS"}`
- **Result:**

| # | Capability | Tool / args | Result | Status |
|---|---|---|---|---|
| 1 | All flasks and charms off | `poe2_pob_what_if` with empty `equip_items` | `{"ok": false, "error": "Item text cannot be empty.", "error_type": "ValueError", "hint": "Verify input parameters against 'poe2 wiki' or SKILL.md."}` | NOT SUPPORTED |
| 2 | Switch main group and recalc | `poe2_pob_calc_breakdown {"slot": "b0", "query": "TotalDPS", "skill_group": 2}` | `active_skill_name` Falling Thunder, TotalDPS 3747.1278427697; b0 untouched (later group-1 calls unchanged) | MEASURED |
| 3 | Minion DPS and life | none | No minion build is loaded (B6 not selected). `poe2_pob_stats` has a `minion_skill_dps` key (null on b0); no minion-life key was seen. | NOT SUPPORTED (untested) |
| 4 | Per-weapon hit stats | `calc_breakdown` `MainHand` / `OffHand` / `MainHand.TotalDPS` | MainHand returns `{"key": "MainHand", "value": "table: 0x7f12b21ce5e8"}` (a Lua table reference, not stats); OffHand and `MainHand.TotalDPS` return empty `matched_stats` | NOT SUPPORTED |

- **Answer:** Only capability 2 works without changing b0 (`calc_breakdown` with `skill_group`). Turning off flasks and charms is rejected. Per-weapon stats are not exposed. Minion stats are untested for lack of a minion build.
- **Verification:** All calls repeated with identical results.
- **Status:** NOT SUPPORTED
- **Notes:** b0 has one flask (Flask 1, `active="true"`) and no charms. `poe2_pob_ablate kind=item` removes items one at a time and may cover single flasks; it runs in DOC4 R4. `poe2_pob_what_if` has no flask-toggle or empty-slot argument.

## Machine-readable
```json
{"doc": "DOC2", "pob2_commit": "97b8e1d340ec2a498ac15818885033a1c6370236", "answers": [{"id": "O1", "build": "b0", "status": "MEASURED", "values": {"class_name": "Monk", "ascendancy_name": "Invoker", "level": 94, "main_skill": "Storm Wave", "source_skill_group": 1, "source_main_skill": "Storm Wave", "skill_group_confirmed": false, "skill_groups": {"1": "Storm Wave", "2": "Falling Thunder", "3": "Tempest Bell", "4": "Charged Staff", "5": "Herald of Thunder", "6": "Quarterstaff Strike"}, "calculated_skill_group": 1, "weapon_set": 1, "item_tab_weapon_set": 1, "stats_source": "pob2_calculation", "full_dps": 7701.8838128113, "total_dps": 2871.5904783883, "combined_dps": 2871.5904783883, "effective_dps": 7701.8838128113, "effective_dps_source": "full_dps", "player_skill_dps": 2871.5904783883, "minion_skill_dps": null, "total_ehp": 2224.7757511206, "life": 1385.0, "life_unreserved": 1385.0, "life_regen": 0.0, "energy_shield": 626.0, "es_recharge": 78.3, "mana": 500.0, "mana_unreserved": 500.0, "mana_regen": 20.0, "mana_cost": 151.0, "mana_per_second_cost": 183.465, "mana_net_sustain": -163.47, "mana_payable": true, "mana_sustainable": false, "spirit_calculated": true, "spirit_total": 159, "spirit_reserved": 30, "spirit_unreserved": 129, "fire_resist": 44.0, "cold_resist": -3.0, "lightning_resist": 29.0, "missing_fire_resist": 31.0, "missing_cold_resist": 78.0, "missing_lightning_resist": 46.0, "chaos_resist": 52.0, "chaos_immune": false, "phys_max_hit": 2011.0, "fire_max_hit": 3408.0, "cold_max_hit": 1952.0, "lightning_max_hit": 2718.0, "chaos_max_hit": 3538.0, "block_chance": 0.0, "effective_block_chance": 0.0, "block_chance_max": 50.0, "spell_block_chance": 0.0, "deflection_chance": 0.0, "deflect_chance": 0.0, "evade_chance": 0.0, "evasion": 7.0, "armour": 0.0, "physical_damage_reduction": 0.0, "str_total": 7, "dex_total": 51, "int_total": 35, "req_str": 15, "req_dex": 157, "req_int": 107, "attributes_met": false, "movement_speed_mod": 1.0, "movement_speed_while_using_skill": 0.3, "item_rarity_pct": 0.0, "attack_cast_speed": 1.215, "crit_chance": 59.52, "crit_multiplier": 1.88, "allocated_nodes": 2, "active_skills": ["Storm Wave", "Falling Thunder", "Tempest Bell", "Charged Staff", "Herald of Thunder", "Quarterstaff Strike"], "keystones": [], "notables": [], "ascendancy_notables": [], "unresolved_equipment_slots": [], "import_warnings": [], "empty_slots_summary": "Empty slots: Body Armour, Gloves, Boots (Weapon 2 occupied by 2H Quarterstaff)", "slot": "b0"}}, {"id": "O2", "build": "b0", "status": "MEASURED", "values": {"1": {"TotalDPS": 2871.5904783883, "CombinedDPS": 2871.5904783883, "AverageDamage": 2363.448953406, "Speed": 1.215}, "2": {"TotalDPS": 3747.1278427697, "CombinedDPS": 3747.1278427697, "AverageDamage": 4283.4108856536, "Speed": 0.8748}, "3": {"TotalDPS": 1083.1654916532, "CombinedDPS": 1083.1654916532, "AverageDamage": 557.18389488334, "Speed": 1.944}, "4": {"TotalDPS": 0, "CombinedDPS": 0, "AverageDamage": 0, "Speed": 1.62}, "5": {"TotalDPS": 0, "CombinedDPS": 0, "AverageDamage": 107.5476, "Speed": 0}, "6": {"TotalDPS": 3907.0615304762, "CombinedDPS": 3907.0615304762, "AverageDamage": 2411.7663768371, "Speed": 1.62}}}, {"id": "O3", "build": "b0", "status": "MEASURED", "values": {"FullDPS": 7701.8838128113, "contributions": "NOT SUPPORTED"}}, {"id": "S2", "build": "b0", "status": "MEASURED", "values": {"1": {"HeavyStun": 0.017848557061559, "Freeze": 0.00098642022661794, "Electrocute": 0, "Pin": 0}, "2": {"HeavyStun": 0.036425310931999, "Freeze": 0, "Electrocute": 0, "Pin": 0}, "3": {"HeavyStun": 0.0054174458984912, "Freeze": 0.00054825903645335, "Electrocute": 0, "Pin": 0}, "4": {"HeavyStun": 0, "Freeze": 0, "Electrocute": 0, "Pin": 0}, "5": {"HeavyStun": 0.00040340450579325, "Freeze": 0.00034517521283449, "Electrocute": 0, "Pin": 0}, "6": {"HeavyStun": 0.024283560393202, "Freeze": 0.0017280569629985, "Electrocute": 0, "Pin": 0}}}, {"id": "S4", "build": "b0", "status": "NOT SUPPORTED", "values": {"EnemyPoiseThreshold": null, "HeavyStunThreshold": null, "EnemyLevel": null, "PoiseThreshold_modifier_BASE": 693}}, {"id": "H1", "build": "b0", "status": "MEASURED", "values": {"TotalEHP": 2224.7757511206, "Life": 1385.0, "EnergyShield": 626.0, "Mana": 500.0, "PhysicalMaximumHitTaken": 2011.0, "FireMaximumHitTaken": 3408.0, "ColdMaximumHitTaken": 1952.0, "LightningMaximumHitTaken": 2718.0, "ChaosMaximumHitTaken": 3538.0, "Armour": 0.0, "Evasion": 7.0, "Deflection": 0.0, "BlockChance": 0.0, "SpellBlockChance": 0.0, "FireResist": 44.0, "ColdResist": -3.0, "LightningResist": 29.0, "ChaosResist": 52.0, "SpellBlockChanceMax": 50}}, {"id": "H2", "build": "b0", "status": "MEASURED", "values": {"BlockChance": 0, "SpellBlockChance": 0, "BaseSpellBlockChanceMax": 50, "BaseBlockChanceMax": 50, "block_cap": 50}}, {"id": "O4", "build": "b0", "status": "MEASURED", "values": {"CombinedDPS_mod_rows": 0, "Life_mod_rows": 8, "PhysicalMaximumHitTaken_mod_rows": 0}}, {"id": "O5", "build": "b0", "status": "NOT SUPPORTED", "values": {"flasks_off": "NOT SUPPORTED", "switch_group": "MEASURED", "minion": "NOT SUPPORTED", "per_weapon": "NOT SUPPORTED"}}]}
```
