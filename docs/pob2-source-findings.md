# PoB2 source findings (pin `5b1fd93`)

Reference notes from a read-only audit of PoB2 at `5b1fd93cb70fa032c8ad8643bf7cd9b8d55d55c1` and of the workbench hybrid. Facts cite `file:line`; "unverified" means not checked in source. No presets are specified here. Nothing was run in LuaJIT, so effect sizes are unmeasured.

## 1. Engine audit: what each side supports

| | WASM (browser) | Native LuaJIT (Render) |
|---|---|---|
| Calc | `calc`: groups, `defences_live`, flasks-off, what-if mods. No config overrides (`js/live-engine.js:363,378`) | `/api/calc`: same plus validated `overrides` (`server.py:821-838`) |
| Probes | `stat_weights` (12 probes, optional Pinnacle: sets `enemyIsBoss` in-process, `js/pob2-wasm-worker.js:589-603`), `passive_top_nodes`, `test_item`, `suggest_upgrade` | `/api/workbench`: review, scan, support_options, compare, apply, verify, parity, evidence (`workbench_request.py:5`) |
| Config planning | none | autoconfig inspect, plan, apply, compare, export (`headless_calc.lua:325-347`) |

The `calc` response carries only `groups`, 8 `defences_live` stats, flasks-off, what-if and `overrides_applied` (`headless_calc.lua:~287-293`). Stun buildup, ailment chances and stun thresholds are not returned.

## 2. Hybrid behaviour and cost

- Quick = one cached WASM calc per build with saved config. In-depth = one `/api/calc` after a `/health` wake, 90 s budget (`go-deeper.js:349-368`, `live-engine.js:375,401`). Any scenario delta is scenario effect plus engine difference.
- Overrides: `/api/calc` accepts any ConfigOptions key (check, list, count, countAllowZero, integer, float), max 64 (`autoconfig_engine.lua:331-365`, `server.py:593-609`). Ranking overlay accepts only `enemyIsBoss`, `enemyLevel` (1-100), four enemy resists (-200..100) and 7 booleans (`workbench_request.py:7-19,31-40`; `workbench.lua:152-186`).
- Cache: key is op + xml + extra + mods; LRU 64, in memory, lost on restart (`server.py:51,373-412`). Ranking check = 3 workbench requests (`go-deeper.js:606,614,625`).
- Timings: cold wake 22.6 s to first `/health` 200; boot + warmup ~39 s at 0.1 CPU; first Go deeper after idle ~60-90 s (`render-plan.md:11-16`). Warm first POST 22.0-22.5 s locally at 0.1 CPU (`build-log.md` row 10). Render warm median: not measured.
- Beginner guard: scenario controls hidden and unsent below Advanced (`go-deeper.js:99-120`). The Go deeper button itself is visible at every level and hover/focus pre-wakes the engine with no level check (`go-deeper.js:786-790`); `handoff-next.md` says "never at Beginner", which holds only for build load and level change.
- Copy helpers `scenarioWords` and `settingsWords` know only boss, level and resists (`go-deeper.js:122-130,164-172`). A preset using other keys falls back to the generic "engines disagree" line unless words are added.

## 3. Enemy knobs (`src/Modules/ConfigOptions.lua`)

| Key | Type | Line |
|---|---|---|
| `enemyLevel` | count | 1978 |
| `enemyIsBoss` (None, Boss, Pinnacle, Uber; default Pinnacle) | list | 1982 |
| `deliriousPercentage` (100% = enemy -80% damage taken, +30% damage) | list | 2140, 2157-2160 |
| `enemyPhysicalReduction` | integer | 2162 |
| `enemy{Lightning,Cold,Fire,Chaos}Resist` | countAllowZero | 2165-2176 |
| `enemyMaxResist` | check | 2177 |
| `enemyBlockChance`, `enemyEvasion`, `enemyArmour` | countAllowZero | 2180-2188 |
| `presetBossSkills` | list | 2189 |
| `enemyDamageType` (Average, Untyped, DamageOverTime, Melee, Projectile, Spell, SpellProjectile) | list | 2270 |
| `enemySpeed`, `enemyCritChance`, `enemyCritDamage` | countAllowZero | 2279-2284 |
| `enemy{Physical,Lightning,Cold,Fire,Chaos}Damage`, `*Pen`, `PhysicalOverwhelm` | countAllowZero | 2285-2293 |

