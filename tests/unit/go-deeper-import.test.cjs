// Import banner text (worker/import_integrity.lua warnings, same shape from the WASM and the native engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { importWarningText } = require('../../js/go-deeper.js');

test('a calc without import_warnings was not checked: no banner change', () => {
  assert.equal(importWarningText(null), null);
  assert.equal(importWarningText({}), null);
  assert.equal(importWarningText({ import_warnings: null }), null);
});

test('an empty list means everything loaded: empty text hides the banner', () => {
  assert.equal(importWarningText({ import_warnings: [] }), '');
});

test('warnings join their plain-words messages in order', () => {
  const calc = { import_warnings: [
    { code: 'nodes_dropped', count: 1, message: '1 of 90 passive points did not load.' },
    { code: 'items_unresolved', count: 1, message: 'PoB could not load the item in 1 slot (Ring 1).' },
  ] };
  assert.equal(importWarningText(calc), '1 of 90 passive points did not load. PoB could not load the item in 1 slot (Ring 1).');
});
