# Prompt: brainstorm one-click encounter presets (hybrid feature + pinned PoB2 source)

Paste everything below the line into a new chat. Attach two repos: the official PoB2 repo (`PathOfBuildingCommunity/PathOfBuilding-PoE2`) and `Demonad112/POB2-workbench`. The workbench pins PoB2 at `5b1fd93cb70fa032c8ad8643bf7cd9b8d55d55c1`; make sure the PoB2 checkout is at that commit before you read it, and say so if it isn't.

---

You are brainstorming **one-click encounter presets** for POB2-Workbench: a preset is one button that sets up a realistic fight (an enemy, a situation) and shows what it does to the player's build. Ground every idea in the pinned PoB2 source and in how the workbench's **hybrid** feature actually works. This is a brainstorm that ends in a spec, not code: don't edit files or open PRs.

Style: lead with findings, no filler. Keep **facts** (cite `file:line` in the pinned PoB2 or the workbench, or quote a command's output), **interpretation**, and **recommendation** separate. If a fact can't be verified in the source, write "unverified" and don't fill it from memory of Path of Exile 2.

## Step 1: learn the hybrid feature (workbench)

Read, in order: `CLAUDE.md`, `docs/plans/handoff-next.md`, `docs/plans/scenario-presets.md`, `docs/plans/render-plan.md`, `docs/plans/build-log.md`. Then read the code: `js/go-deeper.js` (`PRESETS`, `scenarioOf`, `run`, `deltaLine`, `whyChanged`, the ranking check), `js/live-engine.js`, `worker/workbench_request.py` (`overlay`), `worker/autoconfig_engine.lua` (`validateOverrides`, `applyOverrides`) and `worker/server.py` (`/api/calc`).

Write down, with citations:
1. **How the hybrid works.** Quick (WASM, in the browser, free) first, then In-depth (native LuaJIT on Render free) on "Go deeper"; the delta line, the "Why" line, the version banner, the ranking check.
2. **What a preset can carry today.** The exact override keys the worker accepts (`enemyIsBoss`, `enemyLevel`, `enemy{Fire,Cold,Lightning,Chaos}Resist`, with ranges) and which are sent on `/api/calc` versus the workbench overlay. List the 8 existing presets.
3. **The cost of a click.** One preset = one Lua request? How long does a cold wake take (about 20 s boot, about 22 s first call at 0.1 CPU)? What stops a preset from waking the engine for a Beginner? Which ops are cacheable?
4. **The rules.** Only PoB-native config keys (D21); every number needs a cited source; Arbiter and T10/T16 tiers are parked; presets are Advanced-only; Render free instance-hours are shared; don't touch `docs/plans/hosting-*.md`, `docs/adr/0002*`, PR #25.

## Step 2: learn what PoB2 can express (pinned source)

In the PoB2 checkout at `5b1fd93`:
1. **Every enemy and encounter knob.** Read `src/Modules/ConfigOptions.lua` (the enemy section, the boss tier list, enemy level, resistances, damage-taken, conditions such as "enemy is shocked / chilled / ignited / frozen / stunned / maimed / hindered / blinded / intimidated", curses, exposure, buffs and flasks, charges, rage, combo). List each key's exact name, type (`check`, `list`, `count`, `countAllowZero`, `text`), range, default and what its `apply` function changes. Quote the lines.
2. **Boss data.** Where PoB2 defines boss tiers and their numbers (`src/Data/Misc.lua`, `src/Modules/Data.lua`, `ConfigOptions.lua`: look for `enemyIsBoss`, `bossSkills`, `bossResist`, `bossDamageTaken`, `monsterLevel`, `monsterAilmentThreshold`). Note the pinned values and whether they are PoB's own or sourced. Say what is NOT there: no named bosses, no map tiers, no per-encounter mechanics.
3. **Calc consumers.** For each knob you plan to use, trace where `CalcPerform` / `CalcDefence` / `CalcOffence` reads it and which output stats move (CombinedDPS, TotalEHP, `*MaximumHitTaken`, ailment chances, `EnemyStunThreshold`, etc.).
4. **Offence vs defence.** Which knobs change the player's **damage** (enemy resists, level, armour/evasion, conditions) and which change what **hits the player** (enemy damage, penetration, level, charges)? PoB2's defence side has far fewer enemy-side inputs than the offence side: confirm this from the source and say how it limits an "encounter" preset.

## Step 3: brainstorm presets

Generate **up to 12** candidate one-click encounter presets, then cut to the best 5 to 6. For each candidate:

| Field | What to write |
|---|---|
| Name and one-line player question | "Can I kill a Pinnacle boss in time?" / "How do I hold up to chaos-heavy hits?" |
| Config sent | Exact PoB keys and values; each cited to a source line in the pinned PoB2 |
| Source status | PoB-native (cite), derived (say from what), or not available (don't ship) |
| Output it moves | Which stat(s) the delta shows (offence, defence, both) |
| Cost | Calls per click, wake cost, Beginner-safe? |
| Fits the hybrid? | Does Quick (WASM) differ from Lua here, so Go deeper adds something? Or is the answer the same in both and the click is wasted? |
| Plain-words copy | The one sentence the player sees under the button |
| Risk | A number without a source, an assumption about the fight that PoB doesn't model, a result that misleads |

Think in these families, and say which ones the source supports:
- **Enemy tier ladder** (normal, rare, boss, Pinnacle, Uber) at the player's level and at a fixed level.
- **Resistance stress** (0%, capped, penetration-heavy): what the existing 3 presets already do and what a fourth would add.
- **Ailment and debuff states** the source models (shocked, chilled, frozen, ignited, hindered, maimed, exposed, cursed): "burst window" versus "no help".
- **Defence stress** (what hits you): only keys PoB2 really has; where it has none, say so and propose an honest label instead of an invented number.
- **Build-aware presets**: use the loaded build's own damage type to pick the most relevant preset (for example, a fire build gets the fire-resist preset first), with no extra Lua call.
- **Composite presets**: "Endgame boss check" = tier + level + one debuff set, run as one request, shown as one delta plus the "Why" line.

## Step 4: output

1. A **table of 5 to 6 recommended presets**, best first, using the fields above, with the first row the one you would build next and why.
2. A **"considered and rejected"** list: each with the reason (no source in the pin, PoB doesn't model it, duplicates an existing preset, the answer is the same in WASM and Lua).
3. A **spec block in the style of `docs/plans/scenario-presets.md`**: ids, labels, override maps, `rank` yes/no (does the workbench `overlay` accept every key?), beginner copy, and which keys would need `validateOverrides` or `overlay` widened. Flag any widening as a separate decision.
4. A **test plan** that fits CI only: a unit test per preset (the override map passes `validateOverrides`), one e2e that clicks a preset on the sample build with the Lua worker mocked by a recorded fixture, and what would need a re-recorded fixture.
5. The **single next PR**: files to touch, the done-when, and the risks, in under 10 lines.

Rules for the whole answer: no preset without a named player question and a cited PoB key; no invented numbers; prefer presets that reuse keys the worker already accepts; flag anything that raises Lua CPU or instance-hours; and when the source is silent, say it is silent.

---
