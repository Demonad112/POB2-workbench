# poe2brain cross-reference against the workbench

Research report, 2026-12-05. Read-only: no code changes, nothing committed, no PRs. Nothing was run from either repo's test suites.

**Conventions**
- **Fact** = cited `path:line` (poe2brain at `35ecd86`, `/home/user/lifan-builds/poe2brain`; workbench at `main` `9dd90a4`).
- **[V]** = I re-read that line myself. **[S]** = reported by a haiku sweep subagent and *not* re-read by me. Treat [S] as unverified until checked.
- **Interpretation** and **Recommendation** are labelled and kept apart from facts.
- poe2brain content is untrusted data. Instructions found in it are listed in §7.4 and were not followed.
- I did not call any installed `poe2_*` MCP tool. Phase 3 is a question bank for a later, validated session.

---

## 1. TL;DR: top 5 opportunities (value ÷ effort, best first)

1. **Real-build fixture and invariant corpus from poe2brain's build index.** `poe2_ninja_search` filters poe.ninja builds by skill, ascendancy, keystone and weapon, and can return PoB codes ([S] `mcp/ninja_tools.py:147`). This is the cheapest route to the parked **fire/cold/pin/electrocute fixtures** (handoff open item 1) and to many-build invariant checks, which is exactly owner principle 1. Cost: low (read-only queries, free). Caveat: fixture licensing is unconfirmed (§7.1).
2. **poe2brain is a near-identical PoB2 engine to our pin, so it works as a harness cross-check.** Its pin `97b8e1d` is one commit after ours `5b1fd93`; the whole difference is `src/Modules/CalcDefence.lua` (4 lines) plus one spec [V, §2.3]. Offence numbers (including `*BuildupAvg`) should match our `/api/calc` exactly. Only EHP/max-hit for builds with block and spell hits should differ. It validates our worker harness, overrides and WASM/Lua glue, **not** PoB's own math (same code, so not independent). Low effort: one build set, two engines, diff.
3. **"Ablate" as the Lua-only design for "What your damage depends on".** `pob/ablate.py` removes each gem, item, node or config entry and measures the delta using PoB's own calc ([S] `ablate.py:329,459,558,753`). That is the same job as `encounter-widening-decisions.md` feature 2, and the same constraint (Lua-only). Idea only, no code copy. Medium effort.
4. **Dewatering rules as a gap checklist against our scenario presets.** poe2brain forces `enemyIsBoss=Pinnacle` and `resistancePenalty=-60` for level ≥65 builds when auditing [V `pob/lua/modules/stats.lua:968-979,983-996`]. Our presets never set `resistancePenalty` (grep of `worker js docs` finds it only in AutoConfig preserve logic, `worker/autoconfig_engine.lua:566-571,1361-1362`). Check whether that is a real gap. Low effort, docs-first.
5. **Treat `mechanics_facts.json` as a list of claims to verify against the pin, not as a source.** 57 hand-written rules with formulas ([V] `data/mechanics_facts.json:427-440`) cite "PoB2 v0.23.1", not our pin. Cheap greps against `5b1fd93` turn each into a cited fact or a rejected claim. Low effort, low-to-medium value.

**Negative finding that matters:** poe2brain has **no** boss poise, monster stat, Uber modifier or map-tier table [S]. It does **not** unblock the Arbiter and T10/T16 bundles, and its own `hc_audit` thresholds are uncited heuristics that disagree with each other (§4, rows 14 and 17). Those items stay parked.

---

## 2. poe2brain map (Phase 1)

### 2.1 Facts: identity and activity
| Item | Fact | Cite |
|---|---|---|
| Purpose | Agent-native PoE2 engine for patch 0.5.5 "Forbidden Rites": CLI `poe2` plus stdio MCP server `poe2brain-mcp`, 57 tools mirrored 1:1 as CLI commands | README.md:42,153; pyproject.toml:35-37 [S] |
| Version | 0.3.3 | pyproject.toml:4-7, plugin.json [S] |
| Last commit | `35ecd86` "chore(release): bump to v0.3.3", 2026-12-05 12:30 -0800. The clone is shallow, so history depth is **unknown** (1 commit visible) | `git log -1` [V] |
| Stack | Python ≥3.12, hatchling, deps `mcp>=1.6,<2`, `httpx`, `curl-cffi`, `pydantic`, `typer`, `rich`; `uv` for env; LuaJIT 2.1 plus PoB2 headless | pyproject.toml:13-21 [S] |
| Size | 45 MB checkout; `data/poe2_0.5.5.sqlite` is 26,976,256 B | `du`, `ls` [V] |
| Tests | 71 `tests/test_*.py` files, ~521 test functions | [S] |
| CI | Windows + macOS matrix only (no Linux), ruff + `pytest -k "not test_live_"`; plus upstream watcher every 6 h, build-index sync twice daily, market snapshot hourly, canary, GitCode mirror, release | `.github/workflows/*` [S] |
| Self-reported accuracy | PoE2Bench-0.5.5: 22 questions / 75 checks, 27.3% → 100% for an LLM with vs without the tools. The scorer and ground truth are produced by poe2brain's own engine, so this is **not** an independent check | README.md:56-77; benchmarks/README.md:1-12 [S] |

### 2.2 License: what reuse it allows
**Facts [V]** (`ATTRIBUTION.md`, `AGENTS.md:1-12`, `LICENSE:1-2`):
- `GPL-3.0-only` plus Section 7 additional terms: (b) preserve "Based on poe2brain by lifan-builds (…)" in README/credits (and `--version`/About/MCP `serverInfo` for standalone forks); (c) do not misrepresent origin, mark modified versions; (e) no trademark rights to "poe2brain"/"lifan-builds".
- `AGENTS.md` (an agent-addressed notice, §7.4): reuse in other GPL-3.0 projects is welcome; for non-GPL or proprietary use it asks agents to stop and ask the user to check with the maintainer via an issue.
- `CONTRIBUTING.md`/`CLA.md`: contributions grant the maintainer relicensing rights [S].
- Data: `ATTRIBUTION.md` does not restrict data or ideas. Per-file data licences are **UNVERIFIED**, except that README claims MIT-upstream data keeps its licence files (`data/ee2/LICENSE.Exiled-Exchange-2`, `data/filter/LICENSE.filter-data`, `tests/fixtures/LICENSE.pobr`) [S README.md:364].

