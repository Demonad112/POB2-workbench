// Unit tests for the W1 "burst window" presets' plain words (js/go-deeper.js). Run: node --test tests/unit/*.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { PRESETS, scenarioWords, settingsWords, deltaLine, whyChanged, CARDS } = require('../../js/go-deeper.js');

const stun = { conditionEnemyHeavyStunned: true };
const shockOff = { conditionEnemyShocked: false };
const calc = (dps) => ({ defences_live: { TotalEHP: 10000 }, groups: [{ xml_index: 1, combined_dps: dps }] });

test('both presets exist, use only the two PoB check keys, and can drive the ranking check', () => {
  const byId = Object.fromEntries(PRESETS.map((p) => [p.id, p]));
  assert.deepEqual(byId.HeavyStunned.overrides, stun);
  assert.deepEqual(byId.ShockOff.overrides, shockOff);
  assert.equal(byId.HeavyStunned.rank, true);
  assert.equal(byId.ShockOff.rank, true);
});

test('preset copy names the no-payoff case and carries no numbers', () => {
  const byId = Object.fromEntries(PRESETS.map((p) => [p.id, p]));
  assert.match(byId.HeavyStunned.copy, /Without one, your numbers stay the same\./);
  assert.match(byId.ShockOff.copy, /Nothing changes if your build never assumed Shock, or if something in it always shocks\./);
  assert.doesNotMatch(byId.HeavyStunned.copy + byId.ShockOff.copy, /\d/);
});

test('scenarioWords uses the preset words, and keeps them when a manual level is added', () => {
  assert.equal(scenarioWords(stun), 'while the enemy is Heavy Stunned');
  assert.equal(scenarioWords(shockOff), 'once Shock falls off the enemy');
  assert.equal(scenarioWords({ ...stun, enemyLevel: 80 }), 'while the enemy is Heavy Stunned at enemy level 80');
  assert.equal(scenarioWords({ conditionEnemyShocked: true }), 'with enemy Shocked');
});

test('settingsWords names the condition, so the Why line is not the generic "engines disagree"', () => {
  assert.equal(settingsWords(stun), 'enemy Heavy Stunned');
  assert.equal(settingsWords({ ...shockOff, enemyLevel: 80 }), 'enemy level 80, enemy not Shocked');
  const why = whyChanged(CARDS.dps, calc(1000), calc(1300), stun);
  assert.match(why, /^Why: the scenario you picked \(enemy Heavy Stunned\) changes which of your build's enemy-condition modifiers PoB counts\.$/);
  assert.doesNotMatch(why, /disagree/);
});

test('deltaLine: a change states the scenario; no change says why without inventing a payoff', () => {
  assert.equal(deltaLine(CARDS.dps, 1000, 1300, stun), 'While the enemy is Heavy Stunned: +30% DPS.');
  assert.equal(deltaLine(CARDS.dps, 1000, 1000, shockOff),
    'Once Shock falls off the enemy: no change in DPS (within 0.1%). Nothing in your build reacts to this, or your saved config already assumes it.');
  assert.equal(deltaLine(CARDS.dps, 1000, 1000, { enemyIsBoss: 'Boss' }), 'Against a standard boss: no change in DPS (within 0.1%).');
});
