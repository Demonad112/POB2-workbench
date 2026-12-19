// End-to-end checks for the in-browser PoB2 WASM worker (js/pob2-wasm-worker.js via js/live-engine.js).
// Run: node --test tests/e2e/   (needs the `playwright` package and a Chromium build)
//
// Covers the P1 fixes that only show up in a real browser:
//   - What-If / flasks-off evaluation restores the loaded build (the VM keeps it across messages)
//   - An aborted parity request rejects with AbortError and its late reply never resolves a later request
//   - Support ranker maps decoder (XML-order) group numbers onto PoB's live socketGroupList
//   - Go deeper (Batch 3): clicking the EHP and DPS buttons shows Quick (WASM) -> In-depth (Lua) on the real page

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const { chromium } = require('playwright');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const CALC_TIMEOUT_MS = 180_000;
// The hosted Lua worker (js/live-engine.js HOSTED_RENDER_ENDPOINT). Tests mock it; none reaches the real host.
const RENDER_URL = 'https://pob2-workbench-worker.onrender.com';

let server;
let browser;
let page;
let baseUrl;

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function waitForServer(url, timeoutMs = 15_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch (_) { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Static server did not start: ${url}`);
}

// Runs fn(engine, xml, ...args) in the page; engine is the PoB2LiveEngine global, xml the sample build.
function inPage(fn, ...args) {
  return page.evaluate(
    ({ src, args }) => {
      // eslint-disable-next-line no-new-func
      const f = new Function(`return (${src})`)();
      return f(window.PoB2LiveEngine, window.PoB2SampleBuild.xml, ...args);
    },
    { src: fn.toString(), args },
  );
}

before(async () => {
  const port = await freePort();
  server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {
    cwd: REPO_ROOT,
    stdio: 'ignore',
  });
  baseUrl = `http://127.0.0.1:${port}`;
  const harness = `${baseUrl}/tests/e2e/harness.html`;
  await waitForServer(harness);
  browser = await chromium.launch();
  page = await browser.newPage();
  page.setDefaultTimeout(CALC_TIMEOUT_MS);
  page.on('pageerror', (err) => console.error('pageerror:', err));
  await page.goto(harness);
  const mode = await page.evaluate(() => window.PoB2LiveEngine.getMode());
  assert.equal(mode, 'wasm', 'harness must run the in-browser WASM engine, not an HTTP worker');
});

after(async () => {
  await browser?.close();
  server?.kill();
});

test('WASM calc returns groups and defences for the sample build', { timeout: CALC_TIMEOUT_MS }, async () => {
  const res = await inPage(async (E, xml) => E.runLiveCalculation(xml, {}));
  assert.equal(res.engine, 'pob2-wasm-lua52');
  assert.ok(res.groups.length > 0, 'expected socket groups');
  assert.ok(res.groups.some((g) => g.total_dps > 0), 'expected a group with DPS');
  assert.ok(res.defences_live.TotalEHP > 0, 'expected EHP');
});

test('a first (cold) calc and a later load of the same build list the same groups; rows report disabled', { timeout: CALC_TIMEOUT_MS * 2 }, async () => {
  // Issue #52: PoB fills a swap-weapon group's skill list only as a side effect of building its per-skill env on a GlobalCache
  // miss, so a fresh worker listed it and later loads did not. A fresh page gives a fresh worker with an empty cache; the
  // trailing newline changes the XML hash, which forces a real reload on the now-warm worker.
  const fresh = await browser.newPage();
  fresh.setDefaultTimeout(CALC_TIMEOUT_MS);
  try {
    await fresh.goto(`${baseUrl}/tests/e2e/harness.html`);
    const res = await fresh.evaluate(async () => {
      const E = window.PoB2LiveEngine;
      const xml = window.PoB2SampleBuild.xml;
      const cold = await E.runLiveCalculation(xml, {});
      const warm = await E.runLiveCalculation(`${xml}\n`, {});
      return { cold: cold.groups, warm: warm.groups };
    });
    const key = (g) => [g.group, g.active, g.skill];
    assert.ok(res.cold.length > 0, 'expected socket groups');
    assert.deepEqual(res.cold.map(key), res.warm.map(key), 'cold and warm loads list different groups');
    for (const g of [...res.cold, ...res.warm]) {
      assert.equal(typeof g.disabled, 'boolean', `${g.skill}: disabled must be a boolean`);
      assert.equal(typeof g.disabled_reason === 'string', g.disabled, `${g.skill}: a reason iff disabled`);
      // PoB writes no damage for a skill it cannot run.
      if (g.disabled) assert.equal(g.total_dps, 0, `${g.skill}: disabled rows have no DPS`);
    }
    assert.deepEqual(res.cold.map((g) => g.disabled), res.warm.map((g) => g.disabled));
  } finally {
    await fresh.close();
  }
});

test('What-If and flasks-off evaluation restore the loaded build', { timeout: CALC_TIMEOUT_MS }, async () => {
  const res = await inPage(async (E, xml) => {
    const base = await E.runLiveCalculation(xml, {});
    const whatIf = await E.runLiveCalculation(xml, {
      whatIfMods: ['100% increased Damage', '+500 to maximum Life'],
    });
    const flasksOff = await E.runLiveCalculation(xml, { includeFlasksOff: true });
    // Same XML: the worker reuses the loaded build, so any leaked customMods/flask state shows here.
    const again = await E.runLiveCalculation(xml, {});
    return { base, whatIf, flasksOff, again };
  });
  const { base, whatIf, flasksOff, again } = res;

  assert.ok(whatIf.what_if_results.length >= 2, 'expected per-mod what-if rows');
  const dmg = whatIf.what_if_results.find((r) => r.label === '100% increased Damage');
  assert.ok(dmg && dmg.dps_delta_pct > 0, `what-if damage mod should raise DPS: ${JSON.stringify(dmg)}`);
  assert.ok(flasksOff.flasks_off_defences, 'expected flasks-off defences');

  // The what-if rows must not bleed into the build's own result.
  assert.deepEqual(whatIf.defences_live, base.defences_live, 'what-if run changed baseline defences');
  assert.deepEqual(
    again.groups.map((g) => [g.skill, g.total_dps]),
    base.groups.map((g) => [g.skill, g.total_dps]),
    'group DPS changed after What-If / flasks-off runs',
  );
  assert.deepEqual(again.defences_live, base.defences_live, 'defences changed after What-If / flasks-off runs');
});

