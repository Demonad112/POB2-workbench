# DOC1: Preflight and fixture builds

## PROMPT (read this first)

You are answering questions for the **PoB2 Workbench** project with the **poe2brain** MCP tools. Work through every question in this file, in order, and only these questions.

1. **Tools only.** Every answer comes from a tool call you make in this session. If no tool can answer, write `NOT SUPPORTED` and paste the exact error text. Never answer from memory and never estimate.
2. **Read-only and offline.** Do not call trade, price, market, crafting, filter, farming or OAuth tools. Use `poe2_pob_what_if` with `"apply": false` unless a question says to use the `scratch` slot. Never change slots `b0`–`b6` after they are loaded.
3. **Verify before you write.** Run each numeric call a second time and confirm the result is identical. Do the cross-check each question names. Mark every answer with one status: `MEASURED` (PoB2 calc ran), `CLAIM` (text from the knowledge DB, not checked by a calc), `NOT SUPPORTED`, or `ERROR`. If two runs or two tools disagree, report both values and say so; do not pick one.
4. **Exact numbers.** Report values unrounded, as the tool returns them, with the slot and `skill_group` used. Put the exact tool name and JSON arguments next to each result.
5. **Deliver a file.** Write all answers into a **new markdown document** named `DOC1-answers.md`, in the answer format at the end of this file, and **send that document back in this chat as a downloadable file**. Chat text is one line only: the file name and how many questions have each status.

If a `_runtime_notices` item says the realm is unset, call `poe2_init` with `{"realm": "international"}` and continue.


## What this document is for

The PoB2 Workbench decodes a PoB2 code and runs PoB2's own Lua calc on it, pinned to PoB2 commit `5b1fd93cb70fa032c8ad8643bf7cd9b8d55d55c1`. It needs real builds of different kinds to test against: today every test build is the same Invoker Monk. This document checks that your PoB2 engine is ready, then finds six varied public builds and proves that each one is what it claims to be. DOC2–DOC4 use the builds you return here, so **return each build's full PoB code, never truncated**.

## Builds

- **B0** (always run): the PoB2 Workbench sample build, a level 94 Invoker Monk. Its full PoB code is in the block below. Load it with `poe2_pob_load {"source": "<B0 code>", "slot": "b0"}`.
- **B1–B6**: the fixture builds from `DOC1-answers.md`. You find these in F1–F2 below.

