# Handoff: Batches 4–6 (after Batches 2–3)

Paste this into a new chat to continue `docs/plans/outline.md` §9 from Batch 4. The run rules are unchanged: branch per batch (or one branch with a commit per batch), minimal tests, CI green before squash-merge, and a build-log row per merge. Batches 7–8 (hosting, presets) are separate chats (outline §8).

## State on `main` (8b3b19a, after #21)
- One PoB2 pin, `5b1fd93`, and one daemon. `/health` reports `pob2_commit`; `/api/calc` now also returns `pob2_commit`.
- **Scenario path (Batch 2):** `worker/autoconfig_engine.lua` section 0.
  - `M.validateOverrides(map)` validates against `Modules.ConfigOptions`. Unknown key or bad value raises `INVALID_CONFIG:`, which becomes HTTP 400. List values are normalised to the item's `val`. `false` on a non-check key means unset.
  - `M.applyOverrides(map)` sets `configTab.input` and recalcs; the fault point is `calc_overrides`.
  - `M.plan` validates locks and overrides (profile id or `"*"`; an unknown profile → 400) and adds locked decisions for keys the planner didn't produce.
  - `/api/calc` takes a flat `overrides` map (≤64 keys, scalars) and echoes `overrides_applied`.
  - Analysis mode (`native_analysis.lua`, `autoconfig.lua`, `groups_lib.lua`) is gone.
- **Go deeper (Batch 3):** `js/go-deeper.js` (`PoB2GoDeeper`), called from `renderAll` in `js/app.js`.
  - Injects a block into the `defenceMetrics` (EHP) and `damagePipeline` (main-skill DPS) panels.
  - Quick = shared WASM calc (`PoB2LiveEngine.runWasmCalc`). In-depth = `PoB2LiveEngine.runDeepCalc` → Render `/api/calc`, with a 90 s budget (`GO_DEEPER_TIMEOUT_MS`) and a retry every 5 s on network errors while Render wakes.
  - Has a Δ line, `WASM · rev` / `Lua · rev` labels, a version-differs banner (saved XML stat >1% off), and an error + Retry path that keeps Quick visible.
  - The scenario controls (enemy type: None/Boss/Pinnacle/Uber, enemy level) are **always visible for now**. Batch 4 should hide them below the Advanced level.
  - e2e: `tests/e2e/wasm-worker.test.cjs` "Go deeper click…", which mocks Render with `tests/fixtures/go-deeper/sample-calc.json`. Re-record that fixture if the pin or the `/api/calc` shape changes.

## Local environment tricks (cloud sandbox)
- Start Docker: `nohup dockerd > /tmp/dockerd.log 2>&1 &`.
- Container `git fetch` and apt fail TLS behind the sandbox proxy. Build from a host clone of PoB2 at 5b1fd93:
  - copy `worker/` into a build context;
  - replace the Dockerfile's `git fetch` RUN with `COPY pob2src ${POB2_DIR}`;
  - drop `git` from apt;
  - switch the apt sources to https with `-o Acquire::https::CAInfo=<proxy CA> -o Acquire::https::Proxy=$HTTPS_PROXY` (read the port from the env; it changes per session);
  - build with `--network host`.

  Don't commit any of this; CI uses the real Dockerfile.
- Full local gate: unit (`python3 worker/test_server_unit.py`), `node --test tests/unit/*.test.cjs`, Playwright e2e, then in the container: smoke, `test_lua_restore` + `test_group_index`, `test_autoconfig` and `test_workbench.py`.
- Branch deletes are refused by the proxy. Leave them to the owner.

## Remaining batches
4. **Level toggle and layered cards** (UI only).
   - Header toggle: Beginner / Intermediate / Advanced, defaulting from localStorage (wrap the access in try/catch).
   - Three layers per card, plus glossary chips.
   - Gate the Go deeper scenario controls to Advanced (Quick/In-depth stays at every level).
   - Done when: e2e shows toggling changes which layers are open, and a reload keeps the level.
5. **Insights and visuals:** a ranked insight and recommendation per card at Beginner; before/after and Δ visuals; the Advanced PoB bridge line. Depends on 4. Done when every existing card leads with an insight at Beginner.
6. **Ranking check and autoconfig Go deeper:**
   - Lua `compare` confirms or reorders WASM's top picks, and the autoconfig plan is offered as Go deeper (reuse `runDeepCalc`'s wake/timeout pattern).
   - Add tests for the WASM ops `stat_weights`, `passive_top_nodes`, `test_item` and `suggest_upgrade`.
   - Done when agreements and disagreements are explained in plain words and the 4 WASM ops have tests.

## Open items carried forward
- Hosting validation (Batch 7) was asked for by another session: Railway/Cloud Run timings under `--cpus=1 --memory=512m`, `warm_daemon` before port bind, and a Validation section in `docs/plans/hosting-options.md`. It was not done in Batches 2–3 on purpose. Pick it up in the hosting chat.
