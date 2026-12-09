// Roadmap R2, honest labels. Boss-tier copy must match what PoB applies for each tier (ConfigOptions.lua:2016-2134 at
// pin 5b1fd93), and the Boss Matrix must say its targets are not from PoB. Run: node --test tests/unit/*.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PRESETS } = require('../../js/go-deeper.js');
require('../../js/pob2-boss-matrix.js');

const byId = Object.fromEntries(PRESETS.map((p) => [p.id, p]));

test('every boss tier says your curses, exposure and slows on it are half as effective', () => {
  // enemyModList CurseEffectOnSelf / ExposureEffectOnSelf / SlowEffectOnSelf MORE -50 on Boss, Pinnacle and Uber.
  for (const id of ['Boss', 'Pinnacle', 'Uber']) {
    assert.match(byId[id].copy, /curses, exposure and slows/, id);
    assert.match(byId[id].copy, /half/, id);
  }
  assert.match(byId.Boss.copy, /rare and unique enemy/); // Condition:RareOrUnique / Condition:Unique
});

test('boss copy states resistances as set values and makes no armour claim PoB does not make', () => {
  for (const id of ['Boss', 'Pinnacle', 'Uber']) assert.doesNotMatch(byId[id].copy, /\+\d+% elemental/, id);
  // Standard boss uses the plain monster armour/evasion tables.
  assert.doesNotMatch(byId.Boss.copy, /armour|evasion/i);
});

test('the scenario spec carries the same copy as the code', () => {
  const md = fs.readFileSync(path.join(__dirname, '../../docs/plans/scenario-presets.md'), 'utf8');
  for (const id of ['Boss', 'Pinnacle', 'Uber']) {
    assert.ok(md.includes(byId[id].copy.replace("'can I beat this fight?'", '"can I beat this fight?"')), id);
  }
});

test('Boss Matrix thresholds are labelled heuristic, in the module and the page', () => {
  const src = globalThis.PoB2BossMatrix.THRESHOLD_SOURCE;
  assert.equal(src.chip, 'Heuristic, no PoB source');
  assert.match(src.note, /not Path of Building numbers/);
  const html = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8');
  assert.ok(html.includes(src.chip));
  assert.ok(html.includes(src.note));
});