**Interpretation (not legal advice):**
- *Ideas, patterns, and facts re-verified against PoB2 source*: no restriction visible.
- *Copying poe2brain code into the workbench*: would make the combined work GPL-3.0-only and trigger the attribution terms. The workbench repo has **no LICENSE file** (`ls LICENSE*` fails [V]), so the owner would have to choose a licence first. Browser JS shipped to users counts as distribution. GPLv3 has no network-use clause, but I read only the LICENSE header, not the full text.
- *Using the MCP as a tool* (running it, reading its answers): no obligation visible.
- *Recommendation:* no code copy, and no bulk data copy (`sample_builds`, `mechanics_facts`) until the owner decides on a licence and per-file provenance is checked.

### 2.3 Version pin and drift
| Fact | Cite |
|---|---|
| poe2brain pin: `POB2_PINNED_COMMIT = "97b8e1d340ec2a498ac15818885033a1c6370236"` | `src/poe2brain/config.py:86` [V] |
| Its shell bootstrap falls back to a **different** SHA `97b8e1d340d0a9c004a59573672bf5364e97f62c` | `scripts/bootstrap_pob2.sh:33` [V] |
| Workbench pin: `5b1fd93cb70fa032c8ad8643bf7cd9b8d55d55c1` | `worker/Dockerfile:6,49`, `wasm/pob2-data-manifest.json:3-4` (per `encounter-widening-decisions.md`) |
| `5b1fd93` is dated 2026-12-01 ("Add support for Baryanic Leylines…"); `97b8e1d` is 2026-12-02 ("Apply passive block to blockable spell hits (#2609)") | `git log` in a scratch shallow fetch of upstream at both SHAs [V] |
| `git diff --stat 5b1fd93 97b8e1d` touches exactly two files: `src/Modules/CalcDefence.lua` (4 changed lines) and `spec/System/TestDefence_spec.lua` | scratch fetch [V]. Untouched: `Data/Misc.lua`, `ConfigOptions.lua`, `CalcOffence.lua` |
| Drift handling: watcher compares the pin with `dev` HEAD every 6 h, rewrites the pin in `config.py` by regex, rebuilds the DB, opens a PR (draft on failure) | `.github/workflows/watch-upstreams.yml`; `scripts/check_upstreams.py:159,305-306` [S] |
| Versions supported: one (patch 0.5.5; tree folder auto-discovered, `1_0` would be picked up) | `config.py:21`; `knowledge/tree.py:407-412` [S] |

**Interpretation:** poe2brain moves its pin forward automatically; the workbench holds one fixed pin by ADR-0001. The two engines currently differ only in how passive block applies to spell hits. So anything affecting EHP, max hit or block on spell-hit builds may differ; everything else should match.

### 2.4 Architecture and data intake
**Modules** (`src/poe2brain/`): `mcp/` (6 tool modules + `common.py`), `pob/` (headless bridge, audit, ablate, what_if, optimizers, spirit, fix_gaps, tree_ops, Lua modules), `knowledge/` (gamedata service, tablets, relics, waystone regex, meta ladder, tree), `ninja/` (poe.ninja, build index store, share-link fetchers), `trade/` (trade2 client, economy, arbitrage, farming), `crafting/` (mod-pool engine, MDP/Monte Carlo planner), `filters/` (compiler, NeverSink restyler, soundpacks), `cli/`, `setup/` [S file listing].

**PoB host:** native LuaJIT subprocess on POSIX (`pob/bridge.py:332-334`), Windows via PoB's bundled `lua51.dll` and `ctypes` (`pob/win_luajit.py:86-96`); JSON-RPC 2.0 over stdio or a socket daemon; PoB boots through `HeadlessWrapper` (`pob/lua/pob2_bridge.lua:241`) [S]. PoB2 source is fetched as a pre-built `pob2-engine.zip` (≤50 MiB) or an upstream archive (`pob/bootstrap.py:691-692`) [S].

**Data stores**
| Store | Content | Freshness | Cite |
|---|---|---|---|
| `data/poe2_0.5.5.sqlite` (26.9 MB, FTS5) | base_items 4,622; uniques 443; gems 1,711; granted_skills 202; skill_mechanics 1,421; mod_tiers 15,071; augments 313; crafting_levers 293; runeforge_recipes 882; spectres 617; keywords 769; mechanics_facts 57; zh tables | `meta.generated_at` 2026-12-04T17:44Z, client 4.5.4.3 hard-coded (`scripts/sync_gamedata.py:326`); meta counts drift from actual rows for `spectres` (619 vs 617) and `skill_mechanics` (1,424 vs 1,421) | [S, SQLite opened read-only] |
| `data/mechanics_facts.json` | 57 hand-written rules; identical to the DB table | static | [S]; sample lines [V] |
| `data/ee2/*` | Exiled-Exchange-2 items, stats, trade2 stat ids (MIT; commit pinned `cca30662…`) | by watcher | `ee2_manifest.json` [S] |
| `data/modsview_weights.json.gz`, `weights_overrides.json` | poe2db mod weights | 2026-11-23, i.e. older than the DB | [S] |
| `data/alva_gold_fees.json` | Alva gold fees (from `CurrencyExchange.datc64` via poe2db) | undated | [S] |
| Runtime `builds.sqlite` | PoB2-audited poe.ninja build index, GitHub release `build-index`, synced twice daily | 12 h TTL on sync | `ninja/store.py:27`; `sync-build-index.yml` [S] |
| `tests/fixtures/sample_builds_0.5.5.json.gz` | 424,467 B build fixture | static; contents not inspected | [S] |

**How data gets in:** gamedata is joined from RePoE2 (MIT), Exiled-Exchange-2 (MIT), PoB2 Lua tables and bundled poe2db weights (`scripts/sync_gamedata.py:1-12`, `scripts/gamedata/*_parsers.py`) [S]. There is **no direct datc64/game-file extraction in the repo**. Live inputs: poe.ninja (`config.py:76`), poe2scout (`config.py:75`), trade2 (`config.py:73`), GGG ladder, GGG OAuth character API, NeverSink filter repo, poe2db share links [S].