test('aborted parity rejects and its late reply does not resolve the next request', { timeout: CALC_TIMEOUT_MS }, async () => {
  const res = await inPage(async (E, xml) => {
    const ac = new AbortController();
    const parity = E.runWasmParity(xml, ac.signal);
    ac.abort();
    let abortName = null;
    try {
      await parity;
    } catch (err) {
      abortName = err.name;
    }
    // The worker still finishes the parity job first; this calc must get its own (calc-shaped) reply.
    const next = await E.runLiveCalculation(xml, {});
    const parityAgain = await E.runWasmParity(xml);

    const pre = new AbortController();
    pre.abort();
    let preAbortName = null;
    try {
      await E.runWasmParity(xml, pre.signal);
    } catch (err) {
      preAbortName = err.name;
    }
    return { abortName, preAbortName, nextKeys: Object.keys(next), next, parityAgain };
  });
  assert.equal(res.abortName, 'AbortError');
  assert.equal(res.preAbortName, 'AbortError', 'an already-aborted signal must reject without posting');
  assert.ok(res.nextKeys.includes('groups') && !res.nextKeys.includes('context'),
    `next request resolved with the wrong reply: ${res.nextKeys}`);
  assert.ok(res.next.groups.length > 0);
  assert.ok(res.parityAgain.stats && (res.parityAgain.stats.CombinedDPS || res.parityAgain.stats.TotalDPS) > 0, 'parity still works after an abort');
});

test('support ranker maps XML group numbers onto live socket groups', { timeout: CALC_TIMEOUT_MS * 2 }, async () => {
  // A sourced group with no matching item is dropped by CalcSetup after load, shifting every later
  // group down one slot in socketGroupList. XML group 1 is the ghost; 2 is Elemental Storm; 12 is Spark (the real B5's group 11, the main group).
  const ghost = '<Skill enabled="true" includeInFullDPS="false" source="Item:9999:Ghost Ring" slot="Ring 1" '
    + 'mainActiveSkill="1"><Gem nameSpec="Storm Wave" level="20" quality="0" enabled="true" '
    + 'skillId="StormWavePlayer" gemId="Metadata/Items/Gems/SkillGemStormWave"/></Skill>\n      ';
  const res = await inPage(async (E, xml, ghostSkill) => {
    const shifted = xml.replace('<Skill ', ghostSkill + '<Skill ');
    const out = {};
    for (const idx of [1, 2, 12, 0]) {
      try {
        // 0 = the build's main group; the shifted copy points mainSocketGroup at XML group 12.
        const xmlText = idx === 0 ? shifted.replace('mainSocketGroup="11"', 'mainSocketGroup="12"') : shifted;
        const sr = await E.runSupportRanker(xmlText, { socketGroup: idx });
        out[idx] = { skill: sr.skill, group: sr.socket_group, ranked: sr.compatible_count, mode: sr.mode, replaces: sr.replaces,
          impacts: sr.support_impacts, picks: (sr.top_supports || []).map((p) => p.dps_delta_pct) };
      } catch (err) {
        out[idx] = { error: err.message };
      }
    }
    return out;
  }, ghost);

  assert.match(res[1].error || '', /not active in PoB/, `dropped group should error: ${JSON.stringify(res[1])}`);
  assert.deepEqual([res[2].skill, res[2].group], ['Elemental Storm', 2]);
  assert.deepEqual([res[12].skill, res[12].group], ['Spark', 12]);
  assert.ok(res[12].ranked > 0, 'expected compatible supports to rank');
  // The main group is reported by its XML number too, not its live socketGroupList index.
  assert.deepEqual([res[0].skill, res[0].group], ['Spark', 12], `main group: ${JSON.stringify(res[0])}`);
  // Legal swap: Spark has supports, so picks replace the single weakest one (the largest DPS change when its slot is
  // emptied), and every listed pick is a net gain over the current build.
  const sp = res[12];
  assert.equal(sp.mode, 'replace', JSON.stringify(sp));
  const weak = sp.impacts.filter((i) => i.is_weakest);
  assert.equal(weak.length, 1, `exactly one weakest support: ${JSON.stringify(sp.impacts)}`);
  assert.equal(weak[0].name, sp.replaces);
  assert.equal(weak[0].remove_dps_pct, Math.max(...sp.impacts.map((i) => i.remove_dps_pct)));
  sp.picks.forEach((pct) => assert.ok(pct > 0, `picks are net gains: ${JSON.stringify(sp.picks)}`));
});

test('a What-If that throws after applying customMods leaves the loaded build intact', { timeout: CALC_TIMEOUT_MS * 2 }, async () => {
  // Talks to the worker directly: ?fault_injection=1 arms the test-only hook, which live-engine.js never adds.
  // An injected fault keeps the build loaded, so the clean calc after it runs on the same VM state.
  const res = await page.evaluate(async (xml) => {
    const spawnWorker = (url) => {
      const w = new Worker(url);
      let seq = 0;
      const pending = new Map();
      w.onmessage = (e) => {
        const m = e.data || {};
        const p = pending.get(m.id);
        if (!p || m.type === 'progress') return;
        pending.delete(m.id);
        if (m.type === 'error') p.reject(new Error(m.error));
        else p.resolve(m.data);
      };
      const req = (msg) => new Promise((resolve, reject) => {
        const id = ++seq;
        pending.set(id, { resolve, reject });
        w.postMessage({ ...msg, id });
      });
      return { w, req };
    };
    const calc = (xmlText, extra = {}) => ({ type: 'calc', xml: xmlText, whatIfMods: [], ...extra });
    const fault = { point: 'whatif_after_mods', at: 1 };
    const mods = ['100% increased Damage', '+500 to maximum Life'];
    const summary = (d) => ({
      reloaded: d.xml_reloaded,
      defences: d.defences_live,
      groups: d.groups.map((g) => [g.skill, g.total_dps]),
    });

    const faulty = spawnWorker('js/pob2-wasm-worker.js?fault_injection=1');
    await faulty.req(calc(xml));
    let faultError = null;
    try {
      await faulty.req(calc(xml, { whatIfMods: mods, fault }));
    } catch (err) {
      faultError = err.message;
    }
    const afterFault = summary(await faulty.req(calc(xml)));
    faulty.w.terminate();

    // A fresh VM for the reference result; without the query flag the same fault must be inert.
    const plain = spawnWorker('js/pob2-wasm-worker.js');
    const fresh = summary(await plain.req(calc(xml)));
    let inert;
    try {
      const d = await plain.req(calc(xml, { whatIfMods: mods, fault }));
      inert = { ok: true, rows: d.what_if_results.length };
    } catch (err) {
      inert = { ok: false, error: err.message };
    }
    plain.w.terminate();
    return { faultError, afterFault, fresh, inert };
  }, await page.evaluate(() => window.PoB2SampleBuild.xml));

  assert.match(res.faultError || '', /injected fault: whatif_after_mods/, `fault did not fire: ${res.faultError}`);
  assert.equal(res.afterFault.reloaded, false, 'clean calc after the fault reloaded the XML, so it proves nothing');
  assert.equal(res.fresh.reloaded, true);
  assert.deepEqual(res.afterFault.defences, res.fresh.defences, 'defences_live differ from a fresh run after the fault');
  assert.deepEqual(res.afterFault.groups, res.fresh.groups, 'group DPS differs from a fresh run after the fault');
  assert.ok(res.inert.ok && res.inert.rows >= 2, `fault must be inert without ?fault_injection=1: ${JSON.stringify(res.inert)}`);
});

