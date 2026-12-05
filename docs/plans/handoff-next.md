# Handoff: next (after Batch 12)

Paste this into a new chat to continue `docs/plans/render-plan.md` (Batches 9–13, continuing `outline.md` §9). Batches 9, 10 and 12 are merged; Batch 11 was skipped by the owner. **Owner decisions (2026-12-05):** the Lua engine stays on Render's free plan; stop running benchmarks or test suites beyond what CI runs, and put the effort into features that are available and accurate.

Run rules: one branch per PR (`claude/<topic>-<suffix>`; force-push and branch deletes are refused), draft PR, CI green before squash-merge (one re-run allowed for the LuaJIT exit −11), a build-log row per merge. `docs/plans/hosting-*.md`, `docs/adr/0002*`, PR #25 and `claude/hosting-validation` belong to the hosting-validation session. Don't touch them.

## State on `main` (after PR #33, `31e5c2c`)
- **Render (Batches 9–10):** `render.yaml` mirrors `pob2-workbench-worker` (`srv-dc8511brjlhs738f2h00`, free, oregon, docker, rootDir `worker`; workspace `tea-d9hak56q1p3s739ikj8g`). Not yet linked as a Blueprint (owner step), so its build filter isn't active and every `worker/` change redeploys.
  - `/health` returns `warmup {state, ms, boot_ms}` and `recent {n, warm_ms_median, cold_ms_median}`; successful GET/HEAD `/health` isn't access-logged.
  - URL defined once: `PoB2LiveEngine.HOSTED_RENDER_ENDPOINT` (`js/live-engine.js`).
- **Worker image (Batch 10):** multi-stage `worker/Dockerfile`; the PoB2 tree is LuaJIT bytecode (`-g`, `.lua` names kept). `bootHeadlessPoB` in `headless_calc.lua` boots with GC pause 200 (`POB2_BOOT_GC_PAUSE`), runs a full collect, then uses 130. Boot peak RSS ~230–250 MB.
- **Measured on Render:** before Batch 10 `[warmup] ok ms=39093 boot_ms=24803`; after, two deploys of the same image: `bcd4526` `ms=35889 boot_ms=21988`, `31e5c2c` `ms=39099 boot_ms=25208`. The spread is as large as the gain, so the Render improvement is unconfirmed. Local 0.1 CPU n=3: boot 33.8 → 27.0 s. Cold wake to the first `/health` 200 was 22.6 s before Batch 10 and wasn't re-measured.
- **Ranking check (Batch 12):** `workbench_request.overlay` accepts `enemyIsBoss`, `enemyLevel` (1–100) and `enemy{Fire,Cold,Lightning,Chaos}Resist` (−200–100); `workbench.lua` re-checks via `autoconfig_engine.validateOverrides`. All 8 presets in `scenario-presets.md` are `rank: true`.
- **Go deeper:** wake flow with `/health` first, phases connecting/waking/starting/retrying, `waitEstimate(health)` hint. Pre-wake on intent only (Intermediate/Advanced build load or level change, hover/focus on `[data-gd-run]`), never at Beginner: the free instance-hours are shared with POE2-Intelligence.
- **Levels/insights (Batches 4–5):** `js/levels.js` `CARDS` + `INSIGHTS`, keyed by card `<h2>` text, cover the 4 diagnostics cards (Survivability, Resistances, Damage Pipeline, Pools). One PoB2 pin, `5b1fd93`.

## Next: Batch 13 — layers + computed #1 insight on three more cards
Cards: **Support Gem Optimizer** (Skills tab), **Slot-by-Slot Rare Affix Audit** (Gear tab), **Damage Channel Threshold Matrix** (Boss tab).
1. `buildLayers` only finds `.panel-head h2`. The Support Optimizer header is `.optimizer-bar` with a dynamic "— Mapping/Boss Mode" span: give it a `.panel-head` and match card names by prefix.
2. Data: `PoB2Optimizer.buildSupportRecommendations(build, mode, includeLineage)`, `PoB2Optimizer.auditGearAffixes(build)`, `PoB2BossMatrix.evaluateBossReadiness(build, thresholds, unbuffed, liveUnbuffed)` (`rows`, `bottleneck` with `hint`, `verdict`). The optimizer and boss insights depend on page state (mode, lineage toggle, boss preset/thresholds, flasks-off), so they must refresh when those change, not only on build load.
3. One e2e (extend the Batch 5 insight test). Draft PR, CI green, squash-merge, build-log row.

Check `git log` first: Batch 13 may already be in flight or merged from the session that wrote this.

## Owner steps still open (dashboard; don't do them from a chat)
1. Link the Blueprint (New → Blueprint → this repo). The preview must say link/update for `pob2-workbench-worker`, not create.
2. Delete the stray lowercase `port` env var.
3. Decide PR #25 (Railway), which conflicts with the Render decision.

## Open items carried forward
- Fire-build fixture (Batch 12 done-when) not committed; the recipe is in `scenario-presets.md`.
- WASM op tests (`stat_weights`, `passive_top_nodes`, `test_item`, `suggest_upgrade`): skipped by the owner (Batch 11).
- Calc-only vs `autoconfig_apply` warmup comparison (Batch 10 item 4): not recorded.
- Arbiter and T10/T16 bundles: parked until every number has a cited source.
- Intermittent LuaJIT segfault (exit −11) in `test_workbench` verify: seen once (PR #26), not on #28, #30, #32 or #33. One CI re-run is allowed.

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
- Render MCP: read-only (`list_deploys`, `list_logs` with text `*warmup*`, `get_service`). Don't change service settings from a chat; `render.yaml` and the owner do that. Call `submit_feedback` once per task (it can answer "limit reached": don't retry).
