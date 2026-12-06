# DOC1 answers

## Run header
| Field | Value |
|---|---|
| Date (UTC) | 2026-12-05 |
| poe2brain version | 0.3.3 |
| Patch | 0.5.5 |
| pob2_commit (full SHA) | 97b8e1d340ec2a498ac15818885033a1c6370236 |
| pob2_commit_matches_pinned | true |
| Realm | international |
| Builds run | b0 only. B1–B6 skipped: the user told me to disregard anything involving poe.ninja, and F1 (finding fixtures) depends on `poe2_ninja_search`. |

Harness: every call went through the poe2brain MCP server (`poe2brain-mcp`, stdio) as `tools/call` with the JSON arguments shown. `<B0 code>` is the 4,736-character code from this document, copied verbatim; it is byte-identical to the B0 code in DOC2, DOC3 and DOC4.

## Summary
| ID | Build(s) | Status | One-line answer |
|---|---|---|---|
| P1 | — | MEASURED | Engine ready: v0.3.3, patch 0.5.5, realm international, gamedata and PoB2 runtime ready, commit matches pinned, auto-update true. |
| P2 | — | MEASURED | Yes. pob2_commit is exactly 97b8e1d340ec2a498ac15818885033a1c6370236, not the Workbench's 5b1fd93…. |
| P3 | b0 | MEASURED | Monk / Invoker, level 94, main group 1 (Storm Wave), 6 groups all enabled, no warnings; XML level and mainSocketGroup match. |
| P4 | — | NOT SUPPORTED | Skipped on user instruction (no poe.ninja). |
| F1 | B1–B6 | NOT SUPPORTED | Skipped on user instruction (needs `poe2_ninja_search`). |
| F2 | B1–B6 | NOT SUPPORTED | No fixture builds, because F1 was skipped. |
| F3 | B1–B6 | NOT SUPPORTED | No fixture builds, because F1 was skipped. |

## P1: Engine readiness
- **Calls:**
  - `poe2_status {}`
  - `poe2_status {}` (repeat)
- **Result:**

| Field | Value |
|---|---|
| version | 0.3.3 |
| patch | 0.5.5 |
| game_realm | international |
| gamedata_db_ready | true |
| pob2_runtime_ready | true |
| pob2_commit | 97b8e1d340ec2a498ac15818885033a1c6370236 |
| pob2_commit_matches_pinned | true |
| update.auto_update_enabled | true |

- **Answer:** The engine is ready. The realm was already set, so `poe2_init` was not needed.
- **Verification:** Ran `poe2_status` twice. The full payloads were identical.
- **Status:** MEASURED
- **Notes:** No `_runtime_notices` in the result. The headless PoB2 runtime was bootstrapped in this session. The bootstrap script's GitHub tarball downloads are blocked here (HTTP 403), so LuaJIT `2460b3ff93a1c955de3d62cfc825de7d68dc272e` and luautf8 `0.1.6` were built from git checkouts at those same pinned refs and passed to `poe2 bootstrap pob2` through `POE2BRAIN_OSS_SEED_DIR`. The PoB2 checkout itself is the standard pinned clone. `poe2 doctor` reports `ok: true` with no issues.

## P2: Engine version
- **Calls:** `poe2_status {}` (P1 result)
- **Result:**

| Field | Value |
|---|---|
| pob2_commit | 97b8e1d340ec2a498ac15818885033a1c6370236 |
| Expected | 97b8e1d340ec2a498ac15818885033a1c6370236 |
| Workbench | 5b1fd93cb70fa032c8ad8643bf7cd9b8d55d55c1 |

- **Answer:** Yes. The SHA is exactly `97b8e1d340ec2a498ac15818885033a1c6370236`. Every DOC2–DOC4 number will be tagged with this commit; it differs from the Workbench's `5b1fd93…`.
- **Verification:** Identical in both `poe2_status` runs. `pob2_commit_matches_pinned` is true.
- **Status:** MEASURED
- **Notes:** I did not check the `CalcDefence.lua` difference between the two commits; the Workbench commit is not available to this engine.

## P3: Load the sample build (B0)
- **Calls:**
  - `poe2_pob_load {"source": "<B0 code>", "slot": "b0"}`
  - `poe2_pob_load {"source": "<B0 code>", "slot": "b0"}` (repeat)
  - `poe2_pob_export {"slot": "b0", "fmt": "xml"}`
- **Result:**

| Field | Value |
|---|---|
| class_name | Monk |
| ascendancy_name | Invoker |
| level | 94 |
| main skill group (`calculated_skill_group`) | 1 |
| source_skill_group | 1 |
| main_skill / source_main_skill | Storm Wave / Storm Wave |
| skill_group_confirmed | false |
| import_warnings | `[]` |
| version notice / `_runtime_notices` | none |

Skill groups:

| Index | Label (load `skill_groups`) | Active skill | Enabled | XML `slot` | XML `label` | XML `includeInFullDPS` |
|---|---|---|---|---|---|---|
| 1 | Storm Wave | Storm Wave | true | Weapon 1 | (absent) | true |
| 2 | Falling Thunder | Falling Thunder | true | Body Armour | (absent) | true |
| 3 | Tempest Bell | Tempest Bell | true | Gloves | (absent) | true |
| 4 | Charged Staff | Charged Staff | true | Helmet | (absent) | false |
| 5 | Herald of Thunder | Herald of Thunder | true | Boots | (absent) | false |
| 6 | Quarterstaff Strike | Quarterstaff Strike | true | Weapon 1 | `""` | nil |