test('every WASM group xml_index names the decoder group with the same skill', { timeout: CALC_TIMEOUT_MS * 2 }, async () => {
  // The shifted copy adds a ghost group (dropped by PoB) holding the same skill as XML group 2, so an
  // index that is off by one, or matched by skill name alone, lands on the wrong decoder group.
  const ghost = '<Skill enabled="true" includeInFullDPS="false" source="Item:9999:Ghost Ring" slot="Ring 1" '
    + 'mainActiveSkill="1"><Gem nameSpec="Storm Wave" level="20" quality="0" enabled="true" '
    + 'skillId="StormWavePlayer" gemId="Metadata/Items/Gems/SkillGemStormWave"/></Skill>\n      ';
  const res = await inPage(async (E, xml, ghostSkill) => {
    const out = {};
    for (const [name, text] of [['sample', xml], ['shifted', xml.replace('<Skill ', ghostSkill + '<Skill ')]]) {
      const calc = await E.runLiveCalculation(text, {});
      const decoded = window.PoB2Decoder.extractBuildData(text);
      out[name] = {
        groups: calc.groups.map((g) => ({ group: g.group, xml_index: g.xml_index, skill: g.skill })),
        decoder: decoded.skills.map((s) => ({
          group: s.group,
          actives: s.gems.filter((gem) => !gem.is_support).map((gem) => gem.name),
        })),
      };
    }
    return out;
  }, ghost);

  for (const [name, { groups, decoder }] of Object.entries(res)) {
    assert.ok(groups.length > 0, `${name}: no groups`);
    const gemNames = new Set(decoder.flatMap((d) => d.actives));
    const xmlByLive = new Map();
    for (const g of groups) {
      if (g.xml_index === null) {
        // Only a group PoB adds after load (the unarmed/weapon default attack) may lack an XML number.
        assert.ok(!gemNames.has(g.skill), `${name}: live group ${g.group} (${g.skill}) has no xml_index`);
        continue;
      }
      assert.ok(Number.isInteger(g.xml_index), `${name}: live group ${g.group} xml_index ${g.xml_index}`);
      const d = decoder.find((x) => x.group === g.xml_index);
      assert.ok(d, `${name}: live group ${g.group} -> xml_index ${g.xml_index} is not a decoder group`);
      // A skill granted by a gem (Charged Staff -> Charged Shockwave) has no gem of its own name; for those
      // the one-to-one check below is the guard.
      if (gemNames.has(g.skill)) {
        assert.ok(d.actives.includes(g.skill),
          `${name}: live group ${g.group} (${g.skill}) -> xml_index ${g.xml_index} is ${JSON.stringify(d)}`);
      }
      const prev = xmlByLive.get(g.group);
      assert.ok(prev === undefined || prev === g.xml_index, `${name}: live group ${g.group} has two xml_index values`);
      xmlByLive.set(g.group, g.xml_index);
    }
    const xmlIdx = [...xmlByLive.values()];
    assert.equal(new Set(xmlIdx).size, xmlIdx.length, `${name}: two live groups share an xml_index: ${xmlIdx}`);
  }
  assert.ok(res.shifted.groups.every((g) => g.xml_index !== 1), 'the dropped ghost group must not be referenced');
  assert.ok(res.shifted.groups.some((g) => g.xml_index !== g.group), 'shifted build should map live != XML');
});

test('Go deeper click shows the In-depth value, and it matches Lua parity on a fixture', { timeout: CALC_TIMEOUT_MS * 2 }, async () => {
  // The Lua worker is replaced by its recorded /api/calc answer for the sample build (tests/fixtures/go-deeper,
  // native LuaJIT on 01b8050). WASM runs for real, so "Confirmed within 0.1%" is the two engines agreeing.
  const fs = require('node:fs');
  const native = fs.readFileSync(path.join(REPO_ROOT, 'tests', 'fixtures', 'go-deeper', 'sample-calc.json'), 'utf8');
  const bodies = [];
  const app = await browser.newPage();
  app.setDefaultTimeout(CALC_TIMEOUT_MS);
  app.on('pageerror', (err) => console.error('pageerror (app):', err));
  await app.route(`${RENDER_URL}/**`, async (route) => {
    const req = route.request();
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (req.url().endsWith('/api/calc')) {
      bodies.push(JSON.parse(req.postData()));
      return route.fulfill({ status: 200, headers, contentType: 'application/json', body: native });
    }
    return route.fulfill({ status: 200, headers, contentType: 'application/json', body: '{"status":"ok"}' });
  });
  try {
    await app.goto(`${baseUrl}/index.html`);
    await app.evaluate(() => {
      document.getElementById('codeInput').value = window.PoB2SampleBuild.xml;
      document.getElementById('btnDecode').click();
    });
    for (const card of ['ehp', 'dps']) {
      const area = app.locator(`[data-go-deeper="${card}"]`);
      await area.locator('[data-gd-run]').click();
      await area.locator('[data-gd-line]').filter({ hasText: /\S/ }).waitFor();
      const shown = await area.evaluate((el) => ({
        quick: el.querySelector('[data-gd-quick]').textContent,
        deep: el.querySelector('[data-gd-deep]').textContent,
        quickLabel: el.querySelector('[data-gd-quick-label]').textContent,
        deepLabel: el.querySelector('[data-gd-deep-label]').textContent,
        line: el.querySelector('[data-gd-line]').textContent,
        status: el.querySelector('[data-gd-status]').textContent.trim(),
      }));
      assert.match(shown.deep, /\d/, `${card}: no In-depth value: ${JSON.stringify(shown)}`);
      assert.equal(shown.deep, shown.quick, `${card}: ${JSON.stringify(shown)}`);
      assert.equal(shown.line, 'Confirmed within 0.1%.', `${card}: ${JSON.stringify(shown)}`);
      assert.equal(shown.quickLabel, 'WASM · 01b8050');
      assert.equal(shown.deepLabel, 'Lua · 01b8050');
      assert.equal(shown.status, '', `${card}: progress or error left on the card`);
    }
    assert.deepEqual(bodies.map((b) => b.overrides), [{}, {}], 'saved-config runs send no overrides');

    // The Scenario controls are Advanced-only (Batch 4); Quick/In-depth ran above at the default level.
    await app.evaluate(() => window.PoB2Levels.set('advanced'));
    // The Scenario dropdown and enemy level reach the request as PoB-native overrides.
    const ehp = app.locator('[data-go-deeper="ehp"]');
    await ehp.locator('[data-gd-boss]').selectOption('Pinnacle');
    await ehp.locator('[data-gd-level]').fill('83');
    await ehp.locator('[data-gd-run]').click();
    await ehp.locator('[data-gd-line]').filter({ hasText: /Pinnacle/ }).waitFor();
    assert.deepEqual(bodies.at(-1).overrides, { enemyIsBoss: 'Pinnacle', enemyLevel: 83 });
  } finally {
    await app.close();
  }
});

