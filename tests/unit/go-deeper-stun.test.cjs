// Unit tests for D's "hits to Heavy Stun" line (js/go-deeper.js stunLine). Run: node --test tests/unit/*.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { stunLine, CARDS } = require('../../js/go-deeper.js');

const stunned = { conditionEnemyHeavyStunned: true };
const calc = (block) => ({ groups: [], defences_live: {}, stun_ailment: block });
const NONE = "Your hits don't build Heavy Stun on this enemy.";

test('N = ceil(100 / HeavyStun), worded as "about"', () => {
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 12.5 }), stunned), 'About 8 hits to Heavy Stun this enemy.');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 30 }), stunned), 'About 4 hits to Heavy Stun this enemy.');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 0.07 }), stunned), 'About 1,429 hits to Heavy Stun this enemy.');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 150 }), stunned), 'About 1 hit to Heavy Stun this enemy.');
});

test('boss-tier presets get the line too; other scenarios and the EHP card do not', () => {
  for (const tier of ['Boss', 'Pinnacle', 'Uber']) {
    assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 25 }), { enemyIsBoss: tier, enemyLevel: 85 }), 'About 4 hits to Heavy Stun this enemy.');
  }
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 25 }), {}), '');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 25 }), { enemyIsBoss: 'None' }), '');
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 25 }), { conditionEnemyShocked: false }), '');
  assert.equal(stunLine(CARDS.ehp, calc({ HeavyStun: 25 }), stunned), '');
});

test('0 case: hits that build no Heavy Stun say so', () => {
  assert.equal(stunLine(CARDS.dps, calc({ HeavyStun: 0, Freeze: 3, Electrocute: 0, Pin: 0 }), stunned), NONE);
});

test('absent case: HeavyStun omitted (non-finite in Lua) says no buildup; no block at all says nothing', () => {
  assert.equal(stunLine(CARDS.dps, calc({ Freeze: 1.2 }), stunned), NONE);
  assert.equal(stunLine(CARDS.dps, calc({}), stunned), NONE);
  assert.equal(stunLine(CARDS.dps, calc(undefined), stunned), '', 'a worker without D must not claim anything');
  assert.equal(stunLine(CARDS.dps, null, stunned), '');
});
