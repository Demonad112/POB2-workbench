# Handoff: next (after Batch 8)

Paste this into a new chat to continue `docs/plans/outline.md` §9 after Batch 8 (presets, PR #28, `c98f302`). The run rules are unchanged: one branch, minimal tests, CI green before squash-merge, and a build-log row per merge. **Batch 7 (hosting move) is owned by the hosting-validation session** (`claude/hosting-validation`, `docs/plans/hosting-*.md`, `docs/adr/0002*`). Don't touch those.

## State on `main` (after PR #28, `c98f302`)
- **Scenario presets (Batch 8):** `PRESETS` in `js/go-deeper.js` (exported for node), specified in `docs/plans/scenario-presets.md`. Eight presets (saved, normal monster, standard/Pinnacle/Uber boss, Pinnacle lvl 85, unresisted, heavily resistant) feed the Advanced select on the EHP and DPS cards; the ranking check lists only presets whose map is `{enemyIsBoss}` (`rank: true`) because `workbench_request.overlay` is unchanged. The free level input still overrides a preset's `enemyLevel`. Beginner copy sits under the select (`[data-gd-preset-copy]`). Option values of the first four equal their `enemyIsBoss` value. Fixtures were not re-recorded.
- One PoB2 pin, `5b1fd93`, one daemon. `/health` and `/api/calc` report `pob2_commit`.
- **Scenario path (Batch 2):** `worker/autoconfig_engine.lua` section 0. `M.validateOverrides` checks a flat map against `Modules.ConfigOptions` (unknown key or bad value → `INVALID_CONFIG:` → HTTP 400; list values normalised; `false` on a non-check key = unset). `/api/calc` takes `overrides` (≤64 scalar keys) and echoes `overrides_applied`.
- **Go deeper (Batches 3, 6):** `js/go-deeper.js` (`PoB2GoDeeper`).
  - EHP (`defenceMetrics`) and main-skill DPS (`damagePipeline`): Quick = `PoB2LiveEngine.runWasmCalc`; In-depth = `runDeepCalc` → `/api/calc`.
  - Ranking check (Batch 6): `offerRankCheck(data, picks)` is called by `renderSupportRanker` in `js/progression-advisor.js`. It runs workbench `review → support_options → compare` on the top 5 WASM picks, swapping each in for the main group's last enabled support. `explainRanking` (exported for node) writes the plain-words verdict: confirmed / top pick holds + swaps / new top pick, near-ties (<1 pt), untested picks, and why the % values differ.
  - AutoConfig plan (Batch 6): Go deeper on the Configuration Review card (`#wbReview`), calls `/autoconfig/plan`, and `summarisePlan` ranks the 5 profiles by settings changed vs the saved config.
  - Every Lua call goes through `withWake` (90 s `GO_DEEPER_TIMEOUT_MS` budget, 5 s retries on network errors while Render wakes) and `PoB2LiveEngine.runDeepRequest(path, body, {signal, timeoutMs})`; `runDeepCalc` delegates to it.
  - Scenario controls: Advanced only (Batch 4). EHP/DPS send `enemyIsBoss` + `enemyLevel`; the ranking check sends `enemyIsBoss` only, because workbench overlays (`worker/workbench_request.py`) accept only that and a few boolean conditions.
- **Levels and insights (Batches 4–5):** `js/levels.js` (`PoB2Levels`). Beginner/Intermediate/Advanced toggle in localStorage. Three layers on the 4 diagnostics cards. `renderInsights(build)` (called from `renderAll` in `js/app.js`) fills the Insight layer with a ranked `#1` insight, a "Do this" recommendation and a before/after or ranked Δ visual. The math layer ends with "Where this lives in PoB".
- **Tests:** `tests/unit/*.test.cjs` (parity comparator, ranking explainer). `tests/e2e/wasm-worker.test.cjs` (10 tests). The Go deeper ones mock Render with recorded native answers in `tests/fixtures/go-deeper/` (`sample-calc.json`, `ranking-check.json`). Re-record them if the pin, `SAMPLE_XML` or the response shapes change (see `tests/fixtures/README.md`).

## Local environment tricks (cloud sandbox)
- Start Docker: `nohup dockerd > <scratch>/dockerd.log 2>&1 &`.
- Container `git fetch` and plain-http apt fail behind the sandbox proxy. Build from a scratch copy of `worker/`:
  - clone PoB2 on the host (`git init`, `git fetch --depth 1 origin 5b1fd93cb70fa032c8ad8643bf7cd9b8d55d55c1`, checkout, write `.pob2_commit` = `git rev-parse HEAD`, delete `.git`) into `pob2src/`;
  - replace the Dockerfile's `git fetch` RUN with `COPY pob2src ${POB2_DIR}` and drop `git` from apt;
  - copy `/root/.ccr/ca-bundle.crt` into the context, switch `debian.sources` to https and run apt with `-o Acquire::https::CAInfo=<that CA> -o Acquire::https::Proxy=$HTTPS_PROXY` (read the port from the env; it changes per session);
  - `docker build --network host -t pob2-live-worker .` (about 2–3 min).

  Don't commit any of this; CI uses the real Dockerfile.
- Run e2e from a `git worktree` snapshot of the commit (`node --test tests/e2e/wasm-worker.test.cjs`, ~6 min) so further edits don't change the files under test.
- To record native fixtures, drive the real page with Playwright, route `https://pob2-workbench-worker.onrender.com/**` to `http://127.0.0.1:8080` and save each request/response. Trim the fields the client doesn't read.
- Full local gate: `python3 -m unittest test_server_unit` (in `worker/`), `node --test tests/unit/*.test.cjs`, Playwright e2e, then against the container: `smoke_test.py`, `test_lua_restore` + `test_group_index` (with `POB2_FAULT_INJECTION=1`), `test_autoconfig`, `test_workbench.py`.
- Branch deletes are refused by the proxy. Leave them to the owner.

## Remaining batches
7. **Hosting move:** owned by the hosting-validation session. Not in this chat.
No other batch in `outline.md` §9 is open.

## Open items carried forward
- Tests for the WASM ops `stat_weights`, `passive_top_nodes`, `test_item` and `suggest_upgrade` are still missing (skipped in Batches 5–6 and 8). `support_ranker` is covered by e2e.
- The ranking check covers the main skill group only and the five rank presets only. Resist and level presets need `workbench_request.overlay` (and the Lua overlay path in `workbench.lua`) widened; add a worker unit test if you do.
- Arbiter and T10/T16 bundles are unshipped: they need a cited source for every number (`scenario-presets.md`, open question 1).
- No committed fire-build fixture. Recipe in `scenario-presets.md` (Fireball swapped into the corpus monk); add one only if a test needs it.
- Layers and insights cover only the 4 diagnostics cards.
- CI's docker job hit one intermittent LuaJIT segfault (exit -11) in `test_workbench` verify on PR #26; a re-run passed. It did not recur on PR #28. Watch for it.
