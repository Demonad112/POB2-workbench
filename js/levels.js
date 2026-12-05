/* Level toggle + layered cards (outline §6, D17-D19). Beginner / Intermediate / Advanced lives in the header.
   Each card gets three layers: Insight (always shown), Why? (open from Intermediate), The math (open at Advanced).
   A closed layer can always be opened by hand. Glossary chips come from GLOSSARY below: [[Term]] in layer text.
   Batch 5: the Insight layer is computed from the loaded build (renderInsights): a ranked #1 insight, one
   recommendation, and a before/after or ranked Δ visual. The math layer ends with a "Where this lives in PoB" line.
   Batch 13: the Support Gem Optimizer, Rare Affix Audit and Boss threshold matrix cards get layers too. Their insights
   depend on page state (mapping/bossing mode, Lineage toggle, boss thresholds, flasks-off), passed in as ctx. */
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
    Support: 'A gem linked to an active skill that changes or multiplies it. Each skill has a few support slots.',
    Affix: 'One mod line on an item. A rare item has up to three prefixes and three suffixes.',
    Headroom: 'How much bigger the hit you survive is than the boss hit. Below zero, that hit kills you from full.',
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
    'Support Gem Optimizer': {
      insight: 'The support gem swap that matters most on your linked skills, for the way you play.',
      why: 'A [[Support]] multiplies one skill. Mapping keeps clear and area supports; bossing trades them for single-target damage. Supports that spend all Combo or Rage on one hit only suit payoff skills you use once.',
      math: 'Rules, not a calc: spammed vs one-use payoff skill, clear vs sustained supports, weak damage links, Lineage gems. Swaps rank High priority first, main skill first. "Rank support swaps" above measures each swap with the calc engine. PoB: Skills tab → socket groups; Calcs tab → main skill, to compare a swap.',
    },
    'Slot-by-Slot Rare Affix Audit': {
      insight: 'The gear slot with the most wasted mods. Re-craft or replace it first.',
      why: 'Every [[Affix]] slot spent on something your build ignores (caster mods on an attack build, utility mods, resistance far past the cap) is a slot that could carry life, damage or a missing resistance.',
      math: 'Per equipped rare: dead caster mods on attack builds, low-value utility mods, on-kill mana, and resistance mods while that resistance has more than 35% OverCap. Status: 2+ issues = priority, 1 = tweak. PoB: Items tab → equipped slots; Calcs tab → Defence → Resists for OverCap.',
    },
    'Damage Channel Threshold Matrix': {
      insight: 'Which damage type a big boss hit can kill you with, and by how much.',
      why: 'Bosses telegraph slams of one damage type. If your [[Max Hit]] for that type is below the slam, you die from full. [[Headroom]] shows how far over or under each type is.',
      math: 'Per channel: PhysicalMaximumHitTaken, FireMaximumHitTaken, ColdMaximumHitTaken, LightningMaximumHitTaken, ChaosMaximumHitTaken ÷ the threshold. Under 85% = danger, under 100% = tight. Flasks & Charms OFF uses a live WASM recalc when ready, else a static penalty. PoB: Calcs tab → Defence → Maximum Hit Taken.',
    },
  };

  // A card's name is its heading text, or a CARDS key it starts with ("Support Gem Optimizer — Bossing Mode").
  function cardName(panel) {
    const h2 = panel.querySelector('.panel-head h2');
    if (!h2) return null;
    const text = h2.textContent.trim().replace(/\s+/g, ' ');
    if (CARDS[text]) return text;
    return Object.keys(CARDS).find((k) => text.startsWith(`${k} — `)) || null;
  }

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

  const layersCardName = new WeakMap();

  function buildLayers() {
    document.querySelectorAll('.forge-panel').forEach((panel) => {
      const name = cardName(panel);
      const spec = name && CARDS[name];
      if (!spec || panel.querySelector('[data-card-layers]')) return;
      layersCardName.set(panel, name);
      const layers = document.createElement('div');
      layers.className = 'card-layers';
      layers.dataset.cardLayers = '';
      const [mathText, pobWhere] = spec.math.split(' PoB: ');
      layers.innerHTML = `
        <div class="layer-insight" data-layer-insight><p class="insight-lead">${withChips(spec.insight)}</p></div>
        <details class="layer" data-layer="why"><summary>Why?</summary><p>${withChips(spec.why)}</p></details>
        <details class="layer" data-layer="math"><summary>The math</summary><p>${withChips(mathText)}</p>${pobWhere
          ? `<p class="pob-bridge" data-pob-bridge><strong>Where this lives in PoB:</strong> ${esc(pobWhere)}</p>` : ''}</details>`;
      panel.querySelector('.panel-head').insertAdjacentElement('afterend', layers);
    });
  }


  // ---------- Batch 5: ranked insight + recommendation + visual per card, from the loaded build ----------

  const RES_CAP = 75;
  const OVERCAP_TARGET = 15;

  function n(v, d = 0) {
    const x = Number(v);
    return Number.isFinite(x) ? x : d;
  }

  function compact(v) {
    const a = Math.abs(v);
    if (a >= 1e6) return `${(v / 1e6).toFixed(2)}M`;
    if (a >= 1e4) return `${(v / 1e3).toFixed(1)}k`;
    return Math.round(v).toLocaleString('en-US');
  }

  function signedPct(frac) {
    const p = Math.round(frac * 1000) / 10;
    return `${p > 0 ? '+' : p < 0 ? '−' : '±'}${Math.abs(p).toFixed(Math.abs(p) < 10 ? 1 : 0)}%`;
  }

  // Ranked horizontal bars: rows = [{ label, value, text, tone }], widths relative to the largest value.
  function barsHtml(rows, caption) {
    const top = Math.max(...rows.map((r) => Math.abs(r.value)), 1e-9);
    return `<figure class="insight-visual"><ol class="insight-bars">${rows.map((r, i) => `
      <li class="${i === 0 ? 'is-top' : ''}"><span class="ib-label">${esc(r.label)}</span>
        <span class="ib-track"><span class="ib-fill ${r.tone || ''}" style="width:${Math.max(2, Math.round((Math.abs(r.value) / top) * 100))}%"></span></span>
        <span class="ib-val">${esc(r.text)}</span></li>`).join('')}</ol>${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`;
  }

  // Before/after pair with a Δ chip. good = the change is an improvement (colours the Δ).
  function beforeAfterHtml(label, before, after, beforeText, afterText, delta, good) {
    const top = Math.max(Math.abs(before), Math.abs(after), 1e-9);
    const w = (v) => Math.max(2, Math.round((Math.abs(v) / top) * 100));
    return `<figure class="insight-visual insight-ba" data-insight-ba>
      <figcaption>${esc(label)} <span class="ba-delta ${good ? 'is-good' : 'is-bad'}">${esc(delta)}</span></figcaption>
      <div class="ba-row"><span class="ba-k">Now</span><span class="ib-track"><span class="ib-fill is-before" style="width:${w(before)}%"></span></span><span class="ib-val">${esc(beforeText)}</span></div>
      <div class="ba-row"><span class="ba-k">After</span><span class="ib-track"><span class="ib-fill is-after" style="width:${w(after)}%"></span></span><span class="ib-val">${esc(afterText)}</span></div>
    </figure>`;
  }

  const SEVERITY = { critical: 0, warning: 1, info: 2 };

  // Batch 14: the whole worst-first list as a checklist (each line: what is wrong, then what to do about it).
  const FIX_FIRST_MAX = 6;
  function fixFirstHtml(alerts, crit) {
    const shown = alerts.slice(0, FIX_FIRST_MAX);
    const more = alerts.length - shown.length;
    return `<figure class="insight-visual insight-checklist" data-fix-first>
      <figcaption>Fix this first: ${crit} critical of ${alerts.length}, worst first${more > 0 ? ` (top ${shown.length} shown)` : ''}</figcaption>
      <ol>${shown.map((a) => `<li data-severity="${esc(a.severity)}"><strong>${esc(a.title)}</strong> <span>${esc(a.detail)}</span></li>`).join('')}</ol></figure>`;
  }

  function survivabilityInsight(build) {
    const opt = global.PoB2Optimizer;
    if (!opt || !opt.runDiagnostics) return null;
    // Worst first: severity, then the size of the gap a title like "Cold Resistance uncapped (-3%)" names.
    const gap = (a) => {
      const m = /Resist/.test(a.category + a.title) && /\((-?\d+(?:\.\d+)?)%\)/.exec(a.title);
      return m ? RES_CAP - Number(m[1]) : 0;
    };
    const alerts = opt.runDiagnostics(build).slice()
      .sort((a, b) => (SEVERITY[a.severity] ?? 3) - (SEVERITY[b.severity] ?? 3) || gap(b) - gap(a));
    if (!alerts.length) {
      return {
        lead: 'No weak spots found: resistances, attributes, accuracy and links all pass.',
        rec: 'Next step: grow your biggest [[Pool]] or add another defence layer.',
        visual: barsHtml([{ label: 'Critical', value: 0, text: '0' }, { label: 'Warnings', value: 0, text: '0' }]),
      };
    }
    const crit = alerts.filter((a) => a.severity === 'critical').length;
    const rest = alerts.length - 1;
    return {
      lead: `Fix first: ${alerts[0].title}.${rest ? ` ${rest} more after it.` : ''}`,
      rec: alerts[0].detail,
      visual: fixFirstHtml(alerts, crit),
    };
  }

  function resistanceInsight(build) {
    const st = build.stats || {};
    const res = ['Fire', 'Cold', 'Lightning', 'Chaos'].map((name) => {
      const val = n(st[`${name}Resist`]);
      const taken = (100 - val) / 100; // share of each hit you take
      const cut = val < RES_CAP ? 1 - (100 - RES_CAP) / 100 / taken : 0; // damage-taken cut from capping it
      return { name, val, taken, cut, over: name === 'Chaos' ? null : n(st[`${name}ResistOverCap`]) };
    });
    const gaps = res.filter((r) => r.val < RES_CAP).sort((a, b) => b.cut - a.cut);
    if (gaps.length) {
      const g = gaps[0];
      return {
        lead: `Biggest gap: ${g.name} at ${Math.round(g.val)}%, ${Math.round(RES_CAP - g.val)} points under the cap.`,
        rec: `Cap ${g.name} first: it cuts ${g.name} damage taken by ${Math.round(g.cut * 100)}%.${gaps.length > 1 ? ` Then ${gaps.slice(1).map((r) => r.name).join(', ')}.` : ''}`,
        visual: beforeAfterHtml(`${g.name} damage you take per hit`, g.taken, 0.25,
          `${Math.round(g.taken * 100)}%`, `${100 - RES_CAP}%`, signedPct(-g.cut), true),
      };
    }
    const thin = res.filter((r) => r.over !== null).sort((a, b) => a.over - b.over)[0];
    if (thin.over < OVERCAP_TARGET) {
      return {
        lead: `All resistances are capped. Thinnest buffer: ${thin.name} [[OverCap]] +${Math.round(thin.over)}%.`,
        rec: `Add ${Math.round(OVERCAP_TARGET - thin.over)}% more ${thin.name} resistance so curses and exposure can't pull you under 75%.`,
        visual: beforeAfterHtml(`${thin.name} OverCap buffer`, thin.over, OVERCAP_TARGET,
          `+${Math.round(thin.over)}%`, `+${OVERCAP_TARGET}%`, `+${Math.round(OVERCAP_TARGET - thin.over)} pts`, true),
      };
    }
    return {
      lead: 'Every resistance is capped with a safe [[OverCap]] buffer. Nothing to fix here.',
      rec: 'Spend gear suffixes on life, damage or other defences instead of more resistance.',
      visual: barsHtml(res.map((r) => ({ label: r.name, value: r.val, text: `${Math.round(r.val)}%`, tone: 'is-good' }))),
    };
  }

  // Damage levers, each with an exact multiplier on the current numbers (PoB stats: HitChance, CritChance, CritMultiplier).
  function damageLevers(st) {
    const levers = [];
    const hit = n(st.HitChance, 100);
    if (hit > 0 && hit < 100) levers.push({ label: `Hit chance ${Math.round(hit)}% → 100%`, short: 'Hit chance', gain: 100 / hit - 1 });
    const c = Math.min(1, n(st.CritChance) / 100);
    let m = n(st.CritMultiplier, 1);
    if (m > 10) m /= 100; // tolerate a percent-encoded multiplier
    const critFactor = (cc, mm) => 1 + cc * (mm - 1);
    if (c < 1 && m > 1) {
      const nc = Math.min(1, c + 0.1);
      levers.push({ label: `+10% crit chance (${Math.round(c * 100)}% → ${Math.round(nc * 100)}%)`, short: 'Crit chance', gain: critFactor(nc, m) / critFactor(c, m) - 1 });
    }
    if (c > 0) levers.push({ label: '+50% crit damage bonus', short: 'Crit damage', gain: critFactor(c, m + 0.5) / critFactor(c, m) - 1 });
    levers.push({ label: '+10% attack or cast speed', short: 'Speed', gain: 0.1 });
    return levers.sort((a, b) => b.gain - a.gain);
  }

  function damageInsight(build) {
    const st = build.stats || {};
    const dps = n(st.CombinedDPS) || n(st.TotalDPS);
    if (!(dps > 0)) return null;
    const levers = damageLevers(st);
    const top = levers[0];
    const low = levers[levers.length - 1];
    const barely = levers.length > 1 && low.gain < top.gain / 2;
    return {
      lead: `Biggest win: ${top.label}, ${signedPct(top.gain)} [[Combined DPS]].`,
      rec: barely ? `${low.short} barely matters here (${signedPct(low.gain)}). Look for ${top.short.toLowerCase()} on gear, passives or supports first.`
        : `Look for ${top.short.toLowerCase()} on gear, passives or supports first; the next levers are close behind.`,
      visual: beforeAfterHtml(`Combined DPS with ${top.short.toLowerCase()}`, dps, dps * (1 + top.gain), compact(dps), compact(dps * (1 + top.gain)), signedPct(top.gain), true)
        + barsHtml(levers.map((l) => ({ label: l.short, value: l.gain, text: signedPct(l.gain), tone: 'is-good' })), 'DPS gain per lever, biggest first'),
    };
  }

  function poolsInsight(build) {
    const st = build.stats || {};
    const hits = ['Physical', 'Fire', 'Cold', 'Lightning', 'Chaos']
      .map((type) => ({ type, v: n(st[`${type}MaximumHitTaken`]) }))
      .filter((h) => h.v > 0)
      .sort((a, b) => a.v - b.v);
    const pool = n(st.Life) + n(st.EnergyShield);
    if (!hits.length) {
      if (!(pool > 0)) return null;
      return { lead: `Your [[Pool]] is ${compact(pool)} life and energy shield.`, rec: 'Load a build with max-hit stats to see your weakest damage type.', visual: '' };
    }
    const weak = hits[0];
    const strong = hits[hits.length - 1];
    const resist = weak.type !== 'Physical' ? n(st[`${weak.type}Resist`], RES_CAP) : null;
    const rec = resist !== null && resist < RES_CAP
      ? `Cap ${weak.type} resistance first: it's the cheapest way to survive bigger ${weak.type.toLowerCase()} hits.`
      : weak.type === 'Physical'
        ? 'Add armour, block or more life/ES: physical hits are only cut by those.'
        : `Add more life or energy shield; your ${weak.type} resistance is already capped.`;
    return {
      lead: `Weakest spot: ${weak.type} hits. The biggest one you survive is ${compact(weak.v)}${hits.length > 1 ? `, vs ${compact(strong.v)} for ${strong.type}` : ''}.`,
      rec,
      visual: barsHtml(hits.map((h, i) => ({ label: h.type, value: h.v, text: compact(h.v), tone: i === 0 ? 'is-bad' : '' })), 'Max hit by damage type, weakest first'),
    };
  }

  // ---------- Batch 13: support optimizer, rare affix audit, boss threshold matrix ----------

  const PRIORITY = { High: 0, Medium: 1, Low: 2 };

  function supportInsight(build, ctx) {
    const opt = global.PoB2Optimizer;
    if (!opt || !opt.buildSupportRecommendations) return null;
    const mode = ctx.mode === 'bossing' ? 'bossing' : 'mapping';
    const modeLabel = mode === 'bossing' ? 'Bossing' : 'Mapping';
    const recs = opt.buildSupportRecommendations(build, mode, Boolean(ctx.includeLineage));
    if (!recs.length) return null;
    // Every swap, best first: priority, then the main skill, then the order the optimizer found it.
    const swaps = recs.flatMap((r, ri) => r.swaps.map((sw, si) => ({ ...sw, skill: r.skill, isMain: r.isMain, ri, si })))
      .sort((a, b) => (PRIORITY[a.priority] ?? 3) - (PRIORITY[b.priority] ?? 3)
        || Number(Boolean(b.isMain)) - Number(Boolean(a.isMain)) || a.ri - b.ri || a.si - b.si);
    const perSkill = recs.map((r) => {
      const high = r.swaps.filter((sw) => sw.priority === 'High').length;
      return { label: r.skill, value: r.swaps.length * 2 + high, n: r.swaps.length, high };
    }).sort((a, b) => b.value - a.value);
    if (!swaps.length) {
      return {
        lead: `All ${recs.length} linked skill group${recs.length === 1 ? '' : 's'} already fit ${modeLabel} mode: no swap needed.`,
        rec: mode === 'mapping' ? 'Switch to Bossing mode to see single-target swaps for boss fights.' : 'Switch to Mapping mode to check your clear links.',
        visual: barsHtml(recs.map((r) => ({ label: r.skill, value: 1, text: '0 swaps', tone: 'is-good' })), `Swaps per skill, ${modeLabel} mode`),
      };
    }
    const top = swaps[0];
    return {
      lead: `Swap 1 of ${swaps.length} on ${top.skill}: ${top.remove} → ${top.add} (${top.priority} priority, ${modeLabel} mode).`,
      rec: top.reason,
      visual: barsHtml(perSkill.map((p, i) => ({
        label: p.label, value: Math.max(p.value, 0.01),
        text: `${p.n} swap${p.n === 1 ? '' : 's'}${p.high ? ` (${p.high} high)` : ''}`,
        tone: p.n ? (p.high ? 'is-bad' : 'is-warn') : 'is-good',
      })), `Swaps per skill, ${modeLabel} mode, most first`),
    };
  }

  const AUDIT_RANK = { priority: 0, tweak: 1, solid: 2, unique: 3 };

  function gearAuditInsight(build) {
    const opt = global.PoB2Optimizer;
    if (!opt || !opt.auditGearAffixes) return null;
    const audits = opt.auditGearAffixes(build)
      .map((a, i) => ({ ...a, i }))
      .sort((a, b) => (AUDIT_RANK[a.status] ?? 4) - (AUDIT_RANK[b.status] ?? 4) || b.issues.length - a.issues.length || a.i - b.i);
    if (!audits.length) return null;
    const flagged = audits.filter((a) => a.issues.length);
    const issues = flagged.reduce((t, a) => t + a.issues.length, 0);
    const rares = audits.filter((a) => a.status !== 'unique').length;
    if (!flagged.length) {
      const target = audits.find((a) => a.targets.length && a.status !== 'unique');
      return {
        lead: `No wasted [[Affix]] slots found across ${rares} equipped rare${rares === 1 ? '' : 's'}.`,
        rec: target ? `Next upgrade, ${target.slot}: ${target.targets[0]}` : 'Your uniques fill the other slots; check OverCap before swapping one for a rare.',
        visual: barsHtml([{ label: 'Clean rares', value: rares, text: String(rares), tone: 'is-good' },
          { label: 'Uniques', value: audits.length - rares, text: String(audits.length - rares) }]),
      };
    }
    const top = flagged[0];
    const issue = top.issues[0].replace(/[.:]\s*$/, '');
    return {
      lead: `Fix first: ${top.slot} (${top.name}), ${top.issues.length} wasted [[Affix]] slot${top.issues.length === 1 ? '' : 's'}. ${issues} across ${flagged.length} slot${flagged.length === 1 ? '' : 's'} in total.`,
      rec: `${issue}.${top.targets.length ? ` Aim for: ${top.targets[0]}` : ''}`,
      visual: barsHtml(flagged.slice(0, 5).map((a) => ({
        label: a.slot, value: a.issues.length, text: `${a.issues.length} issue${a.issues.length === 1 ? '' : 's'}`,
        tone: a.status === 'priority' ? 'is-bad' : 'is-warn',
      })), 'Wasted mods per slot, worst first'),
    };
  }

  function bossMatrixInsight(build, ctx) {
    const bm = global.PoB2BossMatrix;
    if (!bm || !bm.evaluateBossReadiness) return null;
    const boss = ctx.boss || {};
    const thresholds = boss.thresholds || (bm.BOSS_PRESETS && bm.BOSS_PRESETS.pinnacle && bm.BOSS_PRESETS.pinnacle.thresholds);
    if (!thresholds) return null;
    const r = bm.evaluateBossReadiness(build, thresholds, Boolean(boss.unbuffed), boss.live || null);
    const b = r.bottleneck;
    if (!b || !(b.target > 0)) return null;
    const vs = boss.label ? `Against ${boss.label}: ` : '';
    const flasks = boss.unbuffed ? ' with Flasks & Charms OFF' : '';
    const pctOf = (row) => `${Math.round(row.ratio * 100)}%`;
    const bars = barsHtml([...r.rows].sort((x, y) => x.ratio - y.ratio).map((row) => ({
      label: row.label, value: row.ratio, text: `${pctOf(row)} of target`,
      tone: row.status === 'danger' ? 'is-bad' : row.status === 'caution' ? 'is-warn' : 'is-good',
    })), 'Max hit as a share of the boss hit, weakest first');
    if (b.headroom < 0) {
      const short = -b.headroom / b.target;
      return {
        lead: `${vs}${b.label} hits kill you first. You survive ${compact(b.effectiveMaxHit)}, the hit is ${compact(b.target)} (${Math.round(short * 100)}% short${flasks}).`,
        rec: `${b.hint}${r.passCount < r.totalCount - 1 ? ` ${r.totalCount - r.passCount - 1} more channel${r.totalCount - r.passCount - 1 === 1 ? '' : 's'} after it.` : ''}`,
        visual: beforeAfterHtml(`${b.label} max hit vs the boss hit`, b.effectiveMaxHit, b.target,
          compact(b.effectiveMaxHit), compact(b.target), `+${compact(-b.headroom)} needed`, true) + bars,
      };
    }
    return {
      lead: `${vs}all ${r.totalCount} damage types clear the boss hit${flasks}. Tightest: ${b.label} at ${pctOf(b)} (+${compact(b.headroom)} [[Headroom]]).`,
      rec: r.verdict === 'ready' ? `Try a harder tier, or turn on the Flasks & Charms OFF stress test.${boss.unbuffed ? ' You pass that too.' : ''}` : b.hint,
      visual: bars,
    };
  }

  const INSIGHTS = {
    'Survivability & Bottleneck Diagnostics': survivabilityInsight,
    'Resistances & OverCap': resistanceInsight,
    'Main Skill Damage Pipeline': damageInsight,
    'Pools, Avoidance & Recovery': poolsInsight,
    'Support Gem Optimizer': supportInsight,
    'Slot-by-Slot Rare Affix Audit': gearAuditInsight,
    'Damage Channel Threshold Matrix': bossMatrixInsight,
  };

  // Fill each card's Insight layer from the build; a card with nothing to say keeps its static line.
  // ctx: page state the Batch 13 cards read ({ mode, includeLineage, boss: { thresholds, unbuffed, live, label } }).
  // only: optional list of card names to refresh (a mode or boss-preset change re-renders just its card).
  function renderInsights(build, ctx, only) {
    document.querySelectorAll('.forge-panel').forEach((panel) => {
      const name = layersCardName.get(panel);
      const box = panel.querySelector('[data-layer-insight]');
      if (!box || !INSIGHTS[name] || (only && !only.includes(name))) return;
      let out = null;
      try {
        out = build ? INSIGHTS[name](build, ctx || {}) : null;
      } catch (_) { /* a broken stat block falls back to the static line */ }
      box.dataset.insightReady = out ? 'true' : 'false';
      box.innerHTML = out
        ? `<p class="insight-lead" data-insight-lead><span class="insight-rank">#1</span> ${withChips(out.lead)}</p>
           <p class="insight-rec" data-insight-rec><strong>Do this:</strong> ${withChips(out.rec)}</p>${out.visual || ''}`
        : `<p class="insight-lead">${withChips(CARDS[name].insight)}</p>`;
    });
  }

  function init() {
    buildToggle();
    buildLayers();
    current = load();
    apply();
  }

  global.PoB2Levels = { set, get: () => current, GLOSSARY, renderInsights, _damageLevers: damageLevers };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