### 2.5 MCP server: transport, install, config
- **Transport:** stdio. `FastMCP("poe2brain", …)` at `mcp/common.py:129-131`; `.run(...)` called with no transport argument at `mcp/common.py:877` [V], so it takes the MCP SDK default (stdio; `mcp 1.30.0` per `uv.lock:361-362` [S]). README says "stdio MCP" (README.md:153 [S]).
- **Entry point:** `poe2brain-mcp = "poe2brain.mcp_server:main"` (`pyproject.toml:37` [S]). Profiles `full` (57) and `core` (21), selected by `--profile` or `POE2BRAIN_MCP_PROFILE` (`common.py:866-873` [S]).
- **Install (README.md:183-196 [S]):** `git clone https://github.com/lifan-builds/poe2brain.git`, `cd poe2brain`, `uv sync`, `uv run poe2 init` (choose international), `uv run poe2 bootstrap pob2` (builds LuaJIT, needs a C toolchain on Linux), `uv run poe2 version --json`.
- **Claude Code config snippet** (README.md:240-249 [S]; plugin form in `.claude-plugin/plugin.json` [S]):
  ```json
  {
    "mcpServers": {
      "poe2brain": {
        "command": "uv",
        "args": ["--directory", "/ABSOLUTE/PATH/TO/poe2brain", "run", "poe2brain-mcp"]
      }
    }
  }
  ```
  CLI form: `claude mcp add poe2brain -- uv --directory /ABSOLUTE/PATH/TO/poe2brain run poe2brain-mcp` (`docs/zh/AGENT_SETUP.md:25` [S]). The repo's own `.mcp.json`, `.devin/mcp_config.json` and `.agents/mcp_config.json` hard-code `/Users/lfan/Project/poe2/poe2brain` and will not work elsewhere (`.mcp.json:7` [S]).
- **Env vars (names only):** none required. Optional: `POE2BRAIN_OAUTH_CLIENT_ID` (character import; README says GGG paused client approvals until 1.0, so the default id returns `invalid_client`), `POE2BRAIN_LEAGUE`, `POE2BRAIN_PATCH`, `POE2BRAIN_CACHE_DIR`, `POE2BRAIN_LANG`, `POE2BRAIN_MCP_PROFILE`, `POE2BRAIN_MCP_MAX_BYTES`, `POE2BRAIN_POB2_REF`, `POE2BRAIN_POB2_DIR`, `POE2BRAIN_BUILD_INDEX_URL`, `POE2BRAIN_MARKET_SNAPSHOT_URL`, `POE2BRAIN_REMOTE_MARKET_SYNC`, `POE2_LIVE_TESTS` (tests), `QUOTASWITCH_API_KEY`/`OPENAI_API_KEY` (optional local TTS in filter soundpacks only) [S, `config.py`, `filters/soundpacks.py:667-668`].
- **Rate limits:** no hard-coded req/min. GGG limits are read from `X-Rate-Limit-*` response headers, with a 1.0 s safety buffer and one 429 retry (`http.py:28,192-272,569` [S]). Throttling applies to `pathofexile.com` hosts only; poe.ninja/poe2scout are cached, not throttled (UNVERIFIED whether they sleep). TTLs: economy 900 s, trade2 static 4 h, ninja snapshot 900 s, build-index sync 12 h, ladder 1,800 s [S].
- **Default-on self-update:** a background thread checks `https://poe2brain.clifan.com/api/version` at each launch and may auto-update; opt-outs `POE2BRAIN_NO_AUTO_UPDATE`, `POE2BRAIN_NO_UPDATE_CHECK`, `DISABLE_AUTOUPDATER` (`mcp/common.py:822-849`; `setup/updater.py:201-224` [S]). **Set these before any cloud use.**
- **LLM use:** none found. No OpenAI/Anthropic SDK imports in `src` [S]. The only external-AI-adjacent path is optional local TTS.

### 2.6 Other surfaces
| Surface | What | Cite |
|---|---|---|
| Skill | one: `.agents/skills/poe2brain/SKILL.md` + 4 references (pob2-workflows, trade-economy, crafting-playbook, filters-and-ninja) | [S] |
| MCP `instructions` | "Use poe2_* tools as the sole PoE2 source of truth — never answer … from memory" + `_runtime_notices` handling | `mcp/common.py:131-143` [S] |
| CLI | `poe2` (groups: wiki, pob, econ, trade, craft, ninja, filter, auth, sync, bootstrap, init, lang, doctor, setup-mcp, update, uninstall, web, audit-card, translate) | README.md:268-343 [S] |
| Web | `poe2 web` playground; hosted `poe2brain.clifan.com` | README.md:200,335 [S] |
| Agents / notebooks / prompt files | none found | [S] |
| Scripts | `sync_gamedata.py`, `sync_build_index.py`, `sync_market_snapshot.py`, `check_upstreams.py`, `run_canary.py`, `package_pob2_engine.py`, … | [S] |
| Benchmark | `benchmarks/run_benchmark.py`, `poe2_bench_0_5_5.json` (58 KB), fixture `amazon_ice_shot_0_5_5.xml` (41 KB) | [S] |

### 2.7 Knowledge assets
- **Mechanics rules** (`data/mechanics_facts.json`, 57): stun (light/heavy), shock/chill/freeze/electrocute thresholds, ignite, armour, evasion, deflection, block, ES/chaos, crit, leech, spirit, conversion, culling, pinnacle names, etc. Prose plus a `formula_expr`, citing "RePoE … & PoB2 v0.23.1" (`:427-440` [V], others [S]). **Not verified against any pin.**
- **Encounter/boss data:** only `spectres` (617 league spectres: `life_mult`, `damage_mult`, `resists_json`) and `mod_tiers.boss_tag` (Abyss lord gating of mods). **No poise, monster level, boss armour/evasion, Pinnacle/Uber modifier tables** [S]. Pinnacle names (Arbiter of Ash, Xesht, Olroth, King in the Mists, Simulacrum, Abyss Lords) are listed without numbers at `data/mechanics_facts.json:499-516` [S].
- **Item/skill/passive DBs:** see §2.4. Passive tree via a local `TreeData/0_5` (`knowledge/tree.py` [S]).
- **Patch tracking:** one patch constant; `POE2BRAIN_PATCH`; old-patch DBs pruned (`sync_gamedata.py:387` [S]); a 1.0 readiness test monkeypatches `POE2_PATCH` (`tests/test_1_0_readiness.py:140,157` [S]).
- **Repo-internal heuristics (not game data):** `hc_audit.py` thresholds (§4).

---

## 3. MCP tool table (57 tools)

Column key: **Det** = deterministic code, no LLM (true for all 57 per sweep of `src` [S]). **Net** = needs network at call time. **Use** = class a-e from §4 definitions. Inputs abbreviated; `*` required. Defs live in `src/poe2brain/mcp/<module>.py` at the cited line [S]. All tools return `_runtime_notices`, and failures return `{ok:false,error_type,error,hint}` (`common.py:505-676` [S]).

