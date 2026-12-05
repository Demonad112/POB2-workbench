# Stun/ailment buildup: what's done, what's left, merge order

Principle (owner, 2026-12-05): the workbench is a general PoB2 tool. Validate every calc with PoB2's own formulas and
invariants over the corpus, never against the default sample build. Source of truth: PoB2 `5b1fd93`.

## In flight

| PR | Branch | Scope | Owner |
|---|---|---|---|
| A | `claude/stun-buildup-per-skill` | Plan steps 1–2: per-row `groups[].stun_ailment` and top-level `enemy_poise` in `/api/calc`; the DPS card's stun line reads the same row as its DPS number and lists every ailment above 0. Step 3 tier/threshold invariants, plus conversion of the build-specific checks in `test_workbench.py`, `smoke_test.py` and `test_autoconfig.py` to corpus-wide checks. Step 4 unit tests. Step 5 memo. | Sonnet session (stops after opening the draft PR; doesn't watch it) |
| B | `claude/festive-johnson-x8jxh2`, stacked on A | `worker/test_stun_invariants.py`: per row, across enemyLevel 1/60/85 × None/Pinnacle, buildup × threshold is invariant, zero stays zero, the threshold rises with level, and Pinnacle/None matches the MORE 500 × MORE 838 product. CI step in the `docker` job. This memo. | Parent session |

## Merge order and gates
1. A is pushed. The parent rebases B onto A, checks the field names (`enemy_poise`, `groups[].stun_ailment`, keyed by `group` + `active`), and opens B as a draft against A's branch.
2. The parent watches both PRs' CI (`unit`, `wasm-e2e`, `docker`) and fixes failures on A as follow-up commits. One re-run is allowed for LuaJIT exit −11. No test is skipped or loosened to get green.
3. When A is green: mark it ready, squash-merge, add its build-log row.
4. Rebase B onto the new `main` (`git rebase --onto origin/main <A's old tip> B`) and retarget it to `main`. When it's green, mark it ready, squash-merge, add its build-log row.
5. If B fails because A's output breaks an invariant, that's a finding. Fix the worker on B, or record it here; don't relax the check.

## Not done (needs owner go-ahead; each is its own PR)
1. **Linearity invariant** (plan step 3.5): with a What-If "100% more damage", buildup should double (except where crit or conversion changes). `what_if_results` don't return buildup, so it needs the worker to add `stun_ailment` to each What-If result. That's small and Lua-only.
2. **Damage-type rules by source** (plan step 3.4):
   - Electrocute/Pin are 0 without a `Can*` flag.
   - Freeze is 0 with no cold hit.
   - All four are 0 for non-hit skills.

   This needs per-row evidence the response doesn't carry yet: per-type `HitAverage` and `skillFlags.hit`. Add those to each row (from the same `gOut`), then assert the rules from `data.buildupTypes`.
3. **Corpus coverage:** no fixture exercises Freeze, Pin or Electrocute on purpose. Add a cold-hit build, a pin build and an electrocute build (plus the fire build from `handoff-next.md` item 1), recorded from Lua at `5b1fd93`. The invariant suites then cover every ailment with values above 0.
4. **Level × tier in the WASM path:** not applicable while scenario tools are Lua-only (the owner rejected option A). Revisit only if that changes.

## Known and ignored
- `CalcOffence.lua:5084-5087` writes the per-type `Max` twice (PoB bug). It affects only breakdown min/max, not `*BuildupAvg`.
- Hits-to-X is `ceil(100 / BuildupAvg)` with no decay, the same assumption as PoB's own "average for now" (`:5572`).
