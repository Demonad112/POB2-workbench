# Prompt: what is the Lua engine best set up to do?

Paste everything below the line into a new chat on `Demonad112/POB2-workbench`. It is written to run in three phases, in order. Don't let the model skip ahead: the later phases are only as good as the facts gathered in the earlier ones.

---

You are helping decide what the Lua engine in POB2-Workbench is best set up to do for players, especially new ones. Work in three phases. Finish each phase's output before starting the next. Lead with findings; no filler. Separate **facts** (cite file:line or a command's output), **interpretation**, and **recommendation**. If a fact can't be verified, say so; don't fill the gap from memory of how Path of Exile 2 or Path of Building "probably" works.

## Phase 1: understand Path of Building 2 and the engine setup

Read, in this order: `CLAUDE.md`, `docs/plans/handoff-next.md`, `docs/plans/render-plan.md`, `docs/plans/build-log.md`, `docs/plans/scenario-presets.md`, `docs/adr/` (not `0002*`), `CONTEXT.md`.

Then answer from the code, not from the docs:

1. **PoB2 itself.** What is the pinned revision (`5b1fd93`)? What does PoB2 compute (build XML in, stats out)? Which parts of its model matter to a player: skills and support gems, items and mods, the passive tree, config options (enemy, boss tier, charges, flasks), and the calc outputs (DPS, EHP, resists, pools, max hit)?
2. **The two engines.** The browser WASM engine (`js/pob2-wasm-worker.js`, `js/live-engine.js`) versus the native LuaJIT worker on Render free (`worker/`). For each: what runs, what it costs (cold boot, warm call, memory, CPU), what it can't do, and how they are kept in step (`parity`, the version banner, the ranking check).
3. **The Lua worker's real surface.** List every endpoint and every Lua op (`worker/server.py`, `worker/workbench_request.py` `OPERATIONS`, `worker/headless_calc.lua` dispatch, `worker/workbench.lua`, `worker/autoconfig_engine.lua`). For each op write: input, output fields, whether it is cacheable, and what the page already calls it for. Mark ops that exist but have no UI.
4. **Constraints that are rules, not preferences.** Render free plan (shared instance-hours with another service), Beginner never wakes the engine, only PoB-native config keys are sent, every number needs a cited source, one PoB2 pin, and the hosting-validation files are off limits.

Output of Phase 1: a table of ops (op, input, output, used by, UI?), a two-column WASM-vs-Lua comparison, and a list of the constraints. Nothing speculative yet.

## Phase 2: understand a character and the game

Use the corpus builds in `tests/fixtures/corpus/` (monk, attack, dot-contagion, minion-zombie, spell-fireball) and `tests/fixtures/autoconfig/monk-configured.xml`. Don't assume; read the XML and run the existing engines where CI already runs them.

1. **Decompose one character.** For the corpus monk, write down: class and ascendancy, the main skill and its links, the gear slots and which are rare vs unique, passive tree size and notables, resistances and pools, and what the build's config assumes (boss tier, charges, flasks).
2. **What a player actually asks.** From the game's point of view, list the questions a *new* player has, in their words: "why do I die?", "what should I upgrade first?", "is this ready for X?", "did that change help?", "why did my number move?". For each, note which numbers answer it and which of them PoB2 calculates versus which need a source we don't have (flag these: Arbiter, T10/T16 tiers).
3. **Where the two engines disagree for a player.** Pick three builds from the corpus and name one case each where an exact PoB answer would change the advice (conversion, minions, damage over time, ailments, conditional config). Say how you would confirm it, using only ops that already exist.

Output of Phase 2: a one-page character profile, a question → numbers → source table, and the three disagreement cases.

## Phase 3: what is this setup best used for?

Now combine Phases 1 and 2.

1. For every Lua op from Phase 1, score it against the Phase 2 questions: does it answer one, cheaply enough for Render free? Use a table: op, question answered, calls per click, expected wait, beginner-safe (yes/no), source needed (yes/no).
2. Propose **at most five** features, best first, each with: the player question it answers, the op(s) it uses, a single-request design (batch calls so one click costs one wake), what it shows in plain words, how it is tested in CI (unit or the existing wasm-e2e job), and the risk that it is wrong (a number without a source, a stale parity, a cold-start wait the player won't tolerate).
3. For each, say what you would **not** build and why, in one line.
4. End with one recommended next PR: files to touch, tests to add, and the exact done-when.

Rules for the output: no feature without a named player question; no number without a source or a "computed by PoB2" label; prefer reusing an existing op over adding one; flag anything that would raise Lua CPU or instance-hours.

---
