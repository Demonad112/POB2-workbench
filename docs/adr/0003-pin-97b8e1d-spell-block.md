# ADR-0003: Move the single PoB2 pin to `97b8e1d` (ordinary block applies to spell hits)

Status: accepted (2026-12-09, owner)

## Context
- ADR-0001 keeps one pin for both engines. It was `5b1fd93`.
- At `5b1fd93`, `CalcDefence.lua:1055` counts only BASE `SpellBlockChance`, which nothing in the PoE2 data grants. So spell block is 0 for every build, and spell/Average EHP and spell max hits are under-reported on any build with block.
- Upstream `97b8e1d` (PathOfBuilding-PoE2 #2609, closes #2556) is the direct child of `5b1fd93`. It changes two lines of `CalcDefence.lua` so ordinary block (and its cap) applies to spell hits.
- PoE2 0.3.0 patch notes: "All hits that are not specifically unblockable (with the red flash) can be blocked."

See [spell-block-memo.md](../plans/spell-block-memo.md).

## Decision
- The single pin becomes `97b8e1d340ec2a498ac15818885033a1c6370236`: `worker/Dockerfile` `POB2_COMMIT` and `wasm/pob2-data-manifest.json` change together.
- Upstream head (`5bd7b0b`, PoE2 1.0 crit and skill-data changes) is a separate, later bump.
- Ship before the Dec 11 free release: one Render cold redeploy now, two days to catch regressions.

## Consequences
- Only block-derived stats should move. Any other WASM↔Lua or corpus diff after this bump is a regression to investigate.
- Source-line comments that cite `5b1fd93` stay valid for every file except `CalcDefence.lua`, the only source file that differs between the pins.
- ADR-0001's single-pin rule and parity oracle are unchanged.