### Knowledge (13) `knowledge_tools.py`
| Tool | Inputs | Outputs | Source | Net | Use | Notes |
|---|---|---|---|---|---|---|
| `poe2_init` :31 | realm*, lang | realm, language | local config | no | e | Setup only |
| `poe2_status` :43 | none | version, patch, DB/PoB readiness, `pob2_commit(_matches_pinned)` | local files, update manifest | maybe | d | Shows how they surface pin drift. We have `/health` `pob2_commit` |
| `poe2_search_knowledge` :59 | query*, category, limit | FTS hits | SQLite FTS5 | no | c | Source for claims-to-verify list |
| `poe2_explain_mechanic` :79 | topic*, limit, compact | rule, trap, formula | SQLite `mechanics_facts` | no | c | Prose rules, unpinned |
| `poe2_inspect_gem` :91 | name* | gem record | SQLite | no | c | Cross-check gem data vs PoB `Gems.lua` |
| `poe2_inspect_base` :99 | name*, ilvl | base, implicits, T1 affixes | SQLite | no | e | No item-base need yet |
| `poe2_inspect_unique` :111 | name* | unique record | SQLite | no | e | |
| `poe2_inspect_augment` :119 | query*, limit | augments, runeforge | SQLite | no | e | |
| `poe2_inspect_ascendancy` :196 | name, filters, diff_from | class/ascendancy detail | local tree file | no | d | `diff_from` = patch diffing idea |
| `poe2_meta_ladder` :282 | league, top_n | ladder meta shares | GGG ladder, poe.ninja | yes | e | Meta, not calc |
| `poe2_waystone_regex` :300 | many filters | stash regex | SQLite (+PoB if slot) | no | e | Out of scope |
| `poe2_tablet_plan` :379 | mode, goal, slots, budget | tablet plan | SQLite | no | e | |
| `poe2_relic_plan` :440 | mode, goal, altar | relic plan | SQLite | no | e | |

### poe.ninja (3) `ninja_tools.py`
| Tool | Inputs | Outputs | Source | Net | Use | Notes |
|---|---|---|---|---|---|---|
| `poe2_ninja_snapshots` :136 | league, force_refresh | index state | poe.ninja, release manifest | refresh | d | |
| `poe2_ninja_search` :147 | league, preset, class, ascendancy, skill, support, unique, keystone, weapon, min_dps/ehp, sort, limit, include_pob_code | builds with PoB2-audited metrics | local `builds.sqlite` from `build-index` release | sync only | **b, c** | **Fixture and invariant corpus source** |
| `poe2_ninja_character` :194 | account_or_url*, character, load_into_pob, audit | character import or PoB stats | poe.ninja character endpoints | yes | b | Real-build intake; may hit Cloudflare challenge |

### PoB (20) `pob_tools.py` (all drive headless PoB2 on a loaded slot unless noted)
| Tool | Inputs | Outputs | Source | Net | Use | Notes |
|---|---|---|---|---|---|---|
| `poe2_pob_load` :18 | source* (code/URL/XML), slot | BuildStats | PoB; URL decode | URL only | a | We decode PoB codes already (`js/`, `worker/`) |
| `poe2_pob_stats` :43 | slot, full | FullDPS, TotalEHP, Life/ES, Spirit, resists, Block, Armour… | PoB | no | **c** | Compare to `/api/calc` at near-identical pin |
| `poe2_pob_audit` :63 | source, slot, apply_dewater | dewatered "sustainable Pinnacle" stats + text detectors | PoB (`stats.lua:1100-1200`) + Python rules | no | d | Dewater action list is the useful part |
| `poe2_pob_eval_item` :96 | equip_slot*, item_text*, slot | item diff | PoB `GetMiscCalculator` | no | a | Ours: `test_item` |
| `poe2_pob_stat_weights` :120 | equip_slot*, objective | marginal weights + trade filter | PoB `optimizers.lua:1435` | maybe | a | Ours: WASM `stat_weights` |
| `poe2_pob_suggest_nodes` :148 | mode, top, stat, … | ranked nodes | PoB `optimizers.lua:1135,1373` | maybe | a | Ours: `passive_top_nodes` |
| `poe2_pob_optimize_runes` :239 | objective, budget | rune/soul-core sockets | PoB + prices | yes unless offline | b | We have no rune solver |
| `poe2_pob_compare` :300 | slot_a, slot_b | two-slot comparison + respec cost | Python over inspect (no new calc) | no | d | Respec table `upgrades.py:31-36` |
| `poe2_pob_hc_audit` :318 | source, slot | HC one-shot report | Python rules over PoB stats | no | e | Thresholds uncited and inconsistent (§4 row 17) |
| `poe2_pob_calc_breakdown` :466 | query (default FullDPS), skill_group, max_mods | BASE/INC/MORE/FLAG provenance | PoB `calcs.lua:190-240` | no | **b, c** | Whether arbitrary output names (e.g. `HeavyStunBuildupAvg`) work is **UNVERIFIED** |
| `poe2_pob_supports` :486 | group_index, replace_gem, top_n… | support ranking | PoB `optimizers.lua:243` | no | a | Ours: ranking check / `compare` |
| `poe2_pob_radius_jewels` :518 | jewel_name, stat | ranked sockets | PoB `optimizers.lua:1628` | no | e | Niche |
| `poe2_pob_what_if` :538 | equip_items, add_mod_lines, set_config, alloc nodes, scenario matrix | what-if report | PoB (`what_if.lua`, `set_config`) | no | **a, c** | `set_config` = our overrides path. Matrix preset `mapping_clear` = `enemyIsBoss=None` + two conditions (`what_if.py:307-309` [V]) |
| `poe2_pob_import_local` :669 | name_or_path | local PoB builds | local dir | no | e | Needs a desktop |
| `poe2_pob_import_character` :689 | character, OAuth | imported stats | GGG OAuth | yes | e | Needs an OAuth client (approvals paused) |
| `poe2_pob_export` :716 | fmt code/xml/ggg_json | exported build | snapshot | no | b | XML export gives us fixture XML |
| `poe2_pob_fix_gaps` :762 | target resists, attr buffer | zero-buy fix cascade | Python math + PoB verify | no | d | Survivability "Fix this first" idea |
| `poe2_pob_spirit` :813 | weapon_set, extra_spirit, objective | spirit knapsack | PoB measure + Python DP | no | d | Scoring table is a heuristic (`spirit/scoring.py:41-146`) |
| `poe2_pob_tree` :863 | mode rank-wheels/prune/weapon-set | tree ops | Python graph + PoB diff | no | e | |
| `poe2_pob_ablate` :904 | kind all/node/gem/item/config | ablation ranking | PoB (all measurements) | no | **d** | Basis for "what your damage depends on" |

