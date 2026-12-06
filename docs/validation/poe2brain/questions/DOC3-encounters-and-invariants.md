# DOC3: Encounters, config scenarios and invariants

## PROMPT (read this first)

You are answering questions for the **PoB2 Workbench** project with the **poe2brain** MCP tools. Work through every question in this file, in order, and only these questions.

1. **Tools only.** Every answer comes from a tool call you make in this session. If no tool can answer, write `NOT SUPPORTED` and paste the exact error text. Never answer from memory and never estimate.
2. **Read-only and offline.** Do not call trade, price, market, crafting, filter, farming or OAuth tools. Use `poe2_pob_what_if` with `"apply": false` unless a question says to use the `scratch` slot. Never change slots `b0`–`b6` after they are loaded.
3. **Verify before you write.** Run each numeric call a second time and confirm the result is identical. Do the cross-check each question names. Mark every answer with one status: `MEASURED` (PoB2 calc ran), `CLAIM` (text from the knowledge DB, not checked by a calc), `NOT SUPPORTED`, or `ERROR`. If two runs or two tools disagree, report both values and say so; do not pick one.
4. **Exact numbers.** Report values unrounded, as the tool returns them, with the slot and `skill_group` used. Put the exact tool name and JSON arguments next to each result.
5. **Deliver a file.** Write all answers into a **new markdown document** named `DOC3-answers.md`, in the answer format at the end of this file, and **send that document back in this chat as a downloadable file**. Chat text is one line only: the file name and how many questions have each status.

If a `_runtime_notices` item says the realm is unset, call `poe2_init` with `{"realm": "international"}` and continue.


## What this document is for

The Workbench lets a player re-run their build against preset enemies using PoB2's own config keys. It also has follow-up checks it cannot run cheaply yet, because each one costs a paid server call. poe2brain runs PoB2 locally, so it can measure all of them for free. Run every question on every build. **M** below means this set of metrics:
- FullDPS and the main group's CombinedDPS;
- TotalEHP and the five MaximumHitTaken values (Physical, Fire, Cold, Lightning, Chaos);
- the main group's HeavyStun, Freeze, Electrocute and Pin `BuildupAvg`.

**How to read a metric under a config.**
1. Call `poe2_pob_what_if {"slot": "bN", "set_config": {…}, "apply": false}`.
2. If its result lacks a metric in M, load a fresh copy of the build into slot `scratch`, run the same `what_if` on `scratch` with `"apply": true`, and read the missing metric with `poe2_pob_stats` or `poe2_pob_calc_breakdown` on `scratch`.
3. Reload `scratch` from the build's code before the next scenario.

Never apply anything to `b0`–`b6`.

## Builds

- **B0** (always run): the PoB2 Workbench sample build, a level 94 Invoker Monk. Its full PoB code is in the block below. Load it with `poe2_pob_load {"source": "<B0 code>", "slot": "b0"}`.
- **B1–B6**: the fixture builds from `DOC1-answers.md`. If `DOC1-answers.md` is attached to this chat, load each of its builds into slots `b1`–`b6` with its main `skill_group`, and run every question on b0–b6. If it is not attached, run b0 only and say so in the run header.

