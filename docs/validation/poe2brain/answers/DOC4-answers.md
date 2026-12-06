# DOC4 answers

## Run header
| Field | Value |
|---|---|
| Date (UTC) | 2026-12-05 |
| poe2brain version | 0.3.3 |
| Patch | 0.5.5 |
| pob2_commit (full SHA) | 97b8e1d340ec2a498ac15818885033a1c6370236 |
| pob2_commit_matches_pinned | true |
| Realm | international |
| Builds run | b0 only. b1–b6 skipped: DOC1-answers.md has no fixture builds (poe.ninja excluded). The B1–B6 codes arrived in DOC1b during this run; DOC1b loads them next, and DOC4 can be re-run on b1–b6 after that. |

> **B0 caveat (same as DOC2/DOC3):** PoB2 keeps only 2 of the 115 tree nodes in the B0 code, and Body Armour, Gloves and Boots load empty. Every b0 number below is for that degraded build, not for the full Invoker.

> **Repeatability:** the main batch (44 calls), the verification batch (101 calls) and the stun/ignite batch (62 calls) were each run twice in fresh server processes. Differences between runs: main batch 8 result(s), all `poe2_pob_stat_weights`, where only the order of tied weights changed (every modifier's values were identical); verification batch 1 result(s) (M:bd:BlockChanceMax: the two modifier rows came back in swapped order, with identical values); stun/ignite batch 0.

## Summary
| ID | Build(s) | Status | One-line answer |
|---|---|---|---|
| R1 | b0 | MEASURED | Top support: Rakiata's Flow +66.570564474768% FullDPS (dewater 65.361191782279%); group_index is 1-based and matches the load; order identical in both runs. |
| R2 | b0 | MEASURED | Objectives: balanced, dps/FullDPS, ehp/TotalEHP. Weights are blank-item relative; 10/10 explicit probes reproduce exactly. The literal add_mod_lines call is ignored (Δ 0). |
| R3 | b0 | MEASURED | FullDPS: Flow Like Water 179.90991185163/pt (path Δ 899.54955925816, what_if matches); TotalEHP: no candidates. |
| R4 | b0 | MEASURED | Biggest: gem Lightning Attunement −6.9%, item Weapon 1 −100% DPS (EHP: Helmet −32.07%), node none (2-node tree). |
| I1 | b0 | MEASURED | Implicit 20–30% fire res OK; parses clean; FullDPS -826.8781687028004, TotalEHP +328.81704007543; what_if identical. |
| M1 | b0 | MEASURED | 19 facts: 10 confirmed, 1 contradicted (EB mana-cost ×2), 8 untested. |
| M2 | b0 | MEASURED | No tier threshold is sourced; all max-hit numbers are HEURISTIC; only the 75% res cap (PoB2 calc) is SOURCED. |

## R1: Support gem ranking
- **Calls:**
  - `poe2_pob_supports {"slot": "b0", "group_index": 1, "top_n": 10}`
  - `poe2_pob_supports {"slot": "b0", "group_index": 1, "top_n": 10, "dewater": true}`
- **Result (b0, group_index 1 = Storm Wave, normal):**

| Rank | Support gem | DPS change % | Ranked by | dps_before → dps_after | Mana cost before → after | mana_sustainable_after | Spirit unreserved after / overflow | Lineage | Tier |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Rakiata's Flow | 66.570564474768 | FullDPS | 7701.8838128113 → 12829.07134219 | 151.0 → 181.0 | false | 129 / false | lineage | 0 |
| 2 | Zerphi's Infamy | 20.023795801375 | FullDPS | 7701.8838128113 → 9244.0933003478 | 151.0 → 151.0 | false | 129 / false | lineage | 0 |
| 3 | Esh's Radiance | 19.704168235397 | FullDPS | 7701.8838128113 → 9219.4759565824 | 151.0 → 181.0 | false | 129 / false | lineage | 0 |
| 4 | Lightning Penetration | 19.443585424206 | FullDPS | 7701.8838128113 → 9199.4061712283 | 151.0 → 181.0 | false | 129 / false | — | 2 |
| 5 | Concentrated Area | 11.969964292049 | FullDPS | 7701.8838128113 → 8623.7965550199 | 151.0 → 151.0 | false | 129 / false | — | 1 |
| 6 | Poison II | 11.834712103397 | FullDPS | 7701.8838128113 → 8613.3795885956 | 151.0 → 181.0 | false | 129 / false | — | 3 |
| 7 | Poison III | 11.834712103397 | FullDPS | 7701.8838128113 → 8613.3795885956 | 151.0 → 181.0 | false | 129 / false | — | 5 |
| 8 | Inhibitor | 11.754563816258 | FullDPS | 7701.8838128113 → 8607.2066606422 | 151.0 → 151.0 | false | 129 / false | — | 2 |
| 9 | Bleed III | 11.736727526003 | FullDPS | 7701.8838128113 → 8605.8329302903 | 151.0 → 151.0 | false | 129 / false | — | 5 |
| 10 | Bleed II | 11.694106795356 | FullDPS | 7701.8838128113 → 8602.5503311356 | 151.0 → 151.0 | false | 129 / false | — | 3 |

- **Result (b0, group_index 1, `dewater: true`):**

| Rank | Support gem | DPS change % | Ranked by | dps_before → dps_after | Mana cost before → after | mana_sustainable_after | Spirit unreserved after / overflow | Lineage | Tier |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Rakiata's Flow | 65.361191782279 | FullDPS | 5984.8902616249 → 9896.6858634845 | 151.0 → 181.0 | false | 129 / false | lineage | 0 |
| 2 | Zerphi's Infamy | 19.980036982013 | FullDPS | 5984.8902616249 → 7180.6735492304 | 151.0 → 151.0 | false | 129 / false | lineage | 0 |
| 3 | Esh's Radiance | 19.203635749006 | FullDPS | 5984.8902616249 → 7134.206787445 | 151.0 → 181.0 | false | 129 / false | lineage | 0 |
| 4 | Lightning Penetration | 19.042572997562 | FullDPS | 5984.8902616249 → 7124.5673585188 | 151.0 → 181.0 | false | 129 / false | — | 2 |
| 5 | Concentrated Area | 11.934994009107 | FullDPS | 5984.8902616249 → 6699.1865558015 | 151.0 → 151.0 | false | 129 / false | — | 1 |
| 6 | Rapid Attacks II | 9.2422819479206 | FullDPS | 5984.8902616249 → 6538.0306938779 | 151.0 → 151.0 | false | 129 / false | — | 4 |
| 7 | Bleed III | 8.5467909215296 | FullDPS | 5984.8902616249 → 6496.406319169 | 151.0 → 151.0 | false | 129 / false | — | 5 |
| 8 | Bleed II | 8.5010841637453 | FullDPS | 5984.8902616249 → 6493.6708198734 | 151.0 → 151.0 | false | 129 / false | — | 3 |
| 9 | Supercritical | 8.4250946963374 | FullDPS | 5984.8902616249 → 6489.1229336387 | 151.0 → 151.0 | false | 129 / false | — | 3 |
| 10 | Bleed I | 8.4036067501832 | FullDPS | 5984.8902616249 → 6487.8369036419 | 151.0 → 181.0 | false | 129 / false | — | 1 |

  Current supports, with each one removed (normal run):

| Support slot | Gem | dps_before | dps_without | dps_loss_pct | is_weakest |
|---|---|---|---|---|---|
| 1 | Branching Fissures II | 7701.8838128113 | 7701.8838128113 | 0.0 | true |
| 2 | Magnified Area II | 7701.8838128113 | 7701.8838128113 | 0.0 | false |
| 3 | Pinpoint Critical | 7701.8838128113 | 7599.7144847096 | -1.3265498491639 | false |
| 4 | Culmination II | 7701.8838128113 | 7701.8838128113 | 0.0 | false |
| 5 | Lightning Attunement | 7701.8838128113 | 7170.4793976471 | -6.89966803031 | false |
- **Answer:** The top pick is Rakiata's Flow (lineage), at +66.570564474768% FullDPS (65.361191782279% dewatered). The best non-lineage gem is Lightning Penetration (+19.443585424206%). `group_index` counts from 1 and matches the load's skill-group index: group_index 1 returns `active_skill_label` "Storm Wave", which is `skill_groups["1"]` in `poe2_pob_load`. The ranking metric is FullDPS: `dps_before` 7701.8838128113 equals b0 FullDPS (dewatered: 5984.8902616249, the A1 sustainable FullDPS from DOC3).
- **Verification:** both calls run twice; the order is identical (normal: True, dewater: True), and the full results are byte-identical. Dewatering changes the top 10: in are Rapid Attacks II, Supercritical, Bleed I; out are Poison II, Poison III, Inhibitor.
- **Status:** MEASURED
- **Notes:** warning verbatim: "Active skill already has 5/5 support sockets filled (PoE2 6-link max); unreplaced candidates simulate a hypothetical extra socket. Pass --replace-slot / --replace-gem or --best-swap for legal 6-link replacements." Every candidate is scored as a hypothetical 6th support, not as a legal swap. `total_valid` 246. Every candidate has `mana_sustainable_after: false`, because b0 is already unsustainable (20 regen vs 183.465/s) and no candidate fixes that. No candidate overflows Spirit. `ehp_delta` is 0.0 for all. Three current supports measure 0% (Branching Fissures II, Magnified Area II, Culmination II).

## R2: Stat weights
- **Calls:**
  - `poe2_pob_stat_weights {"slot": "b0", "equip_slot": "Helmet", "objective": "__invalid__"}`
  - `poe2_pob_stat_weights {"slot": "b0", "equip_slot": "Body Armour", "objective": "balanced"}`
  - `poe2_pob_stat_weights {"slot": "b0", "equip_slot": "Body Armour", "objective": "dps"}`
  - `poe2_pob_stat_weights {"slot": "b0", "equip_slot": "Body Armour", "objective": "ehp"}`
  - `poe2_pob_stat_weights {"slot": "b0", "equip_slot": "Helmet", "objective": "balanced"}`
  - `poe2_pob_stat_weights {"slot": "b0", "equip_slot": "Helmet", "objective": "dps"}`
  - `poe2_pob_stat_weights {"slot": "b0", "equip_slot": "Helmet", "objective": "ehp"}`
  - `poe2_pob_stat_weights {"slot": "b0", "equip_slot": "Amulet", "objective": "balanced"}`
  - `poe2_pob_stat_weights {"slot": "b0", "equip_slot": "Amulet", "objective": "dps"}`
  - `poe2_pob_stat_weights {"slot": "b0", "equip_slot": "Amulet", "objective": "ehp"}`
- **Accepted objectives** (error text, verbatim): `Unsupported objective '__invalid__' (expected 'balanced', 'dps'/'FullDPS', or 'ehp'/'TotalEHP').`. The aliases accepted by `normalize_pob_objective` are `dps`/`fulldps`/`full_dps`/`totaldps`/`offence`/`offense` → FullDPS; `ehp`/`totalehp`/`total_ehp`/`defence`/`defense`/`tank` → TotalEHP; `balanced`/`both`/`hybrid` → balanced, which is FullDPS weight 1.0 + TotalEHP weight 0.6. That list was read from the poe2brain source, because the error only names the three canonical values. Each slot was run with `balanced`, `dps` and `ehp`.
- **How the tool probes** (read from PoB2 `TradeQueryGenerator.lua` L651 and L838–850): each modifier is tested on a blank `Rarity: RARE / Stat Tester / <base>` item that replaces the slot. The probe size is `ceil((roll_max − roll_min) × 0.5 + roll_min)`, and `dps_per_unit` / `ehp_per_unit` = (blank+mod − blank) / probe. The tool returns `roll_min`/`roll_max` but not the probe size or `meanStatDiff`, so the probe column below is computed from those fields. It is blank where `roll_min` is null (implicit/rune pool entries). poe2brain rounds `weight` to 4 dp and the per-unit values to 3 dp before returning them. Bases used: Body Armour slot is empty in b0, so the tool uses its default `Hexer's Robe`; Helmet `Kamasan Tiara`; Amulet `Solar Amulet`. The "% per unit" columns are derived: per_unit ÷ the blank-slot FullDPS or TotalEHP from the verification what_if.

**Body Armour / `balanced`** (objective returned: `balanced`; 29 modifiers; blank-slot FullDPS 7701.8838128113, TotalEHP 2279.6952025918)

| # | Modifier | stat_id | weight | roll_min–roll_max | Probe size | DPS per unit | DPS % per unit | EHP per unit | EHP % per unit |
|---|---|---|---|---|---|---|---|---|---|
| 1 | # to maximum Runic Ward | implicit.stat_774059442 | 0.3291 | None–None |  | 0.0 | 0 | 1.22 | 0.0535159 |
| 2 | #% to all Elemental Resistances | implicit.stat_2901986750 | 5.876 | None–None |  | 0.0 | 0 | 21.788 | 0.955742 |
| 3 | #% of Damage is taken from Mana before Life | explicit.stat_458438597 | 5.363 | 10.0–20.0 | 15 | 0.0 | 0 | 19.886 | 0.87231 |
| 4 | #% to Lightning and Chaos Resistances | explicit.stat_3465022881 | 3.9461 | 13.0–17.0 | 15 | 0.0 | 0 | 14.632 | 0.64184 |
| 5 | #% to Fire and Chaos Resistances | explicit.stat_378817135 | 3.9461 | 13.0–17.0 | 15 | 0.0 | 0 | 14.632 | 0.64184 |
| 6 | #% to Cold and Chaos Resistances | explicit.stat_3393628375 | 3.5463 | 13.0–17.0 | 15 | 0.0 | 0 | 13.15 | 0.576831 |
| 7 | # to Dexterity | explicit.stat_3261801346 | 2.5561 | 5.0–33.0 | 19 | 19.687 | 0.255613 | 0.0 | 0 |
| 8 | #% to Lightning Resistance | explicit.stat_1671376347 | 1.8676 | 6.0–45.0 | 26 | 0.0 | 0 | 6.925 | 0.303769 |
| 9 | #% to Fire Resistance | explicit.stat_3372524247 | 1.8676 | 6.0–45.0 | 26 | 0.0 | 0 | 6.925 | 0.303769 |
| 10 | #% to Lightning Resistance | implicit.stat_1671376347 | 1.8507 | None–None |  | 0.0 | 0 | 6.862 | 0.301005 |
| 11 | #% to Cold Resistance | explicit.stat_4220027924 | 1.6372 | 6.0–45.0 | 26 | 0.0 | 0 | 6.071 | 0.266308 |
| 12 | # to Strength and Dexterity | explicit.stat_538848803 | 3.3749 | 9.0–15.0 | 12 | 20.712 | 0.268921 | 2.543 | 0.11155 |
| 13 | #% of Damage is taken from Mana before Life | implicit.stat_458438597 | 4.955 | None–None |  | 0.0 | 0 | 18.373 | 0.805941 |
| 14 | # to maximum Life | explicit.stat_3299347043 | 0.3469 | 7.0–214.0 | 111 | 0.0 | 0 | 1.286 | 0.056411 |
| 15 | #% to Chaos Resistance | explicit.stat_2923486259 | 2.0183 | 4.0–27.0 | 16 | 0.0 | 0 | 7.484 | 0.32829 |
| 16 | # to Dexterity and Intelligence | explicit.stat_2300185227 | 2.6892 | 9.0–15.0 | 12 | 20.712 | 0.268921 | 0.0 | 0 |
| 17 | # to maximum Life | implicit.stat_3299347043 | 0.3432 | None–None |  | 0.0 | 0 | 1.273 | 0.0558408 |
| 18 | #% to Chaos Resistance | implicit.stat_2923486259 | 2.0045 | None–None |  | 0.0 | 0 | 7.432 | 0.326008 |
| 19 | # to maximum Energy Shield (Local) | explicit.stat_4052037485 | 0.3291 | 2.0–96.0 | 49 | 0.0 | 0 | 1.22 | 0.0535159 |
| 20 | # to Strength | explicit.stat_4080418644 | 0.6929 | 5.0–33.0 | 19 | 0.0 | 0 | 2.569 | 0.112691 |
| 21 | # to Evasion Rating (Local) | explicit.stat_53045048 | 0.0844 | 2.0–300.0 | 151 | 0.0 | 0 | 0.313 | 0.0137299 |
| 22 | #% increased Armour, Evasion and Energy Shield | explicit.stat_3523867985 | 0.1463 | 15.0–110.0 | 63 | 0.0 | 0 | 0.542 | 0.0237751 |
| 23 | #% increased Energy Shield | explicit.stat_4015621042 | 0.1475 | 6.0–110.0 | 58 | 0.0 | 0 | 0.547 | 0.0239944 |
| 24 | #% increased Evasion and Energy Shield | explicit.stat_1999113824 | 0.1475 | 6.0–110.0 | 58 | 0.0 | 0 | 0.547 | 0.0239944 |
| 25 | #% increased Armour and Energy Shield | explicit.stat_3321629045 | 0.1475 | 6.0–110.0 | 58 | 0.0 | 0 | 0.547 | 0.0239944 |
| 26 | # to Strength and Intelligence | explicit.stat_1535626285 | 0.6857 | 9.0–15.0 | 12 | 0.0 | 0 | 2.543 | 0.11155 |
| 27 | # to Armour (Local) | explicit.stat_3484657501 | 0.0222 | 3.0–310.0 | 157 | 0.0 | 0 | 0.082 | 0.00359697 |
| 28 | Hits have #% increased Critical Hit Chance against you | explicit.stat_4270096386 | -0.1003 | -25.0–-17.0 | -21 | 0.0 | 0 | -0.372 | -0.016318 |
| 29 | Hits against you have #% reduced Critical Damage Bonus | implicit.stat_3855016469 | 0.1003 | None–None |  | 0.0 | 0 | 0.372 | 0.016318 |

**Body Armour / `dps`** (objective returned: `FullDPS`; 3 modifiers; blank-slot FullDPS 7701.8838128113, TotalEHP 2279.6952025918)

| # | Modifier | stat_id | weight | roll_min–roll_max | Probe size | DPS per unit | DPS % per unit | EHP per unit | EHP % per unit |
|---|---|---|---|---|---|---|---|---|---|
| 1 | # to Dexterity | explicit.stat_3261801346 | 2.5561 | 5.0–33.0 | 19 | 19.687 | 0.255613 | 0.0 | 0 |
| 2 | # to Strength and Dexterity | explicit.stat_538848803 | 2.6892 | 9.0–15.0 | 12 | 20.712 | 0.268921 | 2.543 | 0.11155 |
| 3 | # to Dexterity and Intelligence | explicit.stat_2300185227 | 2.6892 | 9.0–15.0 | 12 | 20.712 | 0.268921 | 0.0 | 0 |

**Body Armour / `ehp`** (objective returned: `TotalEHP`; 27 modifiers; blank-slot FullDPS 7701.8838128113, TotalEHP 2279.6952025918)

| # | Modifier | stat_id | weight | roll_min–roll_max | Probe size | DPS per unit | DPS % per unit | EHP per unit | EHP % per unit |
|---|---|---|---|---|---|---|---|---|---|
| 1 | # to maximum Runic Ward | implicit.stat_774059442 | 0.5486 | None–None |  | 0.0 | 0 | 1.22 | 0.0535159 |
| 2 | #% to all Elemental Resistances | implicit.stat_2901986750 | 9.7933 | None–None |  | 0.0 | 0 | 21.788 | 0.955742 |
| 3 | #% of Damage is taken from Mana before Life | explicit.stat_458438597 | 8.9384 | 10.0–20.0 | 15 | 0.0 | 0 | 19.886 | 0.87231 |
| 4 | #% to Fire and Chaos Resistances | explicit.stat_378817135 | 6.5768 | 13.0–17.0 | 15 | 0.0 | 0 | 14.632 | 0.64184 |
| 5 | #% to Lightning and Chaos Resistances | explicit.stat_3465022881 | 6.5768 | 13.0–17.0 | 15 | 0.0 | 0 | 14.632 | 0.64184 |
| 6 | #% to Cold and Chaos Resistances | explicit.stat_3393628375 | 5.9105 | 13.0–17.0 | 15 | 0.0 | 0 | 13.15 | 0.576831 |
| 7 | #% to Lightning Resistance | explicit.stat_1671376347 | 3.1127 | 6.0–45.0 | 26 | 0.0 | 0 | 6.925 | 0.303769 |
| 8 | #% to Fire Resistance | explicit.stat_3372524247 | 3.1127 | 6.0–45.0 | 26 | 0.0 | 0 | 6.925 | 0.303769 |
| 9 | #% to Lightning Resistance | implicit.stat_1671376347 | 3.0845 | None–None |  | 0.0 | 0 | 6.862 | 0.301005 |
| 10 | #% to Cold Resistance | explicit.stat_4220027924 | 2.7286 | 6.0–45.0 | 26 | 0.0 | 0 | 6.071 | 0.266308 |
| 11 | #% of Damage is taken from Mana before Life | implicit.stat_458438597 | 8.2583 | None–None |  | 0.0 | 0 | 18.373 | 0.805941 |
| 12 | # to maximum Life | explicit.stat_3299347043 | 0.5782 | 7.0–214.0 | 111 | 0.0 | 0 | 1.286 | 0.056411 |
| 13 | #% to Chaos Resistance | explicit.stat_2923486259 | 3.3638 | 4.0–27.0 | 16 | 0.0 | 0 | 7.484 | 0.32829 |
| 14 | # to maximum Life | implicit.stat_3299347043 | 0.5721 | None–None |  | 0.0 | 0 | 1.273 | 0.0558408 |
| 15 | #% to Chaos Resistance | implicit.stat_2923486259 | 3.3408 | None–None |  | 0.0 | 0 | 7.432 | 0.326008 |
| 16 | # to maximum Energy Shield (Local) | explicit.stat_4052037485 | 0.5486 | 2.0–96.0 | 49 | 0.0 | 0 | 1.22 | 0.0535159 |
| 17 | # to Strength | explicit.stat_4080418644 | 1.1549 | 5.0–33.0 | 19 | 0.0 | 0 | 2.569 | 0.112691 |
| 18 | # to Evasion Rating (Local) | explicit.stat_53045048 | 0.1407 | 2.0–300.0 | 151 | 0.0 | 0 | 0.313 | 0.0137299 |
| 19 | #% increased Armour, Evasion and Energy Shield | explicit.stat_3523867985 | 0.2438 | 15.0–110.0 | 63 | 0.0 | 0 | 0.542 | 0.0237751 |
| 20 | #% increased Evasion and Energy Shield | explicit.stat_1999113824 | 0.2459 | 6.0–110.0 | 58 | 0.0 | 0 | 0.547 | 0.0239944 |
| 21 | #% increased Armour and Energy Shield | explicit.stat_3321629045 | 0.2459 | 6.0–110.0 | 58 | 0.0 | 0 | 0.547 | 0.0239944 |
| 22 | #% increased Energy Shield | explicit.stat_4015621042 | 0.2459 | 6.0–110.0 | 58 | 0.0 | 0 | 0.547 | 0.0239944 |
| 23 | # to Strength and Dexterity | explicit.stat_538848803 | 1.1428 | 9.0–15.0 | 12 | 20.712 | 0.268921 | 2.543 | 0.11155 |
| 24 | # to Strength and Intelligence | explicit.stat_1535626285 | 1.1428 | 9.0–15.0 | 12 | 0.0 | 0 | 2.543 | 0.11155 |
| 25 | # to Armour (Local) | explicit.stat_3484657501 | 0.037 | 3.0–310.0 | 157 | 0.0 | 0 | 0.082 | 0.00359697 |
| 26 | Hits have #% increased Critical Hit Chance against you | explicit.stat_4270096386 | -0.1672 | -25.0–-17.0 | -21 | 0.0 | 0 | -0.372 | -0.016318 |
| 27 | Hits against you have #% reduced Critical Damage Bonus | implicit.stat_3855016469 | 0.1672 | None–None |  | 0.0 | 0 | 0.372 | 0.016318 |

**Helmet / `balanced`** (objective returned: `balanced`; 25 modifiers; blank-slot FullDPS 5501.8438307703, TotalEHP 1565.0597492336)

| # | Modifier | stat_id | weight | roll_min–roll_max | Probe size | DPS per unit | DPS % per unit | EHP per unit | EHP % per unit |
|---|---|---|---|---|---|---|---|---|---|
| 1 | # to Accuracy Rating | explicit.stat_803737631 | 0.2433 | 10.0–550.0 | 280 | 1.874 | 0.0340613 | 0.0 | 0 |
| 2 | # to all Attributes | implicit.stat_1379411836 | 2.0405 | None–None |  | 11.162 | 0.202877 | 2.193 | 0.140122 |
| 3 | #% to all Elemental Resistances | implicit.stat_2901986750 | 3.037 | None–None |  | 0.0 | 0 | 11.261 | 0.719525 |
| 4 | #% increased Critical Hit Chance | explicit.stat_587431675 | 1.4087 | 10.0–34.0 | 22 | 10.85 | 0.197207 | 0.0 | 0 |
| 5 | # to Dexterity | explicit.stat_3261801346 | 1.5255 | 5.0–33.0 | 19 | 11.749 | 0.213547 | 0.0 | 0 |
| 6 | #% to Fire Resistance | explicit.stat_3372524247 | 1.0845 | 6.0–45.0 | 26 | 0.0 | 0 | 4.021 | 0.256923 |
| 7 | #% to Lightning Resistance | explicit.stat_1671376347 | 1.0845 | 6.0–45.0 | 26 | 0.0 | 0 | 4.021 | 0.256923 |
| 8 | # to maximum Life | explicit.stat_3299347043 | 0.297 | 7.0–174.0 | 91 | 0.0 | 0 | 1.101 | 0.0703488 |
| 9 | # to Strength and Dexterity | explicit.stat_538848803 | 2.1939 | 9.0–15.0 | 12 | 12.379 | 0.224997 | 2.175 | 0.138972 |
| 10 | #% to Cold Resistance | explicit.stat_4220027924 | 0.952 | 6.0–45.0 | 26 | 0.0 | 0 | 3.53 | 0.22555 |
| 11 | #% to Fire and Chaos Resistances | explicit.stat_378817135 | 1.499 | 13.0–17.0 | 15 | 0.0 | 0 | 5.558 | 0.35513 |
| 12 | #% to Lightning and Chaos Resistances | explicit.stat_3465022881 | 1.499 | 13.0–17.0 | 15 | 0.0 | 0 | 5.558 | 0.35513 |
| 13 | # to Dexterity and Intelligence | explicit.stat_2300185227 | 1.6073 | 9.0–15.0 | 12 | 12.379 | 0.224997 | 0.0 | 0 |
| 14 | #% to Cold and Chaos Resistances | explicit.stat_3393628375 | 1.2752 | 13.0–17.0 | 15 | 0.0 | 0 | 4.728 | 0.302097 |
| 15 | #% increased Critical Damage Bonus | explicit.stat_3556824919 | 1.0537 | 13.0–20.0 | 17 | 8.115 | 0.147496 | 0.0 | 0 |
| 16 | # to Strength | explicit.stat_4080418644 | 0.5928 | 5.0–33.0 | 19 | 0.0 | 0 | 2.198 | 0.140442 |
| 17 | #% increased Armour, Evasion and Energy Shield | explicit.stat_3523867985 | 0.1453 | 15.0–110.0 | 63 | 0.0 | 0 | 0.539 | 0.0344396 |
| 18 | #% increased Armour and Energy Shield | explicit.stat_3321629045 | 0.1461 | 6.0–100.0 | 53 | 0.0 | 0 | 0.542 | 0.0346313 |
| 19 | #% increased Energy Shield | explicit.stat_4015621042 | 0.1461 | 6.0–100.0 | 53 | 0.0 | 0 | 0.542 | 0.0346313 |
| 20 | #% increased Evasion and Energy Shield | explicit.stat_1999113824 | 0.1461 | 6.0–100.0 | 53 | 0.0 | 0 | 0.542 | 0.0346313 |
| 21 | # to Strength and Intelligence | explicit.stat_1535626285 | 0.5866 | 9.0–15.0 | 12 | 0.0 | 0 | 2.175 | 0.138972 |
| 22 | #% to Chaos Resistance | explicit.stat_2923486259 | 0.413 | 4.0–27.0 | 16 | 0.0 | 0 | 1.531 | 0.0978237 |
| 23 | # to maximum Energy Shield (Local) | explicit.stat_4052037485 | 0.1408 | 5.0–73.0 | 39 | 0.0 | 0 | 0.522 | 0.0333534 |
| 24 | # to Evasion Rating (Local) | explicit.stat_53045048 | 0.0404 | 6.0–207.0 | 107 | 0.0 | 0 | 0.15 | 0.0095843 |
| 25 | # to Armour (Local) | explicit.stat_3484657501 | 0.0089 | 9.0–221.0 | 115 | 0.0 | 0 | 0.033 | 0.00210855 |

**Helmet / `dps`** (objective returned: `FullDPS`; 7 modifiers; blank-slot FullDPS 5501.8438307703, TotalEHP 1565.0597492336)

| # | Modifier | stat_id | weight | roll_min–roll_max | Probe size | DPS per unit | DPS % per unit | EHP per unit | EHP % per unit |
|---|---|---|---|---|---|---|---|---|---|
| 1 | # to Accuracy Rating | explicit.stat_803737631 | 0.2433 | 10.0–550.0 | 280 | 1.874 | 0.0340613 | 0.0 | 0 |
| 2 | #% increased Critical Hit Chance | explicit.stat_587431675 | 1.4087 | 10.0–34.0 | 22 | 10.85 | 0.197207 | 0.0 | 0 |
| 3 | # to Dexterity | explicit.stat_3261801346 | 1.5255 | 5.0–33.0 | 19 | 11.749 | 0.213547 | 0.0 | 0 |
| 4 | # to all Attributes | implicit.stat_1379411836 | 1.4492 | None–None |  | 11.162 | 0.202877 | 2.193 | 0.140122 |
| 5 | # to Strength and Dexterity | explicit.stat_538848803 | 1.6073 | 9.0–15.0 | 12 | 12.379 | 0.224997 | 2.175 | 0.138972 |
| 6 | # to Dexterity and Intelligence | explicit.stat_2300185227 | 1.6073 | 9.0–15.0 | 12 | 12.379 | 0.224997 | 0.0 | 0 |
| 7 | #% increased Critical Damage Bonus | explicit.stat_3556824919 | 1.0537 | 13.0–20.0 | 17 | 8.115 | 0.147496 | 0.0 | 0 |

**Helmet / `ehp`** (objective returned: `TotalEHP`; 20 modifiers; blank-slot FullDPS 5501.8438307703, TotalEHP 1565.0597492336)

| # | Modifier | stat_id | weight | roll_min–roll_max | Probe size | DPS per unit | DPS % per unit | EHP per unit | EHP % per unit |
|---|---|---|---|---|---|---|---|---|---|
| 1 | #% to all Elemental Resistances | implicit.stat_2901986750 | 5.0616 | None–None |  | 0.0 | 0 | 11.261 | 0.719525 |
| 2 | #% to Fire Resistance | explicit.stat_3372524247 | 1.8075 | 6.0–45.0 | 26 | 0.0 | 0 | 4.021 | 0.256923 |
| 3 | #% to Lightning Resistance | explicit.stat_1671376347 | 1.8075 | 6.0–45.0 | 26 | 0.0 | 0 | 4.021 | 0.256923 |
| 4 | # to maximum Life | explicit.stat_3299347043 | 0.4951 | 7.0–174.0 | 91 | 0.0 | 0 | 1.101 | 0.0703488 |
| 5 | #% to Cold Resistance | explicit.stat_4220027924 | 1.5867 | 6.0–45.0 | 26 | 0.0 | 0 | 3.53 | 0.22555 |
| 6 | #% to Fire and Chaos Resistances | explicit.stat_378817135 | 2.4984 | 13.0–17.0 | 15 | 0.0 | 0 | 5.558 | 0.35513 |
| 7 | #% to Lightning and Chaos Resistances | explicit.stat_3465022881 | 2.4984 | 13.0–17.0 | 15 | 0.0 | 0 | 5.558 | 0.35513 |
| 8 | #% to Cold and Chaos Resistances | explicit.stat_3393628375 | 2.1253 | 13.0–17.0 | 15 | 0.0 | 0 | 4.728 | 0.302097 |
| 9 | # to all Attributes | implicit.stat_1379411836 | 0.9855 | None–None |  | 11.162 | 0.202877 | 2.193 | 0.140122 |
| 10 | # to Strength | explicit.stat_4080418644 | 0.988 | 5.0–33.0 | 19 | 0.0 | 0 | 2.198 | 0.140442 |
| 11 | #% increased Armour, Evasion and Energy Shield | explicit.stat_3523867985 | 0.2421 | 15.0–110.0 | 63 | 0.0 | 0 | 0.539 | 0.0344396 |
| 12 | #% increased Energy Shield | explicit.stat_4015621042 | 0.2435 | 6.0–100.0 | 53 | 0.0 | 0 | 0.542 | 0.0346313 |
| 13 | #% increased Armour and Energy Shield | explicit.stat_3321629045 | 0.2435 | 6.0–100.0 | 53 | 0.0 | 0 | 0.542 | 0.0346313 |
| 14 | #% increased Evasion and Energy Shield | explicit.stat_1999113824 | 0.2435 | 6.0–100.0 | 53 | 0.0 | 0 | 0.542 | 0.0346313 |
| 15 | # to Strength and Dexterity | explicit.stat_538848803 | 0.9777 | 9.0–15.0 | 12 | 12.379 | 0.224997 | 2.175 | 0.138972 |
| 16 | # to Strength and Intelligence | explicit.stat_1535626285 | 0.9777 | 9.0–15.0 | 12 | 0.0 | 0 | 2.175 | 0.138972 |
| 17 | #% to Chaos Resistance | explicit.stat_2923486259 | 0.6883 | 4.0–27.0 | 16 | 0.0 | 0 | 1.531 | 0.0978237 |
| 18 | # to maximum Energy Shield (Local) | explicit.stat_4052037485 | 0.2346 | 5.0–73.0 | 39 | 0.0 | 0 | 0.522 | 0.0333534 |
| 19 | # to Evasion Rating (Local) | explicit.stat_53045048 | 0.0674 | 6.0–207.0 | 107 | 0.0 | 0 | 0.15 | 0.0095843 |
| 20 | # to Armour (Local) | explicit.stat_3484657501 | 0.0148 | 9.0–221.0 | 115 | 0.0 | 0 | 0.033 | 0.00210855 |

**Amulet / `balanced`** (objective returned: `balanced`; 35 modifiers; blank-slot FullDPS 6121.4806566237, TotalEHP 2178.3993254338)

| # | Modifier | stat_id | weight | roll_min–roll_max | Probe size | DPS per unit | DPS % per unit | EHP per unit | EHP % per unit |
|---|---|---|---|---|---|---|---|---|---|
| 1 | # to Accuracy Rating | explicit.stat_803737631 | 0.3238 | 11.0–450.0 | 231 | 2.494 | 0.0407418 | 0.0 | 0 |
| 2 | # to Level of all Melee Skills | explicit.stat_9187492 | 37.3218 | 1.0–3.0 | 2 | 287.448 | 4.69573 | 0.0 | 0 |
| 3 | #% increased Critical Hit Chance | explicit.stat_587431675 | 2.9502 | 10.0–38.0 | 24 | 22.722 | 0.371185 | 0.0 | 0 |
| 4 | #% of Damage is taken from Mana before Life | explicit.stat_458438597 | 5.1802 | 8.0–16.0 | 12 | 0.0 | 0 | 19.208 | 0.881748 |
| 5 | #% increased maximum Energy Shield | explicit.stat_2482852589 | 1.9309 | 10.0–50.0 | 30 | 0.0 | 0 | 7.16 | 0.328682 |
| 6 | #% to Fire and Chaos Resistances | explicit.stat_378817135 | 3.8316 | 13.0–17.0 | 15 | 0.0 | 0 | 14.208 | 0.652222 |
| 7 | #% to Lightning and Chaos Resistances | explicit.stat_3465022881 | 3.8316 | 13.0–17.0 | 15 | 0.0 | 0 | 14.208 | 0.652222 |
| 8 | #% increased Critical Damage Bonus | explicit.stat_3556824919 | 2.2804 | 10.0–39.0 | 25 | 17.563 | 0.286908 | 0.0 | 0 |
| 9 | #% to all Elemental Resistances | explicit.stat_2901986750 | 4.927 | 3.0–18.0 | 11 | 0.0 | 0 | 18.269 | 0.838643 |
| 10 | #% to Cold and Chaos Resistances | explicit.stat_3393628375 | 3.4491 | 13.0–17.0 | 15 | 0.0 | 0 | 12.789 | 0.587082 |
| 11 | #% to Lightning Resistance | explicit.stat_1671376347 | 1.7846 | 6.0–45.0 | 26 | 0.0 | 0 | 6.617 | 0.303755 |
| 12 | #% to Fire Resistance | explicit.stat_3372524247 | 1.7846 | 6.0–45.0 | 26 | 0.0 | 0 | 6.617 | 0.303755 |
| 13 | #% increased Global Armour, Evasion and Energy Shield | explicit.stat_1177404658 | 1.9319 | 15.0–30.0 | 23 | 0.0 | 0 | 7.163 | 0.328819 |
| 14 | #% to all Elemental Resistances | implicit.stat_2901986750 | 4.7302 | None–None |  | 0.0 | 0 | 17.539 | 0.805132 |
| 15 | # to Level of all Projectile Skills | explicit.stat_1202301673 | 21.2267 | 1.0–3.0 | 2 | 163.485 | 2.67068 | 0.0 | 0 |
| 16 | # to Level of all Skills | explicit.stat_4283407333 | 41.5651 | 1.0–1.0 | 1 | 320.129 | 5.2296 | 0.0 | 0 |
| 17 | #% to Cold Resistance | explicit.stat_4220027924 | 1.5644 | 6.0–45.0 | 26 | 0.0 | 0 | 5.801 | 0.266296 |
| 18 | #% increased Skill Speed | explicit.stat_970213192 | 7.8236 | 3.0–6.0 | 5 | 60.257 | 0.984353 | 0.0 | 0 |
| 19 | # to Dexterity | explicit.stat_3261801346 | 1.951 | 5.0–33.0 | 19 | 15.026 | 0.245463 | 0.0 | 0 |
| 20 | # to all Attributes | explicit.stat_1379411836 | 2.5788 | 2.0–24.0 | 13 | 14.597 | 0.238455 | 2.535 | 0.11637 |
| 21 | # to Strength and Dexterity | explicit.stat_538848803 | 2.7389 | 9.0–15.0 | 12 | 15.813 | 0.25832 | 2.543 | 0.116737 |
| 22 | #% to Chaos Resistance | explicit.stat_2923486259 | 1.9869 | 4.0–27.0 | 16 | 0.0 | 0 | 7.367 | 0.338184 |
| 23 | # to maximum Life | explicit.stat_3299347043 | 0.3456 | 10.0–149.0 | 80 | 0.0 | 0 | 1.281 | 0.0588046 |
| 24 | #% increased maximum Life | explicit.stat_983749596 | 4.3337 | 3.0–8.0 | 6 | 0.0 | 0 | 16.069 | 0.737652 |
| 25 | # to Dexterity and Intelligence | explicit.stat_2300185227 | 2.0531 | 9.0–15.0 | 12 | 15.813 | 0.25832 | 0.0 | 0 |
| 26 | # to Dexterity | implicit.stat_3261801346 | 1.8952 | None–None |  | 14.597 | 0.238455 | 0.0 | 0 |
| 27 | # to all Attributes | implicit.stat_1379411836 | 2.7601 | None–None |  | 15.765 | 0.257536 | 2.644 | 0.121374 |
| 28 | # to maximum Energy Shield | explicit.stat_3489782002 | 0.3291 | 8.0–89.0 | 49 | 0.0 | 0 | 1.22 | 0.0560044 |
| 29 | # to Strength | explicit.stat_4080418644 | 0.6929 | 5.0–33.0 | 19 | 0.0 | 0 | 2.569 | 0.117931 |
| 30 | #% increased Dexterity | explicit.stat_4139681126 | 1.3646 | 7.0–10.0 | 9 | 10.51 | 0.17169 | 0.0 | 0 |
| 31 | # to maximum Life | implicit.stat_3299347043 | 0.3479 | None–None |  | 0.0 | 0 | 1.29 | 0.0592178 |
| 32 | # to Level of all Spell Skills | explicit.stat_124131830 | 5.9792 | 1.0–3.0 | 2 | 46.051 | 0.752285 | 0.0 | 0 |
| 33 | # to maximum Runic Ward | implicit.stat_3336230913 | 0.3291 | None–None |  | 0.0 | 0 | 1.22 | 0.0560044 |
| 34 | # to Strength | implicit.stat_4080418644 | 0.6836 | None–None |  | 0.0 | 0 | 2.535 | 0.11637 |
| 35 | # to Strength and Intelligence | explicit.stat_1535626285 | 0.6857 | 9.0–15.0 | 12 | 0.0 | 0 | 2.543 | 0.116737 |

**Amulet / `dps`** (objective returned: `FullDPS`; 15 modifiers; blank-slot FullDPS 6121.4806566237, TotalEHP 2178.3993254338)

| # | Modifier | stat_id | weight | roll_min–roll_max | Probe size | DPS per unit | DPS % per unit | EHP per unit | EHP % per unit |
|---|---|---|---|---|---|---|---|---|---|
| 1 | # to Accuracy Rating | explicit.stat_803737631 | 0.3238 | 11.0–450.0 | 231 | 2.494 | 0.0407418 | 0.0 | 0 |
| 2 | # to Level of all Melee Skills | explicit.stat_9187492 | 37.3218 | 1.0–3.0 | 2 | 287.448 | 4.69573 | 0.0 | 0 |
| 3 | #% increased Critical Hit Chance | explicit.stat_587431675 | 2.9502 | 10.0–38.0 | 24 | 22.722 | 0.371185 | 0.0 | 0 |
| 4 | #% increased Critical Damage Bonus | explicit.stat_3556824919 | 2.2804 | 10.0–39.0 | 25 | 17.563 | 0.286908 | 0.0 | 0 |
| 5 | # to Level of all Projectile Skills | explicit.stat_1202301673 | 21.2267 | 1.0–3.0 | 2 | 163.485 | 2.67068 | 0.0 | 0 |
| 6 | # to Level of all Skills | explicit.stat_4283407333 | 41.5651 | 1.0–1.0 | 1 | 320.129 | 5.2296 | 0.0 | 0 |
| 7 | #% increased Skill Speed | explicit.stat_970213192 | 7.8236 | 3.0–6.0 | 5 | 60.257 | 0.984353 | 0.0 | 0 |
| 8 | # to Dexterity | explicit.stat_3261801346 | 1.951 | 5.0–33.0 | 19 | 15.026 | 0.245463 | 0.0 | 0 |
| 9 | # to Dexterity and Intelligence | explicit.stat_2300185227 | 2.0531 | 9.0–15.0 | 12 | 15.813 | 0.25832 | 0.0 | 0 |
| 10 | # to Strength and Dexterity | explicit.stat_538848803 | 2.0531 | 9.0–15.0 | 12 | 15.813 | 0.25832 | 2.543 | 0.116737 |
| 11 | # to Dexterity | implicit.stat_3261801346 | 1.8952 | None–None |  | 14.597 | 0.238455 | 0.0 | 0 |
| 12 | # to all Attributes | explicit.stat_1379411836 | 1.8952 | 2.0–24.0 | 13 | 14.597 | 0.238455 | 2.535 | 0.11637 |
| 13 | # to all Attributes | implicit.stat_1379411836 | 2.0469 | None–None |  | 15.765 | 0.257536 | 2.644 | 0.121374 |
| 14 | #% increased Dexterity | explicit.stat_4139681126 | 1.3646 | 7.0–10.0 | 9 | 10.51 | 0.17169 | 0.0 | 0 |
| 15 | # to Level of all Spell Skills | explicit.stat_124131830 | 5.9792 | 1.0–3.0 | 2 | 46.051 | 0.752285 | 0.0 | 0 |

**Amulet / `ehp`** (objective returned: `TotalEHP`; 25 modifiers; blank-slot FullDPS 6121.4806566237, TotalEHP 2178.3993254338)

| # | Modifier | stat_id | weight | roll_min–roll_max | Probe size | DPS per unit | DPS % per unit | EHP per unit | EHP % per unit |
|---|---|---|---|---|---|---|---|---|---|
| 1 | #% of Damage is taken from Mana before Life | explicit.stat_458438597 | 8.6337 | 8.0–16.0 | 12 | 0.0 | 0 | 19.208 | 0.881748 |
| 2 | #% increased maximum Energy Shield | explicit.stat_2482852589 | 3.2182 | 10.0–50.0 | 30 | 0.0 | 0 | 7.16 | 0.328682 |
| 3 | #% to Fire and Chaos Resistances | explicit.stat_378817135 | 6.3861 | 13.0–17.0 | 15 | 0.0 | 0 | 14.208 | 0.652222 |
| 4 | #% to Lightning and Chaos Resistances | explicit.stat_3465022881 | 6.3861 | 13.0–17.0 | 15 | 0.0 | 0 | 14.208 | 0.652222 |
| 5 | #% to all Elemental Resistances | explicit.stat_2901986750 | 8.2116 | 3.0–18.0 | 11 | 0.0 | 0 | 18.269 | 0.838643 |
| 6 | #% to Cold and Chaos Resistances | explicit.stat_3393628375 | 5.7485 | 13.0–17.0 | 15 | 0.0 | 0 | 12.789 | 0.587082 |
| 7 | #% to Lightning Resistance | explicit.stat_1671376347 | 2.9743 | 6.0–45.0 | 26 | 0.0 | 0 | 6.617 | 0.303755 |
| 8 | #% to Fire Resistance | explicit.stat_3372524247 | 2.9743 | 6.0–45.0 | 26 | 0.0 | 0 | 6.617 | 0.303755 |
| 9 | #% increased Global Armour, Evasion and Energy Shield | explicit.stat_1177404658 | 3.2198 | 15.0–30.0 | 23 | 0.0 | 0 | 7.163 | 0.328819 |
| 10 | #% to all Elemental Resistances | implicit.stat_2901986750 | 7.8837 | None–None |  | 0.0 | 0 | 17.539 | 0.805132 |
| 11 | #% to Cold Resistance | explicit.stat_4220027924 | 2.6074 | 6.0–45.0 | 26 | 0.0 | 0 | 5.801 | 0.266296 |
| 12 | #% to Chaos Resistance | explicit.stat_2923486259 | 3.3115 | 4.0–27.0 | 16 | 0.0 | 0 | 7.367 | 0.338184 |
| 13 | # to maximum Life | explicit.stat_3299347043 | 0.576 | 10.0–149.0 | 80 | 0.0 | 0 | 1.281 | 0.0588046 |
| 14 | #% increased maximum Life | explicit.stat_983749596 | 7.2228 | 3.0–8.0 | 6 | 0.0 | 0 | 16.069 | 0.737652 |
| 15 | # to maximum Energy Shield | explicit.stat_3489782002 | 0.5486 | 8.0–89.0 | 49 | 0.0 | 0 | 1.22 | 0.0560044 |
| 16 | # to Strength | explicit.stat_4080418644 | 1.1549 | 5.0–33.0 | 19 | 0.0 | 0 | 2.569 | 0.117931 |
| 17 | # to maximum Life | implicit.stat_3299347043 | 0.5799 | None–None |  | 0.0 | 0 | 1.29 | 0.0592178 |
| 18 | # to maximum Runic Ward | implicit.stat_3336230913 | 0.5486 | None–None |  | 0.0 | 0 | 1.22 | 0.0560044 |
| 19 | # to Strength | implicit.stat_4080418644 | 1.1393 | None–None |  | 0.0 | 0 | 2.535 | 0.11637 |
| 20 | # to all Attributes | explicit.stat_1379411836 | 1.1393 | 2.0–24.0 | 13 | 14.597 | 0.238455 | 2.535 | 0.11637 |
| 21 | # to Strength and Intelligence | explicit.stat_1535626285 | 1.1428 | 9.0–15.0 | 12 | 0.0 | 0 | 2.543 | 0.116737 |
| 22 | # to Strength and Dexterity | explicit.stat_538848803 | 1.1428 | 9.0–15.0 | 12 | 15.813 | 0.25832 | 2.543 | 0.116737 |
| 23 | # to maximum Energy Shield | implicit.stat_3489782002 | 0.5486 | None–None |  | 0.0 | 0 | 1.22 | 0.0560044 |
| 24 | # to all Attributes | implicit.stat_1379411836 | 1.1886 | None–None |  | 15.765 | 0.257536 | 2.644 | 0.121374 |
| 25 | #% increased Strength | explicit.stat_734614379 | 0.1219 | 7.0–10.0 | 9 | 0.0 | 0 | 0.271 | 0.0124403 |

- **Verification:**

| Slot | Modifier tested | Probe | Expected ΔDPS (per_unit × probe) | Measured ΔDPS (blank+mod − blank) | Expected ΔEHP | Measured ΔEHP | Match | Literal call ΔDPS / ΔEHP | `edit_slot` ΔDPS / ΔEHP (vs current item) |
|---|---|---|---|---|---|---|---|---|---|
| Body Armour | `+10% to all Elemental Resistances` (implicit entry; roll null, probe 10 is a guess) | 10 | 0.000000 | 0 | 217.880000 | 187.543481 | NO | 0.0 / 0.0 | n/a (slot empty) |
| Body Armour | `15% of Damage is taken from Mana before Life` | 15 | 0.000000 | 0 | 298.290000 | 298.2880011 | yes | 0.0 / 0.0 | n/a (slot empty) |
| Body Armour | `+12 to Strength and Dexterity` | 12 | 248.544000 | 248.5401063 | 30.516000 | 30.51080637 | yes | 0.0 / 0.0 | n/a (slot empty) |
| Body Armour | `+12 to Dexterity and Intelligence` | 12 | 248.544000 | 248.5401063 | 0.000000 | 0 | yes | 0.0 / 0.0 | n/a (slot empty) |
| Helmet | `+10% to all Elemental Resistances` (implicit entry; roll null, probe 10 is a guess) | 10 | 0.000000 | 0 | 112.610000 | 108.8526874 | NO | 0.0 / 0.0 | 0.0 / 183.03 |
| Helmet | `+12 to Strength and Dexterity` | 12 | 148.548000 | 148.5509138 | 26.100000 | 26.10173031 | yes | 0.0 / 0.0 | 248.54 / 30.51 |
| Helmet | `+12 to Dexterity and Intelligence` | 12 | 148.548000 | 148.5509138 | 0.000000 | 0 | yes | 0.0 / 0.0 | 248.54 / 0.0 |
| Helmet | `+15% to Fire and Chaos Resistances` | 15 | 0.000000 | 0 | 83.370000 | 83.37456807 | yes | 0.0 / 0.0 | 0.0 / 216.03 |
| Amulet | `+1 to Level of all Skills` | 1 | 320.129000 | 320.1294348 | 0.000000 | 0 | yes | 0.0 / 0.0 | 401.83 / 0.0 |
| Amulet | `+2 to Level of all Melee Skills` | 2 | 574.896000 | 574.8956314 | 0.000000 | 0 | yes | 0.0 / 0.0 | 734.76 / 0.0 |
| Amulet | `12% of Damage is taken from Mana before Life` | 12 | 0.000000 | 0 | 230.496000 | 230.4952736 | yes | 0.0 / 0.0 | 0.0 / 230.5 |
| Amulet | `+11% to all Elemental Resistances` | 11 | 0.000000 | 0 | 200.959000 | 200.9593474 | yes | 0.0 / 0.0 | 0.0 / 205.24 |

  Verification calls, each run twice: for each slot, `poe2_pob_what_if {"slot": "b0", "equip_items": {"<slot>": "Rarity: RARE\nStat Tester\n<base>"}, "apply": false}` (blank), the same call with the modifier line appended (equivalent), the literal `poe2_pob_what_if {"slot": "b0", "add_mod_lines": ["<line>"], "apply": false}`, and `poe2_pob_what_if {"slot": "b0", "edit_slot": "<slot>", "add_mod_lines": ["<line>"], "apply": false}`.
- **Answer:** The top weights are Amulet +1/+2 skill levels (320.129 FullDPS per +1 to Level of all Skills), the Str/Dex hybrid attributes on Helmet and Body (+12 → +248.54 / +148.55 FullDPS vs blank), and for EHP: all-res, Mana-before-Life and Fire/Chaos res. All 10/10 explicit-modifier probes reproduce exactly (within the tool's 3-dp rounding) when replayed as blank-item swaps. The two implicit `all Elemental Resistances` entries (roll null) do not: their probe size is not exposed, and the response is non-linear (resist caps).
- **Status:** MEASURED
- **Notes:** (1) The literal verify call in the question (`add_mod_lines` without `edit_slot`) returns ΔDPS 0.0 / ΔEHP 0.0 every time: poe2brain silently ignores `add_mod_lines` unless `edit_slot` is set (same finding as DOC3 INV1). (2) The weights are blank-relative, not build-relative. Example: Helmet `+12 to Strength and Dexterity` is +148.55 vs a blank Kamasan Tiara but +248.54 added to the current Gloom Visor (`edit_slot`), and swapping the real helmet for a blank costs −2200.04 FullDPS. (3) In Body/Helmet/Amulet, tied weights (e.g. Str+Dex vs Dex+Int, both 1.6073 on Helmet) swap order between runs; per-modifier values were identical in both runs. (4) Body Armour `dps` returns only 3 modifiers. (5) The tool also builds a trade2 filter (`trade2_weighted_filter`, status `securable`). It is built offline as text and was not sent; no trade call was made, and the filter is ignored here as the doc asks.

## R3: Passive nodes
- **Calls:**
  - `poe2_pob_suggest_nodes {"slot": "b0", "mode": "perPoint", "stat": "FullDPS", "top": 5, "max_path_dist": 5}`
  - `poe2_pob_suggest_nodes {"slot": "b0", "mode": "perPoint", "stat": "TotalEHP", "top": 5, "max_path_dist": 5}`
  - `poe2_pob_what_if {"slot": "b0", "alloc_node_ids": [49220, 53960, 17248, 55342, 10364], "apply": false}`
  - `poe2_pob_what_if {"slot": "b0", "alloc_node_ids": [48198, 13411, 55276, 44343, 52980], "apply": false}`
  - `poe2_pob_what_if {"slot": "b0", "alloc_node_ids": [49220], "apply": false}`
- **Result (b0):**

| Stat | Rank | Node id | Name | Points to reach (path_dist) | Path node ids | Single-node Δ (%) | Full-path Δ (%) | Δ per point (%) |
|---|---|---|---|---|---|---|---|---|
| FullDPS | 1 | 49220 | Flow Like Water | 5 | [49220, 53960, 17248, 55342, 10364] | 685.10055194422 (8.8952335376007) | 899.54955925816 (11.679604381487) | 179.90991185163 (2.3359208762975) |
| FullDPS | 2 | 48198 | Step Like Mist | 5 | [48198, 13411, 55276, 44343, 52980] | 123.85541541456 (1.608118460688) | 123.85541541456 (1.608118460688) | 24.771083082911 (0.32162369213759) |
| TotalEHP | — | — | (no upgrades returned: `count` 0) | — | — | — | — | — |
- **Answer:** Only 2 notables are within 5 points for FullDPS: Flow Like Water (+899.54955925816 FullDPS over a 5-point path, 179.90991185163 per point) and Step Like Mist. TotalEHP returns no candidates (`count` 0).
- **Verification:** what_if with the #1 path gives FullDPS 8601.4333720694, Δ 899.5495593 vs `full_path_delta` 899.54955925816: match. The #2 path gives Δ 123.8554154 vs 123.85541541456: match. Allocating only node 49220 gives the same Δ 899.5495593, because what_if pathed the travel nodes itself. Repeat runs were identical.
- **Status:** MEASURED
- **Notes:** The path allocation also raises TotalEHP 37.8333999 (#1) and 43.93556118 (#2) from the +Str travel nodes. Even so, the TotalEHP perPoint ranking returns nothing, which suggests it considers notables only and those notables score ≤0 EHP. The tree is the 2-node decode-loss tree, so this ranking does not reflect the real build. `survival_check` note verbatim: "Elemental resistances are below cap after Act/Endgame penalties; plan gear/rune/passive resistance budget alongside pure DPS nodes."

## R4: What the build depends on
- **Calls:**
  - `poe2_pob_ablate {"slot": "b0", "kind": "gem", "top_k": 10}`
  - `poe2_pob_ablate {"slot": "b0", "kind": "item", "top_k": 10}`
  - `poe2_pob_ablate {"slot": "b0", "kind": "node", "top_k": 10}`

**kind = gem** (baseline FullDPS 7701.88, TotalEHP 2224.78; 5/5 evaluated)

| Removed | DPS after | DPS change % | EHP after | EHP change % | Spirit Δ | Notes |
|---|---|---|---|---|---|---|
| Lightning Attunement (support on Storm Wave) | 7170.48 | -6.9 | 2224.78 | 0.0 | None |  |
| Pinpoint Critical (support on Storm Wave) | 7599.71 | -1.33 | 2224.78 | 0.0 | None |  |
| Branching Fissures II (support on Storm Wave) | 7701.88 | 0.0 | 2224.78 | 0.0 | None | Zero measured DPS/EHP impact in PoB2 (dead or unmodeled support). |
| Magnified Area II (support on Storm Wave) | 7701.88 | 0.0 | 2224.78 | 0.0 | None | Zero measured DPS/EHP impact in PoB2 (dead or unmodeled support). |
| Culmination II (support on Storm Wave) | 7701.88 | 0.0 | 2224.78 | 0.0 | None | Zero measured DPS/EHP impact in PoB2 (dead or unmodeled support). |

**kind = item** (baseline FullDPS 7701.88, TotalEHP 2224.78; 8/8 evaluated)

| Removed | DPS after | DPS change % | EHP after | EHP change % | Spirit Δ | Notes |
|---|---|---|---|---|---|---|
| Weapon 1: Tempest Spire | 0.0 | -100.0 | 2224.78 | 0.0 | 0.0 |  |
| Helmet: Gloom Visor | 5501.84 | -28.56 | 1511.29 | -32.07 | 0.0 |  |
| Ring 2: Kraken Loop | 6330.86 | -17.8 | 1533.84 | -31.06 | 0.0 |  |
| Ring 1: Blight Band | 6227.77 | -19.14 | 1612.63 | -27.52 | 0.0 |  |
| Belt: Ingenuity | 6644.25 | -13.73 | 1673.9 | -24.76 | 0.0 |  |
| Amulet: Sol Locket | 6121.48 | -20.52 | 2178.4 | -2.08 | -59.0 | Supplies +59 total Spirit. |
| Flask 1: Seething Ultimate Life Flask of the Brewer | 7701.88 | 0.0 | 2224.78 | 0.0 | 0.0 | Zero measured DPS/EHP/Spirit impact in PoB2. |
| Jewel 2491: Storm Eye | 7701.88 | 0.0 | 2224.78 | 0.0 | 0.0 | Zero measured DPS/EHP/Spirit impact in PoB2. |

**kind = node** (baseline FullDPS 7701.88, TotalEHP 2224.78; 0/0 evaluated)

| Removed | DPS after | DPS change % | EHP after | EHP change % | Spirit Δ | Notes |
|---|---|---|---|---|---|---|
| (none) | | | | | | No ablation candidates found for kind='node' in slot 'b0'. |
- **Answer:** The biggest dependencies: gem, Lightning Attunement (−6.9% DPS); item, Weapon 1 Tempest Spire (−100% DPS; the biggest EHP dependency is Helmet Gloom Visor at −32.07%); node, none. Ablate finds no node candidates, because b0 keeps only 2 allocated nodes after decode loss.
- **Verification:** both runs identical. The gem rows agree with R1 `current_support_impacts`: Lightning Attunement 7701.8838128113 → 7170.4793976471 (−6.89966803031%) and Pinpoint Critical → 7599.7144847096. Ablate reports the same values rounded to 2 dp.
- **Status:** MEASURED
- **Notes:** ablate rounds all values to 2 dp. Zero-impact entries: Branching Fissures II, Magnified Area II, Culmination II, Flask 1 and Jewel Storm Eye. Ablate lists Amulet Sol Locket as supplying +59 Spirit. Summary note verbatim: "Zero-impact support gem(s) detected on Storm Wave: Branching Fissures II, Magnified Area II, Culmination II."

## I1: Item test
- **Calls:**
  - `poe2_inspect_base {"name": "Ruby Ring"}`
  - `poe2_parse_item {"item_text": "<I1 item text>"}`
  - `poe2_pob_eval_item {"slot": "b0", "equip_slot": "Ring 1", "item_text": "<I1 item text>"}`
  - `poe2_pob_what_if {"slot": "b0", "equip_items": {"Ring 1": "<I1 item text>"}, "apply": false}`
- **Base:** `Ruby Ring` (`Metadata/Items/Rings/FourRing3`), implicit `+(20-30)% to Fire Resistance`, drop_level 8, is_live_poe2 true. The range 20–30 includes 25%: yes.
- **Parsed fields:** `item_class`="Rings"; `rarity`="rare"; `name`="Workbench Test Band"; `base_type`="Ruby Ring"; `item_level`=80; `quality`=0; `identified`=true; `corrupted`=false; `rune_sockets`=0; `requirements`={"level": 60, "strength": 0, "dexterity": 0, "intelligence": 0}; `note`=null

| Mod | Domain | Values | trade_stat_ids |
|---|---|---|---|
| +25% to Fire Resistance | implicit | [25.0] | ['implicit.stat_3372524247'] |
| +70 to maximum Life | explicit | [70.0] | ['explicit.stat_3299347043'] |
| +35% to Cold Resistance | explicit | [35.0] | ['explicit.stat_4220027924'] |
| +30% to Lightning Resistance | explicit | [30.0] | ['explicit.stat_1671376347'] |
| +15 to Dexterity | explicit | [15.0] | ['explicit.stat_3261801346'] |
| Adds 5 to 10 Physical Damage to Attacks | explicit | [5.0, 10.0] | ['explicit.stat_3032590688'] |

  Every other field is null/false/empty (no warning; `note` null). `pob_item_text`: `"Rarity: RARE\nWorkbench Test Band\nRuby Ring\nLevelReq: 60\nItem Level: 80\nImplicits: 1\n{implicit}+25% to Fire Resistance\n+70 to maximum Life\n+35% to Cold Resistance\n+30% to Lightning Resistance\n+15 to Dexterity\nAdds 5 to 10 Physical Damage to Attacks\n"`. The parser accepted the text unchanged, so no fix was made.
- **Result (b0, Ring 1, replacing Blight Band):**

| Stat | Before | After (what_if) | Δ (what_if) | Δ (eval_item) |
|---|---|---|---|---|
| FullDPS | 7701.8838128113 | 6875.0056441085 | -826.8781687 | -826.8781687028004 |
| TotalEHP | 2224.7757511206 | 2553.592791196 | 328.8170401 | 328.81704007543 |
| Life | 1385.0 | 1360.0 | -25 | -25.0 |
| EnergyShield | 626.0 | 626.0 | 0 | 0.0 |
| PhysicalMaximumHitTaken | 2011.0 | 1986.0 | -25 | -25.0 |
| FireMaximumHitTaken | 3408.0 | 7093.0 | 3685 | not returned |
| ColdMaximumHitTaken | 1952.0 | 4138.0 | 2186 | not returned |
| LightningMaximumHitTaken | 2718.0 | 2579.0 | -139 | not returned |
| ChaosMaximumHitTaken | 3538.0 | 2118.0 | -1420 | -1420.0 |
| FireResist | 44.0 | 75.0 | 31 | 31.0 |
| ColdResist | -3.0 | 55.0 | 58 | 58.0 |
| LightningResist | 29.0 | 26.0 | -3 | -3.0 |
| ChaosResist | 52.0 | 21.0 | -31 | -31.0 |
| Str | 7 | 7 | 0 | not returned |
| Dex | 51 | 76 | 25 | not returned |
| Int | 35 | 35 | 0 | not returned |

  eval_item exact values: FullDPS 7701.8838128113 → 6875.0056441085 (-10.736050929869%); TotalEHP 2224.7757511206 → 2553.592791196 (14.779783531433%); `elemental_max_hit_delta` 627.0; `uncaps_resists` true; `is_brick` true; `breaks_spirit` false. Warnings verbatim: ["Cold Resistance uncapped (55% < 75%)", "Lightning Resistance uncapped (26% < 75%)"]. what_if warning verbatim: ["Unmet Attribute requirements after mutation (Str 7/15, Dex 76/157, Int 35/107)."].
- **Answer:** On b0 the ring is a DPS loss and an EHP gain: FullDPS -826.8781687028004 (-10.736050929869%) and TotalEHP +328.81704007543 (14.779783531433%), with fire res capped at 75 but cold (55) and lightning (26) still uncapped. Attribute requirements stay unmet (Str 7/15, Dex 76/157, Int 35/107), and the ring itself (LevelReq 60, no attribute requirement) adds no requirement warning.
- **Verification:** what_if `equip_items` gives FullDPS 6875.0056441085 and TotalEHP 2553.592791196, identical to eval_item's `full_dps_after` / `total_ehp_after` (what_if rounds its own delta fields to −826.88 / 328.82). Both runs were identical.
- **Status:** MEASURED
- **Notes:** eval_item does not return per-type Fire/Cold/Lightning max hit or attributes. It returns only `phys_max_hit_delta` (-25.0), an aggregate `elemental_max_hit_delta` (627.0) and `chaos_max_hit_delta` (-1420.0). The per-type values in the table come from what_if `after_stats`. eval_item sets `is_brick: true` even though EHP rises 14.78%, apparently because `uncaps_resists` is true (Cold and Lightning below 75%). Chaos res drops 52 → 21 (ChaosMaximumHitTaken −1420) because Ring 1 Blight Band is removed.

## M1: Mechanics claims register
- **Calls:**
  - `poe2_explain_mechanic {"topic": "heavy stun", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "light stun", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "poise", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "freeze", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "electrocute", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "pin", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "shock", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "chill", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "ignite", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "armour", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "evasion", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "deflection", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "block", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "energy shield", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "critical", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "leech", "limit": 4}`
  - `poe2_explain_mechanic {"topic": "spirit", "limit": 4}`
- **Topic → facts returned:**

| Topic | Facts (slug) |
|---|---|
| heavy stun | light_stun_vs_heavy_stun_mechanics, passive_block_cap_50_and_active_block |
| light stun | light_stun_vs_heavy_stun_mechanics |
| poise | light_stun_vs_heavy_stun_mechanics |
| freeze | shock_chill_freeze_electrocute_thresholds, meta_gems_energy_mechanics |
| electrocute | shock_chill_freeze_electrocute_thresholds |
| pin | atlas_masters_and_pinnacles_0_5 |
| shock | shock_chill_freeze_electrocute_thresholds, meta_gems_energy_mechanics |
| chill | shock_chill_freeze_electrocute_thresholds |
| ignite | ignite_flammability_system |
| armour | armour_formula_and_before_resistances, quality_multiplicative_more, armour_and_shield_movement_speed_penalties |
| evasion | evasion_spells_and_acrobatics, keystone_glancing_blows, deflection_0_5_formula |
| deflection | deflection_0_5_formula, keystone_glancing_blows |
| block | keystone_glancing_blows, passive_block_cap_50_and_active_block |
| energy shield | energy_shield_chaos_2x_and_bleed_poison_bypass, keystone_eldritch_battery, grim_feast_minion_revival_rework, keystone_chaos_inoculation |
| critical | base_crit_damage_bonus_100 |
| leech | leech_one_second_and_40k_hit_cap |
| spirit | spirit_reservation_and_weapon_sets, grim_feast_minion_revival_rework |

**Register (verbatim):**

| slug | title | poe2_live_rule | formula_expr | source_ref | patch_verified |
|---|---|---|---|---|---|
| light_stun_vs_heavy_stun_mechanics | Dual Stun System: Light Stun (15% Floor) vs Heavy Stun Bar | PoE2 has TWO stun mechanics: (1) Light Stun (0.5s interrupt; <15% chance treated as 0%; each recent stun within 4s raises player Light Stun threshold by +50% more) and (2) Heavy Stun (3.0s incapacitation when the Heavy Stun poise bar fills; players cannot be Heavy Stunned except during Raise Shield, Parry, Sprint end, or Mounted combat). Player Physical damage and Melee damage each grant 50% MORE Stun chance/buildup multiplicatively (2.25x combined). | `PhysMeleeStunMult = 1.50 * 1.50 = 2.25x; LightStunFloor = 15%` | RePoE keywords.min.json[Stun, HeavyStunPlayer] & PoB2 Data/Misc.lua | 0.5.5 |
| passive_block_cap_50_and_active_block | Passive Block Base Cap is 50% (NOT 75%) + Active Raise Shield / Parry | Base maximum passive Block chance in PoE2 0.5.5 is 50% (object_inherent_base_maximum_block_%_from_ot = 50; absolute hard cap 90% with +max block passives/uniques). Blocked hits deal 0 damage, still apply Light/Heavy Stun buildup, and cannot occur while Stunned/Frozen; red-glow Boss Windup attacks are Unblockable by default. Shields grant Active 'Raise Shield' and Bucklers grant 'Parry' (100% block in 210° front arc at the cost of Heavy Stun bar buildup). | `PassiveBlockCap_Base = 50%; HardCap = 90%; ActiveBlockArc = 210 deg` | PoB2 v0.23.1 Data/Misc.lua:L138,203 & RePoE keywords.min.json[Block, ChanceToBlock] | 0.5.5 |
| shock_chill_freeze_electrocute_thresholds | Shock (20% Base), Chill (30-50%), Freeze & Electrocute Buildup Thresholds | Shock applies a flat 20% increased damage taken base magnitude (8s on monsters, 4s on players; scaled by Shock Magnitude mods), with Shock chance proportional to Lightning hit vs Elemental Ailment Threshold. Chill slows by 30%-50% (<30% ignored). Freeze (Cold) and Electrocute (ONLY Lightning skills/supports explicitly stating Electrocute!) fill cumulative buildup bars against Freeze/Electrocute Thresholds. Base player Ailment Threshold is 50% of Max Life (1-Life CI characters MUST get '+Ailment/Stun Threshold from % of Max ES' passives/mods!). | `PlayerBaseAilmentThreshold = 0.50 * MaxLife; BaseShock = 20%; ChillRange = [30%, 50%]` | RePoE keywords.min.json[Shock, Chill, Freeze, Electrocute, AilmentThreshold] & PoB2 Misc.lua | 0.5.5 |
| meta_gems_energy_mechanics | Meta-Gems & Per-Skill Energy Trigger Scaling | Meta-Gems (Cast on Shock, Cast on Freeze, Cast on Critical, Cast on Minion Death, etc.) reserve Spirit, hold both triggered Skill Gems and Support Gems in their sockets, and build an independent Energy pool per Meta-Gem. Maximum Energy required to trigger scales directly with the cast/use time of socketed spells, and monster Power scales Energy gained. | `Trigger fires when Energy >= MaxEnergy(TriggeredSpellUseTimes)` | RePoE keywords.min.json[Meta, Energy] | 0.5.5 |
| atlas_masters_and_pinnacles_0_5 | Patch 0.5 Masters of the Atlas (Jado, Hilda, Doryani), Trials & Pinnacle Bosses | PoE2 0.5.5 features the Infinite Atlas with Masters of the Atlas (Jado, Hilda, Doryani) and mechanic-specific Atlas Passive Trees. Ascendancy Points 1-8 come from Trial of the Sekhemas (Honour) and/or Trial of Chaos (overhauled in 0.5.5) — there is NO Labyrinth. Core Pinnacles: Arbiter of Ash (+ Uber Arbiter via Crisis/Calamity fragments in Burning Monolith), Xesht (Breach), Olroth (Expedition), King in the Mists (Ritual), Simulacrum (Delirium), and Abyss Lords (Amanamu, Kurgal, Ulaman). | `AscendancyPoints = 8 max (4 sets of 2 via Sekhemas / Trial of Chaos)` | PoE2 Patch 0.3-0.5.5 Atlas & Pinnacle progression | 0.5.5 |
| ignite_flammability_system | Ignite Uses Flammability Debuff Buildup & Aggravation (No Flat PoE1 Crit-Ignite) | In PoE2, Fire Hit damage relative to the target's Elemental Ailment Threshold inflicts 'Flammability' magnitude (8s on monsters, 4s on players); total Flammability on the target determines the chance for hits to Ignite (4s base duration, 20% of hit Fire damage/sec = 1200%/min). Ignites (like Bleeding) can also be 'Aggravated' to deal 100% extra damage (2x DPS). | `BaseIgniteDPS = 0.20 * HitDamage (0.40 * HitDamage when Aggravated); Duration = 4s` | RePoE keywords.min.json[Ignite, Flammability, AggravateIgnite] & PoB2 Data/Misc.lua | 0.5.5 |
| armour_formula_and_before_resistances | Armour Mitigation Formula (10x Hit) & Applies BEFORE Elemental Resistances | PoE2 Armour uses a 10x raw-hit divisor (90% PDR cap): DR = A / (A + 10 * Hit). Crucially, when modifiers grant '% of Armour also applies to Fire/Cold/Lightning/Chaos Damage', Armour mitigation is calculated against the LARGE pre-resistance hit BEFORE Elemental/Chaos Resistances multiply it! Also, Armour Break below 0 (Overbreak) turns Armour negative, causing targets to take MORE Physical hit damage. | `Taken = RawHit * (1 - min(0.90, A / (A + 10 * RawHit))) * (1 - Resistance)` | PoB2 v0.23.1 Data.lua (ArmourRatio=10) & CalcDefence.lua:L363-372 | 0.5.5 |
| quality_multiplicative_more | Weapon & Armour Quality is Multiplicative (MORE), Not Additive | In PoE2, Martial Weapons gain 1% MORE Physical Damage per 1% Quality (1.20x at 20% default cap; up to 1.30x with Vaal Infusers), multiplying local % increased Physical Damage! Armours similarly gain 1% MORE local Armour, Evasion, Energy Shield, and Runic Ward per 1% Quality. | `LocalPhys = round((BasePhys + FlatPhys) * (1 + LocalIncPhys) * (1 + Quality / 100))` | RePoE keywords.min.json[Quality]; PoB2 v0.23.1 CalcSetup.lua | 0.5.5 |
| armour_and_shield_movement_speed_penalties | Equipped Body Armour & Shield Inherent Movement Speed Penalties | Body Armours and Shields apply inherent hidden movement speed penalties based on attribute requirements (pure Str Body Armour has the largest penalty, Dex/Int lightest). Holding Dodge Roll transitions into Sprint (+50% movement speed, dodge_roll_sprint_minimum_time_ms=100), but getting Hit while Sprinting causes heavy stun vulnerability. | `SprintSpeedBonus = +50% movement speed (stun vulnerable if hit)` | RePoE keywords.min.json[ArmourPenalties] & PoB2 Data/Misc.lua | 0.5.5 |
| evasion_spells_and_acrobatics | Evasion Rating Evades Attacks AND Projectile/Strike Spells (Acrobatics for AoE) | In PoE2, Evasion works against ALL non-AoE Hits — including Melee, Projectile Attacks, AND Projectile/Non-AoE Spells (can_evade_spells = 1), capped at 95% evade chance! Unavoidable AoE slams/spells cannot be evaded UNLESS the character allocates the Acrobatics keystone ('Can Evade all Hits; 75% less Evasion Rating'). | `MonsterHitPct = clamp(round(100 * (1 - 0.95 * E / (E + 4 * EnemyAcc))), 5, 100); EvadePct = 100 - MonsterHitPct` | PoB2 v0.23.1 Data/Misc.lua (can_evade_spells=1) & CalcDefence.lua:monsterHitChance | 0.5.5 |
| keystone_glancing_blows | Glancing Blows Affects Evasion & Deflection (NOT Block!) | In PoE2, Glancing Blows has NOTHING to do with Block! Its exact effect is: 'Chance to Evade is Unlucky; Chance to Deflect is Lucky'. | `P_evade_eff = p_ev^2; P_deflect_eff = 1 - (1 - p_def)^2` | RePoE keywords.min.json[GlancingBlows] & PoB2 CalcDefence.lua | 0.5.5 |
| deflection_0_5_formula | Deflection Layer & Reworked Patch 0.5 Formula (40% Mitigation, 95% Cap) | PoE2 replaces Spell Suppression on Dex/hybrid gear with Deflection Rating. Deflection rolls independently of Evasion against ALL hits (attacks & spells, including AoE), preventing 40% of hit damage (and ailment scaling) by default. Patch 0.5 reworked the Deflection vs Enemy Accuracy formula so 95% Deflect Chance cap is reachable at endgame. | `DeflectChancePct = clamp(100 - round(150 * Acc / (Acc + 0.12 * DeflectRating) - 50), 0, 95)` | PoB2 v0.23.1 CalcDefence.lua:calcs.deflectChance & Data/Misc.lua (BasePercentDamageDeflected=40) | 0.5.5 |
| energy_shield_chaos_2x_and_bleed_poison_bypass | Energy Shield: Chaos Removes 2x ES (Does NOT Bypass!), Bleed & Poison BOTH Bypass ES | PoE2 completely inverted PoE1's ES bypass rules: (1) Non-poison Chaos hit/DoT damage does NOT bypass Energy Shield — instead it removes TWICE (2x) as much Energy Shield! (2) Damage from BOTH Bleeding AND Poison bypasses Energy Shield to remove Life directly! Base ES Recharge is 12.5% per second after a 4.0-second delay without losing ES. | `ESLoss(ChaosHit) = 2 * MitigatedChaosHit; LifeLoss(Bleed \| Poison) = DirectToLife` | RePoE keywords.min.json[EnergyShield, ESRecharge] & PoB2 v0.23.1 CalcDefence.lua | 0.5.5 |
| keystone_eldritch_battery | Eldritch Battery (EB): Converts 100% Base ES to Mana & Doubles Mana Costs | In PoE2, Eldritch Battery converts 100% of Maximum Energy Shield into Maximum Mana (before % increased ES/Mana scaling rules apply) AND Doubles all Skill Mana Costs! | `ES -> Mana (100% conversion); ManaCostMultiplier = 2.0x` | RePoE keywords.min.json[EldritchBattery] | 0.5.5 |
| grim_feast_minion_revival_rework | Grim Feast Reworked from ES Overflow Aura into Minion Revival Skill (Stale 0.1 Trap!) | GGG disabled and completely reworked Grim Feast: it NO LONGER grants or overflows Energy Shield. In 0.5.5, Grim Feast is a Minion persistent skill that collects Remnants when your reviving minions die/expire (storing minion maximum life) and activates to mass-revive fallen minions. | `GrimFeast_ES_Bonus = 0 (Minion Revival Skill in 0.5.5)` | PoB2 v0.23.1 Skills/ & Patch 0.2-0.5 Skill Gems | 0.5.5 |
| keystone_chaos_inoculation | Chaos Inoculation (CI): Immune to Chaos AND Bleeding | In PoE2, Chaos Inoculation sets Maximum Life to 1 and grants complete Immunity to BOTH Chaos Damage AND Bleeding! | `MaxLife = 1; ChaosImmune = true; BleedImmune = true` | RePoE keywords.min.json[ChaosInoculation] | 0.5.5 |
| base_crit_damage_bonus_100 | Player Base Critical Hit Damage Bonus is +100% (2.0x Multiplier) | Players in PoE2 have an inherent +100% Critical Hit Damage Bonus (200% total damage on crit; monsters have +30%, player minions +70%). Modifiers to '% increased Critical Damage Bonus' scale that +100% base bonus multiplicatively unless stated as flat '+X% to Critical Damage Bonus'. | `CritMult = 1 + (BaseCritBonus_1.00 + FlatCritBonus) * (1 + IncCritBonus)` | PoB2 v0.23.1 Data/Misc.lua characterConstants.base_critical_hit_damage_bonus = 100 | 0.5.5 |
| leech_one_second_and_40k_hit_cap | Life/Mana/ES Leech Recovers Over 1 Second & Caps Per-Hit Input at 40,000 Damage | In PoE2, each Hit with Leech recovers the leeched amount linearly over 1.0 second (modified by monster Leech Resistance), and hits dealing more than 40,000 total damage are treated as 40,000 damage for Leech calculations (EffectiveMaxDamageForLeech = 40000). | `LeechInstance = min(HitDamage, 40000) * LeechPct * (1 - MonsterLeechRes) over 1.0s` | RePoE keywords.min.json[EnergyShieldLeech] & PoB2 Data/Misc.lua | 0.5.5 |
| spirit_reservation_and_weapon_sets | Spirit Reservation Resource & Per-Weapon-Set Spirit/Passives | Mana is NOT used for standard persistent reservations; Spirit powers Permanent Minions, Heralds, Persistent Buffs, and Meta-Gems (0 base Spirit; +100 from campaign bosses; flat/percent Spirit rolls on Sceptres, Solar Amulets, and 0.5 Body Armour/Amulet BaseSpirit prefixes). Weapon Sets 1 & 2 swap instantaneously (0ms base swap delay) and maintain independent Spirit totals, active persistent toggles, and Weapon Set Passive Skill Points. | `AvailableSpirit(ws) = Floor((CampaignSpirit + GearSpirit(ws)) * (1 + IncSpirit)) - ReservedSpirit(ws)` | RePoE keywords.min.json[Spirit, WeaponSets, WeaponSetPassiveSkillPoints] | 0.5.5 |

**Verdicts:**

| slug | Verdict | Calls / numbers |
|---|---|---|
| light_stun_vs_heavy_stun_mechanics | UNTESTED (physical ×1.5, melee ×1.5, 15% floor) | Attempted on scratch copies of b0, adding `Adds 100 to 100 Physical` vs `Adds 100 to 100 Lightning Damage to Attacks` on Ring 1. HeavyStunBuildupAvg base 0.017848557061559 → phys 0.025359210668285 (Δ 0.007510653607) and → lightning 0.024199190138892 (Δ 0.006350633077); ratio 1.182662187. CombinedDPS (group 1) 2871.5904783883 → 3995.9887663742 (Δ 1124.398288) and → 3924.0183852576 (Δ 1052.427907); ratio 1.068385094. Isolating the multiplier needs per-type pre-mitigation hit damage, and no tool exposes it: `<T>HitAverage` returns nothing, and `<T>Min`/`<T>Max` match only `PhysicalMinOnWeapon 1`, `*MindOverMatter` and `*MaximumHitTaken`. CombinedDPS includes enemy mitigation, so it is not a valid normaliser. Result: inconclusive. Melee cannot be toggled, and no light-stun output exists. |
| passive_block_cap_50_and_active_block | CONFIRMED-BY-CALC (50% base, 90% hard cap); 210° arc UNTESTED | `calc_breakdown BlockChanceMax`: BaseBlockChanceMax BASE 50 (Base). With `+100% to Block chance` on Amulet: block_chance 50.0, block_chance_max 50.0. Adding `+60% to maximum Block chance`: block_chance 90.0, block_chance_max 90.0 (110 is clamped to 90). No tool models the active-block arc. |
| shock_chill_freeze_electrocute_thresholds | CONFIRMED-BY-CALC (0.5 × MaxLife ailment threshold, 20% base shock); chill range UNTESTED | `calc_breakdown AilmentThreshold`: AilmentThreshold 693 (BASE, Base) vs 0.5 × Life 1385.0 = 692.5 (rounded up). Shock off (`set_config conditionEnemyShocked false`): FullDPS 6418.2365106761 vs 7701.8838128113, ratio 1.2 = 1.2, i.e. 20% more damage taken. No chill-effect output exists to test the 30–50% range. |
| meta_gems_energy_mechanics | UNTESTED | b0 has no meta gem, and no tool exposes Energy or trigger counts. |
| atlas_masters_and_pinnacles_0_5 | UNTESTED | Atlas progression and the ascendancy-point count are not part of the PoB2 calc. Note: this fact was returned for topic `pin` but is unrelated to Pin. |
| ignite_flammability_system | CONFIRMED-BY-CALC (4 s duration); 0.20 × hit UNTESTED | Scratch copy of b0 + `Adds 100 to 100 Fire Damage to Attacks`, `100% chance to Ignite` on Ring 1: IgniteChance 100, IgniteDuration 4, IgniteDPS 95.205930310813 (b0 baseline: no IgniteDPS key). The 0.20 coefficient needs the fire hit damage, which no tool exposes (see the stun row). |
| armour_formula_and_before_resistances | CONFIRMED-BY-CALC | Phys max hit with armour A solves H·(1 − A/(A+10H)) = pool, with pool = phys_max_hit at A=0 = 2011.0. Predicted A=1000: 2106.467870; PoB2 2106.0 (armour 1000.0). Predicted A=5000: 2425.545862; PoB2 2425.0. Both match after floor. The 90% DR cap is not reached, so it is UNTESTED. |
| quality_multiplicative_more | UNTESTED | No tool returns per-weapon local physical damage (DOC2 O5). |
| armour_and_shield_movement_speed_penalties | UNTESTED | Sprint is not modelled in any tool output. |
| evasion_spells_and_acrobatics | CONFIRMED-BY-CALC (consistent) | Evasion 1007.0 → evade 10.0%; evasion 5007.0 → evade 35.0%. The formula fits both points with one enemy accuracy in [2098.1, 2195.0]. Enemy accuracy is not exposed (`calc_breakdown EnemyAccuracy` returns nothing), so the formula is confirmed as consistent, not reproduced from a known accuracy. |
| keystone_glancing_blows | UNTESTED | The keystone is not allocated or reachable on the 2-node b0 tree. |
| deflection_0_5_formula | CONFIRMED-BY-CALC (consistent) | `+1000 to Deflection Rating` → deflect 8.0%; `+5000` → 33.0%. Together with the evasion points, all four values fit one enemy accuracy in [2098.1, 2169.2]. |
| energy_shield_chaos_2x_and_bleed_poison_bypass | CONFIRMED-BY-CALC (2× ES vs chaos); bleed/poison bypass UNTESTED | b0 ChaosMaximumHitTaken 3538.0 = (Life 1385.0 + ES 626.0/2) / (1 − 52.0%) = 3537.5000. Without the 2×, it would be 4189.5833. With Eldritch Battery (ES 0) it is 2885.0 = 2885.4167. No tool models DoT pools. |
| keystone_eldritch_battery | CONTRADICTED-BY-CALC (mana cost ×2.0) | `Eldritch Battery` added on Amulet: ES 626.0 → 0.0, Mana 500.0 → 1157.0 (+657.0, i.e. ES converted and then scaled by the build's mana increases), but mana_cost 151.0 → 151.0: PoB2 applies no 2.0× cost multiplier. |
| grim_feast_minion_revival_rework | UNTESTED | b0 has no minions or Grim Feast. |
| keystone_chaos_inoculation | CONFIRMED-BY-CALC (Life 1, chaos immune); bleed immunity UNTESTED | `Chaos Inoculation` added on Amulet: life 1.0, chaos_immune true, chaos_max_hit 0.0, TotalEHP 808.93736805067. |
| base_crit_damage_bonus_100 | CONFIRMED-BY-CALC (base 100%) | `calc_breakdown CritMultiplier`: CritMultiplier BASE 100 (Base), BASE 26 (Sol Locket), MORE −30 (Pinpoint Critical) → 1 + (1.00 + 0.26) × 0.70 = 1.882 = PreEffectiveCritMultiplier 1.882 (CritMultiplier 1.88). The increased term is 0 here, so (1+Inc) is not exercised. |
| leech_one_second_and_40k_hit_cap | UNTESTED | b0 has no leech, and no output exposes the leech-instance cap. |
| spirit_reservation_and_weapon_sets | CONFIRMED-BY-CALC (sum, no increase) | `calc_breakdown Spirit`: 44 + 15 (Sol Locket) + 40 + 30 + 30 (quests) = 159; spirit_total 159, reserved 30, unreserved 129. IncSpirit is 0, so the multiplier and floor are not exercised; the weapon-set split is UNTESTED. |

  Calc calls used (each run twice, b0 unchanged): `poe2_pob_what_if {"slot": "b0", "edit_slot": "Amulet", "add_mod_lines": [<line(s)>], "apply": false}` for `+100% to Block chance`, `+60% to maximum Block chance`, `+1000/+5000 to Armour`, `+1000/+5000 to Evasion Rating`, `+1000/+5000 to Deflection Rating`, `Chaos Inoculation` and `Eldritch Battery`; `poe2_pob_what_if {"slot": "b0", "set_config": {"conditionEnemyShocked": false}, "apply": false}`; `poe2_pob_calc_breakdown {"slot": "b0", "query": "<Q>", "skill_group": 1}` for CritMultiplier, Spirit, BlockChanceMax, AilmentThreshold, EnemyAccuracy. Stun and ignite: for each test, `poe2_pob_load {"source": "<B0 code>", "slot": "scratch"}`, then `poe2_pob_what_if {"slot": "scratch", "edit_slot": "Ring 1", "add_mod_lines": [<line(s)>], "apply": true}`, then `poe2_pob_calc_breakdown {"slot": "scratch", "query": "<Q>", "skill_group": 1}` for HeavyStunBuildupAvg, FreezeBuildupAvg, Physical/Lightning/Cold/Fire/Chaos Min and Max, IgniteDPS, IgniteDuration, IgniteChance, CritChance, CombinedDPS (the baseline reads b0).
- **Answer:** 17 topics returned 19 distinct facts. Of these, 10 are confirmed by calc (at least in their tested numbers), 1 contradicted (keystone_eldritch_battery), and 8 untestable with the available tools.
- **Verification:** every calc above was run twice with identical results. Freeze check: FreezeBuildupAvg stays 0.00098642022661794 after adding physical, lightning or fire damage, which is consistent with PoB2 `buildupTypes.Freeze.ScalesFrom = Cold` only.
- **Status:** MEASURED (register text is CLAIM; each verdict is from a PoB2 calc or marked UNTESTED)
- **Notes:** Topics `light stun` and `poise` return only the heavy-stun fact; `electrocute`/`chill` return only the shock/chill/freeze fact. `pin` returns an unrelated Atlas fact, and the DB has no Pin fact. `<T>HitAverage`, `<T>Min`/`<T>Max` (per-type hit) and `EnemyAccuracy` have no matching output key; prefix matching returns unrelated keys (`PhysicalMinOnWeapon 1`, `*MindOverMatter`, `*MaximumHitTaken`). Melee ×1.5 note: the PoB2 source has a player `PhysicalHeavyStunBuildup` MORE (CalcSetup.lua L998) but no player melee stun multiplier (melee appears only in the monster-vs-player defence calc, CalcDefence.lua L2838). That is code reading, not a verdict.

## M2: Sources for survivability thresholds
- **Calls:**
  - `poe2_pob_hc_audit {"slot": "b0"}`
  - `poe2_search_knowledge {"query": "T15 map boss"}`
  - `poe2_search_knowledge {"query": "Pinnacle"}`
  - `poe2_search_knowledge {"query": "Uber Pinnacle"}`
- **Result (b0):**

| Risk | Metric | b0 value | Threshold | Condition | Source given by tool |
|---|---|---|---|---|---|
| uncapped_fire_resist | Uncapped Fire Resistance (44% / 75%) | 44.0 | 75.0 | value < cap (cap = value + PoB2 missing_fire_resist) | none |
| uncapped_cold_resist | Uncapped Cold Resistance (-3% / 75%) | -3.0 | 75.0 | value < cap (from PoB2 missing_cold_resist) | none |
| uncapped_lightning_resist | Uncapped Lightning Resistance (29% / 75%) | 29.0 | 75.0 | value < cap (from PoB2 missing_lightning_resist) | none |
| bleed_poison_es_bypass | Bleed & Poison Bypass 626 ES -> 1,385 Life | 1385.0 | 2000.0 | no CI, ES ≥ 400 and (ES > unreserved Life or unreserved Life < 2000) | none |
| chaos_2x_es_vulnerability | Chaos Hits Deal 2x ES Damage (Chaos Max Hit 3,538 @ 52% Res) | 3538.0 | 12000.0 | no CI, ES > 0 and (chaos res < 75 or chaos max hit < 12000) | none |
| low_pinnacle_phys_max_hit | Pinnacle Physical Slam One-Shot Risk (Phys Max Hit 2,011) | 2011.0 | 12000.0 | level ≥ 75 and phys max hit < 12000 | "HC Arbiter/Xesht slam benchmark" (a label, no citation) |
| unmet_attribute_requirements | Unmet Attribute Requirements (Str 7/15, Dex 51/157, Int 35/107) | None | None | any requirement unmet | none |
| mana_sustain_deficit | Net Mana Deficit (-163.5 Mana/s: 20.0 regen vs 183.5/s) | 20.0 | 183.5 | mana regen < mana cost per second | none |

  Other thresholds in the same output: the audit warning "Low Pinnacle Physical Max Hit (2,011 < 6,000)" (from `dewatered_audit.warnings`), `pinnacle_ready` false, `chaos_es_effective_pool` 1698.0, `bleed_poison_life_pool` 1385.0. The conditional thresholds that did not fire on b0 were read from the poe2brain source (`pob/hc_audit.py`), not from tool output: severity critical if phys max hit < 8000; chaos critical if chaos max hit < 7500 or chaos res < 30; `low_chaos_mitigation` at threshold 10000 (level ≥ 75, chaos res < 50 or chaos max hit < 8000); bleed critical if unreserved Life < 1600 or ES ≥ 2 × Life.
- **Knowledge search:**

| Query | Results (category: title) | Any max-hit number? |
|---|---|---|
| T15 map boss | mechanic_fact: Patch 0.5 Origins of Divinity Fortress Progression, Atlas Masters (Jado/Hilda/Doryani) & +1 Waystones; mechanic_fact: Waystone Modifier Count Controls Map Revives / Portals (0 Revives on 6-Mod Rare!); mechanic_fact: Patch 0.5 Masters of the Atlas (Jado, Hilda, Doryani), Trials & Pinnacle Bosses; mechanic_fact: Abyssal Desecration (Jawbones, Ribs, Collarbones), Well of Souls & Boss Omens; mechanic_fact: Tablets Go Directly Into the Map Device (Stale Lost-Tower Slotting Trap!); mechanic_fact: Culling Strike Thresholds Scale by Monster Rarity (35% / 20% / 10% / 5%); mechanic_fact: Lineage Support Gems (Drop-Only Build-Defining Supports); mechanic_fact: Patch 0.5.5 Forbidden Rites: Campaign Ritual Cascades, Sacred Blooms & Viridian Wildwood Wisps; keyword: Map Boss; keyword: Powerful Map Boss; keyword: Deadly Map Boss; keyword: Empowerment | no |
| Pinnacle | keyword: Pinnacle Boss; gem: Pinnacle of Power; mechanic_fact: Patch 0.5 Masters of the Atlas (Jado, Hilda, Doryani), Trials & Pinnacle Bosses; mechanic_fact: Culling Strike Thresholds Scale by Monster Rarity (35% / 20% / 10% / 5%); unique: Adonia's Ego; keyword: Deadly Map Boss; base_item: Ancient Crisis Fragment; base_item: Faded Crisis Fragment; base_item: Weathered Crisis Fragment; base_item: Primary Calamity Fragment; base_item: Secondary Calamity Fragment; base_item: Tertiary Calamity Fragment | no |
| Uber Pinnacle | mechanic_fact: Patch 0.5 Masters of the Atlas (Jado, Hilda, Doryani), Trials & Pinnacle Bosses; mechanic_fact: Culling Strike Thresholds Scale by Monster Rarity (35% / 20% / 10% / 5%); keyword: Pinnacle Boss; gem: Pinnacle of Power; unique: Adonia's Ego; keyword: Deadly Map Boss; base_item: Ancient Crisis Fragment; base_item: Faded Crisis Fragment; base_item: Weathered Crisis Fragment; base_item: Primary Calamity Fragment; base_item: Secondary Calamity Fragment; base_item: Tertiary Calamity Fragment | no |
- **Classification:**

| Number | Where | Class | Source |
|---|---|---|---|
| 8000 | Workbench T15 map boss Physical | HEURISTIC | none: no knowledge-DB hit, no tool output |
| 20000 | Workbench T15 map boss Fire/Cold/Lightning | HEURISTIC | none: no knowledge-DB hit, no tool output |
| 12000 | Workbench T15 map boss Chaos | HEURISTIC | none: no knowledge-DB hit, no tool output |
| 12000 | Workbench Pinnacle Physical | HEURISTIC | none: no knowledge-DB hit, no tool output |
| 32000 | Workbench Pinnacle Fire/Cold/Lightning | HEURISTIC | none: no knowledge-DB hit, no tool output |
| 18000 | Workbench Pinnacle Chaos | HEURISTIC | none: no knowledge-DB hit, no tool output |
| 16500 | Workbench Uber Pinnacle Physical | HEURISTIC | none: no knowledge-DB hit, no tool output |
| 45000 | Workbench Uber Pinnacle Fire/Cold/Lightning | HEURISTIC | none: no knowledge-DB hit, no tool output |
| 26000 | Workbench Uber Pinnacle Chaos | HEURISTIC | none: no knowledge-DB hit, no tool output |
| 12000 | hc_audit phys max hit (Pinnacle) | HEURISTIC | none: the only text is the label "HC Arbiter/Xesht slam benchmark" for phys |
| 12000 | hc_audit chaos max hit | HEURISTIC | none: the only text is the label "HC Arbiter/Xesht slam benchmark" for phys |
| 2000 | hc_audit unreserved Life (bleed/poison) | HEURISTIC | none: the only text is the label "HC Arbiter/Xesht slam benchmark" for phys |
| 6000 | audit warning phys max hit | HEURISTIC | none: the only text is the label "HC Arbiter/Xesht slam benchmark" for phys |
| 8000 | hc_audit phys critical severity (source code) | HEURISTIC | none: the only text is the label "HC Arbiter/Xesht slam benchmark" for phys |
| 7500 | hc_audit chaos critical severity (source code) | HEURISTIC | none: the only text is the label "HC Arbiter/Xesht slam benchmark" for phys |
| 10000 | hc_audit low_chaos_mitigation (source code) | HEURISTIC | none: the only text is the label "HC Arbiter/Xesht slam benchmark" for phys |
| 1600 | hc_audit bleed critical severity (source code) | HEURISTIC | none: the only text is the label "HC Arbiter/Xesht slam benchmark" for phys |
| 75 | hc_audit elemental resist cap | SOURCED | PoB2 calc: cap = resist + `missing_*_resist` on b0 (44+31, −3+78, 29+46) |
| 183.5 | hc_audit mana deficit | SOURCED | PoB2 calc output `mana_per_second_cost` 183.465 (a measured value, not a constant) |
- **Answer:** None of the Workbench boss-matrix numbers has a source in poe2brain. The knowledge DB has no max-hit thresholds for any tier, and hc_audit uses its own unsourced constants (12000 phys/chaos, 2000 Life, 6000 warning). The Workbench Pinnacle phys 12000 matches hc_audit's 12000, but both are unsourced, so it stays HEURISTIC. Only the 75% resist cap (from the PoB2 calc) is sourced.
- **Verification:** hc_audit run twice, identical results; its rip-risk list equals `dewatered_audit.hc_rip_risks`.
- **Status:** MEASURED
- **Notes:** hc_audit audits the dewatered (sustainable Pinnacle) stats; the configured boss is "Pinnacle". On this degraded b0, every risk fires.

## Machine-readable
```json
{"doc": "DOC4", "pob2_commit": "97b8e1d340ec2a498ac15818885033a1c6370236", "answers": [{"id": "R1", "build": "b0", "status": "MEASURED", "values": {"group_index": 1, "metric": "FullDPS", "top10": [{"name": "Rakiata's Flow", "dps_pct": 66.570564474768, "lineage": true}, {"name": "Zerphi's Infamy", "dps_pct": 20.023795801375, "lineage": true}, {"name": "Esh's Radiance", "dps_pct": 19.704168235397, "lineage": true}, {"name": "Lightning Penetration", "dps_pct": 19.443585424206, "lineage": false}, {"name": "Concentrated Area", "dps_pct": 11.969964292049, "lineage": false}, {"name": "Poison II", "dps_pct": 11.834712103397, "lineage": false}, {"name": "Poison III", "dps_pct": 11.834712103397, "lineage": false}, {"name": "Inhibitor", "dps_pct": 11.754563816258, "lineage": false}, {"name": "Bleed III", "dps_pct": 11.736727526003, "lineage": false}, {"name": "Bleed II", "dps_pct": 11.694106795356, "lineage": false}], "top10_dewater": [{"name": "Rakiata's Flow", "dps_pct": 65.361191782279, "lineage": true}, {"name": "Zerphi's Infamy", "dps_pct": 19.980036982013, "lineage": true}, {"name": "Esh's Radiance", "dps_pct": 19.203635749006, "lineage": true}, {"name": "Lightning Penetration", "dps_pct": 19.042572997562, "lineage": false}, {"name": "Concentrated Area", "dps_pct": 11.934994009107, "lineage": false}, {"name": "Rapid Attacks II", "dps_pct": 9.2422819479206, "lineage": false}, {"name": "Bleed III", "dps_pct": 8.5467909215296, "lineage": false}, {"name": "Bleed II", "dps_pct": 8.5010841637453, "lineage": false}, {"name": "Supercritical", "dps_pct": 8.4250946963374, "lineage": false}, {"name": "Bleed I", "dps_pct": 8.4036067501832, "lineage": false}], "order_identical": true}}, {"id": "R2", "build": "b0", "status": "MEASURED", "values": {"objectives": ["balanced", "dps", "ehp"], "weights": {"Body Armour|balanced": [{"label": "# to maximum Runic Ward", "weight": 0.3291, "dps_per_unit": 0.0, "ehp_per_unit": 1.22}, {"label": "#% to all Elemental Resistances", "weight": 5.876, "dps_per_unit": 0.0, "ehp_per_unit": 21.788}, {"label": "#% of Damage is taken from Mana before Life", "weight": 5.363, "dps_per_unit": 0.0, "ehp_per_unit": 19.886}, {"label": "#% to Lightning and Chaos Resistances", "weight": 3.9461, "dps_per_unit": 0.0, "ehp_per_unit": 14.632}, {"label": "#% to Fire and Chaos Resistances", "weight": 3.9461, "dps_per_unit": 0.0, "ehp_per_unit": 14.632}], "Body Armour|dps": [{"label": "# to Dexterity", "weight": 2.5561, "dps_per_unit": 19.687, "ehp_per_unit": 0.0}, {"label": "# to Strength and Dexterity", "weight": 2.6892, "dps_per_unit": 20.712, "ehp_per_unit": 2.543}, {"label": "# to Dexterity and Intelligence", "weight": 2.6892, "dps_per_unit": 20.712, "ehp_per_unit": 0.0}], "Body Armour|ehp": [{"label": "# to maximum Runic Ward", "weight": 0.5486, "dps_per_unit": 0.0, "ehp_per_unit": 1.22}, {"label": "#% to all Elemental Resistances", "weight": 9.7933, "dps_per_unit": 0.0, "ehp_per_unit": 21.788}, {"label": "#% of Damage is taken from Mana before Life", "weight": 8.9384, "dps_per_unit": 0.0, "ehp_per_unit": 19.886}, {"label": "#% to Fire and Chaos Resistances", "weight": 6.5768, "dps_per_unit": 0.0, "ehp_per_unit": 14.632}, {"label": "#% to Lightning and Chaos Resistances", "weight": 6.5768, "dps_per_unit": 0.0, "ehp_per_unit": 14.632}], "Helmet|balanced": [{"label": "# to Accuracy Rating", "weight": 0.2433, "dps_per_unit": 1.874, "ehp_per_unit": 0.0}, {"label": "# to all Attributes", "weight": 2.0405, "dps_per_unit": 11.162, "ehp_per_unit": 2.193}, {"label": "#% to all Elemental Resistances", "weight": 3.037, "dps_per_unit": 0.0, "ehp_per_unit": 11.261}, {"label": "#% increased Critical Hit Chance", "weight": 1.4087, "dps_per_unit": 10.85, "ehp_per_unit": 0.0}, {"label": "# to Dexterity", "weight": 1.5255, "dps_per_unit": 11.749, "ehp_per_unit": 0.0}], "Helmet|dps": [{"label": "# to Accuracy Rating", "weight": 0.2433, "dps_per_unit": 1.874, "ehp_per_unit": 0.0}, {"label": "#% increased Critical Hit Chance", "weight": 1.4087, "dps_per_unit": 10.85, "ehp_per_unit": 0.0}, {"label": "# to Dexterity", "weight": 1.5255, "dps_per_unit": 11.749, "ehp_per_unit": 0.0}, {"label": "# to all Attributes", "weight": 1.4492, "dps_per_unit": 11.162, "ehp_per_unit": 2.193}, {"label": "# to Strength and Dexterity", "weight": 1.6073, "dps_per_unit": 12.379, "ehp_per_unit": 2.175}], "Helmet|ehp": [{"label": "#% to all Elemental Resistances", "weight": 5.0616, "dps_per_unit": 0.0, "ehp_per_unit": 11.261}, {"label": "#% to Fire Resistance", "weight": 1.8075, "dps_per_unit": 0.0, "ehp_per_unit": 4.021}, {"label": "#% to Lightning Resistance", "weight": 1.8075, "dps_per_unit": 0.0, "ehp_per_unit": 4.021}, {"label": "# to maximum Life", "weight": 0.4951, "dps_per_unit": 0.0, "ehp_per_unit": 1.101}, {"label": "#% to Cold Resistance", "weight": 1.5867, "dps_per_unit": 0.0, "ehp_per_unit": 3.53}], "Amulet|balanced": [{"label": "# to Accuracy Rating", "weight": 0.3238, "dps_per_unit": 2.494, "ehp_per_unit": 0.0}, {"label": "# to Level of all Melee Skills", "weight": 37.3218, "dps_per_unit": 287.448, "ehp_per_unit": 0.0}, {"label": "#% increased Critical Hit Chance", "weight": 2.9502, "dps_per_unit": 22.722, "ehp_per_unit": 0.0}, {"label": "#% of Damage is taken from Mana before Life", "weight": 5.1802, "dps_per_unit": 0.0, "ehp_per_unit": 19.208}, {"label": "#% increased maximum Energy Shield", "weight": 1.9309, "dps_per_unit": 0.0, "ehp_per_unit": 7.16}], "Amulet|dps": [{"label": "# to Accuracy Rating", "weight": 0.3238, "dps_per_unit": 2.494, "ehp_per_unit": 0.0}, {"label": "# to Level of all Melee Skills", "weight": 37.3218, "dps_per_unit": 287.448, "ehp_per_unit": 0.0}, {"label": "#% increased Critical Hit Chance", "weight": 2.9502, "dps_per_unit": 22.722, "ehp_per_unit": 0.0}, {"label": "#% increased Critical Damage Bonus", "weight": 2.2804, "dps_per_unit": 17.563, "ehp_per_unit": 0.0}, {"label": "# to Level of all Projectile Skills", "weight": 21.2267, "dps_per_unit": 163.485, "ehp_per_unit": 0.0}], "Amulet|ehp": [{"label": "#% of Damage is taken from Mana before Life", "weight": 8.6337, "dps_per_unit": 0.0, "ehp_per_unit": 19.208}, {"label": "#% increased maximum Energy Shield", "weight": 3.2182, "dps_per_unit": 0.0, "ehp_per_unit": 7.16}, {"label": "#% to Fire and Chaos Resistances", "weight": 6.3861, "dps_per_unit": 0.0, "ehp_per_unit": 14.208}, {"label": "#% to Lightning and Chaos Resistances", "weight": 6.3861, "dps_per_unit": 0.0, "ehp_per_unit": 14.208}, {"label": "#% to all Elemental Resistances", "weight": 8.2116, "dps_per_unit": 0.0, "ehp_per_unit": 18.269}]}, "probe_verified": "10/10", "literal_add_mod_lines_delta": 0.0}}, {"id": "R3", "build": "b0", "status": "MEASURED", "values": {"FullDPS": [{"node_id": 49220, "name": "Flow Like Water", "path_dist": 5, "full_path_delta": 899.54955925816, "per_point_delta": 179.90991185163}, {"node_id": 48198, "name": "Step Like Mist", "path_dist": 5, "full_path_delta": 123.85541541456, "per_point_delta": 24.771083082911}], "TotalEHP": [], "verify_delta": 899.5495592580992}}, {"id": "R4", "build": "b0", "status": "MEASURED", "values": {"gem": [{"label": "Lightning Attunement (support on Storm Wave)", "dps_pct": -6.9, "ehp_pct": 0.0}, {"label": "Pinpoint Critical (support on Storm Wave)", "dps_pct": -1.33, "ehp_pct": 0.0}, {"label": "Branching Fissures II (support on Storm Wave)", "dps_pct": 0.0, "ehp_pct": 0.0}, {"label": "Magnified Area II (support on Storm Wave)", "dps_pct": 0.0, "ehp_pct": 0.0}, {"label": "Culmination II (support on Storm Wave)", "dps_pct": 0.0, "ehp_pct": 0.0}], "item": [{"label": "Weapon 1: Tempest Spire", "dps_pct": -100.0, "ehp_pct": 0.0}, {"label": "Helmet: Gloom Visor", "dps_pct": -28.56, "ehp_pct": -32.07}, {"label": "Ring 2: Kraken Loop", "dps_pct": -17.8, "ehp_pct": -31.06}, {"label": "Ring 1: Blight Band", "dps_pct": -19.14, "ehp_pct": -27.52}, {"label": "Belt: Ingenuity", "dps_pct": -13.73, "ehp_pct": -24.76}, {"label": "Amulet: Sol Locket", "dps_pct": -20.52, "ehp_pct": -2.08}, {"label": "Flask 1: Seething Ultimate Life Flask of the Brewer", "dps_pct": 0.0, "ehp_pct": 0.0}, {"label": "Jewel 2491: Storm Eye", "dps_pct": 0.0, "ehp_pct": 0.0}], "node": []}}, {"id": "I1", "build": "b0", "status": "MEASURED", "values": {"implicit_range": "+(20-30)% to Fire Resistance", "parse_ok": true, "full_dps_delta": -826.8781687028004, "total_ehp_delta": 328.81704007543, "after": {"FullDPS": 6875.0056441085, "TotalEHP": 2553.592791196, "Life": 1360.0, "EnergyShield": 626.0, "PhysicalMaximumHitTaken": 1986.0, "FireMaximumHitTaken": 7093.0, "ColdMaximumHitTaken": 4138.0, "LightningMaximumHitTaken": 2579.0, "ChaosMaximumHitTaken": 2118.0, "FireResist": 75.0, "ColdResist": 55.0, "LightningResist": 26.0, "ChaosResist": 21.0, "Str": 7, "Dex": 76, "Int": 35}, "warnings": ["Cold Resistance uncapped (55% < 75%)", "Lightning Resistance uncapped (26% < 75%)"]}}, {"id": "M1", "build": "b0", "status": "MEASURED", "values": {"light_stun_vs_heavy_stun_mechanics": "UNTESTED (physical ×1.5, melee ×1.5, 15% floor)", "passive_block_cap_50_and_active_block": "CONFIRMED-BY-CALC (50% base, 90% hard cap); 210° arc UNTESTED", "shock_chill_freeze_electrocute_thresholds": "CONFIRMED-BY-CALC (0.5 × MaxLife ailment threshold, 20% base shock); chill range UNTESTED", "meta_gems_energy_mechanics": "UNTESTED", "atlas_masters_and_pinnacles_0_5": "UNTESTED", "ignite_flammability_system": "CONFIRMED-BY-CALC (4 s duration); 0.20 × hit UNTESTED", "armour_formula_and_before_resistances": "CONFIRMED-BY-CALC", "quality_multiplicative_more": "UNTESTED", "armour_and_shield_movement_speed_penalties": "UNTESTED", "evasion_spells_and_acrobatics": "CONFIRMED-BY-CALC (consistent)", "keystone_glancing_blows": "UNTESTED", "deflection_0_5_formula": "CONFIRMED-BY-CALC (consistent)", "energy_shield_chaos_2x_and_bleed_poison_bypass": "CONFIRMED-BY-CALC (2× ES vs chaos); bleed/poison bypass UNTESTED", "keystone_eldritch_battery": "CONTRADICTED-BY-CALC (mana cost ×2.0)", "grim_feast_minion_revival_rework": "UNTESTED", "keystone_chaos_inoculation": "CONFIRMED-BY-CALC (Life 1, chaos immune); bleed immunity UNTESTED", "base_crit_damage_bonus_100": "CONFIRMED-BY-CALC (base 100%)", "leech_one_second_and_40k_hit_cap": "UNTESTED", "spirit_reservation_and_weapon_sets": "CONFIRMED-BY-CALC (sum, no increase)"}}, {"id": "M2", "build": "b0", "status": "MEASURED", "values": {"hc_audit_thresholds": {"uncapped_fire_resist": 75.0, "uncapped_cold_resist": 75.0, "uncapped_lightning_resist": 75.0, "bleed_poison_es_bypass": 2000.0, "chaos_2x_es_vulnerability": 12000.0, "low_pinnacle_phys_max_hit": 12000.0, "unmet_attribute_requirements": null, "mana_sustain_deficit": 183.5}, "workbench_matrix": "HEURISTIC (all)", "sourced": [75]}}]}
```
