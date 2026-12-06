# DOC5 answers
| Field | Value |
|---|---|
| Date (UTC) | 2026-12-06 |
| pob2_commit | 97b8e1d340ec2a498ac15818885033a1c6370236 (matches_pinned True) |
| Builds loaded | b1–b6 (B1 g10, B2 g11, B3 g2, B4 g3, B5 g11, B6 g7) from DOC1b exported codes; hit builds = B1–B5 |
| Builds skipped (REPLACE) | none |
| Runs | full call list (195 calls) run twice; differing values shown as "run1 \| run2 X" |

## Summary
| ID | Status | One line |
|---|---|---|
| Q1 | MEASURED | NO BLOCK BUILD (BlockChance 0 on all six). |
| Q2 | MEASURED | More-damage ×2: all ratios within 1% of 2.0. |
| Q3 | MEASURED | 2 of the ratio checks off by >1% |
| Q4 | MEASURED | CombinedDPS and HeavyStun ratios match 0.84/0.52/0.20 within 1%. |
| Q5 | MEASURED | Resists and EHP drop at −60; CombinedDPS identical on all six. |
| Q6 | MEASURED | none. |
| Q7 | MEASURED / NOT SUPPORTED | minion_skill_dps 1023858.1203203; Minion.* breakdown keys return nothing. |
| Q8 | MEASURED | B1 ManaCost 127 → 255, ratio 2.0078740157480315. |
| Q9 | MEASURED | Top swaps listed for B1 and B5. |

## Q1: Spell Block terms
- Calls: none new; DOC1b L6 shows BlockChance 0 on B1–B6.
- NO BLOCK BUILD
- Status: MEASURED
- Flags: none

## Q2: Linearity
- Calls (per hit build N): `poe2_pob_what_if {"slot": "bN", "edit_slot": "Amulet", "add_mod_lines": ["100% more Damage"], "apply": false}`; base reads `poe2_pob_calc_breakdown {"slot": "bN", "query": Q, "skill_group": g}`; `poe2_pob_load` DOC1b code → `scratch`; same what_if with `"slot": "scratch", "apply": true`; reads on scratch for Q = CombinedDPS, HeavyStun/Freeze/Electrocute/PinBuildupAvg.

| Build | what_if CombinedDPS base → after | what_if ratio | scratch CombinedDPS ratio | HeavyStun ratio | Freeze ratio | Electrocute ratio | Pin ratio | Flag |
|---|---|---|---|---|---|---|---|---|
| B1 | 6912388.1632362 → 13828803.572099 | 2.000582612771664 | 2.000582612771664 | 2.0007736823945264 | 2.0 | — (base 0) | — (base 0) | ok |
| B2 | 2027574.4844095 → 4057958.7518324 | 2.001385785348457 | 2.001385785348457 | 2.004643508810433 | 1.9999931921846805 | — (base 0) | — (base 0) | ok |
| B3 | 2364997.4819372 → 4729996.4991143 | 2.000000649150755 | 2.000000649150755 | 2.0000000000000795 | 2.0 | — (base 0) | — (base 0) | ok |
| B4 | 232702.47159732 → 466234.6165559 | 2.0035653826775666 | 2.0035653826775666 | 2.004340876257119 | 2.005362683985608 | — (base 0) | 2.0038973876075405 | ok |
| B5 | 587965.2569182 → 1176664.0564396 | 2.001247595150511 | 2.001247595150511 | 1.9999826509368497 | 1.9999999999999727 | — (base 0) | — (base 0) | ok |
- Status: MEASURED
- Flags: none (all within 1% of 2.0)

## Q3: Boss tier and enemy level
- Calls (per run): `poe2_pob_load` DOC1b code → `scratch`; `poe2_pob_what_if {"slot": "scratch", "set_config": {base + "enemyIsBoss": B, "enemyLevel": L}, "apply": true}`; 4× `poe2_pob_calc_breakdown {"slot": "scratch", "query": "<X>BuildupAvg", "skill_group": g}`. Base = `{"enemyFireResist": 10, "enemyColdResist": 10, "enemyLightningResist": 10, "enemyChaosResist": 10, "enemyArmour": 1000, "enemyEvasion": 1000}`. Builds: B2 (Freeze), B4 (Pin).

