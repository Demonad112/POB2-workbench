/**
 * PoB2 Workbench Interactive Application Controller
 * Handles drag-and-drop / file upload / paste decoding, recent build history,
 * Mapping vs. Bossing live mode switching, Chart.js rendering, and Markdown/XML/JSON exports.
 */

(function () {
  'use strict';

  const RECENT_KEY = 'pob2_workbench_recent_v1';
  let currentBuild = null;
  let currentMode = 'mapping';
  let includeLineage = false;
  let activeGearFilter = 'All';
  let maxHitChart = null;

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showError(msg) {
    const el = $('uploadError');
    if (!msg) {
      el.hidden = true;
      el.textContent = '';
    } else {
      el.hidden = false;
      el.textContent = msg;
    }
  }

  function saveRecentBuild(data, rawInput) {
    try {
      const ch = data.character || {};
      const label = `Lv ${ch.level || '?'} ${ch.ascendancy || ch.class || 'Build'}`;
      const existing = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      const code = data.normalized_code || rawInput;
      if (!code || code.length > 90000) return;
      const filtered = existing.filter((x) => x.code !== code);
      filtered.unshift({
        label,
        dps: PoB2Optimizer.fmtCompact(data.stats?.CombinedDPS || data.stats?.FullDPS),
        ehp: PoB2Optimizer.fmtCompact(data.stats?.TotalEHP),
        savedAt: new Date().toLocaleDateString(),
        code,
      });
      localStorage.setItem(RECENT_KEY, JSON.stringify(filtered.slice(0, 5)));
      renderRecentBuilds();
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function renderRecentBuilds() {
    const box = $('recentBuildsBox');
    const list = $('recentBuildsList');
    let items = [];
    try {
      items = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    } catch (_) {
      items = [];
    }
    if (!items.length) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    list.innerHTML = items
      .map(
        (it, idx) => `
      <button type="button" class="recent-item" data-recent-idx="${idx}">
        <span>${escapeHtml(it.label)}</span>
        <span class="recent-meta">${escapeHtml(it.dps)} DPS / ${escapeHtml(it.ehp)} EHP</span>
      </button>`
      )
      .join('');

    list.querySelectorAll('.recent-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.recentIdx, 10);
        if (items[idx]) loadBuildFromText(items[idx].code);
      });
    });
  }

  function loadBuildFromText(rawText) {
    showError('');
    try {
      const data = PoB2Decoder.decodeAndParse(rawText);
      currentBuild = data;
      activeGearFilter = 'All';
      saveRecentBuild(data, rawText);
      showCodexView();
      renderAll();
    } catch (err) {
      showError(err.message || String(err));
    }
  }

  function showUploadView() {
    $('uploadView').hidden = false;
    $('codexView').hidden = true;
    $('codexHeaderControls').hidden = true;
    $('landingHeaderControls').hidden = false;
  }

  function showCodexView() {
    $('uploadView').hidden = true;
    $('codexView').hidden = false;
    $('codexHeaderControls').hidden = false;
    $('landingHeaderControls').hidden = true;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function renderAll() {
    if (!currentBuild) return;
    renderWarnings();
    renderHeaderAndKpis();
    renderDiagnostics();
    renderResistancesAndChart();
    renderDamagePipeline();
    renderDefencesAndAttrs();
    renderSkillsAndOptimizer();
    renderGearWorkbench();
    renderTreeConfigNotes();
    renderExportPanel();
  }

  function renderWarnings() {
    const wrap = $('warningContainer');
    const warns = currentBuild.warnings || [];
    if (!warns.length) {
      wrap.hidden = true;
      wrap.innerHTML = '';
      return;
    }
    wrap.hidden = false;
    wrap.innerHTML = warns.map((w) => `<div class="warning-banner"><strong>Notice:</strong> ${escapeHtml(w)}</div>`).join('');
  }

  function renderHeaderAndKpis() {
    const ch = currentBuild.character || {};
    const st = currentBuild.stats || {};
    const { fmtNum, fmtCompact, fmtPctMult, toNum } = PoB2Optimizer;

    let title = `Level ${ch.level || '?'} ${ch.ascendancy || ch.class || 'Unknown Character'}`;
    if (ch.ascendancy && ch.class) title += ` (${ch.class})`;
    $('charTitle').textContent = title;

    const verEl = $('charVersionBadge');
    if (ch.target_version) {
      verEl.textContent = `PoE2 ${ch.target_version.replace(/_/g, '.')}`;
      verEl.hidden = false;
    } else {
      verEl.hidden = true;
    }

    $('modeBadge').textContent = currentMode === 'bossing' ? 'Bossing Mode' : 'Mapping Mode';

    const mainSkill = (currentBuild.skills || []).find((s) => s.is_main);
    const metaParts = [];
    if (mainSkill) metaParts.push(`Main Skill: ${mainSkill.active_skill}`);
    if (currentBuild.tree?.allocated_node_count) metaParts.push(`${currentBuild.tree.allocated_node_count} Passives`);
    metaParts.push(`${(currentBuild.skills || []).length} Skill Groups`);
    metaParts.push(`${(currentBuild.items || []).length} Items`);
    $('charMetaRow').innerHTML = metaParts.map((m) => `<span>${escapeHtml(m)}</span>`).join('');

    const life = toNum(st.Life, 0);
    const es = toNum(st.EnergyShield, 0);
    const kpis = [
      {
        label: 'Main Skill Combined DPS',
        val: fmtCompact(st.CombinedDPS || st.TotalDPS),
        sub: `Hit DPS: ${fmtCompact(st.TotalDPS)}`,
      },
      {
        label: 'Full DPS',
        val: fmtCompact(st.FullDPS || st.CombinedDPS),
        sub: toNum(st.FullDotDPS) > 0 ? `DoT: ${fmtCompact(st.FullDotDPS)}` : 'Sustained total',
      },
      {
        label: 'Total EHP',
        val: fmtCompact(st.TotalEHP),
        sub: `Phys Max: ${fmtCompact(st.PhysicalMaximumHitTaken)}`,
      },
      {
        label: 'Life + Energy Shield',
        val: fmtNum(life + es, 0),
        sub: `${fmtNum(life, 0)} Life / ${fmtNum(es, 0)} ES`,
      },
      {
        label: 'Spirit',
        val: fmtNum(st.Spirit, 0),
        sub: `${fmtNum(st.SpiritUnreserved, 0)} unreserved`,
      },
      {
        label: 'Movement Speed',
        val: fmtPctMult(st.EffectiveMovementSpeedMod, 0),
        sub: `Hit Chance: ${fmtNum(st.HitChance, 0)}%`,
      },
    ];

    $('kpiStrip').innerHTML = kpis
      .map(
        (k) => `
      <div class="kpi-cell">
        <div class="kpi-label">${escapeHtml(k.label)}</div>
        <div class="kpi-val">${escapeHtml(k.val)}</div>
        <div class="kpi-sub">${escapeHtml(k.sub)}</div>
      </div>`
      )
      .join('');
  }

  function renderDiagnostics() {
    const alerts = PoB2Optimizer.runDiagnostics(currentBuild);
    const badge = $('alertCountBadge');
    const critCount = alerts.filter((a) => a.severity === 'critical').length;
    const warnCount = alerts.filter((a) => a.severity === 'warning').length;

    if (!alerts.length) {
      badge.className = 'tag-chip tag-safe';
      badge.textContent = 'All checks clear';
      $('diagnosticsList').innerHTML = `
        <div class="diag-item sev-ok">
          <div class="diag-title">No major bottlenecks detected</div>
          <div class="diag-detail">Elemental &amp; Chaos resistances, OverCap buffer, attributes, hit chance, and support link rules look clean.</div>
        </div>`;
      return;
    }

    badge.className = critCount ? 'tag-chip tag-crit' : 'tag-chip tag-warn';
    badge.textContent = `${critCount} critical, ${warnCount} warnings`;

    $('diagnosticsList').innerHTML = alerts
      .map(
        (a) => `
      <div class="diag-item sev-${escapeHtml(a.severity)}">
        <div class="diag-title">${escapeHtml(a.title)}</div>
        <div class="diag-detail">${escapeHtml(a.detail)}</div>
      </div>`
      )
      .join('');
  }

  function renderResistancesAndChart() {
    const st = currentBuild.stats || {};
    const { toNum, fmtNum } = PoB2Optimizer;

    const resData = [
      { name: 'Fire', val: toNum(st.FireResist, 0), over: toNum(st.FireResistOverCap, 0), color: '#df7438' },
      { name: 'Cold', val: toNum(st.ColdResist, 0), over: toNum(st.ColdResistOverCap, 0), color: '#5aa3cf' },
      { name: 'Lightning', val: toNum(st.LightningResist, 0), over: toNum(st.LightningResistOverCap, 0), color: '#e0be42' },
      { name: 'Chaos', val: toNum(st.ChaosResist, 0), over: null, color: '#b46ab8' },
    ];

    $('resGauges').innerHTML = resData
      .map((r) => {
        const pct = Math.max(0, Math.min(100, (r.val / 75) * 100));
        const overText =
          r.over !== null
            ? `OverCap: +${fmtNum(r.over, 0)}%${r.over < 15 ? ' (tight)' : ''}`
            : r.val >= 75
              ? 'Capped at 75%'
              : `${fmtNum(75 - r.val, 0)}% below cap`;
        return `
        <div class="res-card">
          <div class="res-row">
            <span>${r.name}</span>
            <span class="res-val" style="color:${r.color}">${fmtNum(r.val, 0)}%</span>
          </div>
          <div class="res-bar-track">
            <div class="res-bar-fill" style="width:${pct}%;background:${r.color}"></div>
          </div>
          <div class="res-overcap">${escapeHtml(overText)}</div>
        </div>`;
      })
      .join('');

    const ctx = $('maxHitChart');
    if (typeof Chart === 'undefined' || !ctx) return;

    const values = [
      toNum(st.PhysicalMaximumHitTaken, 0),
      toNum(st.FireMaximumHitTaken, 0),
      toNum(st.ColdMaximumHitTaken, 0),
      toNum(st.LightningMaximumHitTaken, 0),
      toNum(st.ChaosMaximumHitTaken, 0),
    ];

    if (maxHitChart) {
      maxHitChart.destroy();
    }

    maxHitChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Physical', 'Fire', 'Cold', 'Lightning', 'Chaos'],
        datasets: [
          {
            label: 'Max Hit Taken',
            data: values,
            backgroundColor: ['#9c9689', '#df7438', '#5aa3cf', '#e0be42', '#b46ab8'],
            borderRadius: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (item) => ` ${Math.round(item.raw).toLocaleString('en-US')} max hit`,
            },
          },
        },
        scales: {
          x: {
            ticks: { color: '#9c9689', font: { size: 12 } },
            grid: { display: false },
          },
          y: {
            ticks: {
              color: '#9c9689',
              callback: (v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v),
            },
            grid: { color: 'rgba(255,255,255,0.06)' },
          },
        },
      },
    });
  }

  function renderDamagePipeline() {
    const st = currentBuild.stats || {};
    const { fmtNum, fmtCompact, fmtPctMult, toNum } = PoB2Optimizer;
    const mainSkill = (currentBuild.skills || []).find((s) => s.is_main);
    $('mainSkillNameBadge').textContent = mainSkill ? mainSkill.active_skill : 'Main Skill';

    const steps = [
      { label: 'Average Hit', num: fmtNum(st.AverageDamage, 0) },
      { label: 'Speed', num: `${fmtNum(st.Speed, 2)}/s` },
      { label: 'Crit Chance', num: `${fmtNum(st.CritChance, 1)}%` },
      { label: 'Crit Multi', num: fmtPctMult(st.CritMultiplier, 0) },
      { label: 'Hit Chance', num: `${fmtNum(st.HitChance, 1)}%` },
      { label: 'Mana / Use', num: `${fmtNum(st.ManaCost, 0)} (${fmtNum(st.ManaPerSecondCost, 1)}/s)` },
      { label: 'Hit DPS', num: fmtCompact(st.TotalDPS) },
      { label: 'Combined DPS', num: fmtCompact(st.CombinedDPS) },
    ];

    $('damagePipeline').innerHTML = steps
      .map(
        (s) => `
      <div class="pipe-step">
        <div class="pipe-label">${escapeHtml(s.label)}</div>
        <div class="pipe-num">${escapeHtml(s.num)}</div>
      </div>`
      )
      .join('');

    const fdWrap = $('fullDpsBreakdownWrap');
    const fdSkills = currentBuild.full_dps_skills || [];
    if (!fdSkills.length) {
      fdWrap.hidden = true;
      return;
    }
    fdWrap.hidden = false;
    const totalFull = fdSkills.reduce((acc, x) => acc + toNum(x.dps, 0), 0) || 1;
    $('fullDpsTable').querySelector('tbody').innerHTML = fdSkills
      .map((f) => {
        const val = toNum(f.dps, 0);
        const share = ((val / totalFull) * 100).toFixed(1) + '%';
        return `
        <tr>
          <td><strong>${escapeHtml(f.skill)}</strong></td>
          <td>${escapeHtml(f.part || f.source || '-')}</td>
          <td class="num">${escapeHtml(fmtNum(val, 0))}</td>
          <td class="num">${share}</td>
        </tr>`;
      })
      .join('');
  }

  function renderDefencesAndAttrs() {
    const st = currentBuild.stats || {};
    const { fmtNum, toNum } = PoB2Optimizer;

    const boxes = [
      {
        k: 'Life',
        v: fmtNum(st.Life, 0),
        s: `Regen ${fmtNum(st.LifeRegenRecovery, 0)}/s | Leech ${fmtNum(st.LifeLeechGainRate, 0)}/s`,
      },
      {
        k: 'Energy Shield',
        v: fmtNum(st.EnergyShield, 0),
        s: `Regen ${fmtNum(st.EnergyShieldRegenRecovery, 0)}/s | Leech ${fmtNum(st.EnergyShieldLeechGainRate, 0)}/s`,
      },
      {
        k: 'Mana',
        v: fmtNum(st.Mana, 0),
        s: `Unreserved ${fmtNum(st.ManaUnreserved, 0)} | Regen ${fmtNum(st.ManaRegenRecovery, 0)}/s`,
      },
      {
        k: 'Evasion & Deflection',
        v: `${fmtNum(st.Evasion, 0)} (${fmtNum(st.EvadeChance, 0)}%)`,
        s: `Deflect ${fmtNum(st.DeflectChance, 0)}% (${fmtNum(st.DeflectionRating, 0)})`,
      },
      {
        k: 'Armour & Block',
        v: `${fmtNum(st.Armour, 0)} (${fmtNum(st.PhysicalDamageReduction, 0)}% DR)`,
        s: `Block ${fmtNum(st.EffectiveBlockChance, 0)}%`,
      },
      {
        k: 'AoE Radius',
        v: st.AreaOfEffectRadiusMetres ? `${fmtNum(st.AreaOfEffectRadiusMetres, 1)}m` : '-',
        s: `Accuracy ${fmtNum(st.MainHandAccuracy, 0)}`,
      },
    ];

    $('defenceMetrics').innerHTML = boxes
      .map(
        (b) => `
      <div class="metric-box">
        <div class="k">${escapeHtml(b.k)}</div>
        <div class="v">${escapeHtml(b.v)}</div>
        <div class="s">${escapeHtml(b.s)}</div>
      </div>`
      )
      .join('');

    const attrLines = [
      `<div><strong>Attributes:</strong> Str ${fmtNum(st.Str, 0)}/${fmtNum(st.ReqStr, 0)} · Dex ${fmtNum(st.Dex, 0)}/${fmtNum(st.ReqDex, 0)} · Int ${fmtNum(st.Int, 0)}/${fmtNum(st.ReqInt, 0)}</div>`,
      `<div><strong>Charges:</strong> Power ${fmtNum(st.PowerCharges, 0)}/${fmtNum(st.PowerChargesMax, 0)} · Frenzy ${fmtNum(st.FrenzyCharges, 0)}/${fmtNum(st.FrenzyChargesMax, 0)} · Endurance ${fmtNum(st.EnduranceCharges, 0)}/${fmtNum(st.EnduranceChargesMax, 0)}${toNum(st.Rage) > 0 ? ` · Rage ${fmtNum(st.Rage, 0)}` : ''}</div>`,
    ];
    if (currentBuild.buffs?.buffs) {
      attrLines.push(`<div><strong>Active Buffs:</strong> ${escapeHtml(currentBuild.buffs.buffs)}</div>`);
    }
    if (currentBuild.buffs?.curses) {
      attrLines.push(`<div><strong>Active Curses:</strong> ${escapeHtml(currentBuild.buffs.curses)}</div>`);
    }
    $('attrBuffsGrid').innerHTML = attrLines.join('');
  }

  function renderSkillsAndOptimizer() {
    $('optModeHeading').textContent = currentMode === 'bossing' ? 'Bossing Mode' : 'Mapping Mode';
    $('optModeDesc').textContent =
      currentMode === 'bossing'
        ? 'Allows swapping pure clear/AoE coverage supports for top sustained single-target multipliers. Still reserves Culmination and Rageforged strictly for one-use payoff skills.'
        : 'Preserves clear and AoE coverage supports while flagging weak damage links and filtering out combo/rage-consuming supports on spammed skills.';

    const recs = PoB2Optimizer.buildSupportRecommendations(currentBuild, currentMode, includeLineage);
    $('optimizerCards').innerHTML = recs.length
      ? recs
          .map(
            (r) => `
        <div class="opt-card">
          <div class="opt-card-head">
            <h3>${escapeHtml(r.skill)}</h3>
            <span class="tag-chip ${r.isFinisher ? 'tag-mode' : 'tag-safe'}">
              ${r.isFinisher ? 'One-Use Payoff' : 'Sustained Skill'}
            </span>
          </div>
          <div class="opt-flags">
            ${r.flags.map((f) => `<div>• ${escapeHtml(f)}</div>`).join('')}
          </div>
          <div class="swap-list">
            ${
              r.swaps.length
                ? r.swaps
                    .map(
                      (sw) => `
                  <div class="swap-row">
                    <div class="swap-pair">
                      <span class="swap-rem">− ${escapeHtml(sw.remove)}</span>
                      <span> &rarr; </span>
                      <span class="swap-add">+ ${escapeHtml(sw.add)}</span>
                    </div>
                    <div>${escapeHtml(sw.reason)}</div>
                  </div>`
                    )
                    .join('')
                : `<div class="swap-row">Current support links align cleanly for ${currentMode === 'bossing' ? 'Bossing' : 'Mapping'}.</div>`
            }
          </div>
        </div>`
          )
          .join('')
      : '<div class="forge-panel">No multi-link active skill groups detected in this export.</div>';

    const skills = currentBuild.skills || [];
    $('skillCountBadge').textContent = `${skills.length} groups`;
    $('skillsTable').querySelector('tbody').innerHTML = skills
      .map((sk) => {
        const tags = [];
        if (sk.is_main) tags.push('<span class="tag-chip tag-main">MAIN</span>');
        if (sk.include_in_full_dps) tags.push('<span class="tag-chip">FullDPS</span>');
        if (!sk.enabled) tags.push('<span class="tag-chip tag-crit">Disabled</span>');
        if (sk.slot) tags.push(`<span class="tag-chip">${escapeHtml(sk.slot)}</span>`);

        const gemsHtml = (sk.gems || [])
          .map((g) => {
            const q = g.quality && g.quality !== '0' ? ` ${g.quality}q` : '';
            const cls = [
              'gem-pill',
              !g.is_support ? 'is-active-gem' : '',
              !g.enabled ? 'is-disabled' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return `<span class="${cls}">${escapeHtml(g.name)} (${escapeHtml(g.level || '?')}${escapeHtml(q)})</span>`;
          })
          .join('');

        return `
        <tr>
          <td class="num">${sk.group}</td>
          <td><strong>${escapeHtml(sk.active_skill)}</strong></td>
          <td><div class="gem-list">${tags.join('')}</div></td>
          <td><div class="gem-list">${gemsHtml || '-'}</div></td>
        </tr>`;
      })
      .join('');
  }

  function renderGearWorkbench() {
    const audits = PoB2Optimizer.auditGearAffixes(currentBuild);
    $('gearAuditGrid').innerHTML = audits.length
      ? audits
          .map(
            (a) => `
        <div class="audit-card st-${escapeHtml(a.status)}">
          <div class="audit-head">
            <span>${escapeHtml(a.slot)}: ${escapeHtml(a.name)}</span>
            <span class="tag-chip">${escapeHtml(a.rarity)}</span>
          </div>
          <ul class="audit-list">
            ${a.issues.map((i) => `<li class="is-issue">${escapeHtml(i)}</li>`).join('')}
            ${a.targets.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
          </ul>
        </div>`
          )
          .join('')
      : '<p class="panel-desc">No equipped rare or unique items found to audit.</p>';

    const grouped = currentBuild.equipment_grouped || {};
    const groupNames = ['All', ...Object.keys(grouped)];
    $('gearGroupFilters').innerHTML = groupNames
      .map(
        (g) =>
          `<button type="button" class="filter-pill ${activeGearFilter === g ? 'is-active' : ''}" data-gear-filter="${escapeHtml(g)}">${escapeHtml(g)}</button>`
      )
      .join('');

    $('gearGroupFilters').querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeGearFilter = btn.dataset.gearFilter;
        renderGearWorkbench();
      });
    });

    const entries = Object.entries(grouped).filter(([g]) => activeGearFilter === 'All' || activeGearFilter === g);
    $('gearGroupsContainer').innerHTML = entries
      .map(([gname, items]) => {
        const cardsHtml = items
          .map((it) => {
            const rarCls = `rar-${(it.rarity || 'normal').toLowerCase()}`;
            const meta = [];
            if (it.item_level) meta.push(`iLvl ${it.item_level}`);
            if (it.quality) meta.push(`Q${it.quality}%`);
            if (it.sockets) meta.push(`Sockets: ${it.sockets}`);
            if (it.corrupted) meta.push('Corrupted');
            if (it.active === true) meta.push('Active');
            if (it.active === false) meta.push('Inactive');

            const modLines = [
              ...(it.defences || []).map((d) => `<li class="is-implicit">${escapeHtml(d)}</li>`),
              ...(it.runes || []).map((r) => `<li class="is-rune">Rune: ${escapeHtml(r)}</li>`),
              ...(it.implicits || []).map((m) => `<li class="is-implicit">${escapeHtml(m)}</li>`),
              ...(it.mods || []).map((m) => `<li>${escapeHtml(m)}</li>`),
            ].join('');

            return `
            <article class="item-card ${rarCls}">
              <div class="item-slot">${escapeHtml(it.display_slot)}</div>
              <div class="item-name">${escapeHtml(it.name)}</div>
              ${it.base && it.base !== it.name ? `<div class="item-base">${escapeHtml(it.base)}</div>` : ''}
              ${meta.length ? `<div class="item-meta">${escapeHtml(meta.join(' | '))}</div>` : ''}
              ${modLines ? `<ul class="item-mods">${modLines}</ul>` : ''}
            </article>`;
          })
          .join('');

        return `
        <div>
          <h3 class="gear-group-title">${escapeHtml(gname)}</h3>
          <div class="item-grid">${cardsHtml}</div>
        </div>`;
      })
      .join('');
  }

  function renderTreeConfigNotes() {
    const tr = currentBuild.tree || {};
    $('treeSummary').innerHTML = [
      { k: 'Tree Version', v: tr.tree_version || '-' },
      { k: 'Active Spec', v: tr.spec_title || 'Default' },
      { k: 'Allocated Nodes', v: tr.allocated_node_count ?? '-' },
      { k: 'Socketed Jewels', v: tr.socketed_jewels ?? 0 },
      { k: 'Node Overrides', v: tr.overrides ?? 0 },
      { k: 'Total Specs', v: tr.spec_count ?? 1 },
    ]
      .map(
        (m) => `
      <div class="metric-box">
        <div class="k">${escapeHtml(m.k)}</div>
        <div class="v">${escapeHtml(m.v)}</div>
      </div>`
      )
      .join('');

    const cfg = currentBuild.config || {};
    const sections = [];
    if (cfg.combat_conditions?.length) {
      sections.push(`<div><strong>Combat &amp; Charge Toggles:</strong> ${cfg.combat_conditions.map((c) => `${escapeHtml(c.name)}=${escapeHtml(c.value)}`).join(', ')}</div>`);
    }
    if (cfg.multipliers?.length) {
      sections.push(`<div><strong>Multipliers:</strong> ${cfg.multipliers.map((m) => `${escapeHtml(m.name)}=${escapeHtml(m.value)}`).join(', ')}</div>`);
    }
    if (cfg.quest_rewards?.length) {
      const qRows = cfg.quest_rewards.map((q) => `<li>${escapeHtml(q.quest)}: <strong>${escapeHtml(q.reward)}</strong></li>`).join('');
      sections.push(`<div><strong>Campaign Quest Rewards:</strong><ul>${qRows}</ul></div>`);
    }
    if (cfg.other?.length) {
      sections.push(`<div><strong>Other Settings:</strong> ${cfg.other.map((o) => `${escapeHtml(o.name)}=${escapeHtml(o.value)}`).join(', ')}</div>`);
    }
    $('configSummary').innerHTML = sections.length ? sections.join('') : '<span class="panel-desc">No custom PoB2 configuration toggles found in this export.</span>';
    $('buildNotes').textContent = currentBuild.notes || 'No build notes included in this export.';
  }

  function renderExportPanel() {
    $('exportCodeBox').value = currentBuild.normalized_code || '';
    $('copyStatus').textContent = '';
  }

  function downloadTextFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleExportMarkdown() {
    if (!currentBuild) return;
    const md = PoB2Optimizer.generateMarkdownReport(currentBuild, currentMode, includeLineage);
    downloadTextFile('pob2_decoded_report.md', md, 'text/markdown;charset=utf-8');
  }

  function handleFileObject(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      $('codeInput').value = text.length > 4000 ? text.slice(0, 4000) + '\n... [full file loaded]' : text;
      loadBuildFromText(text);
    };
    reader.onerror = () => showError('Could not read the selected file.');
    reader.readAsText(file);
  }

  function bindEvents() {
    const dropZone = $('dropZone');
    const fileInput = $('fileInput');

    dropZone.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('is-dragover');
    });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('is-dragover'));
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('is-dragover');
      if (e.dataTransfer?.files?.length) {
        handleFileObject(e.dataTransfer.files[0]);
      }
    });

    fileInput.addEventListener('change', (e) => {
      if (e.target.files?.length) handleFileObject(e.target.files[0]);
      e.target.value = '';
    });

    $('btnDecode').addEventListener('click', () => {
      loadBuildFromText($('codeInput').value);
    });

    const loadSample = () => {
      const sampleCode = PoB2SampleBuild.getShareCode();
      $('codeInput').value = sampleCode;
      loadBuildFromText(sampleCode);
    };
    $('btnLoadSample').addEventListener('click', loadSample);
    $('btnLoadSampleTop').addEventListener('click', loadSample);

    $('btnNewBuild').addEventListener('click', () => {
      showUploadView();
    });

    // Mode toggle (Mapping vs Bossing)
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentMode = btn.dataset.mode;
        document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        if (currentBuild) {
          $('modeBadge').textContent = currentMode === 'bossing' ? 'Bossing Mode' : 'Mapping Mode';
          renderSkillsAndOptimizer();
        }
      });
    });

    // Lineage toggle
    $('toggleLineage').addEventListener('change', (e) => {
      includeLineage = e.target.checked;
      if (currentBuild) renderSkillsAndOptimizer();
    });

    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.tab-panel').forEach((panel) => {
          const active = panel.id === `tab-${target}`;
          panel.hidden = !active;
          panel.classList.toggle('is-active', active);
        });
      });
    });

    // Exports
    $('btnDownloadMd').addEventListener('click', handleExportMarkdown);
    $('btnExportMdPanel').addEventListener('click', handleExportMarkdown);
    $('btnExportXml').addEventListener('click', () => {
      if (!currentBuild) return;
      downloadTextFile('pob2_build.xml', currentBuild.raw_xml || '', 'application/xml;charset=utf-8');
    });
    $('btnExportJson').addEventListener('click', () => {
      if (!currentBuild) return;
      const clean = { ...currentBuild };
      delete clean.raw_xml;
      downloadTextFile('pob2_build.json', JSON.stringify(clean, null, 2), 'application/json;charset=utf-8');
    });
    $('btnCopyCode').addEventListener('click', async () => {
      const code = $('exportCodeBox').value;
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code);
        $('copyStatus').textContent = 'Copied to clipboard';
      } catch (_) {
        $('exportCodeBox').select();
        document.execCommand('copy');
        $('copyStatus').textContent = 'Copied to clipboard';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    renderRecentBuilds();
    const params = new URLSearchParams(window.location.search);
    if (params.get('sample') === '1') {
      const code = PoB2SampleBuild.getShareCode();
      loadBuildFromText(code);
      const tab = params.get('tab');
      if (tab) {
        const btn = document.querySelector(`.tab-btn[data-tab="${tab}"]`);
        if (btn) btn.click();
      }
      if (params.get('mode') === 'bossing') {
        const mb = document.querySelector('.mode-btn[data-mode="bossing"]');
        if (mb) mb.click();
      }
    }
  });
})();
