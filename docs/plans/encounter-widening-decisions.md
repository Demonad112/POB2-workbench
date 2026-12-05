# Decision memo: four "widening" questions for encounter presets

Decision memo (2026-12-05). The enemy-level cap at 85 shipped with this doc.

> **Owner decision (2026-12-05): A is rejected. D9b stands: scenario tools are Lua-only.** WASM `calc` gets no overrides; scenario answers stay on Lua via Go deeper. W1 ships with the burst-window presets (this PR). D is reassessed below as a Lua-only change. Sections below are kept as written, with status notes where the decision changes them. Nothing here touches `docs/plans/hosting-*.md`, `docs/adr/0002*` or PR #25.

- **Pin check:** in my scratch PoB2 checkout, `git rev-parse HEAD` gives `5b1fd93cb70fa032c8ad8643bf7cd9b8d55d55c1`, which matches. The workbench pins the same commit in `worker/Dockerfile:6,49` and `wasm/pob2-data-manifest.json:3-4`.
- **Source findings:** I read PR [Demonad112/POB2-workbench#42](https://github.com/Demonad112/POB2-workbench/pull/42) (`docs/pob2-source-findings.md`) and re-checked every cite used below.
- **Earlier session** ("Warmup measurement and WASM op tests"): `tests/e2e/wasm-worker.test.cjs:582-601` now has `MONK_XML`, `aroundOp` and `assertRestored`. The test for A reuses them.
- **WASM timing:** the benchmark was stopped at your request. Per-preset WASM time stays **unverified**, and so does the "100-300 ms" in `docs/wasm-engine-architecture.md:50`.
- **"Six presets":** no six-preset spec is committed. I treat them as a subset of the 7 non-empty `PRESETS` (`js/go-deeper.js:19-35`) plus the W1/W2 keys.

## Recommendation

| Order | Item | Decision | Reason |
|---|---|---|---|
| 1 | **A**: WASM `calc` accepts config overrides | **No (owner, 2026-12-05): D9b stands** | Was "yes": it would have unlocked features 1-5 without Render hours. The owner keeps scenario tools Lua-only. |
| 2 | **W1**: `conditionEnemyShocked`, `conditionEnemyHeavyStunned` in `BOOLEAN_OPTIONS` | **Done** (with the burst-window presets `HeavyStunned`, `ShockOff`) | A 2-key Python change. Lua already accepts both. The ranking stays meaningful because each one moves support deltas unevenly. |
| 3 | **D**: stun/ailment outputs in the calc response | **Done, Lua-only** (no longer gated on A) | It rides on the `/api/calc` call Go deeper already makes, so it costs no extra Render calls. See "D, reassessed". |
| — | **W2**: `deliriousPercentage`, `enemyDamageType` in the overlay | **No** | Neither key can reorder a DPS ranking. Delirium scales every DPS by the same factor; enemy damage type never touches DPS. Both still work as presets through `/api/calc`. |

**Dependencies (re-marked after the owner decision).** With A rejected, features 1-5 are either Lua-only or dropped (see the feature list). Every Lua-only one runs `/api/calc` on click, at Advanced only, and **spends the shared Render free instance-hours**: one Go deeper wake per click, and a ladder costs one `/api/calc` per preset. Nothing runs on load. W1 never needed A. D is no longer gated on A. W2 is not needed for any feature below.

---

## A. WASM `calc` accepts overrides

**Status: rejected by the owner (2026-12-05). D9b stands.** Kept for the record; none of "What changes" below will be built.

**Facts**
- Today the WASM `calc` message has no `overrides` (`js/live-engine.js:361-368,378`; `runCalc` in `js/pob2-wasm-worker.js:1410-1429`).
- `__pob2_stat_weights` already sets `enemyIsBoss='Pinnacle'` in-process. It saves the previous values first, then restores them and recalcs (`pob2-wasm-worker.js:589-603,634-639`).
- Lua side: `validateOverrides` (`worker/autoconfig_engine.lua:331-365`) accepts any ConfigOptions key of type check/list/count/countAllowZero/integer/float. `applyOverrides` (`:383-401`) writes `ct.input`, then runs `BuildModList` and a recalc. It never restores, because the daemon reloads the build per request (`:381-382`).
- `ConfigTab:BuildModList` reads `configSets[active].input` (`ConfigTab.lua:1169-1196`). `self.input` aliases it (`ConfigTab.lua:1422`), so writing `build.configTab.input` works. This is the same path `stat_weights` uses.
- The WASM VM keeps the build loaded between messages (`lastLoadedXmlHash`, `pob2-wasm-worker.js:1370-1382`). A missed restore would therefore leak into the next Quick result. The e2e fault point `whatif_after_mods` exists to catch exactly that (`:490`, `:1396-1406`).

**What changes**
1. `js/pob2-wasm-worker.js`
   - `runCalc` writes the overrides to an FS file (`/pob2/overrides.txt`, one `key\ttype\tvalue` per line), the same way it already writes `what_if.txt`. Values never go into the Lua source string.
   - `__pob2_run_calc` gains a validate-apply-restore wrapper. The validator is a ~30-line Lua copy of `M.validateOverrides`; it uses `require("Modules.ConfigOptions")`, which is already in the bundle because builds load it.
   - Apply runs before `local out = …`. Restore always runs in a `pcall` (the `stat_weights` pattern), plus a `__pob2_fault_point('calc_overrides')` named after the Lua one (`autoconfig_engine.lua:398`).
   - The response echoes `overrides_applied`, as Lua does (`headless_calc.lua:293`).
2. `js/live-engine.js`: `runWasmCalc(xml, overrides, options)` passes `overrides`.
3. `js/go-deeper.js`:
   - `quick()` caches per build **and** scenario (today it is one promise per build, `:59,242-250`).
   - `run` passes `scenarioOf(root)` to Quick as well.
   - `deltaLine`/`whyChanged` (`:133-185`) change meaning: the scenario effect moves into the Quick cell ("Against an Uber boss: −70% DPS"), and the Go deeper line becomes pure engine parity ("Lua confirms this within 0.1%").

**What it unlocks**
- A free scenario answer at Advanced with no Render wake. Features 1-5 below.
- An honest hybrid. Today the delta is "scenario effect + engine difference" (PR #42 §2). After A it is engine difference only.

**Cost**
- Code: about +60 Lua and +15 JS lines in the worker, ~10 in live-engine, ~25 in go-deeper copy and cache.
- Render: nothing; it removes Lua calls rather than adding them.
- Risk 1: two validators can drift. Mitigation: the e2e checks one rejected key and one accepted key.
- Risk 2: a missed restore pollutes later Quick results. Mitigation: the fault-point e2e.

**Running every preset in WASM for a build-aware "biggest swing" ranking: is it affordable?**
- Unmeasured. Precedent: `stat_weights` with Pinnacle already does about 14 BuildModList+recalc passes in one message (1 boss apply + 12 probes + restore, `:597-639`) and ships behind a button.
- Interpretation: 7 presets need about 14 passes (apply + restore each), the same envelope.
- Recommendation: run the ladder **on click, without per-group recalcs**, which skips the group loop at `:449-475`. Never run it on build load.
- What would change my mind: a measured per-pass time on the monk above ~1 s, which would make it a ~15 s wait. In that case, show it progressively or limit it to the 4 boss tiers.

**What Lua Go deeper still adds once A exists**
- An **independent engine check** (LuaJIT vs WASM Lua 5.2). Parity is 206/206 values on 23 builds (`docs/plans/2026-12-05-grill-state.md` §3).
- **`compare`**: swaps a pick in for the main group's last support. That is a different question from WASM, which adds the pick as an extra gem (`build-log.md` row 6; `go-deeper.js:614-632`).
- **AutoConfig** plan/apply/compare/export, which is Lua-only (`headless_calc.lua:325-357`; PR #42 §1).
- Workbench `review`/`scan`/`verify`/`evidence`.
- Hybrid story after A: **WASM answers "what does this fight do to me"; Lua answers "is that right, which swap wins, and how should my config be set".**

**Recommendation:** yes, first.
**Would change my mind:** the restore cannot be made robust under the fault test, or the owner wants scenario answers to stay Lua-only (D9b says scenario tools are "Lua-only"). **This is the one decision only you can make:** does A override D9b? I recommend yes: Lua keeps confirmation and planning, which still matches D7, "Lua is the more capable tier".

**Test:** **e2e** (the run's single e2e): `aroundOp` on `MONK_XML`.
- `calc` with `{enemyIsBoss:'Uber'}` lowers the main DPS.
- A plain `calc` afterwards passes `assertRestored`.
- `{enemyArmourX:1}` is rejected.
- A fault armed at `calc_overrides` still leaves the build restored.

---

## W1. `conditionEnemyShocked`, `conditionEnemyHeavyStunned` in `BOOLEAN_OPTIONS`

**Status: done.** Both keys are in `BOOLEAN_OPTIONS`; presets `HeavyStunned` (`{conditionEnemyHeavyStunned:true}`) and `ShockOff` (`{conditionEnemyShocked:false}`) are in `PRESETS`, `rank: true`, Advanced-only like every preset. Re-verified at the pin: neither option has `defaultState`/`defaultPlaceholderState` (`ConfigOptions.lua:1708,1852`), so `ConfigTab.lua:723` sets the default to `false` and `GetDefaultState` (`ConfigTab.lua:980-997`) returns it. Extra edge case found: a guaranteed Shock source sets the enemy Shocked whatever the check says (`CalcPerform.lua:1329`, and `ShockOverride` at `:3337`), so `ShockOff` changes nothing on such builds. The preset copy and the no-change result line state both no-change cases and carry no numbers.

**Facts**
- Python rejects them today (`worker/workbench_request.py:7-10,39-40`).
- The Lua boolean path accepts a key when `GetDefaultState(key,"boolean") == false` or the imported value is boolean (`workbench.lua:167-168`).
  - `GetDefaultState` returns the placeholder, then `defaultState`, then `false` (`ConfigTab.lua:980-997`).
  - For check options without a `defaultState`, `defaultState[var] = false` (`ConfigTab.lua:723`).
  - Neither option has a `defaultState` or placeholder (`ConfigOptions.lua:1708,1852`).
  - So both are accepted, as `true` and as `false`.
- What Shocked does:
  - It sets `Condition:Shocked` and `ShockedConfig` (`ConfigOptions.lua:1852-1855`).
  - The base shock is `ShockBase` 20 (`CalcSetup.lua:85`, `Misc.lua:76`). It is scaled by the **main skill's** `EnemyShockMagnitude`/`AilmentMagnitude` (`CalcPerform.lua:3327-3350`) and becomes enemy `DamageTaken` INC (`CalcPerform.lua:3311`).
- What HeavyStunned does:
  - It also sets Stunned and Immobilised (`ConfigOptions.lua:1708-1712`).
  - Payoffs in ModParser: "against heavy stunned enemies" (`ModParser.lua:2107`), crits always against heavy stunned (`:3846`), lucky hits (`:4320`), cannot be evaded (`:5887`).
- The corpus monk already saves `conditionEnemyShocked=true` and `conditionShockEffect=27` (`tests/fixtures/autoconfig/monk-configured.xml`). On that build only **`false`** ("shock falls off") is informative.

**Interpretation: is the ranking still meaningful?**
- **Shocked: yes.** A support that adds shock or ailment magnitude, or "vs Shocked" damage, gains more than one that doesn't, so the order can change.
- **HeavyStunned: yes, but only for builds with a stun payoff.** Without one, every delta is unchanged and the ranking check honestly shows "same place". The cost is a wasted 3-request Lua call (`go-deeper.js:606,614,625`).

**What changes**
- Two strings in `BOOLEAN_OPTIONS`.
- Words in `scenarioWords`/`settingsWords` (`go-deeper.js:122-130,164-172`). Without them the copy falls back to the generic "engines disagree" line (PR #42 §2).
- No Lua change.

**Cost:** trivial code. Each use is a Render call, but only at Advanced and on click.
**Recommendation:** yes, but ship it in the same PR as the "burst window" preset (feature 6). A widening no preset uses is dead surface.
**Would change my mind:** no preset adopts either key.
**Test:** **unit** in `worker/test_server_unit.py` (next to `NumericOverlayTest`, `:586-597`): both keys accept `True`/`False` and reject `"true"` and `1`.

---

## W2. `deliriousPercentage`, `enemyDamageType` in the overlay

**Facts**
- Python's else-branch rejects both keys (`workbench_request.py:39-40`).
- The Lua list branch exists but needs a **string** (`workbench.lua:162-166`). Delirium's "None" value is the number `0` (`ConfigOptions.lua:2140`), so it would fail there; the other values are strings.
- Delirium = enemy `DamageTaken` MORE −16 to −80 plus `Damage` INC +6 to +30 (`ConfigOptions.lua:2141-2160`).
- `enemyDamageType` has **no `apply`** (`:2270-2278`). It is read only by the defence calc (`CalcDefence.lua:2232`), and `presetBossSkills` overwrites it and disables it (`ConfigOptions.lua:2228-2232`).
- The ranking metric is `CombinedDPS`/`FullDPS` (`go-deeper.js:631`).

**Interpretation**
- Delirium multiplies every candidate's DPS by the same factor, so support % deltas and order shouldn't move. Edge cases are unverified and unmeasured.
- `enemyDamageType` cannot move DPS at all.
- So the ranking would spend 3 Lua requests to repeat the saved-config order.

**Recommendation:** **no.** Ship any delirium or damage-type preset with `rank: false`. Both already go through `/api/calc` today (any key, `server.py:597-609`, `autoconfig_engine.lua:331-365`) and through WASM after A.
**Would change my mind:** the Lua check is extended to a **defence** ranking (gear by EHP via `test_item`/`suggest_upgrade`). Then `enemyDamageType` matters. Delirium would still change nothing, because its effect on enemy damage is the same for every item.
**Test:** none, since nothing changes.

---

## D. Widen the calc response with stun/ailment outputs

**D, reassessed after A was rejected (Lua-only).**
- **Status: done (2026-12-05).** `collectStunAilment` in `headless_calc.lua` adds `stun_ailment: {HeavyStun, Freeze, Electrocute, Pin}` to `/api/calc`, read from the same scenario-applied `mainOutput` as `defences_live`. Rounded to 4 decimals. A non-finite or missing value is **omitted** (key absent, not `null`); a negative total is reported as 0. No WASM change. Go deeper's DPS card adds *"About N hits to Heavy Stun this enemy."* (N = ceil(100 / HeavyStun)) for the Heavy Stunned preset and the boss tiers (`enemyIsBoss` Boss/Pinnacle/Uber, so Pinnacle85, Unresisted and CappedRes too). HeavyStun 0 or omitted: *"Your hits don't build Heavy Stun on this enemy."* No block at all (a worker without D) shows nothing. Tests: the `calc stun_ailment` block in `test_workbench.py` (saved config and Uber) and `tests/unit/go-deeper-stun.test.cjs`. `sample-calc.json` is not deep-compared: the e2e serves it as the mocked `/api/calc` body and compares only the rendered Quick/In-depth numbers, so it was not re-recorded (without the block the line stays empty).
- **Copy caveat: closed (per-skill buildup).** The top-level `stun_ailment` is still PoB's `mainSocketGroup` output, kept for backward compatibility. Every `groups[]` row now carries its own `stun_ailment` (read from that row's calc, the same output its DPS comes from), and the response adds `enemy_poise: {HeavyStun, Freeze, Electrocute, Pin}`, the enemy thresholds computed with PoB's own expression (`CalcOffence.lua:5570`: `floor(data.monsterPoiseThresholdTable[env.enemyLevel] × calcLib.mod(enemyDB, …))`). The DPS card's stun line reads buildup from the same row `mainSkillDps` picks, so the copy always describes the skill the DPS number is for; it falls back to the top-level block only for an old worker, and says all ailments with a value above 0 (*"About 36 hits to Heavy Stun · 52 to Freeze"*), or *"Your hits don't build stun or ailment buildup on this enemy."* when a present block is all 0. Hits to X is still `ceil(100 / BuildupAvg)`; PoB has no hits-to-X output.
- **Change:** `stun_ailment: {HeavyStun, Freeze, Electrocute, Pin}` (the four `*BuildupAvg` outputs) as a sibling block in `headless_calc.lua` `evaluateBuild` only. No WASM change.
- **Cost:** ~10 Lua lines and one `test_workbench.py` `/api/calc` assertion. **No extra Render calls:** the field rides on the `/api/calc` request Go deeper already makes on click. Payload ~120 bytes.
- **Precedent:** the Lua side already reads `HeavyStunBuildupAvg` for AutoConfig's stun finding (`worker/autoconfig_engine.lua:1004,1253-1261`), so the output is known to be populated at the pin.
- **Value:** it is scenario-aware through the Lua path alone, because `/api/calc` already applies the scenario overrides. It pairs with the `HeavyStunned` preset: the In-depth line can say "about N hits to Heavy Stun this enemy" next to the burst-window DPS. Without D, that preset cannot tell a user whether they can reach the window at all.
- **Verdict:** still worth doing, as the next small Lua-only PR. Caveats from the original section stand: "about" in the copy (PoB averages hits, `CalcOffence.lua:5572`), decay unverified. Before shipping, check whether `sample-calc.json` is deep-compared anywhere.

The original analysis follows.

**Facts**
- `HeavyStunBuildupAvg`, `FreezeBuildupAvg`, `ElectrocuteBuildupAvg` and `PinBuildupAvg` are written to the global output (`CalcOffence.lua:5568-5590`).
- The value is the average buildup per hit, as a % of enemy poise. PoB's own comment says "average for now" (`:5572`).
- Poise comes from `data.monsterPoiseThresholdTable` (`Data/Misc.lua:14`, exported by `Export/Scripts/miscdata.lua:41`). It jumps from **10,819 at level 64 to 26,703 at level 65**.
- `BuildDisplayStats.lua` has no BuildupAvg entry (grep found none), so the XML `PlayerStat` cannot supply it. It needs a calc.
- Today both calc responses carry only groups, 8 defences, flasks-off and what-if (`headless_calc.lua:165-176,287-294`; `pob2-wasm-worker.js:382-396,557-563`).

**What changes:** a sibling block `stun_ailment: {HeavyStun, Freeze, Electrocute, Pin}` in `headless_calc.lua` `evaluateBuild` (and, before A was rejected, in WASM `__pob2_run_calc`).

**Insight it enables:** "About **N hits to Heavy Stun** this enemy", with N = ceil(100 / HeavyStunBuildupAvg). With A plus the level presets: "Enemies from level 65 need about 2.5× more stun buildup."
- Caveat for the copy: buildup decay is unverified, and PoB averages hits, so the copy says "about".

**Payload and parity:** 4 numbers, about 120 bytes per response. Both sides compute it from the same PoB source, so parity is expected; that is unverified until it runs. `sample-calc.json` gains a field. If any test deep-compares that fixture it needs a re-record; I didn't check this.
**Does any of the 7 presets need it?** No. They read DPS and EHP only (`docs/plans/scenario-presets.md`, "Measured effect").
**Recommendation:** defer. Do it right after A, when a "Can I stun it?" card or preset is picked.
**Would change my mind:** stun becomes a beginner priority sooner, for example on Monk/Warrior builds.
**Test:** extend A's single e2e (the field is present and finite, ≥0, under the saved config and under Uber). Add one assertion to the Lua `test_workbench.py` `/api/calc` path. No new e2e.

---

## Features these unlock (the cool stuff)

Each item says what it needs, where its numbers come from, and the plain-words line. **Status after A was rejected** is the bold note opening each item. Lua-only means `/api/calc` on click, Advanced-only, and Render instance-hours per click.

1. **Lua-only, costly: defer.** One `/api/calc` per preset (8+ calls per click). Was: **Encounter ladder** (A). One click runs the boss tiers and resist presets in WASM and draws one bar each, sorted by swing (D19 visuals). *"Uber hurts you most: −70% DPS. Resistant bosses: −17%."* The monk numbers are from `scenario-presets.md`, "Measured effect". Free, no Lua.
2. **Lua-only via AutoConfig** (it already plans these keys, `autoconfig_engine.lua:1792`); the WASM version is dropped. Was: **"What your damage depends on"** (A). Turn off each enemy-condition key that is `true` in the saved config, one at a time, in WASM, and rank them by DPS lost. The monk saves `conditionEnemyShocked`, `conditionShockedEnemyRecently` and `conditionKilledShockedLast3Seconds`. *"Shock is worth X% of your damage. If it drops, you lose this much."* PoB-native keys only (D21). Lua AutoConfig stays the deep version.
3. **Lua-only, costly (4 calls): defer.** Was: **"Which hits hurt you most"** (A, no W2 needed). EHP with `enemyDamageType` set to Melee, Projectile, Spell and SpellProjectile in turn (`CalcDefence.lua:2232`). *"You're weakest against spells."* EHP-only, so `rank: false`.
4. **Lua-only:** one preset through `/api/calc`, `rank: false`, one call per click. Was: **Delirium check** (A). One preset or slider at 20-100% Delirious, using PoB's own numbers (`ConfigOptions.lua:2141-2160`): DPS drops through damage taken, and EHP drops because enemies hit harder. `rank: false`.
5. **Done, Lua-only with D**, for the picked scenario only (no extra call: it rides on the In-depth `/api/calc`). The per-tier ladder is dropped. Was: **Stun clock** (A + D). Hits to Heavy Stun for each tier and level, with the level-65 jump from `Misc.lua:14`.
6. **Done, Lua-only** (no Quick number). **Burst window** (W1). DPS while the enemy is Heavy Stunned, or what you keep when Shock falls off. It only lights up for builds with a payoff (`ModParser.lua:2107,3846,4320,5887`); otherwise: *"Your build has no stun payoff."*
7. **Dropped** (needed A). **Honest Go deeper**: after A, the In-depth line reads *"Lua confirms the Pinnacle number within 0.1%."* Today it mixes the scenario and the engine.

**Done (shipped with this memo):** cap the free enemy-level input at 85 (`go-deeper.js:117`, `workbench_request.py:14` allow 100; PoB clamps at 85, `Data.lua:291`, `ConfigTab.lua:1161`).

## Order and the test that proves each

1. ~~**A** + features 1-3~~: rejected (owner, 2026-12-05). The level cap shipped.
2. **W1** with feature 6: **done.** `BurstWindowOverlayTest` in `test_server_unit.py`; `tests/unit/go-deeper-burst-window.test.cjs` for the words.
3. **D** (Lua-only) with feature 5: **done.** An assertion in `test_workbench.py` (field present, finite, ≥0, under the saved config and under Uber). No e2e.
4. **W2**: not done.

## Unverified

- WASM per-pass time on the monk (benchmark stopped). Moot while A is rejected.
- That delirium leaves the support order unchanged in every case.
- Buildup decay.
- ~~Whether `sample-calc.json` needs a re-record for D.~~ No: nothing deep-compares it (see D's status).
- That WASM and Lua agree on BuildupAvg. Moot while A is rejected (WASM does not return it).

## Validation standard

Decided with the per-skill buildup change. The workbench is a general PoB2 tool for every build, so **validation is by PoB's own formulas and by invariants that hold for any build, run over the whole fixture corpus** (`tests/fixtures/corpus`: attack, spell-fireball, dot-contagion, minion-zombie, monk-configured). It is never by the recorded output of one reference build, and never by the owner's sample Monk/Invoker. A feature is implemented the PoB2 way, by reusing PoB's Lua calc at the pin, not by re-deriving or reshaping its logic.

In `worker/test_workbench.py` that means: expected values come from the fixture's own XML, from one response compared with another (review = verify, applied support = its ranked FullDPS, same-item swap = 0), or from PoB's numbers (`worker/poise_reference.py`: the monster poise table and the boss-tier threshold MORE mods). Conditional invariants (supports, gear, scope, `on_minus_off`, hit-skill what-if) must run on at least one fixture or the run fails.

Buildup invariants, as measured at the pin. They need two corrections to the naive form, because buildup is post-mitigation hit damage over the threshold:
- **Tier invariance needs pinned mitigation.** Each boss tier also moves enemy level, resists, penetration, armour and evasion (`ConfigOptions.lua:2015-2130`), so buildup × threshold only matches across None/Boss/Pinnacle when the test overrides all of those.
- **Uber is not equal to Pinnacle on buildup.** Their thresholds are equal (same two MORE mods), but Uber adds enemy `DamageTaken` MORE −70 (`ConfigOptions.lua:2088`), so buildup × threshold under Uber is 0.3 × Pinnacle's. The test asserts that ratio, not equality.
- Rounding: buildup is rounded to 4 decimals, so the tolerance on buildup × threshold is 0.00005 × threshold per side.