| Build | run | HeavyStun | Freeze | Electrocute | Pin |
|---|---|---|---|---|---|
| B2 | None, level 85 | 56.309286237313 | 719.90859010614 | 0 | 0 |
| B2 | Pinnacle, level 85 | 1.0549771742336 | 13.393050866379 | 0 | 0 |
| B2 | Uber, level 85 | 0.31649315227008 | 4.0179152599137 | 0 | 0 |
| B2 | Pinnacle, level 1 | 9560.7093919517 | 121374.25371132 | 0 | 0 |
| B2 | Pinnacle, level 60 | 34.194297560014 | 434.10035567268 | 0 | 0 |
| B4 | None, level 85 | 35.737337873509 | 102.28963956141 | 0 | 183.49437477397 |
| B4 | Pinnacle, level 85 | 0.63498998640643 | 1.8175079818346 | 0 | 3.2603835175913 |
| B4 | Uber, level 85 | 0.19049699592193 | 0.54525239455037 | 0 | 0.97811505527738 |
| B4 | Pinnacle, level 1 | 5754.0456517694 | 16469.588692439 | 0 | 29547.159956939 |
| B4 | Pinnacle, level 60 | 20.581559028972 | 58.909823169737 | 0 | 105.67671688373 |

| Build | Buildup | Check | Expected | Measured | Flag |
|---|---|---|---|---|---|
| B2 | HeavyStun | Uber ÷ Pinnacle | 0.3 | 0.3 | ok |
| B2 | HeavyStun | None ÷ Pinnacle | 56.28 | 53.37488583885193 | OFF >1% |
| B2 | HeavyStun | level 1 ÷ level 85 | 9060.3 | 9062.479857819846 | ok |
| B2 | HeavyStun | level 60 ÷ level 85 | 32.41 | 32.4123577221989 | ok |
| B2 | Freeze | Uber ÷ Pinnacle | 0.3 | 0.3 | ok |
| B2 | Freeze | None ÷ Pinnacle | 56.28 | 53.75239721618241 | OFF >1% |
| B2 | Freeze | level 1 ÷ level 85 | 9060.3 | 9062.47985782012 | ok |
| B2 | Freeze | level 60 ÷ level 85 | 32.41 | 32.41235772219875 | ok |
| B4 | HeavyStun | Uber ÷ Pinnacle | 0.3 | 0.3000000000000016 | ok |
| B4 | HeavyStun | None ÷ Pinnacle | 56.28 | 56.28015974827523 | ok |
| B4 | HeavyStun | level 1 ÷ level 85 | 9060.3 | 9061.632112236934 | ok |
| B4 | HeavyStun | level 60 ÷ level 85 | 32.41 | 32.41241510822601 | ok |
| B4 | Freeze | Uber ÷ Pinnacle | 0.3 | 0.2999999999999945 | ok |
| B4 | Freeze | None ÷ Pinnacle | 56.28 | 56.28015974827159 | ok |
| B4 | Freeze | level 1 ÷ level 85 | 9060.3 | 9061.632112236739 | ok |
| B4 | Freeze | level 60 ÷ level 85 | 32.41 | 32.41241510822593 | ok |
| B4 | Pin | Uber ÷ Pinnacle | 0.3 | 0.29999999999999694 | ok |
| B4 | Pin | None ÷ Pinnacle | 56.28 | 56.279997056767 | ok |
| B4 | Pin | level 1 ÷ level 85 | 9060.3 | 9062.479857819853 | ok |
| B4 | Pin | level 60 ÷ level 85 | 32.41 | 32.41235772219878 | ok |
- Status: MEASURED
- Flags: B2 HeavyStun None ÷ Pinnacle 53.37488583885193 vs 56.28; B2 Freeze None ÷ Pinnacle 53.75239721618241 vs 56.28

## Q4: Delirium
- Calls (per V): `poe2_pob_load` DOC1b code → `scratch`; `poe2_pob_what_if {"slot": "scratch", "set_config": {"deliriousPercentage": V}, "apply": true}`; `poe2_pob_calc_breakdown` on scratch for FullDPS, CombinedDPS, HeavyStunBuildupAvg.