```text
eNqtW1lz2zgSfuevQKlqtmbKHkXgLW-SKV-xtYknHstJHrdgCbK45qHwcKL59fsBJMVDJE3K80AVj68bjUZ3oxuA3v7x03PJMw8jJ_Dfjeh4MiLcXwRLx398N_py_-F3e_THe-XtLYvXn1dnieOKL-p7hZC38om4_Jm770ZTfURiFj7y-GvObPJfOiILl0XRn8zj70Y3gf80IixacH95Xrye-c_BEw9HxGOOPw8WTzy-CoNkA2lGoh20dOuyLQ_nMYtJhJ93o1NIzB75BfPwOyLPzE3ASdVMbazr9tTQ9Ik5evMC9VkSRvGBLOYbzpc7KjpWqdEOvg355WrFF7HzzM9DJz5fM39RtGmaY9tup26gMKZjQ9XUbpqbxI2djesI1e7k7Groeq8de9qOvg9i5l7czgvV2RYdG9OJbtmabWsvUQbxjnLSjv3mxOszF7o-qCVBPXv0nZgfTH4bOFHgv6qfZeKOrp4nrgvf6om-4xEPn1nsVIXr4h94D45_oCZPQ84-r1IrvmNLJ4lueBzyaMdpOu7wlhvms_MgKkacGrQbfctDhIm4QjR5kWTOFwFiS6UlG_5sGr1aa-bQ0ewnZ8WHYAf2KiMZLtOh_bmc90cewPxQsb6xcBB2oJozkmEy3WHW6IudB4nbGxsX4drqcv_vZWTX7HPBfxYTB-1kWYZSo6P5mV90RjM6eZahdGJ1yfkciHDWR0v3ofOQxLwXVEThy-vbIuapqj62LMMyKFW75vjb9TZyFsy9YT8dL_EwPd6zJ17Ip04o7fLDx3XsI6C3klu0YzL-4IS8jRKpSVe-ELjLNko6NbqyhjULotZGDc3uiqKOf8385elikYRssS1SCFPvGHIWPvk8ivpPeJi-BtDMNw4SoZJJT1_CfvHDrJ2CSh1AlYWeovt0TDV1Yhm6Rc2p3R22iyY12-jMPRcnAj_zF4Vnd7Nu6ldnI4LoDhFRpMoPLh9A1a4MOpm81OAj97NWt30nu0-cL9ZXsL871i8iiBm_0Ntk8oKmBbys6Rc4N2i6s40qzSCVCdJmlakvUA3W2aXPw8ftfO1wt-iXqZr9KHL5ztmmH7FUfJlDzwGoNjrQmMrEgxUkkoi-uMGSiWRjeHeeWVSeTq2X1J3i-2r6mS15rVzsMjqOIm4gzW0Y_E8Uze5QQnTHdQ-hObjFC75yBWEg7AVz_gCa_o2chl6QhD07szhJ4T2HM8910uWQO75MFn1zsd3SxpkbLJ76d2dHJ1U_kPg0jtni6SJYPg4d44E0VSnnyWaDUC38pD8Lkcohe3FKBYCu94F_hquXQ-akO-mrtfG71gc-oI1dRltrqCs_qtEM6ZFIRmstvZi8Dm5lN7w3iKseZl65sHcTlNKkjqBWpvm2Rtj4EqGr8yfHdYvGx1rnymDEYUaNSypdNpK4lbU3y5qItT3NpqpNqfYCYduSVMZVyk8i8XvLQhCNSIRIsuDyLmXD5FoVuV8n_rK0wKhZujWmqmXrqmVOrQM4z-Mg9Mg39sxfXKTqz_SeexsexeSMlwaGTmxtTE1Dn-KnazH1NvgBe1qLxe1icLR-eFRTfUg-hNz_e1tvY9KToGcjl_4StRmsbUA7dZrmps6S1SoiD_j9BPeTvgjwkoDRanVMrtYBlH8h2ByTaxQU7pIEq9x4jsk3x1-mn2FJqB8jnrEJfDkPPTsxMp5F4D2wOP0iVUwymY7JfC22DZYEGZy3TaV6-0ZuT8hbaSERYWkcFw9zHpe2F_JXxFmKtyR2YpfLvj8yj5MbttkIY_8X8zb_JmdBJJw8o82pCfdFmQT6OExguo6_cJMlKrTMSPP3kRuIJJCzTeATmu55nBZyFUJJ1lfcIz5EEPN51TWyXRfk-eR7wlwoKH2oiSG9YrbMaAVpOsIj8sg98R4hhy1ZzN7MYu5Fb67Ej5QEdzuafJwbZDoTxrEW2vngRFGC8EVms2bxuqTDtBqE8Y5ZzqtbzJQI9_t07QLfsEffWTkwFrGk_Qphd4wEn56CVmnahbx1_E3g-DER-zgiLTtUyJxRwaeXnHtk7aKeJ67n-HIf4hXKLHHpKWKZol26XfpBZv4qScuhwyTccSoY9ZJzn24n7dvU014TSM6C5ZbkdcGQWLI3gQ8NKBmDjH5AVKkSdozdNWfPWzL_IcupwwZNssg49BqtEkG7YIDzcPFKz6wx6SVdlaZdwEtXpqXMJR-CRRIdKuKOTcall4w1on_S2K9c5NvRMDuvZn5DjTyjFsQDLLxE1RU43SDi5FwmNa-JnIJNyqVv5CxRdIgX-GIhMmRxNlUeLGCJ0YCpco-sXdTPco0a4SQtyA8Ts8akl4xVmtea-oq50c7Wr7nr8XiYrVey7uHGnpFL6gHWXibrSmnEqaAo5q8YogqLfnlMiaJPknD5cxOIBPLVSULBaFiSsKP7R43pLAjigXFzr0obbk8pi8-r4SlCjbJj6Ga-L0_BHDxiJQa9RqrAN49Q9oBiMi1C09JT3t-HnOc1qBS-qD_xmNee8rzczI956DMpKJ3kZ-YQZbblL-I8nbqrVrNjdLJkIH8lLAQwSiNBjJarp_L8YMkjwZse04mKS8Ol4zJwmbgsXDau6TGlE1zAUeAocBQ4ChwFjgJHgaPAqcCpwKnAqcCpwKnAqcCpwKnAqcBpwGnAacBpwGnAacBpwGnAacBpwOnA6cDpwOnA6cDpwOnA6cDpwOnAGcAZwBnAGcAZwBnAGcAZwBnAGcCZwJnAmcCZwJnAmcCZwJnAmcCZwFnAWcBZwFnAWcBZwFnAWcBZwFnA2cDZwNnA2cDZwNnA2cDZwNnA2cBNgZsCNwVuCtwUuClwU-CmwE2Bm06P1ckEF8Wl4tJw6bgMXCYuC5eNCziMh4rxUDEeKsZDxXiI04dFhJBHKKOSz6Rv5KALu9ExJBqCRpwafHGIoQms6lNawqoVuy-3hEeYcWr1wtTlnfShzOjFfXXdRbzJ7P69csdguNsTcnd6d6nkaZvYXufK3HUWIjyXrVqRxJ-E058QW1X-Sn3-hKgTJZPrhMzJXMl3Nki6tQGAbv8OFSh5cUuu4TDpav4JodrYnvyipNsLEUG-TdJzQfg0NlXlLvGBukJCAkHILETVK14pM28jhBSNThSY0i8iJgMVYT6uSaCcLpcR0WwSB8TU974eSQnExwYBwbrMORWTyPVn5cgQRFIjIm6jzCJy142kMUgRu5mE6kTs_8qOydUy8hEfQZ0OoVBqfXDU-uAgDw888tWJglD5CKEj5pN7h4WsOia0Mibp5ipJd1dPiE7tqs6OEF-E_F56_IRU8MpUL3e7-u1ItVvVdaTp8pvYUyHp5kD6XjXl-2LqL31sV4VWV8VXR1rIOgySpYLJm4cx-cZ-Qsb_MGGDXVaa7bfCsBBK9vQzVZX0bMkJMfSaqmy7XVMIuxVVpY0Q5u-pzdAFl7QR5UinLYqapsoNkA2U39NU6fM4weCvQx6tgehQnV5XXbqa-dFPFk8uj3LlXbHkb06-hWwTdVpTrjtV31MdrZuW9LfUutQ9fxNvM29PgVIruloyjX0g1du9UNWr1phRnwV-EglblV6aH5Mi6XaxQmmZ4TmToY93uqVRV-hFEkGIOHSQMu30eZ34ogGxQs5rGp20aNQ09jSqqVWNakZZ3HwbLNeAqbeb59G04uXi_A6c1G62PY0e4qTmnqUFLvkkpwRxy0Jy6iXuvm-Wekhh30bFOyq-onUH2rw_LRrIQk-bgaTmI_I813UeeXdfrXpfz1yhLHIGf1fOMD6LNbkTBtYWh4xJk6_I3qr2i75iijeG3ekrR7beMOJq-8ge0SzkiA3d8od0AlMHT2B2XUkfQ3GyETYRbJRTlNnoZdygJlo3Ca1ZrlRnVOpMTSNlgxqMjuntSDNboq_dHH1VqdML_hNZCPrV0flpqfNf_pz99eVSmfkwq0SQfYkdYQZidazbHVRkJDD1DyhOnkh-CImwjfh7yRLGKuSK3a1STXwehEnziDwy8b8DsgqRNlx-T5zNBk9C31GH4Kh7CslvTq9m58qcY6yEtXxxY8dDBiatKZMK4sVruFHIf_BQaUB0Rb-KDxhpZzu6WZ1js23IrJtdXdrLc1GvP8rICRZLZY6W1iLhbTfDSS0DbEkCqvI1RRryw4nXpYz6GdMDVctkdacWKVqjNXZ0WG2e9S-3XLn0ZJXf2dfWZLdReqOx00U2SFZB2DKF52lSNh1DD9nop8EGX0SUae5psXFclGBuEMtVivJW766GKpVQJWC-4pfD1GZYZccnx2rN2HzBPIfpbSzl8lCOMppR6aRZwMxmmHDrcm-tDphawOwW0RCYCtC0GZT6f1nDYslE1pzZsk9-TuFNNl5plSqLU3l7Hvgr5zGjSR-qleruXX2kZ_4myeVArKseFXkIApczvypEjUjUlo7YxZSTWXaQoR-pt_uDX7VZP_EeeFgdyDLd9wSl9ekipl-5H3jn4XYTi4MyofzLZzWhf4GD-hXJD9-KlTp-7yAaRAUjbVKPkV4tUr7AXJsnvlgHEIfPc6ZHFFybsoZiiHdDlQ5y-ijv_wxiHr3P18nE6hnh2RGP4mgFOSK1vVES8TjZjBWQO2KJoLrjTZxIHFkJuZgY5Hqr2DDBpxLLX6MN8zy-_A0KiWLO5LpqvZVfV47vRGse_nZMUscla0HMyFJQFDUBiZLVyvl5LGu6XTICuWVczs6-EV8gY6EpLlUlYt89NY7y8yvjt29SfShv39T_3Pt_G5_7Cw==
```


