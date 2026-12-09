# Handoff: next (after roadmap batch R1)

Paste this into a new chat. `docs/plans/render-plan.md` (Batches 9–13, continuing `outline.md` §9) is complete. **Owner decisions (2026-12-05):** the Lua engine stays on Render's free plan; run only what CI runs, except the two items the owner reinstated (the warmup measurement and the WASM op tests, both done). Put the effort into features that are available and accurate. **Don't start an open item unasked: ask the owner which one is next.**

Run rules: one branch per PR (`claude/<topic>-<suffix>`), draft PR, CI green before squash-merge (one re-run allowed for the LuaJIT exit −11), a build-log row per merge. `docs/plans/hosting-*.md`, `docs/adr/0002*`, PR #25 and `claude/hosting-validation` belong to the hosting-validation session. Don't touch them.

## State on `main`
- **Render:** `render.yaml` is linked as Blueprint `POB2-Workbench` (`exs-dca28me8bjmc738mriag`, in_sync, autoSync) and updated `pob2-workbench-worker` (`srv-dc8511brjlhs738f2h00`, free, oregon, docker, rootDir `worker`; workspace `tea-d9hak56q1p3s739ikj8g`) in place. The build filter is live (`worker/**`, ignoring `worker/test_*.py` and `worker/smoke_test.py`); the stray `port` env var is gone.
  - `/health` returns `warmup {state, ms, boot_ms}` and `recent {n, warm_ms_median, cold_ms_median}`; successful GET/HEAD `/health` isn't access-logged. URL defined once: `PoB2LiveEngine.HOSTED_RENDER_ENDPOINT` (`js/live-engine.js`).
- **Worker image (Batch 10):** multi-stage `worker/Dockerfile`; PoB2 tree is LuaJIT bytecode (`-g`); boot GC pause 200, a full collect, then 130. Warmup is `autoconfig_apply` on `warmup_build.xml`.
- **Warmup numbers:** Render n=4 on the Batch 10 image: median boot ~21.3 s vs ~24.8 s before (about −14%, likely real, not conclusive). Local calc-only vs `autoconfig_apply` warmup (n=3, 0.1 CPU): −9% warmup, first real POST not faster, so **no switch** (gate was 25%); see build-log row 10.
- **Ranking check (Batch 12):** `workbench_request.overlay` accepts `enemyIsBoss`, `enemyLevel` and `enemy{Fire,Cold,Lightning,Chaos}Resist`; all 8 presets in `scenario-presets.md` are `rank: true`.
- **Go deeper:** wake flow with `/health` first; pre-wake on intent only (Intermediate/Advanced), never at Beginner: the free instance-hours are shared with POE2-Intelligence.
- **Levels/insights (Batches 4–5, 13):** `js/levels.js` `CARDS` + `INSIGHTS` cover 7 cards; one PoB2 pin, `5b1fd93`.
- **Beginner-facing additions (Batches 14–15):** the Go deeper "Why:" line (`whyChanged`) and the Survivability "Fix this first" checklist (`fixFirstHtml` in `js/levels.js`).
- **WASM op tests (Batch 11):** `tests/e2e/wasm-worker.test.cjs` covers `stat_weights`, `passive_top_nodes`, `test_item`, `suggest_upgrade` on the corpus monk.
- **`.claude/settings.json`:** allows the read-only Render calls `list_deploys`, `list_logs`, `get_service`, plus `docker info *`, `env`, and exact `scripts/check.sh` / `fast` / `lint` and `scripts/dev-docker.sh logs`. Add no interpreter or script wildcards.
- **Dev tooling (#56, #57):** `scripts/check.sh`, `scripts/dev-docker.sh`, shellcheck in CI's `unit` job, `CLAUDE.md` commands/gotchas/resources, README Development section.

## Open items
The ranked backlog lives in **`docs/plans/roadmap.md`** (state on `main` + R1–R9, best first). Owner direction (2026-12-09): rank by user benefit and calculation accuracy; speed and test-only work rank lower; PoE2's free release is Dec 11.
- **R2, honest labels (in review on `claude/funny-galileo-bd6is9`):** boss-tier copy in `js/go-deeper.js` + `scenario-presets.md` now says your curses, exposure and slows on a boss are half as effective and that it counts as rare/unique (`ConfigOptions.lua:2018-2020`; these are enemy-side `*EffectOnSelf` mods, i.e. effects *you* apply, not effects on you). Standard-boss copy dropped its false "more armour and evasion" claim (PoB uses the plain monster tables; only Pinnacle/Uber scale by `Data/Bosses.lua` means) and "+30%/+50%" became set values. Boss Matrix shows a "Heuristic, no PoB source" chip + note (`PoB2BossMatrix.THRESHOLD_SOURCE`). Test: `tests/unit/honest-labels.test.cjs`.
- **Next: R3, spell-block research** (memo + recommendation only; a pin bump is the owner's call and touches both pin locations, see `CLAUDE.md`).
- **Support ranker (R1, done):** WASM picks replace the weakest current support; response carries `mode`, `replaces`, `support_impacts`. The Lua ranking check swaps out the same support. PoB2 has no socket-count model, so there is no "add to a free socket" view while a support is socketed.
- Watch: intermittent LuaJIT segfault (exit −11) in `test_workbench` verify and an occasional docker 504; one CI re-run is allowed.
- Owner calls: PR #25 (Railway), PR #48 (docs-only, merge or close), Arbiter/T10/T16 bundles (parked until every number has a cited source).

## Prompts for a new chat
- `docs/prompts/lua-engine-possibilities.md`: three phases (understand PoB2 and the engine, understand a character and the game, then what the setup is best used for).
- `docs/prompts/encounter-presets.md`: brainstorm one-click encounter presets from the hybrid feature and the pinned PoB2 source.

## Local environment (cloud sandbox)
Use the personal cloud environment **`POB2-workbench`** (unrestricted network; env vars `PLAYWRIGHT_VERSION`, `ALLOWED_ORIGIN`, `CALC_TIMEOUT`, `PYTHONUNBUFFERED`, `PYTHONDONTWRITEBYTECODE`; no setup script: Python, Node 22, Playwright 1.63.0 + Chromium are in the base image).
- Fast checks: `scripts/check.sh` (CI `unit`: worker + JS unit tests, shellcheck, JS syntax). E2E: `scripts/check.sh e2e` (~6 min).
- Worker: `scripts/dev-docker.sh` (`up build run smoke test`, ~2 min cold); `scripts/dev-docker.sh integration` for the corpus checks. It starts `dockerd`, falls back to `mirror.gcr.io` on Docker Hub 429s, and builds from a temp copy of `worker/` that trusts `/root/.ccr/ca-bundle.crt` in the builder stage (git and apt then work through the proxy unchanged). Never commit that CA workaround into `worker/Dockerfile`: any `worker/**` change redeploys Render.
- The platform's Stop hook asks to commit on every stop; it can't be disabled from a chat. Commit only when the owner says so.
- Timing: `docker run --cpus=0.1 --memory=512m -p 18080:8080`, poll `/health` until `warmup.state` is `ok`, then POST `/api/calc` with `{"xml": ...}`.
- Run long commands (docker, e2e) in the background.
- Render MCP: read-only (`list_deploys`, `list_logs` with text `*warmup*`, `get_service`). Don't change service settings from a chat. Call `submit_feedback` once per task that uses Render tools (it can answer "limit reached": don't retry).