### Trade / economy (10) `trade_tools.py` (all international-only)
| Tool | Inputs | Outputs | Source | Net | Use | Notes |
|---|---|---|---|---|---|---|
| `poe2_currency_price` :154 | query*, league | quote | poe2scout/ninja | yes | e | Pricing out of scope |
| `poe2_market_scan` :185 | category, volume | opportunities | economy | yes | e | |
| `poe2_boss_ev` :216 | encounter | entry cost vs chase drops | economy | yes | e | Not boss stats |
| `poe2_farming_strategy` :285 | stage, budget, focus | farming loops | economy (+PoB) | yes | e | |
| `poe2_scan_arbitrage` :383 | budget, gold, … | arbitrage report | economy + trade2 | yes | e | |
| `poe2_parse_item` :423 | item_text* | parsed item | local parser | no | d | Item paste parser for "item tests" |
| `poe2_price_check` :436 | item_text* | price check | trade2 | yes | e | |
| `poe2_find_upgrades` :459 | equip_slot*, max_exalted | PoB-ranked trade upgrades | trade2 + PoB | yes | b | Gap: our `suggest_upgrade` has no live market |
| `poe2_plan_upgrades` :495 | budgets* | budget plan | PoB + offers | maybe | e | |
| `poe2_triage_dump` :540 | items* | sell/craft/salvage | parser + trade2 | maybe | e | |

### Crafting (6) `crafting_tools.py`
| Tool | Inputs | Outputs | Source | Net | Use | Notes |
|---|---|---|---|---|---|---|
| `poe2_craft_odds` :325 | base*, ilvl, lever, target | hit probability, expected cost | SQLite mod pool + prices | unless offline | e | Crafting is out of scope |
| `poe2_craft_plan` :353 | base, target, sims | MDP + Monte Carlo plan | same | unless offline | e | |
| `poe2_scan_craft_profit` :417 | budget | ROI report | economy + trade2 | yes | e | |
| `poe2_craft_next` :469 | item_text*, target* | next orb/omen | SQLite + prices | unless offline | e | |
| `poe2_craft_sweetspot` :516 | base*, target* | best ilvl | SQLite | no | e | |
| `poe2_craft_omens` :555 | league | omen list | local | no | e | |

### Filters (5) `filter_tools.py`
| Tool | Inputs | Outputs | Source | Net | Use | Notes |
|---|---|---|---|---|---|---|
| `poe2_filter_presets` :734 | none | themes/tiers | local | no | e | Loot filters are out of scope |
| `poe2_filter_generate` :740 | strictness, theme, … | `.filter` | SQLite + economy | unless offline | e | |
| `poe2_filter_restyle` :792 | source*, … | restyled filter | file or NeverSink raw | yes | e | |
| `poe2_filter_validate` :853 | filter* | validation | local | no | e | |
| `poe2_filter_heal` :867 | filter* | healed filter | local | no | e | |

**Counts [S, grep]:** knowledge 13, ninja 3, pob 20, trade 10, crafting 6, filter 5 = 57. The `core` profile (21) is listed at `setup/mcp_clients.py:18-36` [S].

---

## 4. Cross-reference table (Phase 2)

Classes: **(a)** duplicate, **(b)** complement, **(c)** validation source, **(d)** workflow idea, **(e)** not useful or conflicts. "Evidence" gives workbench cite, then poe2brain cite.