```text
eNqtW1lz2zgSfuevQKlqtmbKHkXgLW-SKV-xtYknHstJHrdgCbK45qHwcKL59fsBJMVDJE3K80AVj68bjUZ3oxuA3v7x03PJMw8jJ_Dfjeh4MiLcXwRLx398N_py_-F3e_THe-XtLYvXn1dnieOKL-p7hZC38om4_Jm770ZTfURiFj7y-GvObPJfOiILl0XRn8zj70Y3gf80IixacH95Xrye-c_BEw9HxGOOPw8WTzy-CoNkA2lGoh20dOuyLQ_nMYtJhJ93o1NIzB75BfPwOyLPzE3ASdVMbazr9tTQ9Ik5evMC9VkSRvGBLOYbzpc7KjpWqdEOvg355WrFF7HzzM9DJz5fM39RtGmaY9tup26gMKZjQ9XUbpqbxI2djesI1e7k7Groeq8de9qOvg9i5l7czgvV2RYdG9OJbtmabWsvUQbxjnLSjv3mxOszF7o-qCVBPXv0nZgfTH4bOFHgv6qfZeKOrp4nrgvf6om-4xEPn1nsVIXr4h94D45_oCZPQ84-r1IrvmNLJ4lueBzyaMdpOu7wlhvms_MgKkacGrQbfctDhIm4QjR5kWTOFwFiS6UlG_5sGr1aa-bQ0ewnZ8WHYAf2KiMZLtOh_bmc90cewPxQsb6xcBB2oJozkmEy3WHW6IudB4nbGxsX4drqcv_vZWTX7HPBfxYTB-1kWYZSo6P5mV90RjM6eZahdGJ1yfkciHDWR0v3ofOQxLwXVEThy-vbIuapqj62LMMyKFW75vjb9TZyFsy9YT8dL_EwPd6zJ17Ip04o7fLDx3XsI6C3klu0YzL-4IS8jRKpSVe-ELjLNko6NbqyhjULotZGDc3uiqKOf8385elikYRssS1SCFPvGHIWPvk8ivpPeJi-BtDMNw4SoZJJT1_CfvHDrJ2CSh1AlYWeovt0TDV1Yhm6Rc2p3R22iyY12-jMPRcnAj_zF4Vnd7Nu6ldnI4LoDhFRpMoPLh9A1a4MOpm81OAj97NWt30nu0-cL9ZXsL871i8iiBm_0Ntk8oKmBbys6Rc4N2i6s40qzSCVCdJmlakvUA3W2aXPw8ftfO1wt-iXqZr9KHL5ztmmH7FUfJlDzwGoNjrQmMrEgxUkkoi-uMGSiWRjeHeeWVSeTq2X1J3i-2r6mS15rVzsMjqOIm4gzW0Y_E8Uze5QQnTHdQ-hObjFC75yBWEg7AVz_gCa_o2chl6QhD07szhJ4T2HM8910uWQO75MFn1zsd3SxpkbLJ76d2dHJ1U_kPg0jtni6SJYPg4d44E0VSnnyWaDUC38pD8Lkcohe3FKBYCu94F_hquXQ-akO-mrtfG71gc-oI1dRltrqCs_qtEM6ZFIRmstvZi8Dm5lN7w3iKseZl65sHcTlNKkjqBWpvm2Rtj4EqGr8yfHdYvGx1rnymDEYUaNSypdNpK4lbU3y5qItT3NpqpNqfYCYduSVMZVyk8i8XvLQhCNSIRIsuDyLmXD5FoVuV8n_rK0wKhZujWmqmXrqmVOrQM4z-Mg9Mg39sxfXKTqz_SeexsexeSMlwaGTmxtTE1Dn-KnazH1NvgBe1qLxe1icLR-eFRTfUg-hNz_e1tvY9KToGcjl_4StRmsbUA7dZrmps6S1SoiD_j9BPeTvgjwkoDRanVMrtYBlH8h2ByTaxQU7pIEq9x4jsk3x1-mn2FJqB8jnrEJfDkPPTsxMp5F4D2wOP0iVUwymY7JfC22DZYEGZy3TaV6-0ZuT8hbaSERYWkcFw9zHpe2F_JXxFmKtyR2YpfLvj8yj5MbttkIY_8X8zb_JmdBJJw8o82pCfdFmQT6OExguo6_cJMlKrTMSPP3kRuIJJCzTeATmu55nBZyFUJJ1lfcIz5EEPN51TWyXRfk-eR7wlwoKH2oiSG9YrbMaAVpOsIj8sg98R4hhy1ZzN7MYu5Fb67Ej5QEdzuafJwbZDoTxrEW2vngRFGC8EVms2bxuqTDtBqE8Y5ZzqtbzJQI9_t07QLfsEffWTkwFrGk_Qphd4wEn56CVmnahbx1_E3g-DER-zgiLTtUyJxRwaeXnHtk7aKeJ67n-HIf4hXKLHHpKWKZol26XfpBZv4qScuhwyTccSoY9ZJzn24n7dvU014TSM6C5ZbkdcGQWLI3gQ8NKBmDjH5AVKkSdozdNWfPWzL_IcupwwZNssg49BqtEkG7YIDzcPFKz6wx6SVdlaZdwEtXpqXMJR-CRRIdKuKOTcall4w1on_S2K9c5NvRMDuvZn5DjTyjFsQDLLxE1RU43SDi5FwmNa-JnIJNyqVv5CxRdIgX-GIhMmRxNlUeLGCJ0YCpco-sXdTPco0a4SQtyA8Ts8akl4xVmtea-oq50c7Wr7nr8XiYrVey7uHGnpFL6gHWXibrSmnEqaAo5q8YogqLfnlMiaJPknD5cxOIBPLVSULBaFiSsKP7R43pLAjigXFzr0obbk8pi8-r4SlCjbJj6Ga-L0_BHDxiJQa9RqrAN49Q9oBiMi1C09JT3t-HnOc1qBS-qD_xmNee8rzczI956DMpKJ3kZ-YQZbblL-I8nbqrVrNjdLJkIH8lLAQwSiNBjJarp_L8YMkjwZse04mKS8Ol4zJwmbgsXDau6TGlE1zAUeAocBQ4ChwFjgJHgaPAqcCpwKnAqcCpwKnAqcCpwKnAqcBpwGnAacBpwGnAacBpwGnAacBpwOnA6cDpwOnA6cDpwOnA6cDpwOnAGcAZwBnAGcAZwBnAGcAZwBnAGcCZwJnAmcCZwJnAmcCZwJnAmcCZwFnAWcBZwFnAWcBZwFnAWcBZwFnA2cDZwNnA2cDZwNnA2cDZwNnA2cBNgZsCNwVuCtwUuClwU-CmwE2Bm06P1ckEF8Wl4tJw6bgMXCYuC5eNCziMh4rxUDEeKsZDxXiI04dFhJBHKKOSz6Rv5KALu9ExJBqCRpwafHGIoQms6lNawqoVuy-3hEeYcWr1wtTlnfShzOjFfXXdRbzJ7P69csdguNsTcnd6d6nkaZvYXufK3HUWIjyXrVqRxJ-E058QW1X-Sn3-hKgTJZPrhMzJXMl3Nki6tQGAbv8OFSh5cUuu4TDpav4JodrYnvyipNsLEUG-TdJzQfg0NlXlLvGBukJCAkHILETVK14pM28jhBSNThSY0i8iJgMVYT6uSaCcLpcR0WwSB8TU974eSQnExwYBwbrMORWTyPVn5cgQRFIjIm6jzCJy142kMUgRu5mE6kTs_8qOydUy8hEfQZ0OoVBqfXDU-uAgDw888tWJglD5CKEj5pN7h4WsOia0Mibp5ipJd1dPiE7tqs6OEF-E_F56_IRU8MpUL3e7-u1ItVvVdaTp8pvYUyHp5kD6XjXl-2LqL31sV4VWV8VXR1rIOgySpYLJm4cx-cZ-Qsb_MGGDXVaa7bfCsBBK9vQzVZX0bMkJMfSaqmy7XVMIuxVVpY0Q5u-pzdAFl7QR5UinLYqapsoNkA2U39NU6fM4weCvQx6tgehQnV5XXbqa-dFPFk8uj3LlXbHkb06-hWwTdVpTrjtV31MdrZuW9LfUutQ9fxNvM29PgVIruloyjX0g1du9UNWr1phRnwV-EglblV6aH5Mi6XaxQmmZ4TmToY93uqVRV-hFEkGIOHSQMu30eZ34ogGxQs5rGp20aNQ09jSqqVWNakZZ3HwbLNeAqbeb59G04uXi_A6c1G62PY0e4qTmnqUFLvkkpwRxy0Jy6iXuvm-Wekhh30bFOyq-onUH2rw_LRrIQk-bgaTmI_I813UeeXdfrXpfz1yhLHIGf1fOMD6LNbkTBtYWh4xJk6_I3qr2i75iijeG3ekrR7beMOJq-8ge0SzkiA3d8od0AlMHT2B2XUkfQ3GyETYRbJRTlNnoZdygJlo3Ca1ZrlRnVOpMTSNlgxqMjuntSDNboq_dHH1VqdML_hNZCPrV0flpqfNf_pz99eVSmfkwq0SQfYkdYQZidazbHVRkJDD1DyhOnkh-CImwjfh7yRLGKuSK3a1STXwehEnziDwy8b8DsgqRNlx-T5zNBk9C31GH4Kh7CslvTq9m58qcY6yEtXxxY8dDBiatKZMK4sVruFHIf_BQaUB0Rb-KDxhpZzu6WZ1js23IrJtdXdrLc1GvP8rICRZLZY6W1iLhbTfDSS0DbEkCqvI1RRryw4nXpYz6GdMDVctkdacWKVqjNXZ0WG2e9S-3XLn0ZJXf2dfWZLdReqOx00U2SFZB2DKF52lSNh1DD9nop8EGX0SUae5psXFclGBuEMtVivJW766GKpVQJWC-4pfD1GZYZccnx2rN2HzBPIfpbSzl8lCOMppR6aRZwMxmmHDrcm-tDphawOwW0RCYCtC0GZT6f1nDYslE1pzZsk9-TuFNNl5plSqLU3l7Hvgr5zGjSR-qleruXX2kZ_4myeVArKseFXkIApczvypEjUjUlo7YxZSTWXaQoR-pt_uDX7VZP_EeeFgdyDLd9wSl9ekipl-5H3jn4XYTi4MyofzLZzWhf4GD-hXJD9-KlTp-7yAaRAUjbVKPkV4tUr7AXJsnvlgHEIfPc6ZHFFybsoZiiHdDlQ5y-ijv_wxiHr3P18nE6hnh2RGP4mgFOSK1vVES8TjZjBWQO2KJoLrjTZxIHFkJuZgY5Hqr2DDBpxLLX6MN8zy-_A0KiWLO5LpqvZVfV47vRGse_nZMUscla0HMyFJQFDUBiZLVyvl5LGu6XTICuWVczs6-EV8gY6EpLlUlYt89NY7y8yvjt29SfShv39T_3Pt_G5_7Cw==
```