test('Picking a scenario preset sends its overrides and shows its beginner copy', { timeout: CALC_TIMEOUT_MS * 2 }, async () => {
  const fs = require('node:fs');
  const native = fs.readFileSync(path.join(REPO_ROOT, 'tests', 'fixtures', 'go-deeper', 'sample-calc.json'), 'utf8');
  const bodies = [];
  const app = await browser.newPage();
  app.setDefaultTimeout(CALC_TIMEOUT_MS);
  await app.route(`${RENDER_URL}/**`, async (route) => {
    const req = route.request();
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (req.url().endsWith('/api/calc')) bodies.push(JSON.parse(req.postData()));
    return route.fulfill({ status: 200, headers, contentType: 'application/json', body: req.url().endsWith('/api/calc') ? native : '{"status":"ok"}' });
  });
  try {
    await app.goto(`${baseUrl}/index.html`);
    await app.evaluate(() => {
      window.PoB2Levels.set('advanced');
      document.getElementById('codeInput').value = window.PoB2SampleBuild.xml;
      document.getElementById('btnDecode').click();
    });
    const dps = app.locator('[data-go-deeper="dps"]');
    await dps.locator('[data-gd-boss]').selectOption('CappedRes');
    assert.match(await dps.locator('[data-gd-preset-copy]').textContent(), /resistance cap/);
    await dps.locator('[data-gd-run]').click();
    await dps.locator('[data-gd-line]').filter({ hasText: /75% elemental resistance/ }).waitFor();
    assert.deepEqual(bodies.at(-1).overrides, {
      enemyIsBoss: 'Pinnacle', enemyFireResist: 75, enemyColdResist: 75, enemyLightningResist: 75,
    });
  } finally {
    await app.close();
  }
});

test('Level toggle changes which layers are open, gates scenario controls, and survives a reload', { timeout: CALC_TIMEOUT_MS }, async () => {
  const ctx = await browser.newContext();
  // Intermediate/Advanced pre-wake the Lua worker (Batch 9): answer its /health here instead of the real host.
  await ctx.route(`${RENDER_URL}/**`, (route) => route.fulfill({
    status: 200, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: '{"status":"ok"}',
  }));
  const app = await ctx.newPage();
  app.setDefaultTimeout(CALC_TIMEOUT_MS);
  const state = () => app.evaluate(() => ({
    level: document.documentElement.dataset.level,
    why: document.querySelector('details[data-layer="why"]').open,
    math: document.querySelector('details[data-layer="math"]').open,
    scenario: !document.querySelector('[data-go-deeper="ehp"] .gd-scenario').hidden,
  }));
  try {
    await app.goto(`${baseUrl}/index.html`);
    await app.evaluate(() => {
      document.getElementById('codeInput').value = window.PoB2SampleBuild.xml;
      document.getElementById('btnDecode').click();
    });
    await app.locator('[data-go-deeper="ehp"]').waitFor();
    assert.deepEqual(await state(), { level: 'beginner', why: false, math: false, scenario: false });
    await app.locator('[data-level-btn="intermediate"]').click();
    assert.deepEqual(await state(), { level: 'intermediate', why: true, math: false, scenario: false });
    await app.locator('[data-level-btn="advanced"]').click();
    assert.deepEqual(await state(), { level: 'advanced', why: true, math: true, scenario: true });
    await app.reload();
    await app.evaluate(() => {
      document.getElementById('codeInput').value = window.PoB2SampleBuild.xml;
      document.getElementById('btnDecode').click();
    });
    await app.locator('[data-go-deeper="ehp"]').waitFor();
    assert.deepEqual(await state(), { level: 'advanced', why: true, math: true, scenario: true });
  } finally {
    await ctx.close();
  }
});