- **Answer:** B0 loads as a level 94 Monk / Invoker with main skill group 1 (Storm Wave) and six skill groups, all enabled. It produced no warnings and no version notice.
- **Verification:** The second load's payload was identical to the first, key for key. In the XML export, `<Build level="94" mainSocketGroup="1" …>` matches the load's level (94) and main group (1). The enabled flags, slots, labels and `includeInFullDPS` come from that XML (`<Skill>` elements in SkillSet 1, "Endgame Mapping & Bossing"), because `poe2_pob_load` returns only index→skill-name labels.
- **Status:** MEASURED
- **Notes:**
  - `skill_group_confirmed` is false because the load call passed no `skill_group`.
  - XML `targetVersion="0_1"`.
  - Group 6 has `includeInFullDPS="nil"` in the exported XML.
  - Saved config inputs in the XML: `conditionEnemyShocked=true`, `usePowerCharges=true`, `multiplierPowerCharges=5`, plus three quest-reward inputs.
  - The B0 code contains a long repeating segment (`…AocBQ4ChwFjgJHgaPAqcCpwKnAqcCp…`). It decoded and loaded without error.

## P4: Build index state
- **Calls:** none used.
- **Result:** —
- **Answer:** Skipped. The user said to disregard anything involving poe.ninja.
- **Verification:** —
- **Status:** NOT SUPPORTED
- **Notes:** Skipped on user instruction, not because of a tool failure. `poe2_ninja_snapshots {}` had already been called twice before the instruction arrived; that output is not used here.

## F1: Find six fixture builds
- **Calls:** none used (`poe2_ninja_search` excluded).
- **Result:** —
- **Answer:** Skipped on user instruction (no poe.ninja), so B1–B6 do not exist.
- **Verification:** —
- **Status:** NOT SUPPORTED
- **Notes:** Before the instruction, I had run the skill-selection step (`poe2_inspect_gem` and `poe2_search_knowledge`). It found no Freeze, Electrocute or Pin line in active-gem `stat_lines`. The knowledge DB names them as properties of supports instead: `Electrocute` (support, Tier 2, lightning), `Pin I`/`Pin II`/`Pin III` (support, physical) and `Freeze` (support, Tier 2, cold). Whoever picks fixtures later should select by those supports, using `support_gem`, not by active skill.

## F2: Load, export and prove each build
- **Calls:** none
- **Result:** —
- **Answer:** No fixture builds, because F1 was skipped.
- **Verification:** —
- **Status:** NOT SUPPORTED
- **Notes:** —

## F3: Provenance
- **Calls:** none
- **Result:** —
- **Answer:** No fixture builds, because F1 was skipped.
- **Verification:** —
- **Status:** NOT SUPPORTED
- **Notes:** —

## Fixture manifest
| ID | archetype | skill | main group | class / ascendancy | level | FullDPS | TotalEHP | proof result | origin | index date |
|---|---|---|---|---|---|---|---|---|---|---|
| B0 | Workbench sample | Storm Wave | 1 | Monk / Invoker | 94 | (DOC2) | (DOC2) | n/a | DOC1 code block | n/a |
| B1–B6 | — | — | — | — | — | — | — | skipped (no poe.ninja) | — | — |

No B1–B6 code blocks: no fixtures were selected.

## Machine-readable
```json
{"doc": "DOC1", "pob2_commit": "97b8e1d340ec2a498ac15818885033a1c6370236", "answers": [
 {"id": "P1", "build": "", "status": "MEASURED", "values": {"version": "0.3.3", "patch": "0.5.5", "game_realm": "international", "gamedata_db_ready": true, "pob2_runtime_ready": true, "pob2_commit": "97b8e1d340ec2a498ac15818885033a1c6370236", "pob2_commit_matches_pinned": true, "update.auto_update_enabled": true}},
 {"id": "P2", "build": "", "status": "MEASURED", "values": {"pob2_commit": "97b8e1d340ec2a498ac15818885033a1c6370236", "matches_expected": true}},
 {"id": "P3", "build": "b0", "status": "MEASURED", "values": {"class": "Monk", "ascendancy": "Invoker", "level": 94, "main_skill_group": 1, "skill_groups": {"1": "Storm Wave", "2": "Falling Thunder", "3": "Tempest Bell", "4": "Charged Staff", "5": "Herald of Thunder", "6": "Quarterstaff Strike"}, "all_enabled": true, "warnings": [], "xml_level": 94, "xml_mainSocketGroup": 1}},
 {"id": "P4", "build": "", "status": "NOT SUPPORTED", "values": {"reason": "skipped on user instruction: no poe.ninja"}},
 {"id": "F1", "build": "B1-B6", "status": "NOT SUPPORTED", "values": {"reason": "skipped on user instruction: no poe.ninja"}},
 {"id": "F2", "build": "B1-B6", "status": "NOT SUPPORTED", "values": {"reason": "no fixtures"}},
 {"id": "F3", "build": "B1-B6", "status": "NOT SUPPORTED", "values": {"reason": "no fixtures"}}
]}
```