## Questions

### P1: Engine readiness
Call `poe2_status {}`. Report `version`, `patch`, `game_realm`, `gamedata_db_ready`, `pob2_runtime_ready`, `pob2_commit`, `pob2_commit_matches_pinned` and `update.auto_update_enabled`.
- If `game_realm` is null, call `poe2_init {"realm": "international"}` and run `poe2_status` again.
- If `pob2_runtime_ready` is false, **stop**: answer only P1, set every other question to `NOT SUPPORTED`, and write in Notes that the user must run `uv run poe2 bootstrap pob2` in the poe2brain folder and restart the MCP server. Still return the file.

### P2: Engine version
Is `pob2_commit` exactly `97b8e1d340ec2a498ac15818885033a1c6370236`? Report the full SHA you see. The Workbench uses `5b1fd93…`; the only known difference between the two is in `CalcDefence.lua` (passive Block chance is added to Spell Block chance). If your SHA is something else, say so: every number in DOC2–DOC4 will be tagged with it.

### P3: Load the sample build (B0)
`poe2_pob_load {"source": "<B0 code>", "slot": "b0"}`. Report class, ascendancy, character level, the main skill group index, and every skill group: index, label, active skill, enabled. Copy any warning or version notice verbatim.
**Verify:** `poe2_pob_export {"slot": "b0", "fmt": "xml"}`. Confirm that the XML's `level` and `mainSocketGroup` match what the load reported. Do not paste the XML.

