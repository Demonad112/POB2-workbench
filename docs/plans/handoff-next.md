# Handoff: next (after Batch 13)

Paste this into a new chat. `docs/plans/render-plan.md` (Batches 9–13, continuing `outline.md` §9) is complete: Batches 9, 10, 12 and 13 are merged; Batch 11 was skipped by the owner. **Owner decisions (2026-12-05):** the Lua engine stays on Render's free plan; stop running benchmarks or test suites beyond what CI runs, and put the effort into features that are available and accurate. **Don't start an open item unasked: ask the owner which one is next.**

Run rules: one branch per PR (`claude/<topic>-<suffix>`; force-push and branch deletes are refused), draft PR, CI green before squash-merge (one re-run allowed for the LuaJIT exit −11), a build-log row per merge. `docs/plans/hosting-*.md`, `docs/adr/0002*`, PR #25 and `claude/hosting-validation` belong to the hosting-validation session. Don't touch them.

## State on `main` (after PR #35, `03308fc`, plus the docs PRs)
- **Render (Batches 9–10):** `render.yaml` mirrors `pob2-workbench-worker` (`srv-dc8511brjlhs738f2h00`, free, oregon, docker, rootDir `worker`; workspace `tea-d9hak56q1p3s739ikj8g`). Not yet linked as a Blueprint (owner step), so its build filter isn't active and every `worker/` change redeploys.
  - `/health` returns `warmup {state, ms, boot_ms}` and `recent {n, warm_ms_median, cold_ms_median}`; successful GET/HEAD `/health` isn't access-logged.
  - URL defined once: `PoB2LiveEngine.HOSTED_RENDER_ENDPOINT` (`js/live-engine.js`).
- **Worker image (Batch 10):** multi-stage `worker/Dockerfile`; the PoB2 tree is LuaJIT bytecode (`-g`, `.lua` names kept). `bootHeadlessPoB` in `headless_calc.lua` boots with GC pause 200 (`POB2_BOOT_GC_PAUSE`), runs a full collect, then uses 130. Boot peak RSS ~230–250 MB.
- **Measured on Render:** before Batch 10 `[warmup] ok ms=39093 boot_ms=24803`; after, two deploys of the same image: `bcd4526` `ms=35889 boot_ms=21988`, `31e5c2c` `ms=39099 boot_ms=25208`. n=2 and the spread is as large as the gain, so the Render improvement is unconfirmed.
- **Ranking check (Batch 12):** `workbench_request.overlay` accepts `enemyIsBoss`, `enemyLevel` (1–100) and `enemy{Fire,Cold,Lightning,Chaos}Resist` (−200–100); `workbench.lua` re-checks via `autoconfig_engine.validateOverrides`. All 8 presets in `scenario-presets.md` are `rank: true`.
- **Go deeper:** wake flow with `/health` first, phases connecting/waking/starting/retrying, `waitEstimate(health)` hint. Pre-wake on intent only (Intermediate/Advanced build load or level change, hover/focus on `[data-gd-run]`), never at Beginner: the free instance-hours are shared with POE2-Intelligence.
- **Levels/insights (Batches 4–5, 13):** `js/levels.js` `CARDS` + `INSIGHTS` cover 7 cards: Survivability, Resistances, Damage Pipeline, Pools, Support Gem Optimizer, Slot-by-Slot Rare Affix Audit, Damage Channel Threshold Matrix. Card names match by prefix (`cardName` / `layersCardName`); the optimizer heading sits in a `.panel-head`. The optimizer and boss insights refresh on mode, Lineage toggle and boss preset (`insightContext` / `refreshInsights` in `js/app.js`). e2e: "Every layered card leads with a computed insight…" (7 cards + the Uber/Bossing refresh). One PoB2 pin, `5b1fd93`.
- **`.claude/settings.json`:** allows only the read-only Render calls `list_deploys`, `list_logs`, `get_service`. Add no wildcards (no `gh api *`, interpreters or scratchpad scripts).

## Open items (ask the owner which is next)
1. **Fire-build fixture** (Batch 12 done-when): not committed; the recipe (Fireball swapped into the corpus monk) is in `scenario-presets.md`.
2. **Render warmup gain from Batch 10:** unconfirmed (n=2, see above). Record the next `worker/` deploy's `[warmup] ok ms= boot_ms=` line read-only (`list_deploys`, `list_logs` with text `*warmup*`) in the build log; take no extra measurements.
3. **Calc-only vs `autoconfig_apply` warmup comparison** (Batch 10 item 4): not recorded.
4. **WASM op tests** (`stat_weights`, `passive_top_nodes`, `test_item`, `suggest_upgrade`): skipped by the owner (Batch 11).
5. **Arbiter and T10/T16 bundles:** parked until every number has a cited source.
- Watch: intermittent LuaJIT segfault (exit −11) in `test_workbench` verify: seen once (PR #26), not on #28, #30, #32, #33 or #35. One CI re-run is allowed.

## Owner steps still open (dashboard; don't do them from a chat)
1. Link the Blueprint (New → Blueprint → this repo). The preview must say link/update for `pob2-workbench-worker`, not create.
2. Delete the stray lowercase `port` env var.
3. Decide PR #25 (Railway), which conflicts with the Render decision.

## Local environment tricks (cloud sandbox)
Only needed for worker work; the owner asked that nothing beyond CI be run routinely.
- Start Docker: `nohup dockerd > <scratch>/dockerd.log 2>&1 &`.
- Container `git fetch` and plain-http apt fail behind the sandbox proxy. Build from a scratch copy of `worker/`:
  - clone PoB2 on the host (`git init`, `git fetch --depth 1 origin 5b1fd93cb70fa032c8ad8643bf7cd9b8d55d55c1`, checkout, write `.pob2_commit` = `git rev-parse HEAD`, delete `.git`) into `pob2src/`;
  - replace the builder stage's `git fetch` RUN with `COPY pob2src ${POB2_DIR}` and drop `git` from apt;
  - copy `/root/.ccr/ca-bundle.crt` into the context, switch `debian.sources` to https and run apt with `-o Acquire::https::CAInfo=<that CA> -o Acquire::https::Proxy=$HTTPS_PROXY` (the port changes per session);
  - `docker build --network host -t pob2-live-worker .`.

  Commit none of this; CI uses the real Dockerfile.
- Run long commands (docker, e2e) in the background.
- Render MCP: read-only (`list_deploys`, `list_logs` with text `*warmup*`, `get_service`). Don't change service settings from a chat; `render.yaml` and the owner do that. Call `submit_feedback` once per task that uses Render tools (it can answer "limit reached": don't retry).