Enemy conditions (all checks): Cursed 1699, Dazed 1702, Stunned 1705, HeavyStunned 1708, Maimed 1752, Hindered 1755, Blinded 1758, Pinned 1764, Debilitated 1773, Ignited 1788, Chilled 1808, Frozen 1829, Shocked 1852, FireExposure 1884, ColdExposure 1887, LightningExposure 1890, Intimidated 1896, Crushed 1899, Unnerved 1905, ArmourBroken 1687.

## 4. Boss and tier data

- Tier constants are PoB's own: `Data.lua:295-300` (std 4/4.4, pinnacle 8/4.4 pen 3, uber 10/4.25 pen 8). Tier resists 30/50/50 and Uber -70% damage taken: `ConfigOptions.lua:2029,2071,2106,2112`. Pinnacle/Uber armour and evasion = mean of `Data/Bosses.lua` (`Data.lua:905-910`).
- `Data/Bosses.lua` and `Data/BossSkills.lua` hold PoE1 names (Atziri, Shaper, Sirus, Maven, Exarch, Eater, Venarius...). PoE2 relevance: unverified. "Xesht" appears only as a poise-threshold label (`ConfigOptions.lua:2067,2108`); "Arbiter" appears nowhere in `src`.
- Not in the pin: named PoE2 bosses, map tiers, per-encounter mechanics. `data.mapMods` (`Data/ModMap.lua`, hand-made) is loaded at `Data.lua:764` but has no consumer. `WorldAreas.lua` has levels only (140 of 158 maps are level 65), no tiers.

## 5. How the calc reads the knobs

- `BuildModList` applies every true check with no `ifFlag` gating (`ConfigTab.lua:1169-1196`); effects can still be no-ops (exposure needs the build's `CanApply*Exposure`, `CalcPerform.lua:474-483`).
- Enemy level clamps to 85 (`Data.lua:291`, `ConfigTab.lua:1161`). For Pinnacle/Uber, damage tables use `max(enemyLevel, 82)` while the actor uses the override, so fixed levels below 82 mix tables (`ConfigOptions.lua:2077-2082,2118-2123`).
- Resists: `CalcOffence.lua:688`; floor -200, cap 90, enemy max 75 unless raised by config (`Data.lua:248-249,267`). Enemy `Pen` keys are the enemy's penetration against the player.
- Defence: enemy damage, pen, crit `CalcDefence.lua:2283-2303`; hit category `CalcDefence.lua:2232`; accuracy from level table `CalcSetup.lua:1029`.
- Intimidated, Unnerved, Debilitated, Maimed, Hindered are set up on both mod databases (`CalcSetup.lua:70-78,1028`). Shock base magnitude 20 (`Misc.lua:76`, `CalcSetup.lua:85`); ailment loop `CalcPerform.lua:3327`.
- Enemy level scales ailment and poise thresholds (`CalcOffence.lua:4969,5568-5590`; outputs `FreezeBuildupAvg`, `ElectrocuteBuildupAvg`, `HeavyStunBuildupAvg`, `PinBuildupAvg`).
- Limits: EHP and `*MaximumHitTaken` are single-hit measures. PoB2 has no enemy-side ailment or stun application, fight duration, phases or adds. `PlayerStat` has no per-element DPS keys, so the damage type cannot be read from the XML stats.

## 6. Open widening decisions (separate, none taken)

- **A.** WASM `calc` accepts overrides (mirror `applyOverrides`; `stat_weights` already does this for `enemyIsBoss`). Unlocks free Quick previews and a build-aware ranking with no Lua call; reduces Lua Go deeper to confirmation, `compare` and autoconfig. WASM per-recalc time (docs claim 100-300 ms) is unverified.
- **W1.** Add `conditionEnemyShocked`, `conditionEnemyHeavyStunned` to `BOOLEAN_OPTIONS`.
- **W2.** Allow list keys `deliriousPercentage`, `enemyDamageType` in the overlay.
- **D.** Widen the calc response with buildup outputs.
- Small: cap the free enemy-level input at 85 (`go-deeper.js:117`, `workbench_request.py:14` allow 100).

## 7. Adjacent findings

- `js/pob2-boss-matrix.js:13-47` hardcodes T15/Pinnacle/Uber thresholds and Arbiter/Xesht/Olroth names with no citation, against the parked-tier rule. Not changed.
- `docs/plans/scenario-presets.md` open question 4 (Pinnacle +50% over a 75% preset): answered by `CalcOffence.lua:688`; config resist raises enemy max up to the 90 cap unless `enemyMaxResist` is set.
