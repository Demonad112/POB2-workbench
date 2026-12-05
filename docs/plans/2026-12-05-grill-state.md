# Grill state: PoB2 Workbench direction (resumed 2026-12-05)

_Snapshot of the grilling session on [feature-first-plan.md](feature-first-plan.md). The grilling found a different product than the plan describes. Where the two disagree, this document wins. The Lua engine was validated in a separate chat ([lua-validation-report.md](lua-validation-report.md)); the grill resumed with that evidence._

---

## 1. Settled decisions

| # | Topic | Decision | Effect on the original plan |
|---|---|---|---|
| D1 | Who it's for | **Invested new players** (the main focus) who would otherwise need hours of reading to get through PoE2. The owner builds it for themselves first; public release follows once it's where they want it. Theorycrafters and creators are served second, by depth, not by the default UI. | Plan was written for power users and optimisation. Re-aim it. |
| D2 | Product shape | **A learning companion that grows with the player.** Plain words, visuals and selectable buttons by default, so no prior knowledge is needed. It surfaces things a player wouldn't know unless they ran that calculation (e.g. "this change is a large increase", "variants of this do X"). As the player learns, they can go deeper, and eventually graduate to PoB itself. | New core principle. The plan's "easiest fix first" and ranked feed still fit, but as teaching tools. |
| D3 | Timing | PoE2 official free release is **Dec 11, 2026** (per owner). A wave of new players arrives then. | Shapes the scope of the first release (not yet decided, see Q-open). |
| D4 | Input | **The player has a PoB2 code in hand.** Other import paths (account import, templates, etc.) are planned by the owner but out of scope here. | Plan §3.1 decode step unchanged. |
| D5 | UI / layout | **Keep the current first screen, layout and categories as they are.** No UI redesign in this work. | Drops the plan's goal selector, single-panel redesign and unified feed as near-term work (they can return later). |
| D6 | Focus of this work | **The engines:** configure WASM and native Lua properly and make them work together. | The plan's engine/architecture parts (§4) stay relevant; product sections (§3) are mostly deferred. |
| D7 | Engine roles | **WASM is the default.** Its features show first. **Lua is an opt-in, more capable tier** the user chooses for deeper or better results. | Matches plan Phase 1 / Phase 2 in spirit. |
| D8 | Latency | **~45 s for a Lua run is acceptable.** Capability matters more than speed. | Weakens the plan's "native must be fast" pressure. Hosting choice can favour capability and free limits over cold-start time. |
| D9 | Lua ↔ WASM relationship | **Hybrid.** (a) **Go deeper:** Lua extends only a few WASM features: **EHP**, **skill DPS**, and **recalculation for validation**, plus maybe 1–2 more. Not every tool. (b) **Advanced Lua-only tools**, including **scenario selection**: boss tiers (e.g. Standard, Pinnacle, Arbiter) and map tiers (e.g. T10 vs T16, with those monsters), among others. Lua is used *after* WASM, as the next step. | Replaces the plan's fixed "Deep = profiles + swap ranking + config" with "go deeper on EHP/DPS/validation + scenario tools". |
| D10 | Scenario presets | **Deferred to a dedicated brainstorm chat** that understands the Lua engine (after it's validated). Don't design presets here. | Plan's "5 AutoConfig profiles" is now provisional. |
| D11 | Pin | Carried over from the plan: **`5b1fd93` everywhere.** Not re-grilled. Fact: `worker/Dockerfile` still sets `WORKBENCH_POB2_COMMIT=7d6f530`, so the migration isn't done. | Unchanged. |
| D12 | Correctness oracle and pin | **WASM↔Lua parity on `5b1fd93` is the source of truth.** The workbench moves from `7d6f530` to `5b1fd93`, and `test_workbench.py` is re-baselined with the report's §4 values (after one more run to capture L57/L59 and the group names). Bare asserts become soft checks so that one drift doesn't hide the rest. When the stats saved in the XML differ from the computed ones, show a plain-words **"your PoB version differs"** banner. The single daemon replaces the dual daemon, which removes the ~48 s cold boot on every tree switch. | Completes D11. Retires `WORKBENCH_DAEMON`. |
| D13 | Ranking owner | **WASM owns gear and support ranking** (`support_ranker`, `test_item`, `suggest_upgrade`). **Lua checks it:** "Go deeper" re-runs the top picks in workbench `compare`, under the chosen scenario, to confirm or reorder them. This is one of the "1–2 more" go-deeper features. The other is the **autoconfig plan** (Lua-only already). | Settles the overlap flagged in report §5. |
| D14 | Scenario override path | **Merge into `autoconfig_engine.lua`.** Move the validated arbitrary-`varControls` overrides from `native_analysis.lua` into it. An unknown or unsupported lock key raises an error instead of being silently ignored. Fix the type check so list options (`deliriousPercentage`) are accepted. Then retire `analysis:true`, `native_analysis.lua`, the legacy `autoconfig.lua` and `groups_lib.lua`. | One config engine for scenarios. |
| D15 | Go-deeper UX | **A per-card button plus Δ.** Only the paired cards (EHP, skill DPS, ranking, validation) get a "Go deeper (~45 s)" button. While it runs, the card shows progress. Afterwards it shows **Quick → In-depth** with a plain-words delta (e.g. "Confirmed within 0.1%", "Against a Pinnacle boss: −31% DPS") and a small engine/revision label. There is no global deep-run button and no separate Lua tab. | Fits D5 (layout unchanged) and D9 (pairing). |

## 2. Facts gathered (from the code, 2026-12-05)

**WASM worker (`js/pob2-wasm-worker.js`) message types:** `calc`, `parity`, `stat_weights`, `passive_top_nodes`, `support_ranker`, `test_item`, `suggest_upgrade`.

**Native worker (`worker/server.py`) routes:**
- `POST /api/calc`: options `analysis`, `include_flasks_off`, `include_groups`
- `POST /api/workbench`: operations `review`, `scan`, `support_options`, `apply`, `compare`
- `POST /autoconfig/{inspect,plan,apply,compare,export}`
- `GET /health`

**Observation:** today the two engines are mostly *separate feature sets*, not one feature at two depths. D9 requires deliberate pairing (WASM EHP ↔ Lua EHP, etc.).

## 3. Lua validation: done

Report: [lua-validation-report.md](lua-validation-report.md). Key facts used here:
- Native Lua matches WASM on `5b1fd93`: 206/206 comparable values across 23 builds.
- The workbench runs on `7d6f530`. Each tree switch costs a cold boot.
- Scenario tiers: Boss, Pinnacle and Uber exist in PoB (`enemyIsBoss`). **Arbiter and T10/T16 map tiers don't exist in PoB**, so they must be our own config bundles.
- Render free at about 0.1 CPU: a cold first call takes about 49 s, which is over the 45 s timeout. Warm calls take 0.2–7 s.
- Test debt:
  - the autoconfig regression test is skipped for lack of a fixture;
  - four WASM ops have no tests;
  - the comparator treats inf vs inf as a mismatch;
  - the sample, warmup and upgraded fixtures carry fake PlayerStats.

**Default handling of test debt (not re-asked):**
- Restore the autoconfig fixture.
- Add tests for workbench parity and the four untested WASM ops.
- Make the comparator treat inf == inf as a match.
- Regenerate the three fixtures' PlayerStats, or strip them.

## Confidence

| Branch | Weight | Score |
|---|---|---|
| B1 Lua findings → decisions | 20 | 90% |
| B2 Go-deeper UX contract | 15 | 80% |
| B3 Hosting | 15 | 0% |
| B4 Progression and learning layer | 25 | 0% |
| B5 Dec 11 scope | 15 | 0% |
| B6 Presets hand-off | 10 | 0% |
| **Total** | | **30%** |

## 4. Open branches (resume after validation)

Order roughly by dependency.

1. ~~Lua findings → decisions~~ (D12–D14).
2. ~~"Go deeper" UX contract~~ (D15). Open detail: where the scenario selector sits (goes with B6).
3. **Hosting.** With 45 s acceptable (D8): Render free (current), Hugging Face Spaces, Oracle Always Free, or no server. Timings are in report §7.
4. **Progression and learning layer.** How the tool "grows with the player" (D2): beginner vs deeper views, explanations, learn-more, when to point at PoB. Biggest unexplored branch.
5. **Dec 11 scope.** What must exist for launch-wave players versus later.
6. **Scenario presets brainstorm (separate chat, D10).** Boss and map tier presets, what each changes in config, and how it's explained to beginners.
7. **Then:** full outline and overview for a batched build-plan chat.

Terms still provisional (go into `CONTEXT.md` once confirmed): *Quick result* (WASM), *In-depth result* (Lua), *Go deeper*, *Scenario* (a boss or map preset applied to a recalculation).

---

## 5. Prompt for the Lua validation chat (copy and paste)

```text
Repo: Demonad112/POB2-workbench. Read docs/plans/2026-12-05-grill-state.md first (it overrides docs/plans/feature-first-plan.md where they disagree), then README.md, docs/wasm-engine-architecture.md and docs/autoconfig-intelligence.md.

GOAL
Validate the native Lua engine (worker/) end to end and confirm that what it DOES is aligned with what I WANT. Do not add features or redesign UI. Produce evidence, then interview me, then write a report I will bring back to the planning chat.

WHAT I WANT FROM LUA (target behaviour, from the grill)
- WASM in the browser is the default; Lua is an opt-in deeper tier used AFTER WASM. ~45 s per Lua run is acceptable; capability over speed.
- Lua "goes deeper" on only a few WASM features: EHP, skill DPS, and recalculation to validate numbers (plus maybe 1-2 others, to be decided).
- Lua also hosts advanced tools such as scenario selection (boss tiers: Standard / Pinnacle / Arbiter; map tiers: T10 vs T16 monsters). Presets are designed later; only check whether the current engine could support them.
- Single PoB2 pin 5b1fd93 everywhere is the decided target.

DO, IN ORDER
1. Inventory. List every native capability (/api/calc options, /api/workbench ops review/scan/support_options/apply/compare, /autoconfig/* ops, /health) and every WASM message type (calc, parity, stat_weights, passive_top_nodes, support_ranker, test_item, suggest_upgrade). For each: what it computes, inputs/outputs, which UI control in js/ triggers it, which PoB2 commit it runs on, and its tests.
2. Run it. Build and run worker/ locally (Docker; run long commands in the background). Run the existing tests (worker/test_*.py, tests/e2e). Report pass/fail with output; do not skip or weaken tests.
3. Correctness. Using worker/warmup_build.xml, the sample build in js/sample-build.js and any fixtures available, compare for the same build: saved XML stats vs native Lua vs WASM (the existing parity path, tolerance 0.1 abs / 0.01% rel). Cover Full DPS, per-skill TotalDPS/CombinedDPS, EHP, max hit per element, resists. Flag every mismatch and attribute it (pin difference, config/profile difference, Full DPS scope, bug).
4. Pin check. Workbench still uses WORKBENCH_POB2_COMMIT=7d6f530 in worker/Dockerfile. Determine what breaks if it moves to 5b1fd93 (which test assertions move); do the move on a branch only if tests can be re-baselined with clear evidence, otherwise report.
5. Fit to target. For each capability, verdict: KEEP (serves go-deeper EHP/DPS/validation or scenarios), FIX (right idea, wrong/unclear behaviour), MERGE (duplicates WASM or another op), RETIRE (no place in the target). Note which WASM feature each Lua capability would pair with as its "go deeper" step, and gaps where a pairing is needed but missing.
6. Scenario readiness. Can the current config/profile machinery (autoconfig_engine.lua, Workbench profiles) express boss-tier and map-tier scenarios? What's missing (e.g. enemy level, boss damage/resists, map mods)?
7. Performance. Time cold start, warm /api/calc, a workbench compare and an autoconfig plan locally, and on the hosted Render worker if reachable. Note memory use.
8. Interview me with multiple-choice popups (AskUserQuestion), one question at a time, to confirm each KEEP/FIX/MERGE/RETIRE verdict and any behaviour where intent is unclear. Push back if something I pick conflicts with the target above.

DELIVERABLE
Write docs/plans/lua-validation-report.md with: capability inventory table; test results; parity/mismatch table with causes; pin-migration result; verdict table (with my confirmed answers); scenario-readiness gaps; timings; and a short "decisions needed in planning" list. Commit it on your branch and push. Separate facts, interpretation and recommendations.
```