test('Every layered card leads with a computed insight and a visual at Beginner, and page state refreshes it (Batches 5, 13)', { timeout: CALC_TIMEOUT_MS }, async () => {
  const ctx = await browser.newContext();
  const app = await ctx.newPage();
  app.setDefaultTimeout(CALC_TIMEOUT_MS);
  // A card on a hidden tab has no height: open its tab, then read it.
  const readCard = (name) => app.evaluate((cardName) => {
    const layers = [...document.querySelectorAll('[data-card-layers]')]
      .find((l) => l.closest('.forge-panel').querySelector('.panel-head h2').textContent.trim().startsWith(cardName));
    const panel = layers.closest('.forge-panel');
    const insight = layers.firstElementChild;
    const lead = insight.querySelector('[data-insight-lead]');
    return {
      card: cardName,
      level: document.documentElement.dataset.level,
      layersFollowHead: layers.previousElementSibling === panel.querySelector('.panel-head'),
      insightFirst: insight.matches('[data-layer-insight]') && insight.dataset.insightReady === 'true',
      visible: insight.getBoundingClientRect().height > 0,
      lead: lead ? lead.textContent.trim() : '',
      rec: (insight.querySelector('[data-insight-rec]') || {}).textContent || '',
      visual: Boolean(insight.querySelector('.insight-visual')),
      caption: [...insight.querySelectorAll('figcaption')].map((f) => f.textContent).join(' | '),
      why: layers.querySelector('details[data-layer="why"]').open,
      math: layers.querySelector('details[data-layer="math"]').open,
    };
  }, name);
  const openTab = (tab) => app.locator(`.tab-btn[data-tab="${tab}"]`).click();
  const TABS = {
    overview: ['Survivability & Bottleneck Diagnostics', 'Resistances & OverCap', 'Main Skill Damage Pipeline', 'Pools, Avoidance & Recovery'],
    skills: ['Support Gem Optimizer'],
    gear: ['Slot-by-Slot Rare Affix Audit'],
    boss: ['Damage Channel Threshold Matrix'],
  };
  try {
    await app.goto(`${baseUrl}/index.html`);
    await app.evaluate(() => {
      document.getElementById('codeInput').value = window.PoB2SampleBuild.xml;
      document.getElementById('btnDecode').click();
    });
    await app.locator('[data-insight-ready]').first().waitFor({ state: 'attached' });
    assert.equal(await app.locator('[data-card-layers]').count(), 7, 'expected the 7 layered cards');
    for (const [tab, names] of Object.entries(TABS)) {
      await openTab(tab);
      for (const name of names) {
        const c = await readCard(name);
        assert.equal(c.level, 'beginner');
        assert.ok(c.layersFollowHead && c.insightFirst && c.visible, `${c.card}: insight does not lead: ${JSON.stringify(c)}`);
        assert.match(c.lead, /^#1 .*\d/, `${c.card}: lead is not a ranked, computed insight: ${c.lead}`);
        assert.match(c.rec, /^Do this: \S/, `${c.card}: no recommendation`);
        assert.ok(c.visual, `${c.card}: no visual`);
        assert.deepEqual([c.why, c.math], [false, false], `${c.card}: deeper layers open at Beginner`);
      }
    }
    // Batch 14: the Survivability visual is a worst-first checklist (critical before warning before info).
    await openTab('overview');
    const fix = await app.evaluate(() => [...document.querySelectorAll('[data-fix-first] li')].map((li) => ({
      severity: li.dataset.severity, text: li.textContent.trim(),
    })));
    const rank = { critical: 0, warning: 1, info: 2 };
    assert.ok(fix.length >= 1 && fix.length <= 6, `checklist rows: ${fix.length}`);
    assert.ok(fix.every((r, i) => i === 0 || rank[fix[i - 1].severity] <= rank[r.severity]), `checklist order: ${JSON.stringify(fix)}`);
    assert.ok(fix.every((r) => r.text.length > 20), 'each row says what is wrong and what to do');
    // Batch 13: the optimizer and boss insights follow page state, not only the loaded build.
    await openTab('boss');
    assert.match((await readCard('Damage Channel Threshold Matrix')).lead, /^#1 Against Pinnacle Boss/);
    await app.locator('[data-boss-preset="uber"]').click();
    assert.match((await readCard('Damage Channel Threshold Matrix')).lead, /^#1 Against Uber Pinnacle Boss/);
    await openTab('skills');
    assert.match((await readCard('Support Gem Optimizer')).caption + (await readCard('Support Gem Optimizer')).lead, /Mapping mode/);
    await app.locator('.mode-btn[data-mode="bossing"]').click();
    const bossing = await readCard('Support Gem Optimizer');
    assert.match(bossing.caption + bossing.lead, /Bossing mode/);
    assert.ok(bossing.layersFollowHead && bossing.insightFirst, 'optimizer layers survive the mode change');
  } finally {
    await ctx.close();
  }
});

test('Ranking check explains Lua vs WASM top picks, and the AutoConfig plan runs as Go deeper (Batch 6)', { timeout: CALC_TIMEOUT_MS * 3 }, async () => {
  // WASM ranks supports for real. The Lua worker is replaced by its recorded answers for the sample build
  // (tests/fixtures/go-deeper/ranking-check.json: native LuaJIT on 01b8050, unused fields trimmed).
  const fs = require('node:fs');
  const fx = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests', 'fixtures', 'go-deeper', 'ranking-check.json'), 'utf8'));
  const sent = [];
  const app = await browser.newPage();
  app.setDefaultTimeout(CALC_TIMEOUT_MS);
  app.on('pageerror', (err) => console.error('pageerror (app):', err));
  await app.route(`${RENDER_URL}/**`, async (route) => {
    const req = route.request();
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const url = new URL(req.url());
    const body = req.method() === 'POST' ? JSON.parse(req.postData()) : {};
    const key = url.pathname === '/api/workbench' ? body.operation : url.pathname;
    sent.push({ key, body });
    const answer = fx.responses[key];
    if (!answer) return route.fulfill({ status: 200, headers, contentType: 'application/json', body: '{"status":"ok"}' });
    return route.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify(answer) });
  });
  try {
    await app.goto(`${baseUrl}/index.html`);
    await app.evaluate(() => {
      document.getElementById('codeInput').value = window.PoB2SampleBuild.xml;
      document.getElementById('btnDecode').click();
    });
    await app.locator('[data-advisor-tool="supports"]').first().click();
    const rank = app.locator('[data-go-deeper="rank"]');
    await rank.locator('[data-gd-run]').waitFor({ state: 'visible' });
    await rank.locator('[data-gd-run]').click();
    await rank.locator('[data-gd-line]').filter({ hasText: /\S/ }).waitFor();
    const shown = await rank.evaluate((el) => ({
      verdict: el.dataset.verdict,
      line: el.querySelector('[data-gd-line]').textContent,
      rows: [...el.querySelectorAll('[data-gd-rank-rows] tr')].map((tr) => tr.dataset.move),
      notes: el.querySelector('[data-gd-notes]').textContent,
      labels: [el.querySelector('[data-gd-quick-label]').textContent, el.querySelector('[data-gd-deep-label]').textContent],
      status: el.querySelector('[data-gd-status]').textContent.trim(),
    }));
    assert.deepEqual(sent.filter((s) => s.key !== '/health').map((s) => s.key), ['review', 'support_options', 'compare']);
    assert.deepEqual(sent.find((s) => s.key === 'compare').body.candidates, fx.compare_candidates, 'WASM picks map to the recorded Lua candidates');
    assert.equal(shown.verdict, fx.expect.verdict, JSON.stringify(shown));
    assert.equal(shown.line, fx.expect.line);
    assert.ok(shown.rows.length >= 2 && shown.rows.every((m) => ['same', 'up', 'down', 'untested'].includes(m)), JSON.stringify(shown.rows));
    assert.match(shown.notes, /Compare the order, not the % values/);
    assert.deepEqual(shown.labels, ['WASM · 01b8050', 'Lua · 01b8050']);
    assert.equal(shown.status, '');

    await app.evaluate(() => document.querySelector('.tab-btn[data-tab="workbench"]').click());
    const cfg = app.locator('[data-go-deeper="config"]');
    await cfg.locator('[data-gd-run]').click();
    await cfg.locator('[data-gd-line]').filter({ hasText: /\S/ }).waitFor();
    const plan = await cfg.evaluate((el) => ({
      line: el.querySelector('[data-gd-line]').textContent,
      rows: el.querySelectorAll('[data-gd-plan-rows] li').length,
      label: el.querySelector('[data-gd-deep-label]').textContent,
    }));
    assert.match(plan.line, /^Lua checked \d+ combat settings for 5 situations\./, JSON.stringify(plan));
    assert.equal(plan.rows, 5);
    assert.equal(plan.label, 'Lua · 01b8050');
  } finally {
    await app.close();
  }
});

// ---- Batch 11: the four WASM ops behind the Stat Weights, Passive Heatmap, Item Tester and Upgrade cards.
// Corpus monk (monk-configured, decoded from fixtures/corpus/monk-configured.code.txt). Each test runs the
// op between two plain calcs of the same XML: the worker keeps the build loaded, so any state an op leaves
// behind (customMods, boss config, swapped item or nodes) changes the second calc.
const fs = require('node:fs');

const MONK_XML = fs.readFileSync(path.join(REPO_ROOT, 'tests', 'fixtures', 'autoconfig', 'monk-configured.xml'), 'utf8');
const OP_TIMEOUT_MS = CALC_TIMEOUT_MS * 2;

// Runs `op(E, monkXml, ...args)` in the page between two baseline calcs; returns { base, result, again }.
function aroundOp(op, ...args) {
  return page.evaluate(
    async ({ src, xml, args }) => {
      // eslint-disable-next-line no-new-func
      const run = new Function(`return (${src})`)();
      const E = window.PoB2LiveEngine;
      const base = await E.runLiveCalculation(xml, {});
      const result = await run(E, xml, ...args);
      const again = await E.runLiveCalculation(xml, {});
      return { base, result, again };
    },
    { src: op.toString(), xml: MONK_XML, args },
  );
}

function assertRestored({ base, again }) {
  assert.ok(base.groups.length > 0 && base.defences_live.TotalEHP > 0, 'baseline calc must produce groups and EHP');
  assert.deepEqual(again.defences_live, base.defences_live, 'defences changed after the op');
  assert.deepEqual(
    again.groups.map((g) => [g.skill, g.total_dps]),
    base.groups.map((g) => [g.skill, g.total_dps]),
    'group DPS changed after the op',
  );
}

// Every number anywhere in the value is finite (guards NaN/Infinity and a string or null where a number belongs).
function assertNumbersFinite(value, where = 'result') {
  if (typeof value === 'number') assert.ok(Number.isFinite(value), `${where} is not finite: ${value}`);
  else if (Array.isArray(value)) value.forEach((v, i) => assertNumbersFinite(v, `${where}[${i}]`));
  else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => assertNumbersFinite(v, `${where}.${k}`));
}