### P4: Build index state
`poe2_ninja_snapshots {}`. Report the league, when the index was generated (or its age), and the build count for each mode (SC, HC, SSF, HCSSF).

### F1: Find six fixture builds
Find one public build for each row. For each, pick the skill **first**: use `poe2_search_knowledge` or `poe2_inspect_gem` to find a skill or support that has the property, and quote the gem stat line that proves it. Then search with the exact parameter names below.

| ID | Wanted |
|---|---|
| B1 | Main skill is a **fire hit** (a fire attack or spell that hits) |
| B2 | Main skill is a **cold hit that builds Freeze** |
| B3 | Main skill is a **lightning hit that can Electrocute** |
| B4 | Main skill **builds Pin** |
| B5 | Main skill is a **spell hit**, and the build has **high passive Block chance** |
| B6 | Control: a **minion or damage-over-time** main skill |

Rules:
- `poe2_ninja_search {"skill": "<name>", "include_pob_code": true, "limit": 5, "sort_by": "dps", "max_uniques": 3}`. Valid filters are `class_name`, `ascendancy`, `skill`, `support_gem`, `unique_item`, `keystone`, `weapon_type`, `preset`, `min_dps`, `min_ehp`.
- Character level 85 or higher.
- Use a different ascendancy for each build where you can.
- If a candidate fails the F2 proof, try the next one. Give up on a row after three failed candidates and say why.

### F2: Load, export and prove each build
For each build B1–B6:
1. `poe2_pob_load {"source": "<code>", "slot": "bN", "skill_group": <main group>}`.
2. `poe2_pob_export {"slot": "bN", "fmt": "code"}`. Keep the **full** code.
3. `poe2_pob_stats {"slot": "bN", "full": true}`. Report `FullDPS`, `TotalEHP`, `BlockChance` and `SpellBlockChance`.
4. **Proof.** `poe2_pob_calc_breakdown {"slot": "bN", "query": "<X>BuildupAvg", "skill_group": <main group>}` for X = `HeavyStun`, `Freeze`, `Electrocute`, `Pin`. Expected:
   - B2: Freeze above 0.
   - B3: Electrocute above 0.
   - B4: Pin above 0.
   - B6: all four are 0.
   - B5: BlockChance above 0 and SpellBlockChance above 0.

   If the tool rejects a query name, copy the error verbatim, mark that check `NOT SUPPORTED`, and keep the build only if the quoted gem stat line proves the property.

### F3: Provenance
For each build, record what the tool gives as its origin (a poe.ninja URL, or the public character name and league) and the index date. Record nothing else about the player.

## Extra output for DOC1 only
After the per-question sections, add:
1. A **fixture manifest** table: ID | archetype | skill | main group | class / ascendancy | level | FullDPS | TotalEHP | proof result | origin | index date.
2. One fenced code block per build, labelled `B1` … `B6`, with the **full** PoB code from step F2.2.

## Answer format (use exactly this in `DOC1-answers.md`)

````markdown
# DOC1 answers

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
{"doc": "DOC1", "pob2_commit": "", "answers": [{"id": "", "build": "", "status": "", "values": {}}]}
```
````

