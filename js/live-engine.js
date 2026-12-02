/**
 * PoB2 Live Headless Engine Bridge (Rank #8)
 * Optional frontend integration layer for a self-hosted PathOfBuilding-PoE2 LuaJIT worker.
 * Keeps 100% static client-side mode as the default when no endpoint is configured.
 */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'pob2_studio_live_engine_v1';

  function getConfig() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        endpoint: String(parsed.endpoint || '').trim().replace(/\/+$/, ''),
        token: String(parsed.token || '').trim(),
      };
    } catch (_) {
      return { endpoint: '', token: '' };
    }
  }

  function saveConfig(endpoint, token) {
    const clean = {
      endpoint: String(endpoint || '').trim().replace(/\/+$/, ''),
      token: String(token || '').trim(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch (_) {
      // Ignore storage quota errors
    }
    return clean;
  }

  function isConfigured() {
    return Boolean(getConfig().endpoint);
  }

  function buildHeaders(token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  }

  async function testConnection(endpointOverride, tokenOverride) {
    const cfg = getConfig();
    const ep = (endpointOverride !== undefined ? String(endpointOverride).trim().replace(/\/+$/, '') : cfg.endpoint);
    const tk = tokenOverride !== undefined ? String(tokenOverride).trim() : cfg.token;
    if (!ep) {
      return { ok: false, error: 'No Live PoB2 Calc Endpoint configured. Running in 100% static client-side mode.' };
    }
    try {
      const res = await fetch(`${ep}/health`, {
        method: 'GET',
        headers: tk ? { Authorization: `Bearer ${tk}` } : {},
      });
      if (!res.ok) {
        return { ok: false, error: `Worker returned HTTP ${res.status}` };
      }
      const data = await res.json();
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: `Could not reach ${ep}/health (${err.message || err})` };
    }
  }

  /**
   * Compute live-vs-XML defence deltas from worker live stats and parsed XML stats.
   */
  function computeLiveVsXmlDeltas(xmlStats, liveDefences) {
    const keys = [
      { key: 'TotalEHP', label: 'Total EHP' },
      { key: 'Life', label: 'Life' },
      { key: 'EnergyShield', label: 'Energy Shield' },
      { key: 'PhysicalMaximumHitTaken', label: 'Phys Max Hit' },
      { key: 'FireMaximumHitTaken', label: 'Fire Max Hit' },
      { key: 'ChaosMaximumHitTaken', label: 'Chaos Max Hit' },
    ];
    return keys.map(({ key, label }) => {
      const xmlVal = Number((xmlStats && xmlStats[key]) || 0) || 0;
      const liveVal = Number((liveDefences && liveDefences[key]) || 0) || 0;
      const delta = liveVal - xmlVal;
      const pct = xmlVal > 0 ? (delta / xmlVal) * 100 : 0;
      return { key, label, xmlVal, liveVal, delta, pct };
    });
  }

  /**
   * Send decoded XML to the configured headless PoB2 LuaJIT worker for true --groups
   * per-skill TotalDPS vs CombinedDPS (showAverage) and optional what-if custom mods.
   */
  async function runLiveCalculation(xmlText, options = {}) {
    const cfg = getConfig();
    if (!cfg.endpoint) {
      throw new Error('No Live PoB2 Calc Endpoint configured. Open Live Engine Settings to connect a self-hosted worker.');
    }
    if (!xmlText || !xmlText.includes('<PathOfBuilding')) {
      throw new Error('Valid decoded PoB2 XML is required for live engine calculation.');
    }

    const payload = {
      xml: xmlText,
      include_groups: true,
      mode: options.mode || 'mapping',
      what_if_mods: Array.isArray(options.whatIfMods) ? options.whatIfMods : [],
    };

    const res = await fetch(`${cfg.endpoint}/api/calc`, {
      method: 'POST',
      headers: buildHeaders(cfg.token),
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch (_) {
      throw new Error(`Worker returned non-JSON response (HTTP ${res.status}).`);
    }
    if (!res.ok) {
      throw new Error(json.error || `Worker calculation failed (HTTP ${res.status}).`);
    }
    return json;
  }

  global.PoB2LiveEngine = {
    STORAGE_KEY,
    getConfig,
    saveConfig,
    isConfigured,
    testConnection,
    computeLiveVsXmlDeltas,
    runLiveCalculation,
  };
})(typeof window !== 'undefined' ? window : globalThis);