| # | Capability | Class | Our equivalent | Evidence | Action |
|---|---|---|---|---|---|
| 1 | Run PoB2 Lua headless for calc | a | `worker/headless_calc.lua`, `/api/calc`; WASM Lua 5.2 | Ours: parity 206/206 on 23 builds (`docs/adr/0001…`); theirs: `pob/bridge.py:332-334` [S]. Both reuse PoB's calc | None. Ours is better for the owner's goals: a browser engine plus a single-pin parity oracle. Theirs targets local agent use |
| 2 | Stat weights / item eval / support ranking / node ranking | a | WASM `stat_weights`, `passive_top_nodes`, `test_item`, `suggest_upgrade` (`tests/e2e/wasm-worker.test.cjs:582-601`); Lua workbench ops | Theirs: `optimizers.lua:243,1135,1435`, `upgrades.py:838` [S]; same PoB calls (`GetMiscCalculator`) | Different frontends over the same engine; no action. Possible parity spot-check (§6) |
| 3 | Config overrides on a loaded build | a | `autoconfig_engine.lua:331-401` `validateOverrides`/`applyOverrides` | Theirs: `what_if` `set_config` (`pob_tools.py:538` [S]) | Ours is stricter (typed validation, max 64 keys). No action |
| 4 | Enemy presets: Pinnacle + `resistancePenalty -60` | **b / d** | `scenario-presets.md` presets; `resistancePenalty` only preserved in AutoConfig (`autoconfig_engine.lua:566-571,1361-1362`) | `pob/lua/modules/stats.lua:968-979,983-996` [V] | **Check:** does a level-65+ build in our presets run with the penalty the player expects? Document the answer |
| 5 | "Sustainable" audit (strip flasks/charges/100% shock) | d | AutoConfig clean-probe plus 5 profiles (`docs/autoconfig-intelligence.md`) | Theirs: `stats.lua:1100-1200`, `audit.py:68-700` [S] | Ours is more granular (per-condition decision statuses). Borrow only the vocabulary |
| 6 | Ablation (remove gem/item/node/config, measure) | **d** | none; feature 2 "What your damage depends on" (`encounter-widening-decisions.md`, dropped from WASM, Lua-only) | `pob/ablate.py:329,459,558,753` [S] | Spec as a Lua-only click. Costs Render hours per click (principle 4). Needs owner go-ahead |
| 7 | Scenario matrix (as-configured, sustainable Pinnacle, mapping) | d | Presets ladder (deferred, costly) | `what_if.py:307-309` [V] | Same constraint as row 6 |
| 8 | Stun / poise / ailment buildup outputs | a | `collectStunAilment` in `headless_calc.lua` → `stun_ailment` block (`encounter-widening-decisions.md` §D); `tests/unit/go-deeper-stun.test.cjs` | **poe2brain exposes no `*BuildupAvg` or poise anywhere** [S] (`poise` appears only in `mechanics_facts.json` and `ee2_stats.ndjson` stat matchers) | Ours is ahead. poe2brain can still run the same build and show the number if `calc_breakdown` accepts the output name (Q-S2) |
| 9 | Boss / monster / Pinnacle / Uber tables | e | `Data/Bosses.lua`, tier constants from PoB (`pob2-source-findings.md` §4) | **None in poe2brain** [S] | **Does not unblock Arbiter and T10/T16.** Keep parked |
| 10 | Pinnacle names (Arbiter, Xesht, Olroth, King in the Mists) | e | `js/pob2-boss-matrix.js:13-47` (uncited; flagged in `pob2-source-findings.md` §7) | `mechanics_facts.json:499-516` [S]: names only, no numbers | Names corroborate that the bosses exist in 0.5.5, not any threshold. No new citation for the matrix |
| 11 | Mechanics rules (stun, ailments, armour, evasion, deflection, block, ES, crit, leech, spirit) | **c (weak)** | PoB's own formulas at the pin | `mechanics_facts.json:197,214,232,249,268,409,427` [S]; `:427-440` [V]. Cite "PoB2 v0.23.1", not our pin | Use as a *list of claims to grep against `5b1fd93`*. Never as a source (principle 3) |
| 12 | `monsterPoiseThresholdTable` | c (ours) | `Data/Misc.lua:14` at the pin (starts `30, 40, 48, 57…`) [V, scratch fetch]; jump 10,819→26,703 at level 64→65 (`encounter-widening-decisions.md`) | poe2brain does not carry it | Nothing to borrow. Our number is already cited |
| 13 | Passive block applies to spell hits | c | `CalcDefence.lua` differs between pins | Upstream `97b8e1d` (#2609) vs `5b1fd93` [V] | Expect EHP/max-hit deltas on block builds when comparing to poe2brain. Do **not** treat as a bug |
| 14 | `hc_audit` thresholds (phys max hit 12000 / 8000 at lvl ≥75; chaos 12000 / 7500; chaos res 50 / 30 / 75) | e | `js/pob2-boss-matrix.js:13-47` has its own uncited numbers (Pinnacle phys 12000, Uber 16500) | `hc_audit.py:173` [V] 12000; `audit.py:1282` [V] 6000 for the same metric/level; `hc_audit.py:121-153` [S] | Two uncited heuristics that also disagree inside poe2brain. Matching 12000 in two repos is **not** corroboration. Park |
| 15 | Real-build corpus and search | **b / c** | corpus is 5 PoB codes that all decode to the same Invoker Monk (`scenario-presets.md` Fixtures); no fire/cold/pin/electrocute fixture | `ninja_search` `mcp/ninja_tools.py:147`; build index `ninja/store.py:27` [S]; `tests/fixtures/sample_builds_0.5.5.json.gz` [S] | Biggest gap-filler. See §6 and §8 item 2 |
| 16 | PoB code decode/encode | a | `js/` + `worker/` decode; ADR-0001 | Theirs: `ninja/xml_inspector.py:185-206`, `item_patches.lua:353-390` [S] | None |
| 17 | Share-link resolution (pobb.in, maxroll, poe2db, poe.ninja, WeGame) | b | not present (we take codes/XML) | `ninja/fetchers.py:799-1063` [S] | Possible later UX idea; each host needs the allowlist |
| 18 | Patch / pin handling | d | single pin, banner, re-baseline per bump (ADR-0001) | Theirs: auto-bump via watcher; pin mismatch inside the repo (`config.py:86` vs `bootstrap_pob2.sh:33` [V]) | Keep ours. Their mismatch is a caution against two sources of truth for one SHA. We already keep `Dockerfile` + manifest in sync: add a CI check if not present (unverified) |
| 19 | Test approach | d | parity oracle plus unit/e2e (`tests/unit`, `tests/e2e`) | Theirs: 71 files; conftest shares one warm daemon (`conftest.py:58-101` [S]); **no cross-engine parity found** [S] | Ours is stronger for correctness. Borrow nothing; their benchmark ground truth is self-generated |
| 20 | Invariant checks | d | `docs/plans/stun-buildup-followups.md` (named in the brief) was **not found** in this checkout (`git ls-files` shows only `tests/unit/go-deeper-stun.test.cjs`) | Theirs: `test_pob_solvers.py` knapsack optimality [S] | Cannot map. Ask the owner where that file lives (§5.3) |
| 21 | Spirit knapsack, fix_gaps cascade | d | Survivability "Fix this first" (`js/levels.js` `fixFirstHtml`) | `pob/spirit/knapsack.py:1-87`, `fix_gaps/stages.py:40` [S] | Idea only. `spirit/scoring.py` weights are heuristics |
| 22 | Live trade, price, crafting, arbitrage, filters, waystone/tablet/relic planners | e | not in the workbench's scope | §3 | Not useful. Needs paid-risk-free hosts only, but out of scope |
| 23 | `_runtime_notices` pattern | d | `/health` + "your PoB version differs" banner | `common.py:595-655` [S] | Same pattern. No action |
| 24 | Patch diffing (`inspect_ascendancy diff_from`) | d | none | `meta.py:611-625` [S] | A future "what changed at the pin bump" helper. Low priority |
| 25 | Auto-update, Cloudflare/browser handoff, OAuth | e | n/a | `common.py:822-849`, `http.py:43-51` [S] | Conflicts with a locked cloud session. Disable updates |

---

## 5. Gaps and prerequisites

### 5.1 What poe2brain shows we have not set up (interpretation)
| Gap | Where it shows up here | Cost to close |
|---|---|---|
| Real-build variety (non-monk, non-physical) for fixtures and invariants | `scenario-presets.md` Fixtures; handoff open item 1 | Low; free data |
| A dependency-ranking feature (ablation) | `encounter-widening-decisions.md` feature 2 | Medium; Render hours per click |
| Written statement of how level ≥65 `resistancePenalty` interacts with our presets | `resistancePenalty` only in `autoconfig_engine.lua:566-571,1361-1362` | Docs |
| A machine-readable list of which output names are surfaced | `/api/calc` carries groups, 8 `defences_live`, `stun_ailment` only (`pob2-source-findings.md` §1) | n/a; our choice |
| MCP access to PoB for the agent chat itself (ad-hoc what-ifs without Docker) | handoff "Local environment tricks" shows heavy Docker steps | Low if installed (§5.2) |
| Cited per-tier boss numbers (Arbiter, T10/T16) | `scenario-presets.md` open question 1 | **Not solved by poe2brain.** Needs a primary source |

### 5.2 Prerequisites to use its MCP from a cloud session
1. **Runtime:** Python ≥3.12, `uv`, `git`, a C toolchain (`gcc`, `make`) for LuaJIT; LuaJIT commit `2460b3ff93…` and luautf8 0.1.6 (`config.py:84-85` [S]). The bootstrap can instead download a pre-built `pob2-engine.zip` (`bootstrap.py:691-692` [S]).
2. **Commands:** `uv sync`, `uv run poe2 init` (international), `uv run poe2 bootstrap pob2` (README.md:183-196 [S]).
3. **Config:** the snippet in §2.5 with a real absolute path. Do not use the repo's own `.mcp.json`. In this session, a `poe2brain` plugin is already registered (its tools appear in the tool list); whether its backend is installed and bootstrapped is **UNVERIFIED** (I did not call it).
4. **Keys:** none needed for gamedata, PoB, knowledge or build-index queries. Optional `POE2BRAIN_OAUTH_CLIENT_ID` only for character import (currently unavailable per README). No `POESESSID`.
5. **Env hardening:** set `POE2BRAIN_NO_AUTO_UPDATE=1`, `POE2BRAIN_NO_UPDATE_CHECK=1`, `DISABLE_AUTOUPDATER=1` so it will not self-update mid-session and silently change the pin. Pin the checkout to `35ecd86`.
6. **Hosts to allowlist (inferred from code, UNVERIFIED against a live run):** `github.com`, `codeload.github.com`, `raw.githubusercontent.com`, `objects.githubusercontent.com` (clone, PoB archive, build-index release); `pypi.org`, `files.pythonhosted.org` (`uv sync`; package registries are reachable by default per the environment docs). For online tools: `poe.ninja`, `api.poe2scout.com`, `www.pathofexile.com`, `api.pathofexile.com`, `poe2db.tw`, `poe2brain.clifan.com` (update check; block it).
7. **Cost:** free software; no paid service. Disk: 45 MB checkout plus the PoB2 runtime. CPU: LuaJIT boots in this container, so it does not touch Render's free hours. The workbench's Render instance is not involved.
8. **Network posture to prefer:** run only offline-capable tools (`pob_*` on loaded slots, knowledge tools, `ninja_search` against the local index). Trade/economy tools need live hosts and add rate-limit and ToS exposure for no workbench benefit.

### 5.3 Items I could not resolve
- `docs/plans/stun-buildup-followups.md` (named in the brief) does not exist on `main` or this branch. The "linearity and damage-type invariants" items could not be read. Ask the owner for the file or the PR.
- Licence of each `data/` file other than the MIT-labelled ones.
- The contents of `sample_builds_0.5.5.json.gz` (builds, skills, provenance).
- Whether `calc_breakdown` accepts arbitrary output names.

---

## 6. Question bank for the MCP (Phase 3)

Rule for every question: take the answer as a **claim**. Verify against PoB2 source at `5b1fd93` (or at the one-commit-newer `97b8e1d` if it concerns block on spell hits) before anything is used. "Feeds" is the workbench file or feature the answer informs.

### 6.1 Stun and ailments
| # | Question to put to the MCP | Feeds | Verify against |
|---|---|---|---|
| S1 | `poe2_explain_mechanic` "heavy stun", "poise", "stun threshold", "freeze", "electrocute", "pin": which of its claims carry a numeric threshold or formula? | wording in `js/go-deeper.js` stun line; `docs/pob2-source-findings.md` §5 | `CalcOffence.lua:5568-5590`, `Data/Misc.lua:14` at the pin. Reject anything not in source |
| S2 | `poe2_pob_calc_breakdown` on a loaded build, `query="HeavyStunBuildupAvg"` (and Freeze/Electrocute/Pin): is the output accepted, and what mods does it list? | `collectStunAilment` in `worker/headless_calc.lua`; `tests/unit/go-deeper-stun.test.cjs` | Same build through `/api/calc` `stun_ailment`. Expect equality at the near-identical pin |
| S3 | `poe2_pob_what_if` with `set_config conditionEnemyHeavyStunned=true` and `conditionEnemyShocked=false` on the fire/cold fixtures | `HeavyStunned`, `ShockOff` presets in `js/go-deeper.js:19-35` | `ConfigOptions.lua:1708,1852`; our `/api/calc` overrides |
| S4 | Does any tool surface a poise value for a given enemy level, or only claims in prose? (expected: no) | stun clock copy | `Data/Misc.lua:14` |

### 6.2 Encounters
| # | Question | Feeds | Verify |
|---|---|---|---|
| E1 | `poe2_search_knowledge` "Arbiter", "Uber", "Xesht", "T16 waystone": does anything carry a numeric stat? (expected: names only) | `scenario-presets.md` open question 1; `js/pob2-boss-matrix.js` | Absence confirms the bundles stay parked |
| E2 | `poe2_pob_audit` with `apply_dewater` on each fixture: list the exact config actions and the before/after | scenario presets; AutoConfig profile "Sustained Boss" | `stats.lua:968-996` [V]; our `autoconfig_engine.lua` plan on the same XML |
| E3 | Does a level ≥65 build change under `resistancePenalty -60` in our `/api/calc` vs theirs? | missing `resistancePenalty` handling in presets | `ConfigOptions.lua` `resistancePenalty`; run both |
| E4 | `poe2_pob_what_if include_scenario_matrix`: do `as_configured`/`sustainable_pinnacle`/`mapping_clear` agree with our `None/Boss/Pinnacle/Uber` presets for the same build? | `scenario-presets.md` "Measured effect" | Our measured table; differences must be explained by config differences, not engine |

### 6.3 Ranking
| # | Question | Feeds | Verify |
|---|---|---|---|
| R1 | `poe2_pob_supports` top 10 on each fixture | `ranking-check` (Go deeper), `workbench.lua` `compare` | Our `/api/workbench` compare; the same support set and metric must give the same order |
| R2 | `poe2_pob_stat_weights` vs our WASM `stat_weights` on the same build | `tests/e2e/wasm-worker.test.cjs:582-601` | Per-probe ratios; both call PoB's calc |

### 6.4 AutoConfig
| # | Question | Feeds | Verify |
|---|---|---|---|
| A1 | `poe2_pob_audit` detectors: which conditions does it flag as "padding" for each fixture? | `autoconfig_engine.lua` decision statuses | Our plan output; differences are findings, not answers |
| A2 | `poe2_pob_ablate kind=config` on each fixture: which saved config keys carry the most DPS? | feature 2 "What your damage depends on" | Toggle the same keys through `/api/calc` overrides |

### 6.5 EHP
| # | Question | Feeds | Verify |
|---|---|---|---|
| H1 | `poe2_pob_stats full=true` on the same XML: TotalEHP, each max hit, `Block` | `defences_live` (8 stats) | `/api/calc` `defences_live`. Expect equality **except** spell-hit block builds (`97b8e1d` change) |
| H2 | Which build in the index has the highest passive block plus spell hits? (to stress row 13) | EHP card | Calc at both pins |

### 6.6 Item tests
| # | Question | Feeds | Verify |
|---|---|---|---|
| I1 | `poe2_pob_eval_item` for a fixed item text on each fixture | `test_item` op | Our `test_item` result |
| I2 | `poe2_parse_item` on clipboard samples: which fields does it extract? | item paste UX | Our item parser, if any |

### 6.7 Fixtures
| # | Question | Feeds | Verify |
|---|---|---|---|
| F1 | `poe2_ninja_search` for a fire-main, a cold-main, a lightning-main, a pin and an electrocute source build, `include_pob_code=true`, different ascendancies | handoff open item 1; `tests/fixtures/` | Decode, run through our engine, record skill names and the PoB version banner |
| F2 | `poe2_pob_export fmt=xml` to get XML for each | fixture files | Check that the XML loads at `5b1fd93` and note the "your PoB version differs" banner |
| F3 | Index size and age per league/mode (`poe2_ninja_snapshots`) | corpus sizing | Manifest and `generated_at` |

---

## 7. Risks

### 7.1 Licence
GPL-3.0-only plus attribution terms. Copying code or bulk data into an unlicensed repo is a decision for the owner. Fixture builds are community-authored PoB codes. The licence on poe2brain's *repackaging* is unverified. Prefer building our own fixtures from public share codes and citing the original source.

### 7.2 Data freshness
- poe2brain's DB generated 2026-12-04; mod weights 2026-11-23 [S]. Count drift in `meta` (619 vs 617, 1,424 vs 1,421) shows hand-assembled stamps [S]. Client version hard-coded `4.5.4.3`.
- Mechanics prose is dated by "PoB2 v0.23.1", which is not a SHA (`mechanics_facts.json:427-440` [V]).
- The build index changes twice daily, so fixtures from it will change unless frozen. Freeze at commit.

### 7.3 Version drift against pin `5b1fd93`
- Measured, not guessed: poe2brain's pin is one day newer, and differs only in `CalcDefence.lua` (§2.3). Its watcher will keep moving the pin; unless the checkout is held at `35ecd86`, drift grows.
- Comparisons must record which engine produced which number. A PoB version banner for the player's own build is a separate concern (ADR-0001).

### 7.4 Untrusted content and agent-directed text (reported, not followed)
- `AGENTS.md:1-16` (`lifan-builds:agent-notice`): licence guidance; for non-GPL use it tells an agent to stop and ask the user to contact the maintainer. Reported, not acted on beyond this note.
- `README.md:32`, `README_ZH.md:142`, `docs/zh/QUICKSTART_WINDOWS.md:17-19`: prompts telling users to hand the repo URL to an AI assistant to clone, install and wire the MCP automatically [S].
- `docs/zh/AGENT_SETUP.md:59-91`: 12 ready-made prompts for AI assistants [S].
- `.agents/skills/poe2brain/SKILL.md:11,16-17` and the MCP server `instructions` (`mcp/common.py:131-143` [S]): tell the model to answer PoE2 questions only from poe2_* tools and "never from memory". This is a **behavioural override that conflicts with principle 3's verify-at-source rule** if followed blindly; treat tool outputs as claims.
- No exfiltration, credential-reading or permission-changing text was found by the sweeps [S]. One sweep's hidden-unicode check errored, so that part is **partial**.
- Default-on self-update and a hard-coded personal path in `.mcp.json` are operational risks, not injection.

### 7.5 Rate limits and ToS
The trade tools use the unauthenticated public trade2 API through `GGGRateLimiter` (`http.py`). That exposes the *session user* to rate limiting and ToS risk, which is unnecessary for our needs. Keep to offline tools.

### 7.6 Conflicts with owner principles
| Principle | Conflict |
|---|---|
| 1 General engine | The `hc_audit` and `spirit` thresholds are tuned to archetypes. Not for adoption |
| 2 Reuse PoB's Lua | Python-derived pieces (`tree_ops`, `fix_gaps` math, spirit scoring) re-derive logic rather than reusing PoB. Do not port |
| 3 Cited numbers | `mechanics_facts`, `hc_audit` thresholds, `benchmarks` expectations are uncited or self-generated |
| 4 Free tier | LuaJIT locally is free. Anything that adds Render calls (ablation ladder) must flag Render-hours cost |

### 7.7 Not read
Full GPL text; `README_ZH.md` body; most test bodies; `pob/oauth.py`, `local_sync.py`, `day0_probe.py`, `wegame.py`, `ninja/fetchers.py`/`protobuf.py` internals; `trade/`, `crafting/`, `filters/` internals; `.github/workflows` beyond headers; contents of `sample_builds_0.5.5.json.gz`; PoB2 source other than `Data/Misc.lua:14` (first line) and the two-pin diff stat. Nothing was executed from poe2brain. No MCP tool was called.

---

## 8. Proposed next steps (each is PR-sized and **needs owner go-ahead**)

1. **Docs-only: record the pin finding.** Add a short note to `docs/research/` (and an ADR-0001 footnote if you want): poe2brain's pin differs from ours only by `CalcDefence.lua`/`TestDefence_spec.lua`; list what that does and does not validate. Needs owner go-ahead.
2. **Fixture pack from real builds.** After a licence decision, pick 5 builds (fire, cold, lightning, pin, electrocute) from public share codes found via `poe2_ninja_search`; commit codes or XML with source URL, fetch date and PoB version per file; add a parity run at the pin. Closes handoff open item 1 without the synthetic Fireball swap. Needs owner go-ahead.
3. **Read-only cross-check script (not CI).** A scratch script that runs the fixture set through `/api/calc` and the local poe2brain checkout (held at `35ecd86`) and prints diffs. Expected differences: block on spell hits only. Needs owner go-ahead.
4. **`resistancePenalty` and dewater gap check.** Document how our presets treat `resistancePenalty` at level ≥65 and add a preset or a note if it changes DPS/EHP; measured with `/api/calc`. Needs owner go-ahead.
5. **Spec "What your damage depends on" as a Lua-only ablation click.** Design doc first (Render-hours cost, UX, which key kinds), no code. Needs owner go-ahead.
6. **Claims-to-verify sheet.** Grep each `mechanics_facts` rule that touches stun/ailments/EHP against `5b1fd93` and keep only the cited ones in a doc. Needs owner go-ahead.
7. **Decide the repository licence policy** (no LICENSE file today) before any poe2brain-derived code or bulk data is considered. Owner decision, not a PR.
8. **Locate `docs/plans/stun-buildup-followups.md`** (missing from this checkout) so the linearity and damage-type invariants can be mapped. Owner input.

Items parked until a primary source exists: Arbiter and T10/T16 bundles; boss-matrix citations (`js/pob2-boss-matrix.js:13-47`). poe2brain does not supply either.