| Build | V | FullDPS | CombinedDPS | HeavyStun | FullDPS ratio | CombinedDPS ratio | HeavyStun ratio | Expected | Flag |
|---|---|---|---|---|---|---|---|---|---|
| B2 | 0 | 0 | 2027574.4844095 | 1.5522972990823 | — | 1.0 | 1.0 | 1.0 | ok |
| B2 | 20Percent | 0 | 1703162.566904 | 1.3039297312291 | — | 0.8400000000000098 | 0.8399999999999794 | 0.84 | ok |
| B2 | 60Percent | 0 | 1054338.731893 | 0.80719459552279 | — | 0.5200000000000295 | 0.5199999999999961 | 0.52 | ok |
| B2 | 100Percent | 0 | 405514.89688191 | 0.31045945981646 | — | 0.20000000000000492 | 0.19999999999999998 | 0.2 | ok |
| B4 | 0 | 0 | 232702.47159732 | 0.67301667682162 | — | 1.0 | 1.0 | 1.0 | ok |
| B4 | 20Percent | 0 | 195470.07614175 | 0.56533400853016 | — | 0.8400000000000052 | 0.8399999999999989 | 0.84 | ok |
| B4 | 60Percent | 0 | 121005.28523061 | 0.34996867194724 | — | 0.5200000000000154 | 0.5199999999999965 | 0.52 | ok |
| B4 | 100Percent | 0 | 46540.494319464 | 0.13460333536432 | — | 0.2 | 0.19999999999999407 | 0.2 | ok |
- Status: MEASURED
- Flags: none (FullDPS is 0 on all builds, so its ratio is undefined)

## Q5: Player resistance penalty
- Calls: `poe2_pob_what_if {"slot": "bN", "set_config": {"resistancePenalty": P}, "apply": false}` for P = 0, −60, N = 1–6; values from `after_stats`.

| Build | Fire (0 → −60) | Cold (0 → −60) | Lightning (0 → −60) | TotalEHP (0 → −60) | CombinedDPS (0 → −60) | minion_skill_dps (0 → −60) | Flag |
|---|---|---|---|---|---|---|---|
| B1 | 74.0 → 74.0 | 74.0 → 74.0 | 74.0 → 71.0 | 7651.6364164368 → 7580.8053450196 | 6912388.1632362 → 6912388.1632362 | None → None | ok |
| B2 | 75.0 → 75.0 | 75.0 → 75.0 | 75.0 → 75.0 | 43838.556679324 → 43838.556679324 | 2027574.4844095 → 2027574.4844095 | None → None | ok |
| B3 | 80.0 → 80.0 | 80.0 → 80.0 | 80.0 → 80.0 | 13600.054767134 → 13600.054767134 | 2364997.4819372 → 2364997.4819372 | None → None | ok |
| B4 | 77.0 → 68.0 | 77.0 → 67.0 | 77.0 → 65.0 | 134325.25879917 → 134315.02926752 | 232702.47159732 → 232702.47159732 | None → None | ok |
| B5 | 75.0 → 75.0 | 75.0 → 75.0 | 75.0 → 75.0 | 75162.960699829 → 75162.960699829 | 587965.2569182 → 587965.2569182 | None → None | ok |
| B6 | 75.0 → 75.0 | 75.0 → 75.0 | 75.0 → 75.0 | 13286.292404599 → 13286.292404599 | 0.0 → 0.0 | 1023858.1203203 → 1023858.1203203 | ok |
- Status: MEASURED
- Flags: none. Note: the builds' saved state matches resistancePenalty −60 (B1 lightning 71, B4 68/67/65 equal DOC1b); only B1 and B4 change at 0, since the others are capped.

## Q6: Damage-type rules
- Calls: none (DOC1b L5).