## Questions

### E0: What `what_if` returns
Run `poe2_pob_what_if {"slot": "b0", "set_config": {"enemyIsBoss": "Pinnacle"}, "apply": false}` and list every field in the result. Say which metrics in M it includes. Every later question depends on this.

### E-M: Workbench preset matrix
Measure M for each preset. These are the Workbench's exact override maps:

| Preset | set_config |
|---|---|
| saved | `{}` |
| None | `{"enemyIsBoss": "None"}` |
| Boss | `{"enemyIsBoss": "Boss"}` |
| Pinnacle | `{"enemyIsBoss": "Pinnacle"}` |
| Uber | `{"enemyIsBoss": "Uber"}` |
| Pinnacle85 | `{"enemyIsBoss": "Pinnacle", "enemyLevel": 85}` |
| Unresisted | `{"enemyIsBoss": "Pinnacle", "enemyFireResist": 0, "enemyColdResist": 0, "enemyLightningResist": 0}` |
| CappedRes | `{"enemyIsBoss": "Pinnacle", "enemyFireResist": 75, "enemyColdResist": 75, "enemyLightningResist": 75}` |
| HeavyStunned | `{"conditionEnemyHeavyStunned": true}` |
| ShockOff | `{"conditionEnemyShocked": false}` |

One table per build: preset | each metric in M.
**Verify:** the `saved` row must equal `poe2_pob_stats` on `bN`.

