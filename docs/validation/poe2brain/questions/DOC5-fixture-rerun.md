# DOC5: Re-run on the fixture builds (light)

## PROMPT (read this first)

Answer only the questions in this file, in order, with the poe2brain MCP tools. `DOC1b-answers.md` is attached.

1. **Tools only.** If no tool can answer, write `NOT SUPPORTED` with the exact error. Never estimate.
2. **Read-only.** No trade, price, ninja, crafting or filter tools. Use `poe2_pob_what_if` with `"apply": false`. Never change slots `b1`–`b6` after they are loaded.
3. **Verify.** Run each numeric call twice. If the two results differ, report both.
4. **Exact numbers**, unrounded, with the tool name and JSON arguments next to each.
5. **Keep it short.** Answer in tables only. Write no prose beyond one line per question. Deliver a new file, `DOC5-answers.md`, as a download in this chat. Your chat reply is one line.

**Setup.** From `DOC1b-answers.md`, load every build whose verdict is `KEEP` or `KEEP-RELABEL` into its slot (`b1`–`b6`), with its main `skill_group`, using the full code in its block. Skip builds marked `REPLACE` and list them in the run header. Below, "hit builds" means the loaded builds whose main group has CombinedDPS above 0 from a player hit (not B6).

**Important:** `add_mod_lines` is ignored unless `edit_slot` is set. Every mod line below goes in with `"edit_slot": "Amulet"`.

## Questions

### Q1: Spell Block terms
For each loaded build with BlockChance above 0: run `poe2_pob_calc_breakdown` with query `SpellBlockChance`, then with query `SpellBlockChanceMax`.

Table: build | BlockChance | SpellBlockChance | SpellBlockChanceMax | every modifier row (stat, type, value, source).

If no build has block, write `NO BLOCK BUILD` and skip to Q2.

### Q2: Linearity
For each hit build: `poe2_pob_what_if {"slot": "bN", "edit_slot": "Amulet", "add_mod_lines": ["100% more Damage"], "apply": false}`. Then read the four BuildupAvg values on a `scratch` copy with the same change applied.

Table: build | ratio, modded ÷ base, for CombinedDPS and each non-zero BuildupAvg (HeavyStun, Freeze, Electrocute, Pin). The expected ratio is about 2.0. Flag any ratio off by more than 1%.

### Q3: Boss tier and enemy level
Use one Freeze build (B2 if it was kept) and one other hit build. Base config:

`{"enemyFireResist": 10, "enemyColdResist": 10, "enemyLightningResist": 10, "enemyChaosResist": 10, "enemyArmour": 1000, "enemyEvasion": 1000}`

Add `enemyIsBoss` ∈ {`None`, `Pinnacle`, `Uber`} with `enemyLevel` = 85. Then add `enemyIsBoss` `Pinnacle` with `enemyLevel` ∈ {1, 60}. That is 5 runs per build. Read the four BuildupAvg values for each run.

Table: build | run | HeavyStun | Freeze | Electrocute | Pin. Then report each check, measured vs expected:
- Uber ÷ Pinnacle ≈ 0.30
- None ÷ Pinnacle ≈ 56.28
- level 1 ÷ level 85 ≈ 9060.3
- level 60 ÷ level 85 ≈ 32.41

### Q4: Delirium
For the two builds from Q3, run with `{"deliriousPercentage": V}` for V = `0`, `"20Percent"`, `"60Percent"`, `"100Percent"`.

Table: build | V | FullDPS ratio | CombinedDPS ratio | HeavyStun ratio (each vs V=0). Expected: about 0.84 / 0.52 / 0.20.

### Q5: Player resistance penalty
For each build, measure with `{"resistancePenalty": 0}` and with `{"resistancePenalty": -60}`.

Table: build | Fire/Cold/Lightning Resist (0 → −60) | TotalEHP (0 → −60) | CombinedDPS (0 → −60). CombinedDPS must be identical in both runs. Flag any difference.

### Q6: Damage-type rules
From DOC1b's L5 values (no new calls needed), for each build list any violation:
- Freeze above 0 without cold hit damage.
- Electrocute or Pin above 0 without the source named in DOC1b.
- B6's player buildup is not 0.

If there are none, write `none`.

### Q7: Minion stats (B6, if kept)
Report every minion DPS and minion life value any tool returns: `poe2_pob_stats` `minion_skill_dps`, plus `calc_breakdown` queries `Minion.TotalDPS`, `MinionDPS` and `Minion.Life`. Report the ones that return nothing as `NOT SUPPORTED`.

### Q8: Eldritch Battery retest
On one build where Eldritch Battery is reachable: allocate the keystone node with `poe2_pob_what_if {"slot": "bN", "alloc_node_ids": [<Eldritch Battery node id and its path>], "apply": false}`. Then read the main skill's mana cost on a `scratch` copy with the same change applied, using `calc_breakdown` query `ManaCost`.

Table: build | ManaCost before | ManaCost after | ratio | ManaCost modifier rows. The expected ratio is 2.0 (`ManaCost MORE 100` from "Mana Costs are Doubled"). If the keystone can't be reached on any build, write `NOT REACHABLE`.

### Q9: Real support swaps
On two hit builds, run `poe2_pob_supports {"slot": "bN", "group_index": <main group>, "top_n": 5, "best_swap": true}`.

Table: build | rank | gem swapped in | gem swapped out | DPS change %.

## Answer format (`DOC5-answers.md`)

```markdown
# DOC5 answers
| Field | Value |
|---|---|
| Date (UTC) | |
| pob2_commit | |
| Builds loaded | |
| Builds skipped (REPLACE) | |

## Summary
| ID | Status | One line |
|---|---|---|

## Q1 … Q9
- Calls: `tool {"args"}`
- Table
- Status: MEASURED | NOT SUPPORTED | ERROR
- Flags: anything off by more than 1%, or errors verbatim
```
