# Handoff: Batches 2–6 (after Batch 1)

Paste this into a new chat to continue `docs/plans/outline.md` §9 from Batch 2. The run rules (branch per batch, minimal tests, CI green before squash-merge, a build-log line per merge) are the same as the Batch 1 prompt.

## State on `main` (c8b44a3)
- One PoB2 pin, `5b1fd93`, and one daemon (`DAEMON`). `/health` reports only `pob2_commit`.
- CI (`.github/workflows/ci.yml`):
  - unit job: `test_server_unit`, `node --test tests/unit/*.test.cjs`, a JS syntax check;
  - wasm-e2e job: Playwright;
  - docker job: smoke, `test_lua_restore` + `test_group_index`, `test_autoconfig` (in-container, in-repo fixture) and `test_workbench.py` (soft checks against the container).
  Nothing is skipped.
- Fixtures: `tests/fixtures/` (see its README). The corpus is copied from the public `Demonad112/disco-pob-calc`.
- Parity comparator: `js/parity-compare.js` (inf == inf), tested in `tests/unit/`.

## Local environment tricks (cloud sandbox)
- Start Docker: `nohup dockerd > /tmp/dockerd.log 2>&1 &`.
- Container `git fetch` and apt fail TLS behind the sandbox proxy. Build locally from a host clone of PoB2 at 5b1fd93: copy `worker/` into a build context, replace the Dockerfile's `git fetch` RUN with `COPY pob2src ${POB2_DIR}`, drop `git` from apt, switch the apt sources to https with `-o Acquire::https::CAInfo=<proxy CA> -o Acquire::https::Proxy=http://127.0.0.1:35081`, and build with `--network host`. Don't commit any of this; CI uses the real Dockerfile.
- Branch deletes via `gh api` / `git push --delete` are refused by the proxy. Leave them to the owner.

## Batch 2 — design already worked out (not yet implemented)
- **Validator in `autoconfig_engine.lua`:** `M.validateOverrides(map)`, using a `by_var` index of `Modules.ConfigOptions`.
  - Unknown key → `error("INVALID_CONFIG: Unknown configuration key: <k>", 0)`.
  - Types: `check` → boolean; `count`, `countAllowZero`, `integer` and `float` → number; `list` → any item whose `val` equals the value, or equals it via `tostring`. The UI sends list values as strings (`deliriousPercentage` "0"), so normalise to the item's `val`. That fixes the list-option bug.
  - Any other type → an "Unsupported configuration key" error.
- **In `M.plan`:** validate every profile's locks and overrides (including `"*"`) before planning. In `planProfile`, after the known decisions, add a decision for each lock or override key the planner didn't produce (`set-value`/`enable`/`disable`, `locked=true`). `applyDecisionMapToConfigSet` then applies it, so `enemyLevel`, enemy resists and `enemyIsBoss` reach apply/compare/export. Today they're silently ignored (report §6).
- **Scenario for Go deeper (Batch 3):** `/api/calc` accepts a flat `overrides` map. `headless_calc` `calc` calls `autoconfig.applyOverrides(map)` (validate, set `configTab.input`, recalc) before evaluating.
- **`server.py`:** map daemon errors containing `INVALID_CONFIG:` to HTTP 400. Replace `analysis_options` with a validated flat `overrides`.
- **Retire analysis mode:**
  - Delete `native_analysis.lua`, `autoconfig.lua` and `groups_lib.lua`.
  - Remove their call sites: the `headless_calc` `native_analysis` op and `dofile`, the Dockerfile COPY line, the `server.py` `analysis` branch and `/health` `analysis_schema`, and the smoke_test analysis step.
  - Tests that exercise only the deleted code need replacing on the new path, not just deleting:
    - `test_server_unit` analysis_options → an overrides-validation unit test;
    - `test_lua_restore` catalog fault (`autoconfig_trial`, in `autoconfig.lua`) → an equivalent fault point in the engine, or document the removal in the PR and build log.
- **Done-when tests:** in `test_autoconfig.py` (or a new in-container test):
  - with corpus `spell-fireball`, `enemyFireResist` changes fire DPS;
  - `enemyIsBoss` and `enemyLevel` show in the plan decisions and change the applied stats;
  - an unknown key returns 400.

## Remaining batches
3. Go deeper on EHP and skill DPS (button, progress, Quick → In-depth Δ, labels, version banner, error/retry, Scenario dropdown); one e2e click test. Client timeout about 90 s (outline §5).
4. Level toggle in the header plus layered cards (localStorage, glossary chips); one toggle e2e test.
5. Insights and visuals per card at Beginner.
6. Lua `compare` check of WASM's top picks, autoconfig plan as Go deeper, and smoke tests for `stat_weights`, `passive_top_nodes`, `test_item` and `suggest_upgrade`.
7–8. Hosting and presets: separate chats (outline §8). The hosting chat can start now; Batch 1 provides the single-pin timings.
