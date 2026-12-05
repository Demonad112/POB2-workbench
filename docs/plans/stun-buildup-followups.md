# Stun/ailment buildup: what's done, what's left, merge order

Principle (owner, 2026-12-05): the workbench is a general PoB2 tool. Validate every calc with PoB2's own formulas and
invariants over the corpus, never against the default sample build. Source of truth: PoB2 `5b1fd93`.

## Delivery (one PR)
Sonnet's PR #46 (`claude/stun-buildup-per-skill`) went red on one bad check, and Sonnet stopped. The parent session took
its four commits as-is onto `claude/festive-johnson-x8jxh2` and added:
- **Removed the check that read keys scan rows don't carry:** `test_workbench.py` "no hit damage → no buildup" looked
  for `<Type>HitAverage`, which scan rows don't have, so it gave 55 false failures. The rule is right; it moves to
  follow-up 2 below.
- **New `worker/test_stun_invariants.py`:** per row, across enemyLevel 1/60/85 × None/Pinnacle, with enemy mitigation
  pinned, it checks:
  - buildup × threshold is invariant,
  - a 0 stays 0,
  - the threshold rises with level,
  - Pinnacle/None follows the MORE 500 × 838 product.

  It runs as a CI step in the `docker` job.
- This memo.

That PR supersedes #46, which is closed with a pointer. Gates: `unit`, `wasm-e2e` and `docker` green (one re-run for
LuaJIT exit −11), nothing skipped or loosened, a build-log row, then a squash-merge (owner approved, 2026-12-05).

Correction to the original plan: per-type `HitAverage` is **post-mitigation** (`CalcOffence.lua:4373-4391`). So buildup
moves with enemy resist/armour/damage taken, not only with the threshold. Uber is ×0.3 buildup against Pinnacle (its
DamageTaken MORE −70), not equal to it. Both invariant suites pin mitigation for this reason.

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