### E3: Player resistance penalty
`resistancePenalty` is a **player** setting: the campaign penalty to the player's elemental resistances. Its values are 0 (Act 1) down to −60 (Endgame), and PoB2 defaults to −60 when it is unset. It is not an enemy setting.
1. Report the build's saved value: the `resistancePenalty` input in `poe2_pob_export {"fmt": "xml"}`, or "absent".
2. Measure with `{"resistancePenalty": 0}` and with `{"resistancePenalty": -60}`: Fire, Cold and Lightning Resist, the five MaximumHitTaken values, TotalEHP and FullDPS.
3. **Invariant:** FullDPS must be identical in both runs. Report any difference.
4. Say whether `poe2_pob_audit` with `apply_dewater` changes `resistancePenalty`, and to what (see A1).

### N1: Which hits hurt most
Measure TotalEHP and the five MaximumHitTaken values with `{"enemyDamageType": V}` for V = `Average`, `Melee`, `Projectile`, `Spell`, `SpellProjectile`. Name the weakest type for each build.

### N2: Delirium
Measure FullDPS, TotalEHP and the four BuildupAvg with `{"deliriousPercentage": V}` for V = `0`, `"20Percent"`, `"60Percent"`, `"100Percent"`.
**Check:** PoB2 gives the enemy DamageTaken MORE −16 / −48 / −80 at these levels, so FullDPS and each BuildupAvg should fall to about 0.84 / 0.52 / 0.20 of the `0` value. Report the ratios you measure.

### E4: poe2brain's own scenario matrix
`poe2_pob_what_if {"slot": "bN", "include_scenario_matrix": true, "apply": false}`. For each scenario, report its name, every config key and value it sets, and the metrics it returns. Map each scenario to the closest preset in E-M and say what differs.

### A1: Dewater audit
1. `poe2_pob_audit {"slot": "bN", "apply_dewater": false, "full": true}`. Copy every detector or flag text verbatim.
2. On a fresh `scratch` copy, run `poe2_pob_audit {"slot": "scratch", "apply_dewater": true, "full": true}`. Report every config key it changes (key, before, after, reason text) and M before and after.
3. Say explicitly whether it sets `enemyIsBoss`, `resistancePenalty`, any `condition*` key, any `multiplier*` key, or any flask or charm state.

