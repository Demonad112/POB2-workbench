# Roadmap: where the Workbench sits and what's left (2026-12-09)

Single source for "what's next". Consolidates `outline.md` (Batches 1–16), `poe2brain-adoption-plan.md`,
`docs/validation/poe2brain/` (findings 1–6, open items), `stun-buildup-followups.md`, `encounter-widening-decisions.md`
and `scenario-presets.md`. Ranked by **user benefit + calculation accuracy**; speed and test-only work rank lower
(owner, 2026-12-09). PoE2's free release is **Dec 11, 2026** (grill D3): advice new players act on comes first.

## Done
- **Outline Batches 1–16** (#18–#47): one pin `5b1fd93`; Render free worker with wake-aware Go deeper; level toggle,
  layers and computed insights on 7 cards; 8 scenario presets (all rankable); burst-window presets; per-skill
  stun/ailment buildup + `enemy_poise`; Go deeper "Why:" line; "Fix this first" checklist; WASM op tests.
- **poe2brain adoption items 1–4:** real-build corpus in CI and B5 as sample (#51); forecast = actual oracles (#54);
  import-integrity warnings (#55); support ranker legal swap (Batch R1, below).
- **Dev tooling** (#56, #57).

## Ranked backlog
| # | Item | Why here | Size | Source |
|---|---|---|---|---|
| R1 | ~~**Support ranker = legal swap** (WASM)~~ **Done.** Picks replace the weakest current support (measured by emptying each slot); utility supports flagged. | Most-used advice panel; extra-socket scoring inflated gains ~40–70% and broke on Fork/Pierce builds. | S–M | adoption 4; finding 4 |
| R2 | **Honest labels.** Boss-tier copy: a tier also halves the effect of your curses, exposure and slows on the boss (enemy-side `*EffectOnSelf` MORE −50) and turns on rare/unique conditions (`ConfigOptions.lua:2018-2020`), not only poise. Standard boss has plain monster armour/evasion (no "more armour" claim). Boss Matrix thresholds labelled "heuristic, no PoB source". | Users read these as facts; cheap trust fix before launch. | XS | findings 5, 6 |
| R3 | **Spell-block correctness.** At `5b1fd93`, `SpellBlockChance` sums only BASE spell block (always 0); poe2brain's pin `97b8e1d` adds `BlockChance`. Diff upstream `CalcDefence.lua:1043,1055` between pins, find the commit reason; if it's a game-accuracy fix, propose a pin bump (ADR + `worker/Dockerfile` `POB2_COMMIT` + `wasm/pob2-data-manifest.json` + data pack). | Spell EHP and max hits may be under-reported on every shield build. Pin change is the owner's call. | S research, M bump | finding 3; validation open item 2 |
| R4 | ~~**Sustained-boss audit**~~ **Done** ([#62](https://github.com/Demonad112/POB2-workbench/pull/62), `sustained-boss-audit.md`): the Workbench boss profile strips imported Onslaught, charges, Shock, act penalty and enemy-resist overrides and shows per-flag inflation %. Was: (dewater gap check). Diff AutoConfig Sustained Boss (`autoconfig_engine.lua`) vs the poe2brain strip list; add missing PoB-native keys with `ConfigOptions.lua` citations; per-flag inflation % in the Trace view. No new endpoint or wake. | Fixes inflated "boss DPS". | S–M | adoption 5 |
| R5 | **Calc provenance** ("why is this number X"). One workbench op returning PoB's `modDB:Tabulate` / `breakdown` rows, riding the In-depth call. Grep the pin first. | Learning value for new players. | M | adoption 6 |
| R6 | **Delirium check preset** (Lua, one call, `rank:false`, `ConfigOptions.lua:2141-2160`) and **"What your damage depends on"** (rank saved enemy conditions by DPS lost, via AutoConfig). | New features on existing plumbing. | S each | encounter-widening features 2, 4 |
| R7 | **Resist presets on non-elemental builds:** hide or annotate by main-skill damage type. | Removes a confusing no-op. | XS | scenario-presets Q3 |
| R8 | **Ailment/block fixture coverage** (fire, freeze, pin, electrocute, block F7/F8) and stun follow-ups 1–2 (linearity, damage-type rules by source). | Accuracy proof, mostly tests. | M | stun-buildup-followups; validation open item 1 |
| R9 | **Exact-pin poe2brain oracle runbook** (manual). | Validation only. | S | adoption 7 |

**Parked / owner decisions:** Arbiter and T10/T16 bundles (no cited source); PR #25 (Railway, conflicts with Render);
PR #48 (docs-only poe2brain consolidation: merge or close); W2; the support ranker's "add to a free socket" view
(PoB2 doesn't model socket count, so R1 always swaps when a support exists).

## Batches
| Batch | Items | Status |
|---|---|---|
| R1 | Support ranker legal swap + this roadmap + build-log/handoff cleanup | Done (see build-log) |
| R2 | Honest labels | Done (#59) |
| R3 | Spell-block research memo (`spell-block-memo.md`) + pin bump to `97b8e1d` (ADR-0003; owner approved 2026-12-09) | Done ([#60](https://github.com/Demonad112/POB2-workbench/pull/60)) |
| R4 | Sustained-boss audit | Next |