function assertItemEvaluation(ev, slot) {
  for (const key of ['item_name', 'item_base', 'item_rarity', 'target_slot', 'replaced_item']) {
    assert.equal(typeof ev[key], 'string', `${key} should be a string: ${JSON.stringify(ev)}`);
  }
  assert.equal(ev.target_slot, slot);
  for (const key of ['base_dps', 'new_dps', 'dps_delta_pct', 'dps_delta_flat', 'base_ehp', 'new_ehp', 'ehp_delta_pct', 'ehp_delta_flat', 'life_delta', 'es_delta']) {
    assert.equal(typeof ev[key], 'number', `${key} should be a number`);
  }
  assert.ok(ev.base_dps > 0 && ev.base_ehp > 0, 'monk has DPS and EHP');
  // Deltas are new minus base (each printed to 2 decimals).
  assert.ok(Math.abs((ev.new_dps - ev.base_dps) - ev.dps_delta_flat) < 0.05, `dps flat delta mismatch: ${JSON.stringify(ev)}`);
  assert.ok(Math.abs((ev.new_ehp - ev.base_ehp) - ev.ehp_delta_flat) < 0.05, `ehp flat delta mismatch: ${JSON.stringify(ev)}`);
  assert.deepEqual(Object.keys(ev.resists), ['fire', 'cold', 'lightning', 'chaos']);
  for (const r of Object.values(ev.resists)) assert.ok(Math.abs((r.new - r.base) - r.delta) <= 1, `resist delta mismatch: ${JSON.stringify(r)}`);
  assert.deepEqual(Object.keys(ev.attributes), ['str', 'dex', 'int']);
  assert.ok(Array.isArray(ev.warnings) && ev.warnings.every((w) => typeof w === 'string'));
  assert.ok(Array.isArray(ev.equipped_slots) && ev.equipped_slots.length > 0);
  assertNumbersFinite(ev, 'evaluation');
}

const STAT_WEIGHT_IDS = [
  'gem_lvl', 'inc_dmg', 'speed', 'crit_dmg', 'crit_chance', 'flat_phys', 'flat_light', 'pen',
  'life', 'es', 'evasion', 'chaos_res',
];

test('stat_weights returns the 12 probes in order and restores the build', { timeout: OP_TIMEOUT_MS }, async () => {
  const out = await aroundOp(async (E, xml) => ({
    plain: await E.runStatWeights(xml),
    pinnacle: await E.runStatWeights(xml, { pinnacleBoss: true }),
  }));
  assertRestored(out);
  for (const [name, sw] of Object.entries(out.result)) {
    assert.equal(typeof sw.skill, 'string', `${name}: skill`);
    assert.equal(sw.pinnacle_boss, name === 'pinnacle');
    assert.ok(sw.base_dps > 0 && sw.base_ehp > 0, `${name}: baseline DPS/EHP ${sw.base_dps}/${sw.base_ehp}`);
    // Documented order: the probe table, offence first and then defence.
    assert.deepEqual(sw.probes.map((p) => p.id), STAT_WEIGHT_IDS, `${name}: probe order`);
    assert.deepEqual(sw.probes.map((p) => p.category), [...Array(8).fill('offense'), ...Array(4).fill('defense')]);
    for (const p of sw.probes) {
      assert.ok(p.short && p.mod, `${name}/${p.id}: labels`);
      for (const k of ['dps_delta_pct', 'dps_delta_flat', 'ehp_delta_pct', 'ehp_delta_flat']) {
        assert.equal(typeof p[k], 'number', `${name}/${p.id}.${k}`);
      }
    }
    assertNumbersFinite(sw, name);
    // Direction sanity: +Life never lowers EHP and +50% increased Damage never lowers DPS.
    assert.ok(sw.probes.find((p) => p.id === 'life').ehp_delta_pct > 0, `${name}: +Life should raise EHP`);
    assert.ok(sw.probes.find((p) => p.id === 'inc_dmg').dps_delta_pct >= 0, `${name}: +50% damage should not lower DPS`);
  }
});

test('passive_top_nodes ranks by value per point and restores the build', { timeout: OP_TIMEOUT_MS }, async () => {
  const out = await aroundOp((E, xml) => E.runPassiveTopNodes(xml));
  assertRestored(out);
  const r = out.result;
  assert.equal(typeof r.skill, 'string');
  assert.ok(r.allocated_count > 0 && r.evaluated_candidates > 0, JSON.stringify({ a: r.allocated_count, c: r.evaluated_candidates }));
  assert.ok(r.base_dps > 0 && r.base_ehp > 0);
  assert.ok(r.top_dps.length <= 5 && r.top_ehp.length <= 5 && r.weakest_leaves.length <= 3, 'list caps are 5 / 5 / 3');
  assert.ok(r.top_dps.length + r.top_ehp.length > 0, 'expected at least one worthwhile node to suggest');

  const nodeKeys = ['id', 'name', 'node_type', 'cost', 'dps_delta_pct', 'dps_per_point', 'ehp_delta_pct', 'ehp_per_point', 'stats', 'path', 'new_dps', 'new_ehp'];
  for (const n of [...r.top_dps, ...r.top_ehp]) {
    assert.deepEqual(Object.keys(n), nodeKeys);
    assert.ok(Number.isInteger(n.cost) && n.cost >= 1 && n.cost <= 5, `cost within maxDist: ${n.cost}`);
  }
  // Sort order: value per passive point, highest first (ties broken by the absolute gain); every row is a gain.
  const descendingBy = (rows, perPt, pct) => rows.every((row, i) => i === 0 || (
    rows[i - 1][perPt] > row[perPt] || (rows[i - 1][perPt] === row[perPt] && rows[i - 1][pct] >= row[pct])
  ));
  assert.ok(descendingBy(r.top_dps, 'dps_per_point', 'dps_delta_pct'), `top_dps order: ${JSON.stringify(r.top_dps.map((n) => n.dps_per_point))}`);
  assert.ok(descendingBy(r.top_ehp, 'ehp_per_point', 'ehp_delta_pct'), `top_ehp order: ${JSON.stringify(r.top_ehp.map((n) => n.ehp_per_point))}`);
  assert.ok(r.top_dps.every((n) => n.dps_delta_pct > 0), 'top_dps rows must raise DPS');
  assert.ok(r.top_ehp.every((n) => n.ehp_delta_pct > 0), 'top_ehp rows must raise EHP');
  // Weakest leaves: smallest combined |DPS| + |EHP| impact first (values are printed to 2 decimals: one rounding step of slack).
  const impact = (n) => Math.abs(n.dps_delta_pct) + Math.abs(n.ehp_delta_pct);
  for (let i = 1; i < r.weakest_leaves.length; i += 1) {
    assert.ok(impact(r.weakest_leaves[i - 1]) <= impact(r.weakest_leaves[i]) + 0.02, `weakest_leaves order: ${JSON.stringify(r.weakest_leaves)}`);
  }
  assertNumbersFinite(r);
});