### A2: Which config settings carry the damage
`poe2_pob_ablate {"slot": "bN", "kind": "config", "top_k": 20, "max_candidates_per_kind": 20}`. Table: config key | saved value | DPS change % | EHP change %.
**Verify:** for the top 2 keys, flip the key with `what_if` `set_config` and confirm the DPS change matches.

### INV1: Linearity of buildup
`poe2_pob_what_if {"slot": "bN", "add_mod_lines": ["100% more Damage"], "apply": false}`. Use `scratch` if you need buildup values. Report the ratio, modded ÷ base, for CombinedDPS and each non-zero BuildupAvg.
**Expected:** close to 2.0. Explain any ratio that is not, for example crit, conversion or a cap. If PoB2 does not parse the mod line, say so verbatim.

### INV2: Boss tier and enemy level, with enemy mitigation held fixed
Use this base config, which holds enemy mitigation fixed:

`{"enemyFireResist": 10, "enemyColdResist": 10, "enemyLightningResist": 10, "enemyChaosResist": 10, "enemyArmour": 1000, "enemyEvasion": 1000, "enemyPhysicalOverwhelm": 0, "enemyFirePen": 0, "enemyColdPen": 0, "enemyLightningPen": 0}`

Add `enemyIsBoss` ∈ {`None`, `Pinnacle`, `Uber`} × `enemyLevel` ∈ {1, 60, 85}: nine runs. Report the four BuildupAvg for each run.

Report the raw table first, then these checks, each as measured value vs expected:
- (a) Uber ÷ Pinnacle at the same level ≈ 0.30 (Uber has enemy DamageTaken MORE −70).
- (b) None ÷ Pinnacle at the same level ≈ 56.28. This is the Pinnacle PoiseThreshold MORE 500 × MORE 838 product, (1+5)·(1+8.38).
- (c) Level 1 ÷ level 85 for the same tier ≈ 271810 ÷ 30 = 9060.3. These are PoB2's poise table values at levels 85 and 1. Also report level 60 ÷ level 85, expected ≈ 271810 ÷ 8386 = 32.41.

Small differences from integer flooring are expected. Report anything off by more than 1%.

### INV3: Damage-type rules
From E-M (saved config), check these rules for every build and list each violation:
- Freeze is 0 when the main skill has no cold hit.
- Electrocute is 0 when the main skill has no Electrocute source (a `CanElectrocute` / `LightningCanElectrocute` flag from a gem, support or mod; lightning damage alone does not build it in PoB2).
- Pin is 0 when the main skill has no Pin source (a `CanPin` / `PhysicalCanPin` flag; physical damage alone does not build it).
- For each zero or non-zero value, name the source you found (or "none found").
- All four are 0 for a non-hit main skill (B6).

### E1: Boss data in the knowledge DB
`poe2_search_knowledge` with queries `Arbiter of Ash`, `Uber Pinnacle`, `Xesht`, `waystone tier 16`, `monster level`, `poise threshold`. Does any result carry a **numeric** boss or monster stat (life, armour, evasion, resistance, poise, damage, level)? Quote each verbatim with its `source_ref`. If none do, say "names only".

## Answer format (use exactly this in `DOC3-answers.md`)

````markdown
# DOC3 answers

## Run header
| Field | Value |
|---|---|
| Date (UTC) | |
| poe2brain version | |
| Patch | |
| pob2_commit (full SHA) | |
| pob2_commit_matches_pinned | |
| Realm | |
| Builds run | b0, b1, … (say which were skipped and why) |

## Summary
| ID | Build(s) | Status | One-line answer |
|---|---|---|---|

## <ID>: <question title>
- **Calls:** `tool_name {"exact": "json args"}` (one line per call, in the order made)
- **Result:** the fields the question asks for, as a table, one row per build
- **Answer:** the direct answer in one to three sentences
- **Verification:** what you re-ran or cross-checked, and whether it matched exactly
- **Status:** MEASURED | CLAIM | NOT SUPPORTED | ERROR
- **Notes:** errors verbatim, warnings, anything surprising

(repeat for every ID)

## Machine-readable
```json
{"doc": "DOC3", "pob2_commit": "", "answers": [{"id": "", "build": "", "status": "", "values": {}}]}
```
````

