/* Level toggle + layered cards (outline §6, D17-D19). Beginner / Intermediate / Advanced lives in the header.
   Each card gets three layers: Insight (always shown), Why? (open from Intermediate), The math (open at Advanced).
   A closed layer can always be opened by hand. Glossary chips come from GLOSSARY below: [[Term]] in layer text. */
(function (global) {
  'use strict';

  const KEY = 'pob2_studio_level_v1';
  const LEVELS = ['beginner', 'intermediate', 'advanced'];
  const LABELS = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
  const OPEN_WHY = { beginner: false, intermediate: true, advanced: true };
  const OPEN_MATH = { beginner: false, intermediate: false, advanced: true };

  const GLOSSARY = {
    EHP: 'Effective hit points: how much damage you can take once life, ES, armour, evasion and block are counted.',
    'Max Hit': 'The biggest single hit of one damage type you survive from full life and ES.',
    'Combined DPS': "Damage per second of the main skill's hit, ailments and other sources added together.",
    OverCap: 'Resistance above the 75% cap. It does nothing now but protects you from curses and exposure.',
    Pool: 'A resource that absorbs damage before you die: life, energy shield or mana.',
  };

  // Keyed by the card's <h2> text. insight: plain answer; why: the mechanic in simple words; math: PoB names + location.
  const CARDS = {
    'Survivability & Bottleneck Diagnostics': {
      insight: 'These are the weak spots most likely to get you killed. Fix the red ones first.',
      why: 'A build dies through its weakest layer, so one missing resistance or a tiny pool matters more than a lot of extra armour. [[Pool]] size and [[OverCap]] are checked first.',
      math: 'Reads Fire/Cold/Lightning/ChaosResist vs. their caps, Life, EnergyShield and the *MaximumHitTaken stats. PoB: Calcs tab → Defence.',
    },
    'Resistances & OverCap': {
      insight: 'Every resistance should sit at the 75% cap. Anything under it is damage you take for free.',
      why: 'Resistances cut elemental and chaos damage, but only up to a cap. Extra beyond it is [[OverCap]], a buffer against curses. [[Max Hit]] shows what one big hit does.',
      math: 'Stats: FireResist, ColdResist, LightningResist, ChaosResist, *ResistOverCap, *MaximumHitTaken. PoB: Calcs tab → Defence → Resists; Sidebar resist block.',
    },
    'Main Skill Damage Pipeline': {
      insight: 'This is where your damage comes from, step by step. The biggest step is your best lever.',
      why: 'Damage is built in stages: base hit, increases, more multipliers, then speed and crit. [[Combined DPS]] adds everything up so builds can be compared.',
      math: 'Stats: CombinedDPS, TotalDPS, AverageHit, Speed, CritChance, CritMultiplier, HitChance. PoB: Calcs tab → main skill section; Sidebar → Full DPS.',
    },
    'Pools, Avoidance & Recovery': {
      insight: 'How much you can take, how often hits miss you, and how fast you heal back.',
      why: 'Your [[Pool]]s absorb damage, avoidance stops some of it, and recovery refills what you lost. [[EHP]] folds them into one comparable number.',
      math: 'Stats: Life, EnergyShield, Mana, Armour, Evasion, BlockChance, TotalEHP, LifeRegen. PoB: Calcs tab → Defence; Sidebar defence block.',
    },
  };

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Escape, then turn [[Term]] into a glossary chip (hover/focus shows the definition).
  function withChips(text) {
    return esc(text).replace(/\[\[([^\]]+)\]\]/g, (m, term) => {
      const def = GLOSSARY[term];
      return def ? `<abbr class="gloss-chip" tabindex="0" title="${esc(def)}">${esc(term)}</abbr>` : esc(term);
    });
  }

  function load() {
    try {
      const v = localStorage.getItem(KEY);
      return LEVELS.includes(v) ? v : 'beginner';
    } catch (_) {
      return 'beginner';
    }
  }

  function save(level) {
    try {
      localStorage.setItem(KEY, level);
    } catch (_) { /* storage blocked: the level just won't persist */ }
  }

  let current = 'beginner';

  function apply() {
    document.documentElement.dataset.level = current;
    document.querySelectorAll('[data-level-btn]').forEach((b) => {
      const on = b.dataset.levelBtn === current;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('details[data-layer]').forEach((d) => {
      d.open = (d.dataset.layer === 'why' ? OPEN_WHY : OPEN_MATH)[current];
    });
    document.dispatchEvent(new CustomEvent('pob2:level', { detail: { level: current } }));
  }

  function set(level) {
    if (!LEVELS.includes(level)) return;
    current = level;
    save(level);
    apply();
  }

  function buildToggle() {
    const inner = document.querySelector('.topbar-inner');
    if (!inner || inner.querySelector('.level-switch')) return;
    const wrap = document.createElement('div');
    wrap.className = 'mode-switch level-switch';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Detail level');
    wrap.innerHTML = LEVELS.map((l) => `<button type="button" class="mode-btn" data-level-btn="${l}">${LABELS[l]}</button>`).join('');
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-level-btn]');
      if (b) set(b.dataset.levelBtn);
    });
    inner.appendChild(wrap);
  }

  function buildLayers() {
    document.querySelectorAll('.forge-panel').forEach((panel) => {
      const h2 = panel.querySelector('.panel-head h2');
      const spec = h2 && CARDS[h2.textContent.trim()];
      if (!spec || panel.querySelector('[data-card-layers]')) return;
      const layers = document.createElement('div');
      layers.className = 'card-layers';
      layers.dataset.cardLayers = '';
      layers.innerHTML = `
        <p class="layer-insight" data-layer-insight>${withChips(spec.insight)}</p>
        <details class="layer" data-layer="why"><summary>Why?</summary><p>${withChips(spec.why)}</p></details>
        <details class="layer" data-layer="math"><summary>The math</summary><p>${withChips(spec.math)}</p></details>`;
      panel.querySelector('.panel-head').insertAdjacentElement('afterend', layers);
    });
  }

  function init() {
    buildToggle();
    buildLayers();
    current = load();
    apply();
  }

  global.PoB2Levels = { set, get: () => current, GLOSSARY };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