test('test_item evaluates a pasted rare on a slot and restores the build', { timeout: OP_TIMEOUT_MS }, async () => {
  const ring = [
    'Rarity: RARE', 'Vanguard Loop', 'Prismatic Ring', 'Quality: 20',
    '+125 to maximum Life', '+38% to Fire Resistance', '+34% to Cold Resistance', '+30 to Dexterity',
  ].join('\n');
  const out = await aroundOp(async (E, xml, text) => {
    const withSlot = await E.runItemTest(xml, text, { slot: 'Ring 1' });
    let emptyError = null;
    try {
      await E.runItemTest(xml, '   ');
    } catch (err) {
      emptyError = err.message;
    }
    return { withSlot, emptyError };
  }, ring);
  assertRestored(out);
  assertItemEvaluation(out.result.withSlot, 'Ring 1');
  assert.equal(out.result.withSlot.item_rarity.toUpperCase(), 'RARE');
  assert.match(out.result.emptyError || '', /Paste a PoE2 item tooltip/);
});

test('suggest_upgrade builds a rare for the chosen or weakest slot and restores the build', { timeout: OP_TIMEOUT_MS }, async () => {
  const out = await aroundOp(async (E, xml) => ({
    ring: await E.runSuggestUpgrade(xml, { slot: 'Ring 1' }),
    auto: await E.runSuggestUpgrade(xml),
  }));
  assertRestored(out);
  assert.equal(out.result.ring.target_slot, 'Ring 1');
  assert.match(out.result.ring.reason, /^Targeted Ring 1/);
  assert.match(out.result.auto.reason, /^Auto-selected .+ as your weakest rare slot/);
  for (const [name, up] of Object.entries(out.result)) {
    assert.match(up.suggested_item_text, /^Rarity: RARE\n.+\n.+\nQuality: 20\n/, `${name}: suggested item text`);
    assert.equal(up.suggested_item_text.split('\n').length, 10, `${name}: 4 header lines + 6 mods`);
    assertItemEvaluation(up.evaluation, up.target_slot);
    assertNumbersFinite(up, name);
  }
});

// ---- poe2brain adoption item 2: forecast = actual. For every ranked suggestion, apply the #1 result to the build's XML
// for real and recalculate from a fresh load (the parity op reloads and reads PoB's mainOutput): the measured DPS and EHP
// must equal the forecast. Runs on every corpus build; no expected number comes from any build.
const zlib = require('node:zlib');

const CORPUS_DIR = path.join(REPO_ROOT, 'tests', 'fixtures', 'corpus');
const CORPUS = fs.readdirSync(CORPUS_DIR).filter((f) => f.endsWith('.code.txt')).sort().map((f) => ({
  name: f.slice(0, -'.code.txt'.length),
  xml: zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(CORPUS_DIR, f), 'utf8').trim(), 'base64url')).toString('utf8'),
}));
// Forecasts and fresh loads are the same PoB calc at the same pin; the slack covers 2-decimal JSON on item rows only.
const FORECAST_REL = 1e-4;
const FORECAST_ABS = 0.01;

function assertForecast(actual, forecast, what) {
  assert.ok(Number.isFinite(actual) && Number.isFinite(forecast), `${what}: non-finite (${actual} vs ${forecast})`);
  const tol = Math.max(FORECAST_ABS, FORECAST_REL * Math.max(Math.abs(actual), Math.abs(forecast)));
  assert.ok(Math.abs(actual - forecast) <= tol, `${what}: applied ${actual} vs forecast ${forecast}`);
}

// In the page: XML edits that make a suggestion real, plus a fresh-load measurement.
const PAGE_HELPERS = `({
  parse: (xml) => new DOMParser().parseFromString(xml, 'application/xml'),
  serialize: (doc) => new XMLSerializer().serializeToString(doc),
  activeSkills(doc) {
    const skills = doc.querySelector('Skills');
    const sets = [...skills.querySelectorAll(':scope > SkillSet')];
    const active = sets.find((s) => s.getAttribute('id') === skills.getAttribute('activeSkillSet')) || sets[0] || skills;
    return [...active.querySelectorAll(':scope > Skill')];
  },
  addSupport(xml, xmlGroup, gem) {
    const doc = this.parse(xml);
    const skill = this.activeSkills(doc)[xmlGroup - 1];
    const el = doc.createElement('Gem');
    for (const [k, v] of Object.entries({ skillId: gem.skill_id, level: gem.level, quality: 0, enabled: 'true', count: 1 })) el.setAttribute(k, String(v));
    skill.appendChild(el);
    return this.serialize(doc);
  },
  replaceSupport(xml, xmlGroup, oldName, gem) {
    const doc = this.parse(xml);
    const skill = this.activeSkills(doc)[xmlGroup - 1];
    const want = String(oldName).toLowerCase();
    const olds = [...skill.querySelectorAll(':scope > Gem')]
      .filter((g) => g.getAttribute('enabled') !== 'false' && String(g.getAttribute('nameSpec')).toLowerCase() === want);
    if (!olds.length) throw new Error('replaceSupport: no enabled gem named ' + oldName);
    const el = doc.createElement('Gem');
    for (const [k, v] of Object.entries({ skillId: gem.skill_id, level: gem.level, quality: 0, enabled: 'true', count: 1 })) el.setAttribute(k, String(v));
    skill.replaceChild(el, olds[olds.length - 1]);
    return this.serialize(doc);
  },
  allocate(xml, ids) {
    const doc = this.parse(xml);
    const tree = doc.querySelector('Tree');
    const specs = [...tree.querySelectorAll(':scope > Spec')];
    const spec = specs[(Number(tree.getAttribute('activeSpec')) || 1) - 1] || specs[0];
    const nodes = new Set((spec.getAttribute('nodes') || '').split(',').filter(Boolean));
    ids.forEach((id) => nodes.add(String(id)));
    spec.setAttribute('nodes', [...nodes].join(','));
    return this.serialize(doc);
  },
  equip(xml, slot, raw) {
    const doc = this.parse(xml);
    const items = doc.querySelector('Items');
    const id = 1 + Math.max(0, ...[...items.querySelectorAll(':scope > Item')].map((i) => Number(i.getAttribute('id')) || 0));
    const item = doc.createElement('Item');
    item.setAttribute('id', String(id));
    item.textContent = raw;
    items.insertBefore(item, items.firstChild);
    const sets = [...items.querySelectorAll(':scope > ItemSet')];
    const set = sets.find((s) => s.getAttribute('id') === items.getAttribute('activeItemSet')) || sets[0];
    let el = [...set.querySelectorAll(':scope > Slot')].find((s) => s.getAttribute('name') === slot);
    if (!el) { el = doc.createElement('Slot'); el.setAttribute('name', slot); set.appendChild(el); }
    el.setAttribute('itemId', String(id));
    return this.serialize(doc);
  },
  async measure(E, xml) {
    const s = (await E.runWasmParity(xml)).stats;
    return { dps: s.CombinedDPS ?? s.TotalDPS ?? 0, ehp: s.TotalEHP };
  },
})`;

