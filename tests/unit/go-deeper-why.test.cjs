// Unit tests for the Batch 14 "why did my number change" line (js/go-deeper.js whyChanged). Run: node --test tests/unit/
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { whyChanged, CARDS } = require('../../js/go-deeper.js');

const calc = (d, dps) => ({ defences_live: d, groups: [{ xml_index: 1, combined_dps: dps }] });
const base = { TotalEHP: 10000, Life: 3000, EnergyShield: 500, FireMaximumHitTaken: 8000, ColdMaximumHitTaken: 8000,
  LightningMaximumHitTaken: 8000, PhysicalMaximumHitTaken: 6000, ChaosMaximumHitTaken: 5000 };

test('no change within 0.1% says nothing', () => {
  assert.equal(whyChanged(CARDS.ehp, calc(base), calc({ ...base, TotalEHP: 10005 }), {}), '');
});

test('a scenario EHP change names the scenario and the biggest max-hit mover', () => {
  const deep = { ...base, TotalEHP: 8800, FireMaximumHitTaken: 6400, ColdMaximumHitTaken: 7600 };
  const line = whyChanged(CARDS.ehp, calc(base), calc(deep), { enemyIsBoss: 'Pinnacle', enemyLevel: 85 });
  assert.match(line, /^Why: the scenario you picked \(a Pinnacle boss, enemy level 85\)/);
  assert.match(line, /Biggest mover: Fire max hit −20%\./);
});

test('a scenario DPS change names the resist settings', () => {
  const line = whyChanged(CARDS.dps, calc(base, 1000), calc(base, 1200), { enemyIsBoss: 'Pinnacle', enemyFireResist: 0, enemyColdResist: 0, enemyLightningResist: 0 });
  assert.match(line, /enemy resistances set to 0%/);
  assert.doesNotMatch(line, /Biggest mover/);
});

test('with no scenario the engines disagreeing is stated, with the mover when there is one', () => {
  const line = whyChanged(CARDS.ehp, calc(base), calc({ ...base, TotalEHP: 9000, Life: 2700 }), {});
  assert.match(line, /^Why: the quick estimate and the Lua engine disagree/);
  assert.match(line, /Life −10%/);
  assert.match(whyChanged(CARDS.ehp, calc(base), calc({ ...base, TotalEHP: 9000 }), {}), /No single defence stat explains it\./);
});

test('a missing number gives no line', () => {
  assert.equal(whyChanged(CARDS.ehp, null, calc(base), {}), '');
});
