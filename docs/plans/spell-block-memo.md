# Spell block at pin `5b1fd93`: research memo (roadmap R3)

Date 2026-12-09. Memo and recommendation only. The pin is unchanged; a bump is the owner's call (ADR-0001, `CLAUDE.md`).

## Facts
1. **Our pin is missing a fix that landed right after it.** Upstream `97b8e1d` ("Apply passive block to blockable spell hits", PathOfBuilding-PoE2 #2609, merged 2026-12-03) has `5b1fd93` as its only parent. It is the next commit on `dev`.
2. **The diff is two lines in `src/Modules/CalcDefence.lua`** plus spec updates (`spec/System/TestDefence_spec.lua`):
   - `:1043` `SpellBlockChanceMax` also adds `BASE BlockChanceMax`, so spell block uses the ordinary cap.
   - `:1055` `totalSpellBlockChance = round(output.BlockChance + BASE SpellBlockChance * (1 + inc/100) * more)`. At `5b1fd93` it was BASE `SpellBlockChance` only, which nothing in the pinned PoE2 data grants (a grep of `src/Data` finds it only in leftover PoE1 cluster-jewel and stat-description text), so spell block is 0 for every build.
3. **Who it affects:** any build with block chance, for the `Spell` and `Average` enemy damage types (`Average` blends spell in). Effect from the upstream spec: 20% block with Average goes from 85% to 80% damage taken; a block-heavy test build's `TotalEHP` goes from 19008 to 19536 (+2.8%). Projectile spells were already right (`ProjectileSpellBlockChance` path).
4. **Game rule:** PoE2 0.3.0 patch notes (pathofexile.com forum thread 3826682): "Blocking is no longer limited to Strikes and Projectiles by default." and "All hits that are not specifically unblockable (with the red flash) can be blocked." The upstream fix matches this rule, so the change is about game accuracy, not refactoring. The PR cites the same thread; it closes issue #2556 (a user report of block being ignored in the Effective Hit Pool).
5. **Our fixtures:** 2 of the 19 encoded builds have block saved: `pobr/titan-02` (26%) and `pobr/titan-05` (56%). Both would show more spell/average EHP and higher spell max hits after a bump. The other 17 show 0 block and would not move.
6. **What else is upstream now** (`5b1fd93..5bd7b0b`, 6 commits, 2026-12-08 head): the block fix, Release 0.24.0 (changelog/manifest only), socket pathing with a weapon set (`PassiveSpec.lua`), Innervate/Ice Bite duration leak (`sup_int`/`sup_dex` data), Critical Weakness for PoE2 1.0 (`CalcOffence.lua`, `ConfigOptions.lua`). All are bug or game-accuracy fixes; none adds new game data on the scale of a league.

## Interpretation
- Today, every shield or block build gets an under-reported spell EHP and spell max hit, and the Average figure that Survivability, Boss Matrix and "Fix this first" read is also too low. That affects accuracy, the owner's top ranking criterion.
- `97b8e1d` is the smallest possible bump (one commit, no data change). `5bd7b0b` (upstream head) also picks up a PoE2 1.0 crit change two days before the free release, but it changes offence numbers and skill data, so more baselines move.

## Recommendation
**Bump to `97b8e1d` now; take `5bd7b0b` (or the first real 1.0 data release) as a separate batch.** The 2-line change keeps the parity work reviewable: only block numbers should move, so any other diff in the corpus is a red flag.

Bump checklist (batch "R3b", M):
1. New ADR `docs/adr/0003-pin-97b8e1d.md` (supersedes the pin only, not ADR-0001's single-pin rule).
2. `worker/Dockerfile` `POB2_COMMIT` (both `ARG` lines, :6 and :49). This redeploys Render (cold boot).
3. Data pack: `python3 scripts/package_pob2_data.py <checkout at 97b8e1d> wasm/` (Option A, no Emscripten); commit `wasm/pob2-data.tar.gz` and `wasm/pob2-data-manifest.json`.
4. Pin strings: `js/go-deeper.js` `DEFAULT_REV`; e2e labels in `tests/e2e/wasm-worker.test.cjs` (:382-383, :596, :610); re-record `tests/fixtures/go-deeper/{sample-calc,ranking-check}.json` with `record.cjs` against the local worker; `ci.yml:71` step name; source-line comments citing `5b1fd93` can stay (they are still true for those files: `97b8e1d` touches only `CalcDefence.lua`).
5. Check: `scripts/check.sh`, `scripts/check.sh e2e`, `scripts/dev-docker.sh` + `integration`. Expect diffs only in block-derived stats on the titan builds.

## Owner decisions (2026-12-09)
1. **Bump to `97b8e1d` only.** Block-only diff keeps parity reviewable; upstream head (`5bd7b0b`, PoE2 1.0 crit + skill data) is a separate batch.
2. **Bump before the Dec 11 free release.** One cold Render boot now leaves two days to catch regressions, instead of redeploying under launch traffic.