for (const build of CORPUS) {
  test(`forecast = actual on ${build.name}: #1 support, #1 DPS and EHP passive, item test and upgrade, applied for real`, { timeout: OP_TIMEOUT_MS * 3 }, async () => {
    const out = await page.evaluate(async ({ xml, helpers }) => {
      // eslint-disable-next-line no-new-func
      const H = new Function(`return ${helpers}`)();
      const E = window.PoB2LiveEngine;
      const rows = [];
      const sr = await E.runSupportRanker(xml);
      const top = sr.top_supports[0];
      if (top) {
        const applied = sr.mode === 'replace'
          ? H.replaceSupport(xml, sr.socket_group, sr.replaces, top)
          : H.addSupport(xml, sr.socket_group, top);
        rows.push({ what: `#1 support ${top.name}${sr.mode === 'replace' ? ` replacing ${sr.replaces}` : ''}`, forecast: top.combined_dps_new,
          actual: (await H.measure(E, applied)).dps });
      }
      const pt = await E.runPassiveTopNodes(xml);
      for (const [list, key] of [[pt.top_dps, 'dps'], [pt.top_ehp, 'ehp']]) {
        const node = list[0];
        if (!node) continue;
        const actual = await H.measure(E, H.allocate(xml, node.path));
        rows.push({ what: `#1 ${key} passive ${node.name}: DPS`, forecast: node.new_dps, actual: actual.dps });
        rows.push({ what: `#1 ${key} passive ${node.name}: EHP`, forecast: node.new_ehp, actual: actual.ehp });
      }
      for (const slot of ['auto', 'Ring 1']) {
        const up = await E.runSuggestUpgrade(xml, { slot });
        const ev = up.evaluation;
        const actual = await H.measure(E, H.equip(xml, ev.target_slot, up.suggested_item_text));
        rows.push({ what: `upgrade (${slot}) on ${ev.target_slot}: DPS`, forecast: ev.new_dps, actual: actual.dps });
        rows.push({ what: `upgrade (${slot}) on ${ev.target_slot}: EHP`, forecast: ev.new_ehp, actual: actual.ehp });
        const tested = await E.runItemTest(xml, up.suggested_item_text, { slot: ev.target_slot });
        rows.push({ what: `test_item on ${ev.target_slot}: DPS`, forecast: tested.new_dps, actual: actual.dps });
        rows.push({ what: `test_item on ${ev.target_slot}: EHP`, forecast: tested.new_ehp, actual: actual.ehp });
      }
      return { rows, support: Boolean(top), passives: pt.top_dps.length + pt.top_ehp.length };
    }, { xml: build.xml, helpers: PAGE_HELPERS });
    for (const r of out.rows) assertForecast(r.actual, r.forecast, `[${build.name}] ${r.what}`);
    assert.ok(out.rows.length >= 4, `[${build.name}] expected the item rows at least: ${JSON.stringify(out.rows)}`);
  });
}

// Import integrity (worker/import_integrity.lua, fetched by the WASM worker): every corpus build and the sample load
// with no main-group mismatch; a copy with a fake node id and an item on a fake base reports both. No build's numbers involved.
const FAKE_NODE = '999999';
const BREAK_HELPERS = `({
  broken(xml, fakeNode) {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const tree = doc.querySelector('Tree');
    const specs = [...tree.querySelectorAll(':scope > Spec')];
    const spec = specs[Math.min(Number(tree.getAttribute('activeSpec')) || 1, specs.length) - 1];
    spec.setAttribute('nodes', [spec.getAttribute('nodes'), fakeNode].filter(Boolean).join(','));
    const items = doc.querySelector('Items');
    const sets = [...items.querySelectorAll(':scope > ItemSet')];
    const set = sets.find((s) => s.getAttribute('id') === items.getAttribute('activeItemSet')) || sets[0];
    const slot = set && [...set.querySelectorAll(':scope > Slot')].find((s) => {
      const id = s.getAttribute('itemId');
      return id && id !== '0' && items.querySelector(':scope > Item[id="' + id + '"]');
    });
    if (slot) items.querySelector(':scope > Item[id="' + slot.getAttribute('itemId') + '"]').textContent = 'Rarity: NORMAL\\nWorkbench Test Nonexistent Base\\n';
    return { xml: new XMLSerializer().serializeToString(doc), slot: slot && slot.getAttribute('name') };
  },
})`;

test('import warnings: no main-group mismatch on real builds, and a fake node and base are reported', { timeout: OP_TIMEOUT_MS * 2 }, async () => {
  const builds = [{ name: 'sample', xml: await page.evaluate(() => window.PoB2SampleBuild.xml) }, ...CORPUS];
  for (const build of builds) {
    const out = await page.evaluate(async ({ xml, helpers, fakeNode }) => {
      // eslint-disable-next-line no-new-func
      const H = new Function(`return ${helpers}`)();
      const E = window.PoB2LiveEngine;
      const clean = (await E.runLiveCalculation(xml, { includeGroups: false })).import_warnings;
      const b = H.broken(xml, fakeNode);
      const broken = (await E.runLiveCalculation(b.xml, { includeGroups: false })).import_warnings;
      return { clean, broken, slot: b.slot };
    }, { xml: build.xml, helpers: BREAK_HELPERS, fakeNode: FAKE_NODE });
    assert.ok(Array.isArray(out.clean), `[${build.name}] import_warnings is a list: ${JSON.stringify(out.clean)}`);
    const cleanByCode = Object.fromEntries(out.clean.map((w) => [w.code, w]));
    // PoE2 1.0 (01b8050) changed PassiveTreeJewelDistanceMultiplier (1.2 -> 0.84 in Misc.lua:38), so legacy
    // 0_5 fixtures with radius jewels (Controlled Metamorphosis) may legitimately drop out-of-radius nodes.
    assert.ok(!cleanByCode.main_group_mismatch,
      `[${build.name}] main-skill mismatch: ${JSON.stringify(out.clean)}`);
    const baselineDropped = (cleanByCode.nodes_dropped && cleanByCode.nodes_dropped.count) || 0;
    const found = Object.fromEntries(out.broken.map((w) => [w.code, w]));
    assert.ok(found.nodes_dropped && found.nodes_dropped.count === baselineDropped + 1 && found.nodes_dropped.detail.split(',').includes(FAKE_NODE),
      `[${build.name}] fake node reported: ${JSON.stringify(out.broken)}`);
    if (out.slot) {
      assert.ok(found.items_unresolved && found.items_unresolved.detail.split(',').includes(out.slot),
        `[${build.name}] fake base reported on ${out.slot}: ${JSON.stringify(out.broken)}`);
    }
  }
});
