/* Go deeper (outline §4, D15/D22): per-card opt-in Lua run for the EHP and skill DPS cards.
   Quick = in-browser WASM calc; In-depth = the native Lua worker's /api/calc under the chosen Scenario
   (PoB-native enemyIsBoss + enemyLevel overrides, validated by autoconfig_engine.lua). Both use PoB2 rev 5b1fd93. */
(function (global) {
  'use strict';

  const DEFAULT_REV = '5b1fd93';
  const PARITY_PCT = 0.1; // "Confirmed within 0.1%"
  const VERSION_DIFF_PCT = 1; // saved XML stats vs computed: beyond rounding noise
  const BOSS_LABELS = { None: 'a normal monster', Boss: 'a standard boss', Pinnacle: 'a Pinnacle boss', Uber: 'an Uber Pinnacle boss' };

  const CARDS = {
    ehp: {
      anchor: 'defenceMetrics',
      title: 'Total EHP',
      noun: 'EHP',
      xmlKey: 'TotalEHP',
      pick: (calc) => num(calc && calc.defences_live && calc.defences_live.TotalEHP),
    },
    dps: {
      anchor: 'damagePipeline',
      title: 'Main skill DPS',
      noun: 'DPS',
      xmlKey: 'CombinedDPS',
      pick: (calc, build) => mainSkillDps(calc, build),
    },
  };

  let build = null;
  let quickPromise = null; // one WASM calc per loaded build, shared by both cards
  const state = {}; // per card: { running, controller, timer }

  function num(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function fmt(v) {
    if (v === null || v === undefined) return '—';
    const a = Math.abs(v);
    if (a >= 1e6) return `${(v / 1e6).toFixed(2)}M`;
    if (a >= 1e4) return `${(v / 1e3).toFixed(1)}k`;
    return Math.round(v).toLocaleString('en-US');
  }

  // Same rule for both engines: the decoder's main group (XML numbering), its best active skill; else the best group.
  function mainSkillDps(calc, b) {
    const groups = (calc && calc.groups) || [];
    if (!groups.length) return null;
    const main = ((b && b.skills) || []).find((s) => s.is_main);
    const rows = main ? groups.filter((g) => g.xml_index === main.group) : [];
    const pool = rows.length ? rows : groups;
    return Math.max(...pool.map((g) => num(g.combined_dps) || 0));
  }

  function pct(from, to) {
    if (!(from > 0) || to === null) return null;
    return ((to - from) / from) * 100;
  }

  function signedPct(p) {
    const r = Math.round(p * 10) / 10;
    return `${r > 0 ? '+' : r < 0 ? '−' : '±'}${Math.abs(r).toFixed(Math.abs(r) < 10 ? 1 : 0)}%`;
  }

  const isAdvanced = () => document.documentElement.dataset.level === 'advanced';

  // Scenario controls are an Advanced-level feature (D17): below it they're hidden and never sent.
  function applyLevel() {
    document.querySelectorAll('[data-go-deeper] .gd-scenario').forEach((el) => { el.hidden = !isAdvanced(); });
  }

  function scenarioOf(root) {
    if (!isAdvanced()) return {};
    const boss = root.querySelector('[data-gd-boss]').value;
    const levelRaw = root.querySelector('[data-gd-level]').value.trim();
    const overrides = {};
    if (boss) overrides.enemyIsBoss = boss;
    if (levelRaw !== '') {
      const lvl = Math.round(Number(levelRaw));
      if (Number.isFinite(lvl) && lvl >= 1 && lvl <= 100) overrides.enemyLevel = lvl;
    }
    return overrides;
  }

  function scenarioWords(overrides) {
    const parts = [];
    if (overrides.enemyIsBoss) parts.push(`against ${BOSS_LABELS[overrides.enemyIsBoss] || overrides.enemyIsBoss}`);
    if (overrides.enemyLevel) parts.push(`at enemy level ${overrides.enemyLevel}`);
    return parts.join(' ');
  }

  // One plain-words line for the Quick -> In-depth delta.
  function deltaLine(card, quick, deep, overrides) {
    const p = pct(quick, deep);
    if (p === null) return `In-depth ${card.noun} is ${fmt(deep)}.`;
    const scenario = scenarioWords(overrides);
    if (Math.abs(p) <= PARITY_PCT) {
      return scenario ? `${capital(scenario)}: no change in ${card.noun} (within 0.1%).` : 'Confirmed within 0.1%.';
    }
    if (scenario) return `${capital(scenario)}: ${signedPct(p)} ${card.noun}.`;
    return `The Lua engine differs from the quick estimate by ${signedPct(p)} ${card.noun}.`;
  }

  function capital(s) {
    return s ? s[0].toUpperCase() + s.slice(1) : s;
  }

  function areaHtml(key) {
    const card = CARDS[key];
    return `
      <div class="go-deeper" data-go-deeper="${key}">
        <div class="gd-banner" data-gd-banner hidden></div>
        <div class="gd-controls">
          <button type="button" class="btn btn-secondary btn-sm" data-gd-run>Go deeper (~45 s)</button>
          <label class="gd-scenario">Scenario
            <select data-gd-boss aria-label="${esc(card.title)} scenario">
              <option value="">Build's saved config</option>
              <option value="None">No boss</option>
              <option value="Boss">Standard boss</option>
              <option value="Pinnacle">Pinnacle boss</option>
              <option value="Uber">Uber Pinnacle boss</option>
            </select>
          </label>
          <label class="gd-scenario">Enemy level
            <input type="number" min="1" max="100" step="1" inputmode="numeric" data-gd-level placeholder="saved" aria-label="${esc(card.title)} enemy level" />
          </label>
        </div>
        <div class="gd-status" data-gd-status role="status" aria-live="polite"></div>
        <div class="gd-result" data-gd-result hidden>
          <div class="gd-row">
            <span class="gd-cell"><span class="gd-k">Quick</span><strong data-gd-quick>—</strong><span class="gd-label" data-gd-quick-label></span></span>
            <span class="gd-arrow" aria-hidden="true">→</span>
            <span class="gd-cell"><span class="gd-k">In-depth</span><strong data-gd-deep>—</strong><span class="gd-label" data-gd-deep-label></span></span>
          </div>
          <div class="gd-bar" aria-hidden="true"><span data-gd-bar></span></div>
          <p class="gd-line" data-gd-line></p>
        </div>
      </div>`;
  }

  function ensureArea(key) {
    const anchor = document.getElementById(CARDS[key].anchor);
    if (!anchor) return null;
    const panel = anchor.closest('.forge-panel') || anchor.parentElement;
    let root = panel.querySelector(`[data-go-deeper="${key}"]`);
    if (!root) {
      anchor.insertAdjacentHTML('afterend', areaHtml(key));
      root = panel.querySelector(`[data-go-deeper="${key}"]`);
      root.querySelector('[data-gd-run]').addEventListener('click', () => run(key));
      applyLevel();
    }
    return root;
  }

  function wasmRev() {
    const info = global.PoB2LiveEngine && global.PoB2LiveEngine.getWasmInfo && global.PoB2LiveEngine.getWasmInfo();
    const c = info && (info.pob2Commit || info.pob2_commit);
    return c ? String(c).slice(0, 7) : DEFAULT_REV;
  }

  function quick() {
    if (!quickPromise) {
      const b = build;
      quickPromise = global.PoB2LiveEngine.runWasmCalc(b.raw_xml).catch((err) => {
        if (b === build) quickPromise = null; // let a retry re-run it
        throw err;
      });
    }
    return quickPromise;
  }

  function stop(key) {
    const s = state[key];
    if (!s) return;
    if (s.timer) clearInterval(s.timer);
    if (s.controller) s.controller.abort();
    delete state[key];
  }

  function reset(key) {
    stop(key);
    const root = ensureArea(key);
    if (!root) return;
    root.querySelector('[data-gd-result]').hidden = true;
    root.querySelector('[data-gd-status]').innerHTML = '';
    root.querySelector('[data-gd-banner]').hidden = true;
    root.querySelector('[data-gd-run]').disabled = false;
    root.querySelector('[data-gd-boss]').value = '';
    root.querySelector('[data-gd-level]').value = '';
  }

  function plainError(err) {
    const msg = String((err && err.message) || err || '');
    if (/timed out/i.test(msg)) return 'The Lua engine did not answer within 90 s. It may still be waking up after being idle; retrying usually works.';
    if (/INVALID_CONFIG/.test(msg)) return `The scenario was rejected: ${msg.replace(/^.*INVALID_CONFIG:\s*/, '')}`;
    if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) return "Couldn't reach the Lua engine. Check your connection, then retry.";
    return `The Lua engine couldn't finish: ${msg || 'unknown error'}`;
  }

  function isNetworkError(err) {
    return /Failed to fetch|NetworkError|Load failed/i.test(String((err && err.message) || err || ''));
  }

  // A sleeping host answers its wake-up requests with a bare 502 (no CORS headers), which the browser reports as a
  // network error. Treat those as "waking" and retry inside one ~90 s budget (outline §5) before giving up.
  async function deepCalcWithWake(xml, overrides, signal, onWaking) {
    const budget = global.PoB2LiveEngine.GO_DEEPER_TIMEOUT_MS || 90000;
    const deadline = Date.now() + budget;
    for (;;) {
      try {
        return await global.PoB2LiveEngine.runDeepCalc(xml, overrides, { signal, timeoutMs: Math.max(1000, deadline - Date.now()) });
      } catch (err) {
        if (signal.aborted || !isNetworkError(err)) throw err;
        if (Date.now() + 5000 >= deadline) throw new Error(`Worker request timed out after ${Math.round(budget / 1000)}s`);
        onWaking();
        await new Promise((r) => setTimeout(r, 5000));
        if (signal.aborted) throw err;
      }
    }
  }

  async function run(key) {
    if (!build || !build.raw_xml || !global.PoB2LiveEngine) return;
    const card = CARDS[key];
    const root = ensureArea(key);
    stop(key);
    const myBuild = build;
    const overrides = scenarioOf(root);
    const btn = root.querySelector('[data-gd-run]');
    const status = root.querySelector('[data-gd-status]');
    const result = root.querySelector('[data-gd-result]');
    const controller = new AbortController();
    const started = Date.now();
    btn.disabled = true;
    let waking = false;
    const tick = () => {
      const s = Math.round((Date.now() - started) / 1000);
      const what = waking ? 'Waking the Lua engine, retrying…' : 'Running full PoB in Lua…';
      status.innerHTML = `<span class="gd-spinner" aria-hidden="true"></span> ${what} ${s} s <span class="gd-hint">(usually about 45 s; the first run after the engine has been idle can take up to 90 s)</span>`;
    };
    tick();
    state[key] = { controller, timer: setInterval(tick, 1000) };

    // Quick (WASM) first if it isn't there yet, so a Lua failure still leaves the Quick number on the card.
    const quickRun = quick().then((calc) => {
      if (myBuild !== build) return null;
      const q = card.pick(calc, myBuild);
      showQuick(root, card, q, calc && calc.pob2_commit);
      return q;
    }, () => null);
    try {
      const [deepCalc, q] = await Promise.all([
        deepCalcWithWake(myBuild.raw_xml, overrides, controller.signal, () => { waking = true; tick(); }),
        quickRun,
      ]);
      if (myBuild !== build) return;
      const deep = card.pick(deepCalc, myBuild);
      const rev = deepCalc && deepCalc.pob2_commit ? String(deepCalc.pob2_commit).slice(0, 7) : DEFAULT_REV;
      result.hidden = false;
      root.querySelector('[data-gd-deep]').textContent = fmt(deep);
      root.querySelector('[data-gd-deep-label]').textContent = `Lua · ${rev}`;
      root.querySelector('[data-gd-line]').textContent = deltaLine(card, q, deep, overrides);
      const p = pct(q, deep);
      const bar = root.querySelector('[data-gd-bar]');
      bar.style.width = `${Math.min(100, Math.abs(p || 0))}%`;
      bar.className = p > PARITY_PCT ? 'is-up' : p < -PARITY_PCT ? 'is-down' : 'is-same';
      status.innerHTML = '';
    } catch (err) {
      if (myBuild !== build || controller.signal.aborted) return;
      status.innerHTML = `<span class="gd-error">${esc(plainError(err))}</span> <button type="button" class="btn btn-ghost btn-sm" data-gd-retry>Retry</button>`;
      status.querySelector('[data-gd-retry]').addEventListener('click', () => run(key));
    } finally {
      if (state[key] && state[key].controller === controller) {
        clearInterval(state[key].timer);
        delete state[key];
      }
      if (myBuild === build) btn.disabled = false;
    }
  }

  function showQuick(root, card, q, commit) {
    const rev = commit ? String(commit).slice(0, 7) : wasmRev();
    root.querySelector('[data-gd-result]').hidden = false;
    root.querySelector('[data-gd-quick]').textContent = fmt(q);
    root.querySelector('[data-gd-quick-label]').textContent = `WASM · ${rev}`;
    // Version banner: the stats PoB saved in the XML disagree with what rev 5b1fd93 computes.
    const saved = num(build && build.stats && build.stats[card.xmlKey]);
    const p = saved > 0 && q !== null ? pct(saved, q) : null;
    const banner = root.querySelector('[data-gd-banner]');
    if (p !== null && Math.abs(p) > VERSION_DIFF_PCT) {
      banner.textContent = `Your PoB version differs. Numbers here use PoB 2 rev ${rev} (your saved ${card.noun} was ${fmt(saved)}).`;
      banner.hidden = false;
    } else {
      banner.hidden = true;
    }
  }

  function onBuildLoaded(b) {
    if (b === build) return;
    build = b;
    quickPromise = null;
    Object.keys(CARDS).forEach(reset);
  }

  document.addEventListener('pob2:level', applyLevel);
  global.PoB2GoDeeper = { onBuildLoaded, run, _deltaLine: deltaLine, _mainSkillDps: mainSkillDps };
})(typeof window !== 'undefined' ? window : globalThis);
