// Re-records tests/fixtures/go-deeper/{sample-calc,ranking-check}.json from a running native worker (PoB2 97b8e1d).
// Usage: node tests/fixtures/go-deeper/record.cjs [http://127.0.0.1:8080]
// Run it after changing js/sample-build.js. It drives the real page (WASM runs for real) with the hosted worker URL
// forwarded to the local one, records the native answers, and trims fields the client does not read.
const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const { spawn } = require('node:child_process');
const { chromium } = require('playwright');

const REPO = path.resolve(__dirname, '..', '..', '..');
const OUT = __dirname;
const WORKER = process.argv[2] || 'http://127.0.0.1:8080';
const RENDER_URL = 'https://pob2-workbench-worker.onrender.com';
const HEADERS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' };

const freePort = () => new Promise((res) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => k in o).map((k) => [k, o[k]]));

(async () => {
  const port = await freePort();
  const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: REPO, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1500));
  const browser = await chromium.launch();
  try {
    const app = await browser.newPage();
    app.setDefaultTimeout(600_000);
    const recorded = {};
    let candidates = null;
    await app.route(`${RENDER_URL}/**`, async (route) => {
      const req = route.request();
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: HEADERS });
      const url = new URL(req.url());
      const body = req.method() === 'POST' ? JSON.parse(req.postData()) : null;
      const res = await fetch(WORKER + url.pathname, { method: req.method(), headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
      const text = await res.text();
      const key = url.pathname === '/api/workbench' ? body.operation : url.pathname;
      if (key !== '/health' && res.ok) recorded[key] = JSON.parse(text);
      if (key === 'compare') candidates = body.candidates;
      return route.fulfill({ status: res.status, headers: HEADERS, contentType: 'application/json', body: text });
    });
    await app.goto(`http://127.0.0.1:${port}/index.html`);
    const xml = await app.evaluate(() => window.PoB2SampleBuild.xml);

    // sample-calc.json: the /api/calc answer for the sample build, saved-config run (no overrides).
    const calc = await (await fetch(`${WORKER}/api/calc`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ xml, overrides: {} }) })).json();
    const sample = {
      defences_live: pick(calc.defences_live, ['ChaosMaximumHitTaken', 'ColdMaximumHitTaken', 'EnergyShield', 'FireMaximumHitTaken', 'Life', 'LightningMaximumHitTaken', 'PhysicalMaximumHitTaken', 'TotalEHP']),
      groups: calc.groups.map((g) => pick(g, ['active', 'average_damage', 'combined_dps', 'group', 'show_average', 'skill', 'speed', 'sub_count', 'total_dps', 'xml_index'])),
      pob2_commit: calc.pob2_commit,
      what_if_results: [],
    };
    fs.writeFileSync(path.join(OUT, 'sample-calc.json'), JSON.stringify(sample, null, 1) + '\n');

    // ranking-check.json: drive the page exactly as the Batch 6 e2e does.
    await app.evaluate(() => { document.getElementById('codeInput').value = window.PoB2SampleBuild.xml; document.getElementById('btnDecode').click(); });
    await app.locator('[data-advisor-tool="supports"]').first().click();
    const rank = app.locator('[data-go-deeper="rank"]');
    await rank.locator('[data-gd-run]').waitFor({ state: 'visible' });
    await rank.locator('[data-gd-run]').click();
    await rank.locator('[data-gd-line]').filter({ hasText: /\S/ }).waitFor();
    const shown = await rank.evaluate((el) => ({ verdict: el.dataset.verdict, line: el.querySelector('[data-gd-line]').textContent }));
    await app.evaluate(() => document.querySelector('.tab-btn[data-tab="workbench"]').click());
    const cfg = app.locator('[data-go-deeper="config"]');
    await cfg.locator('[data-gd-run]').click();
    await cfg.locator('[data-gd-line]').filter({ hasText: /\S/ }).waitFor();

    const r = recorded;
    const stat = (o) => pick(o, ['CombinedDPS', 'FullDPS']);
    const fx = {
      _note: 'Native LuaJIT answers on PoB2 97b8e1d for js/sample-build.js, recorded from the local worker by tests/fixtures/go-deeper/record.cjs; fields the client does not read are trimmed.',
      responses: {
        review: {
          ...pick(r.review, ['engine', 'contract_version', 'pob_commit', 'pob_version']),
          baseline: { main_group: r.review.baseline.main_group },
          groups: r.review.groups.map((g) => ({ ...pick(g, ['group', 'xml_index', 'skill', 'enabled']), supports: (g.supports || []).map((s) => pick(s, ['enabled', 'id', 'name'])) })),
        },
        support_options: { candidates: r.support_options.candidates.map((c) => pick(c, ['id', 'name'])), ...pick(r.support_options, ['pob_version', 'engine', 'pob_commit', 'contract_version']) },
        compare: {
          ...pick(r.compare, ['engine', 'contract_version', 'pob_commit', 'pob_version', 'baselines']),
          results: r.compare.results.map((x) => ({
            index: x.index, name: x.name,
            profiles: Object.fromEntries(Object.entries(x.profiles || {}).map(([k, p]) => [k, { stats: stat(p.stats), delta: stat(p.delta) }])),
          })),
        },
        '/autoconfig/plan': r['/autoconfig/plan'],
      },
      compare_candidates: candidates,
      expect: shown,
    };
    fs.writeFileSync(path.join(OUT, 'ranking-check.json'), JSON.stringify(fx, null, 1) + '\n');
    console.log('recorded', shown, 'candidates', candidates.length);
  } finally {
    await browser.close();
    server.kill();
  }
})().catch((e) => { console.error(e); process.exit(1); });