| Build | Violation |
|---|---|
| B1 | none (Freeze 1.7701291739159; cold hit from two rings) |
| B2 | none (Freeze 20.954113222369; Ice Shot cold) |
| B3 | none (Freeze 0.16646723113523 with ColdHitAverage 1392; Electrocute 0) |
| B4 | none (Freeze 2.0650577027512 from "Physical damage from Hits Contributes to … Freeze Buildup"; Pin 3.3577455286923 from Bone Chains) |
| B5 | none (Freeze 0.36461953453402 with ColdHitAverage 5999.7) |
| B6 | none (all four 0) |
- Status: MEASURED
- Flags: none

## Q7: Minion stats (B6)
- Calls: `poe2_pob_stats {"slot": "b6", "full": true}`; `poe2_pob_calc_breakdown {"slot": "b6", "query": Q, "skill_group": 7}` for Q = Minion.TotalDPS, MinionDPS, Minion.Life.

| Field | Value |
|---|---|
| minion_skill_dps | 1023858.1203203 |
| Minion.TotalDPS | NOT SUPPORTED (matched_stats empty) |
| MinionDPS | NOT SUPPORTED (matched_stats empty) |
| Minion.Life | NOT SUPPORTED (matched_stats empty) |
- Status: MEASURED (minion_skill_dps) / NOT SUPPORTED (breakdown keys)
- Flags: none

## Q8: Eldritch Battery retest (B1)
- Calls: `poe2_pob_calc_breakdown {"slot": "b1", "query": "ManaCost", "skill_group": 10, "max_mods": 40}`; `poe2_pob_what_if {"slot": "b1", "alloc_node_ids": [57513], "apply": false}` (57513 = Eldritch Battery, PoB2 tree 0_5; travel nodes auto-pathed); `poe2_pob_load` B1 → `scratch`; same what_if on scratch with `"apply": true`; `poe2_pob_calc_breakdown {"slot": "scratch", "query": "ManaCost", "skill_group": 10, "max_mods": 40}`.

| Build | ManaCost before | ManaCost after | ratio | allocated_nodes before → after | what_if mana_cost before → after |
|---|---|---|---|---|---|
| B1 | 127 | 255 | 2.0078740157480315 | 159 → 164 | 127.0 → 255.0 |

| Phase | ManaCost modifier rows (stat type value (source)) |
|---|---|
| before | ManaCostEfficiency INC 24 (Morbid Halo, Runeforged Gladiatorial Helm (Helmet)); ManaCost INC 10 (Barbaric Strength (#50562)) |
| after | ManaCostEfficiency INC 24 (Morbid Halo, Runeforged Gladiatorial Helm (Helmet)); ManaCost INC 10 (Barbaric Strength (#50562)); ManaCost MORE 100 (Eldritch Battery (#57513)) |
- Status: MEASURED
- Flags: what_if warnings: ['Spirit overflow after mutation (346/254 reserved).']

## Q9: Real support swaps
- Calls: `poe2_pob_supports {"slot": "b1", "group_index": 10, "top_n": 5, "best_swap": true}`; `poe2_pob_supports {"slot": "b5", "group_index": 11, "top_n": 5, "best_swap": true}`.

| Build | rank | gem swapped in | gem swapped out | DPS change % |
|---|---|---|---|---|
| B1 | 1 | Zerphi's Infamy | Fork | 50.027951296902 |
| B1 | 2 | Ferocity | Fork | 38.916813308342 |
| B1 | 3 | Minion Pact II | Fork | 35.403882132574 |
| B1 | 4 | Rageforged I | Fork | 35.403882132574 |
| B1 | 5 | Rageforged II | Fork | 35.403882132574 |
| B5 | 1 | Minion Pact II | Pierce III | 35.414097449637 |
| B5 | 2 | Minion Pact I | Pierce III | 30.025701463191 |
| B5 | 3 | Elemental Focus | Pierce III | 24.919949919998 |
| B5 | 4 | Blindside | Pierce III | 23.856127364931 |
| B5 | 5 | Deliberation | Pierce III | 20.013320281581 |
- Status: MEASURED
- Flags: tool auto-selected the weakest support to replace: B1 #2 Fork, B5 #1 Pierce III (warning verbatim: "Auto-selected weakest socketed support (#2 Fork) for legal 6-link --best-swap replacement."). B1 rank 1 is a lineage gem.

