// End-to-end checks for the in-browser PoB2 WASM worker (js/pob2-wasm-worker.js via js/live-engine.js).
// Run: node --test tests/e2e/   (needs the `playwright` package and a Chromium build)
//
// Covers the P1 fixes that only show up in a real browser:
//   - What-If / flasks-off evaluation restores the loaded build (the VM keeps it across messages)
//   - An aborted parity request rejects with AbortError and its late reply never resolves a later request
//   - Support ranker maps decoder (XML-order) group numbers onto PoB's live socketGroupList

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const { chromium } = require('playwright');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const CALC_TIMEOUT_MS = 180_000;

let server;
let browser;
let page;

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
  const harness = `http://127.0.0.1:${port}/tests/e2e/harness.html`;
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
  assert.ok(res.parityAgain.stats && res.parityAgain.stats.FullDPS > 0, 'parity still works after an abort');
});

test('support ranker maps XML group numbers onto live socket groups', { timeout: CALC_TIMEOUT_MS * 2 }, async () => {
  // A sourced group with no matching item is dropped by CalcSetup after load, shifting every later
  // group down one slot in socketGroupList. XML group 1 is the ghost; 2 is Storm Wave; 3 is Falling Thunder.
  const ghost = '<Skill enabled="true" includeInFullDPS="false" source="Item:9999:Ghost Ring" slot="Ring 1" '
    + 'mainActiveSkill="1"><Gem nameSpec="Storm Wave" level="20" quality="0" enabled="true" '
    + 'skillId="StormWavePlayer" gemId="Metadata/Items/Gems/SkillGemStormWave"/></Skill>\n      ';
  const res = await inPage(async (E, xml, ghostSkill) => {
    const shifted = xml.replace('<Skill ', ghostSkill + '<Skill ');
    const out = {};
    for (const idx of [1, 2, 3]) {
      try {
        const sr = await E.runSupportRanker(shifted, { socketGroup: idx });
        out[idx] = { skill: sr.skill, group: sr.socket_group, ranked: sr.compatible_count };
      } catch (err) {
        out[idx] = { error: err.message };
      }
    }
    return out;
  }, ghost);

  assert.match(res[1].error || '', /not active in PoB/, `dropped group should error: ${JSON.stringify(res[1])}`);
  assert.deepEqual([res[2].skill, res[2].group], ['Storm Wave', 2]);
  assert.deepEqual([res[3].skill, res[3].group], ['Falling Thunder', 3]);
  assert.ok(res[3].ranked > 0, 'expected compatible supports to rank');
});
