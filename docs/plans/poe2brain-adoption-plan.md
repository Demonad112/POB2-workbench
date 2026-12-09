# Plan: adopt poe2brain's patterns (clean-room) into the Workbench engine

Status: plan accepted by the owner on 2026-12-06. **Items 1–5 done** (#51, #54, #55, roadmap batches R1 and R4); items 6–7 are ranked in `docs/plans/roadmap.md` (R5, R9).

## For the builder session (read first)
1. Read, in order:
   - this file;
   - `docs/validation/poe2brain/HANDOFF.md`;
   - `docs/validation/poe2brain/validation-report.md` §6–§8;
   - `docs/plans/handoff-next.md` (run rules and sandbox docker tricks);
   - `CONTEXT.md`;
   - `docs/adr/0001-single-pin-parity-oracle.md`.
2. **Clean-room rule.** poe2brain is GPL-3.0.
   - Don't copy its code, its tests or `sample_builds_0.5.5.json.gz` into this repo.
   - Use only the facts and ideas summarised below.
   - Take fixtures from MIT `ackness/pobr` directly, and keep its licence.
3. **General-engine rule.**
   - Every feature must work for any build.
   - Reuse PoB2's own Lua at pin `5b1fd93`. Don't re-derive its formulas.
   - Tests are formula or invariant checks over the whole corpus, never asserts against one build's numbers.
4. **Run rules.**
   - One branch (`claude/<topic>-<suffix>`) and one draft PR per item.
   - CI must be green before merge.
   - Add a row to `docs/plans/build-log.md` for each item.
   - Run docker builds and e2e suites in the background.
5. **Order.** Start with item 1. Ask the owner before starting each next item, as `handoff-next.md` requires.
6. **Item 6.** Grep the PoB2 source at the pin before writing any code. If an assumption in this plan turns out wrong, record the correction here in the same PR.

## Context
- The user uploaded poe2brain material, expecting it to simplify the Lua/calc work.
- **What was actually uploaded:** the poe2brain *agent skill* (SKILL.md + 4 reference docs) and its pytest suite (GPL-3.0). **No engine source.** So nothing replaces our Lua. Its value is in design patterns, test oracles and the live MCP as a second opinion.
- The Workbench already runs the same core: headless PoB2 under LuaJIT (`worker/headless_calc.lua`, `worker/workbench.lua`) plus WASM (`js/pob2-wasm-worker.js`), on one pin, `5b1fd93` (ADR-0001). It exposes *more* than poe2brain: the full `mainOutput`, `SkillDPS`, `enemy_poise` and flasks-off (validation-report §6).
- The prior cross-validation (`docs/validation/poe2brain/`) found 0 engine contradictions and 6 actionable findings. None of them is built yet.
- **Owner decision (this session):** clean-room only. We write our own code from the ideas and use the MCP as an oracle. We copy no GPL code or tests, and don't take the `.json.gz` bundle.
- Constraints:
  - Memory note: the engine must be general. Build-agnostic features, reuse of PoB2's Lua at the pin, validation by formula or invariant across varied builds.
  - Handoff: one branch and one draft PR per item, CI green, a build-log row per merge, Render free (no extra wakes per click). Ask the owner before starting each next item.

## What the poe2brain tests reveal (facts, from the test-mining pass)
- **Oracles:**
  - forecast = actual: `diff_item` delta equals equip-then-measure, and a node rank's `full_path_delta` equals allocating it, both at rel 1e-4;
  - export→reimport round trip is identical;
  - read-only ops leave stats unchanged;
  - undo lands exactly on the previous state.
- **Dewater:** it forces `enemyIsBoss=Pinnacle`, restores `resistancePenalty`, clears `customMods`, and strips flasks/charms, charges, `buffOnslaught`, `conditionEnemyShocked`/shock overrides, enemy-resist overrides and kill-sourced Rage. It reports a per-flag `dps_inflation_pct`.
- **Support ranking:** `best_swap` measures each current support's impact and marks one `is_weakest`; candidates go into that slot.
- **Ablation:** each removal runs in a scratch copy and is scored `|dps%| + 0.5·|ehp%|`. Removing a node also removes the nodes it orphans. The result is `complete=false` if more than half the candidates were skipped.
- **Import warnings:** granted skill bound to its item/tree source, a skill both item-granted and socketed, `skill_group_mismatch`, `spirit_over_reserved`, unresolved slots. A failed load leaves the prior state intact.
- **Bootstrap:** the env var `POE2BRAIN_POB2_REF` pins its PoB2 checkout. That lets the oracle run at **our** pin `5b1fd93` for exact parity, removing the spell-block pin difference.
- **The fixture bundle's upstream is `ackness/pobr`, which is MIT** (42 builds, all with PoB codes). We can take builds from pobr directly, keeping its MIT notice, with no GPL involvement.

## Gaps in our code (facts)
- The WASM support ranker scores a **hypothetical extra socket** (`sg.gemList[#sg.gemList+1]`, `js/pob2-wasm-worker.js` `__pob2_support_prepare`/`_chunk`, about :928-948). Native `workbench.lua` `applySupport` (:449) already does a legal replace.
- There's no import-loss check anywhere in `js/` or `worker/`.
- `js/sample-build.js` is synthetic (placeholder node IDs, 3 non-existent bases), and `tests/fixtures/go-deeper/*.json` is baked from it.
- B1–B6 (`tests/fixtures/real-builds/`) are committed but unread. They use the same `<name>.code.txt` layout that `worker/test_workbench.py` takes as its `corpus` argument (:375).
- The AutoConfig "Sustained Boss" profile plus "Trace combat conditions" already covers most of dewatering. It needs a gap check, not a new op.

## Items, best first (one PR each; ask the owner before starting each next item)

### 1. Real-build corpus in CI — done (#51) (biggest payoff for the general-engine rule)
- `.github/workflows/ci.yml`: also run `test_workbench.py tests/fixtures/real-builds` and `test_stun_invariants.py` over the same folder.
- Fix any invariant that only held on the monk corpus.
- Add 6–10 builds from `ackness/pobr` covering archetypes we lack (DoT, block or shield, a crossbow, totem or companion), under `tests/fixtures/pobr/`, with its `LICENSE` and the source URL plus fetch date for each file.
- Replace `js/sample-build.js` with B5 (Spark: real nodes, real bases) and re-record `tests/fixtures/go-deeper/*.json`.
- **Done when:** CI green on corpus + real-builds + pobr, and the "conditional invariant ran on ≥1 fixture" guard (:363) passes on the wider set.

### 2. Forecast = actual oracles — done (#54)
- `worker/test_workbench.py` and `tests/e2e/wasm-worker.test.cjs`: for every ranked suggestion, apply the #1 result and assert the measured delta equals the forecast (rel 1e-4). This covers support swap, gear compare, `passive_top_nodes`, `test_item` and `suggest_upgrade`.
- Add a read-only check: stats are identical before and after each ranking op.
- Add a round trip: `saveBuild` code → fresh load gives identical stats.
- **Done when:** these run on every corpus build. This turns "ranked" into "proven".

### 3. Import integrity warnings — done (#55)
- Lua, shared by `headless_calc.lua`, `workbench.lua` and the WASM worker: after load, compare the XML `<Spec nodes>` count with `build.spec.allocNodes`, and the XML items with the resolved `itemsTab.slots`.
- Emit `import_warnings[]` codes:
  - `nodes_dropped` (only when loaded < raw; above raw is benign);
  - `items_unresolved`;
  - `granted_and_socketed`;
  - `spirit_over_reserved`;
  - `main_group_mismatch`.
- UI: a plain-words banner next to the existing "PoB version differs" banner.
- Tests:
  - invariant: no `nodes_dropped` on any real build;
  - negative case: a synthetic copy with a fake node ID and a fake base must warn.

### 4. Support ranker baseline and utility label (WASM) — done (roadmap batch R1)
- Swap in place instead of appending: per current support, measure DPS with the slot emptied.
- Candidate score = DPS with the candidate in that slot vs the emptied slot.
- Mark the weakest support.
- Label "not valued by single-target DPS" when emptying the slot *raises* DPS. That label comes from the calc, so it holds for any build, with no hardcoded Fork/Pierce list.
- Test: for any build, the ranker's chosen swap equals native `workbench.lua` `compare` on the same swap (parity), plus item 2's forecast = actual.

### 5. Sustained-boss audit: gap check only
- Diff our AutoConfig Sustained Boss profile (`autoconfig_engine.lua`) against poe2brain's strip list above.
- Add only the PoB-native keys we miss, each with a cited `ConfigOptions.lua` line.
- Show the per-flag inflation % in the existing Trace view.
- No new endpoint, and no extra wake.

### 6. Calc provenance ("why is this number X") (verify feasibility first)
- Add one `/api/workbench` op that returns PoB's own modifier rows for a stat: `modDB:Tabulate` and the `breakdown` tables in `calcsTab.mainEnv`.
- Grep the pin `5b1fd93` before building, to confirm both exist and what shape they have.
- It rides on the In-depth call, so no extra wake.
- Test: the row sum reproduces the output, via PoB's BASE·(1+INC)·MORE, within tolerance.

### 7. Exact-pin poe2brain oracle (manual, not CI)
- Write `docs/validation/poe2brain/oracle-runbook.md`:
  1. bootstrap poe2brain with `POE2BRAIN_POB2_REF=5b1fd93…` and `POE2BRAIN_NO_AUTO_UPDATE=1`;
  2. run every corpus, real-builds and pobr fixture through `poe2_pob_stats` / `audit`;
  3. diff CombinedDPS, TotalEHP and max hits against our worker with a small script in `worker/`.
- This closes open item 3 (B1–B6 local parity) at exactly the same pin.

## Not doing, and why
- **Porting their daemon (socket sharing, hibernate/rehydrate, multi-slot undo):** our worker is stateless per request on Render. Possible later hardening for `worker/server.py`: never replay a mutating request after a timeout, and exit the child when its parent dies.
- **Stat weights on a blank item:** our probes measure against the current build. Theirs measure against an empty slot, which is the weaker design.
- **The spell-block pin bump:** this is a separate decision about which pin matches the game (handoff open item 2).

## Verification (per item)
- Local:
  - `python3 -m unittest -v test_server_unit` and `node --test tests/unit/*.test.cjs`;
  - the WASM e2e (`node --test tests/e2e/wasm-worker.test.cjs`);
  - the docker worker plus `worker/test_workbench.py --endpoint http://127.0.0.1:8080 <corpus>` for each corpus folder, and `worker/test_stun_invariants.py`.
- Run docker builds and e2e suites in the background (memory note). Use the sandbox docker tricks in `docs/plans/handoff-next.md`.
- CI green on the draft PR, then a build-log row.
