# Sustained-boss audit (roadmap R4, poe2brain adoption item 5)

Date: 2026-12-09. PoB2 pin `97b8e1d` (ADR-0003). Line numbers cite `src/Modules/ConfigOptions.lua` at that pin.

## Question
Does our "boss" number strip everything poe2brain's dewater strips? Its list (`poe2brain-adoption-plan.md` §Dewater):
`enemyIsBoss=Pinnacle`, restore `resistancePenalty`, clear `customMods`, strip flasks/charms, charges, `buffOnslaught`,
`conditionEnemyShocked`/shock overrides, enemy-resist overrides and kill-sourced Rage, with a per-flag `dps_inflation_pct`.

## Facts: two boss paths, two behaviours
| Path | Where users see it | Starting config |
|---|---|---|
| AutoConfig "Sustained Boss" (`autoconfig_engine.lua` `planProfile` → `applyDecisionMapToConfigSet`) | AutoConfig plan/apply, Go deeper AutoConfig, Trace evidence | Every input reset to PoB's default, then only planned decisions applied |
| Workbench "boss" profile (`workbench.lua` `reviewProfile`) | Workbench boss DPS, Configuration Review, every ranker's boss column | **The imported config**, with a handful of keys overridden |

So AutoConfig already drops any imported key it doesn't decide (Onslaught, enemy resists, custom mods are reset by
`applyDecisionMapToConfigSet`). The Workbench boss profile did not: it kept every imported setting except the eight it reviewed.

## Gap table (before → after this batch)
| poe2brain strip | AutoConfig Sustained Boss | Workbench boss (before) | Workbench boss (after) |
|---|---|---|---|
| `enemyIsBoss=Pinnacle` (:1982) | set | set | set |
| `resistancePenalty` (:113, default Endgame −60) | **kept imported act** | **kept imported act** | −60 when the import differs (both paths) |
| `customMods` (ConfigTab `customModsList`) | cleared (reset) | **kept** | kept, **flagged** in the review ("custom modifiers still apply") |
| Flasks / charms | not touched | not touched | not touched (see below) |
| `use{Power,Frenzy,Endurance}Charges` (:815, :821, :827) | on only with a verified non-corpse source | **kept imported** | off if imported on; borderline, user can turn back on |
| `buffOnslaught` (:922) | reset | **kept imported** | off if imported on |
| `conditionEnemyShocked` (:1852) / `conditionShockEffect` (:1856) | on by uptime math; imported effect cleared | **kept imported** | off if imported on (Shock Effect only applies with it); borderline |
| `enemy{Fire,Cold,Lightning,Chaos}Resist` (:2165-2174) | reset | **kept imported** | PoB's Pinnacle value (50/50/50/0, :2071-2074) if the import overrides it |
| Kill-sourced Rage (`multiplierRage`, :980) | set from Rage findings | kept imported | kept imported (see below) |

## Decisions
- **Strip, don't hide.** Each stripped key is a normal review row: imported value, profile value, cited reason, measured
  difference, and the new `inflation_pct` (how much the imported value moves the profile's Full DPS, in % of it). The
  user can put any value back with the row's select; rankers and exports use the same overlay.
- **Borderline on charges and Shock.** Plenty of builds generate charges on hit or keep a boss Shocked; PoB still counts
  native sources without the check. We default to off and say so, like Profane Ground.
- **Enemy resists use PoB's own Pinnacle placeholder**, read at runtime after `enemyIsBoss` is applied, not hardcoded.
- **AutoConfig Pinnacle profiles** (Sustained Boss, Burst, Defensive) now also use −60; Baseline and Mapping keep the import.

## Not done, and why
- **Flasks/charms:** PoB activates them from the Items tab (item `active` state), not a config key. The plan scoped R4 to
  PoB-native config keys; stripping items needs an item-set edit. Follow-up if wanted.
- **Custom mods:** they live in `customModsList`, not `input`, so the overlay can't express "clear". Flagged instead.
- **Kill-sourced Rage:** the Workbench has no source classifier for Rage, and most PoE2 Rage is on-hit. AutoConfig's Rage
  findings already model it; a Workbench strip would be guesswork.

## Tests
- `worker/test_workbench.py` (`boss_strip`, first two fixtures it reaches per corpus): a copy with Onslaught on, Act 1 penalty and
  enemy Lightning −20 → the boss profile strips each to `false`/−60/50, the mapping profile keeps them, and Onslaught's
  `inflation_pct` equals restoring it by manual override, in % of boss Full DPS.
- `worker/test_server_unit.py` `SustainedBossOverlayTest`: the new booleans and `resistancePenalty` list values validate.
