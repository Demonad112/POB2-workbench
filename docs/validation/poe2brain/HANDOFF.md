# Handoff: poe2brain cross-validation of the Workbench PoB2 engine

Status as of 2026-12-06. This was a planning and validation pass; no engine code changed.

## What this was
- `poe2brain-crossref.md` was checked against how the Workbench actually handles a PoB2 code.
- The disputed points became question documents (`questions/`), which were run in the poe2brain MCP chat one at a time.
- The answers are in `answers/`. The review and verdicts are in `validation-report.md` §5–§8.

| Pin | Commit |
|---|---|
| Workbench PoB2 | `5b1fd93cb70fa032c8ad8643bf7cd9b8d55d55c1` |
| poe2brain PoB2 | `97b8e1d340ec2a498ac15818885033a1c6370236` |

The two pins differ in one place: spell block in `CalcDefence.lua:1043,1055`.

## Folder map
| Path | What |
|---|---|
| `poe2brain-crossref.md` | The input document under review |
| `validation-report.md` | Main record: as-built map (§1), verdicts on the cross-ref (§2), question changes (§3), reviews of each answer set (§5–§8) |
| `questions/DOC1…DOC5` | Prompts for the MCP chat. Run order: DOC1 → DOC2/3/4 → DOC1b → DOC5 |
| `answers/` | MCP answers for DOC1, DOC2, DOC4, DOC1b and DOC5. **DOC3 answers were never produced**; its checks were redone in DOC5 |
| `F7-F8-reference-build-spec.md` | Spec for the two missing fixtures (block, Electrocute). **Disputed**, see open items |
| `tests/fixtures/real-builds/` | B1–B6 real builds (code + XML) with a manifest |

## Results
**0 engine contradictions; 17 confirmed.**

Confirmed:
- Offence and defence parity with exact matches on the sample build.
- Buildup linearity (×2 damage gives ×2.000–2.005).
- Enemy-level poise ratios.
- Uber/Pinnacle 0.30.
- Delirium 0.84 / 0.52 / 0.20.
- The player resistance penalty never changes DPS.
- Damage-type rules for Freeze, Pin and Electrocute.
- Eldritch Battery doubles mana cost (127 → 255).
- Phys/melee heavy stun ×1.5.

Explained, not bugs:
- B2's None/Pinnacle ratio is 53.4, not 56.28. Any boss tier also halves curse and exposure effect and turns on `Condition:RareOrUnique` (`ConfigOptions.lua:2018-2020`). B4, which has neither, hits 56.280.
- The DOC4 "Eldritch Battery contradicted" result was a test artifact. It was retested in DOC5 Q8.

### Workbench findings (actionable)
1. **The sample build is synthetic.** In `js/sample-build.js`, node IDs 101–215 are placeholders (2 survive), and 3 item bases don't exist in PoB2. Replace it with B4 or B5, then re-record `tests/fixtures/go-deeper/*.json`.
2. **No warning on import loss.** Neither engine warns when nodes or items are dropped (nothing in `js/` or `worker/` checks this).
   - Warn when the loaded count is *below* raw. Loaded counts 0–4 *above* raw are benign (start, ascendancy or jewel nodes).
   - Also warn about a skill that is both item-granted and socketed. poe2brain does; 5 of 6 fixtures trigger it.
3. **Spell block.**
   - On our pin, `SpellBlockChance` only sums BASE `SpellBlockChance`. No 0.5 item, node or gem provides that, so it is always 0.
   - poe2brain's pin adds `BlockChance` and `BlockChanceMax` BASE.
   - Find out which matches the game. If poe2brain's pin is right, the Workbench underreports spell EHP and max hits on every shield build. Bumping the pin would fix it.
4. **Support ranker baseline.**
   - Rank each candidate against "slot emptied", not the current gem.
   - Label utility supports (Fork, Pierce, Chain) as "not valued by single-target DPS". On B1, every null gem scores +35.4% just from dropping Fork.
5. **Boss-tier UI text.** Say that the tier also changes curse and exposure effect and rare/unique conditions, not only poise.
6. **Boss-matrix thresholds** are heuristic with no source, in poe2brain too. Label them as such.

### poe2brain tool limits (do not treat as engine facts)
- `stats full=true` returns 82 keys, not the full output.
- Unknown `calc_breakdown` keys return empty silently.
- No per-type hit split for attacks (per-hand tables aren't serialised).
- No `Minion.*` breakdown.
- `what_if add_mod_lines` is ignored without `edit_slot`.
- `supports` without `best_swap` scores a hypothetical 6th socket.
- `stat_weights` are measured against a blank item.
- `eval_item` sets `is_brick` on any uncapped resist.

## Open items
| # | Item | Next step |
|---|---|---|
| 1 | Block fixture (F7) and Electrocute fixture (F8) are missing | See the dispute below. Cheapest path: B4 + a shield + Defensive Stance [10681] (block), and B5 with Electrocute support on Spark (Electrocute) |
| 2 | Which spell-block pin is correct in 0.5 | Ask `poe2_explain_mechanic` / `poe2_search_knowledge`, or test in game |
| 3 | Local parity of B1–B6 on the Workbench engine (LuaJIT `5b1fd93`) vs poe2brain numbers | Run the worker on each `.code.txt` and compare CombinedDPS, TotalEHP, max hits and buildups with `real-builds/README.md` |
| 4 | Minion parity (B6) | Only possible on our own engine; poe2brain exposes only `minion_skill_dps` |
| 5 | B2 ratio confirmation | One call: B2 CombinedDPS at None vs Pinnacle should differ by about 5% |
| 6 | DOC6 (not written) | After items 1–2: load and drop check, F7 block terms vs the formula table, F8 Electrocute presence, ablation and linearity |

**Dispute on F7/F8.**
- The repo owner said the F7/F8 skills are "PoE 1 skills".
- poe2brain's game database says otherwise:
  - Enervating Nova is `Metadata/Items/Gems/SkillGemEnervatingNova` and uses Jeweller's Orb sockets.
  - The Electrocute support is a "Tiered Support (Patch 0.3+)".
  - Kitoko's Current has `is_live_poe2: true`.
  - Renly's Training and Turtle Charm are in tree 0_5.
- Settle this before acting on the spec.

## Running the MCP docs again
1. In poe2brain, run `uv run poe2 bootstrap pob2`, then restart the MCP server. Set `POE2BRAIN_NO_AUTO_UPDATE=1` so the pin can't move mid-run.
2. Upload one question doc per chat turn, with the earlier answers attached as each doc says.
3. Check `pob2_commit` in every answers header.
