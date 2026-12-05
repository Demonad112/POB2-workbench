// Unit tests for D's stun/ailment line (js/go-deeper.js stunLine). Synthetic data only.
// Run: node --test tests/unit/*.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { stunLine, CARDS } = require('../../js/go-deeper.js');

const stunned = { conditionEnemyHeavyStunned: true };
const NONE = "Your hits don't build stun or ailment buildup on this enemy.";
const row = (xml_index, combined_dps, stun_ailment) => ({ group: xml_index, xml_index, combined_dps, ...(stun_ailment ? { stun_ailment } : {}) });
// Top-level block only (an old worker that has no per-row blocks), or rows plus top-level.
const calc = (top, groups = []) => ({ groups, defences_live: {}, stun_ailment: top });
const mainBuild = (group) => ({ skills: [{ group, is_main: true }] });

test('N = ceil(100 / buildup), worded as "about", singular "1 hit"', () => {
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 12.5 }), stunned), 'About 8 hits to Heavy Stun.');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 30 }), stunned), 'About 4 hits to Heavy Stun.');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 0.07 }), stunned), 'About 1,429 hits to Heavy Stun.');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 150 }), stunned), 'About 1 hit to Heavy Stun.');
  assert.equal(stunLine(CARDS.dps, calc({ Freeze: 150 }), stunned), 'About 1 hit to Freeze.');
});

test('multi-ailment: every ailment with a value > 0, in Heavy Stun / Freeze / Electrocute / Pin order', () => {
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 2.8, Freeze: 1.9, Electrocute: 0, Pin: 0 }), stunned), 'About 36 hits to Heavy Stun · 53 to Freeze.');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 0, Freeze: 50, Electrocute: 20, Pin: 100 }), stunned), 'About 2 hits to Freeze · 5 to Electrocute · 1 to Pin.');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 10, Freeze: 10, Electrocute: 10, Pin: 10 }), stunned), 'About 10 hits to Heavy Stun · 10 to Freeze · 10 to Electrocute · 10 to Pin.');
});

test('boss-tier presets get the line too; other scenarios and the EHP card do not', () => {
  for (const tier of ['Boss', 'Pinnacle', 'Uber']) {
    assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 25 }), { enemyIsBoss: tier, enemyLevel: 85 }), 'About 4 hits to Heavy Stun.');
  }
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 25 }), {}), '');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 25 }), { enemyIsBoss: 'None' }), '');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 25 }), { conditionEnemyShocked: false }), '');
  assert.equal(stunLine(CARDS.ehp, calc({ HeavyStun: 25 }), stunned), '');
});

test('row selection: the stun line reads the same row the DPS card shows (decoder main group, then max combined_dps)', () => {
  const groups = [
    row(1, 900, { HeavyStun: 50 }), // highest DPS overall, but not the decoder's main group
    row(2, 100, { HeavyStun: 10 }),
    row(2, 400, { HeavyStun: 5, Freeze: 20 }), // main group's best active skill
    row(3, 50, { HeavyStun: 1 }),
  ];
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 99 }, groups), stunned, mainBuild(2)), 'About 20 hits to Heavy Stun · 5 to Freeze.');
  // No decoder main group (or none matching): best row among all groups.
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 99 }, groups), stunned, null), 'About 2 hits to Heavy Stun.');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 99 }, groups), stunned, mainBuild(9)), 'About 2 hits to Heavy Stun.');
  // Consistency with the DPS pick: the row's combined_dps is the DPS the card shows.
});

test('row without stun_ailment, selected row wins over a top-level block that disagrees', () => {
  const groups = [row(1, 500, { HeavyStun: 25 })];
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 1 }, groups), stunned, mainBuild(1)), 'About 4 hits to Heavy Stun.');
});

test('fallback: rows lack stun_ailment (old worker) -> the top-level block; no groups -> top-level too', () => {
  const old = [row(1, 500), row(2, 100)];
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 25 }, old), stunned, mainBuild(1)), 'About 4 hits to Heavy Stun.');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 25 }, []), stunned), 'About 4 hits to Heavy Stun.');
});

test('zero case: a block that is present but all 0 (or omitted keys) says the hits build nothing', () => {
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 0, Freeze: 0, Electrocute: 0, Pin: 0 }), stunned), NONE);
  assert.equal(stunLine(CARDS.dps, calc({}), stunned), NONE);
  assert.equal(stunLine(CARDS.dps, calc(undefined, [row(1, 5, { HeavyStun: 0, Freeze: 0, Electrocute: 0, Pin: 0 })]), stunned, mainBuild(1)), NONE);
  // A zero row does not fall through to a non-zero top-level block: the row is the skill the DPS is for.
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 25 }, [row(1, 5, { HeavyStun: 0 })]), stunned, mainBuild(1)), NONE);
});

test('absent case: no block anywhere (an old worker, no groups) says nothing', () => {
  assert.equal(stunLine(CARDS.dps, calc(undefined), stunned), '');
  assert.equal(stunLine(CARDS.dps, calc(undefined, [row(1, 5)]), stunned, mainBuild(1)), '');
  assert.equal(stunLine(CARDS.dps, { groups: [row(1, 5)] }, stunned), '');
  assert.equal(stunLine(CARDS.dps, null, stunned), '');
});
