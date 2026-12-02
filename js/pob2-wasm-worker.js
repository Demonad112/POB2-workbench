/**
 * PoB2 Build Studio — Dedicated In-Browser WASM Lua Web Worker
 *
 * Downloads & caches the stripped PathOfBuilding-PoE2 Lua data pack + Emscripten
 * Lua 5.2 WASM runtime in browser Cache Storage, mounts it into MEMFS, boots
 * HeadlessWrapper.lua once, and executes real --groups DPS, live-vs-XML defences,
 * Flasks & Charms OFF stress-tests, and What-If custom-modifier simulations
 * completely client-side with zero server and zero user configuration.
 */

'use strict';

const CACHE_NAME = 'pob2-wasm-cache-v1';
const WASM_BASE = '../wasm/';

let wasmModule = null;
let initialized = false;
let initPromise = null;
let bundleManifest = null;
let lastLoadedXmlHash = null;

function postProgress(stage, percent, message, extra = {}) {
  self.postMessage({
    type: 'progress',
    stage,
    percent: Math.max(0, Math.min(100, Math.round(percent))),
    message,
    ...extra,
  });
}

function resolveUrl(rel) {
  return new URL(rel, self.location.href).href;
}

function quickHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

/**
 * Fetch a binary asset with Cache Storage persistence and streaming progress.
 */
async function fetchWithCacheAndProgress(url, cacheKeyUrl, expectedBytes, onChunk) {
  let cache = null;
  try {
    if (typeof caches !== 'undefined') {
      cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(cacheKeyUrl);
      if (cached) {
        const buf = new Uint8Array(await cached.arrayBuffer());
        if (onChunk) onChunk(buf.byteLength, buf.byteLength, true);
        return { bytes: buf, fromCache: true };
      }
    }
  } catch (_) {
    // Cache Storage unavailable (e.g. opaque origin / private mode); fall back to network
  }

  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url} (HTTP ${res.status})`);
  }

  const total = Number(res.headers.get('content-length')) || expectedBytes || 0;
  let bytes;

  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const chunks = [];
    let loaded = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      loaded += value.byteLength;
      if (onChunk) onChunk(loaded, total || loaded, false);
    }
    bytes = new Uint8Array(loaded);
    let offset = 0;
    for (const c of chunks) {
      bytes.set(c, offset);
      offset += c.byteLength;
    }
  } else {
    bytes = new Uint8Array(await res.arrayBuffer());
    if (onChunk) onChunk(bytes.byteLength, bytes.byteLength, false);
  }

  if (cache) {
    try {
      await cache.put(
        cacheKeyUrl,
        new Response(bytes.slice().buffer, {
          headers: { 'Content-Type': 'application/octet-stream' },
        })
      );
    } catch (_) {
      // Ignore quota errors
    }
  }

  return { bytes, fromCache: false };
}

/**
 * Decompress gzip Uint8Array using native DecompressionStream, falling back to pako.
 */
async function gunzipBytes(gzBytes) {
  if (typeof DecompressionStream !== 'undefined') {
    const ds = new DecompressionStream('gzip');
    const stream = new Blob([gzBytes]).stream().pipeThrough(ds);
    const ab = await new Response(stream).arrayBuffer();
    return new Uint8Array(ab);
  }
  if (typeof pako === 'undefined') {
    importScripts('https://cdn.jsdelivr.net/npm/pako@2.1.0/dist/pako.min.js');
  }
  return pako.ungzip(gzBytes);
}

/**
 * Unpack a POSIX ustar TAR buffer directly into Emscripten MEMFS.
 */
function unpackTarToFS(FS, tarBuf, mountRoot) {
  const decoder = new TextDecoder('utf-8');
  let offset = 0;
  let count = 0;
  const madeDirs = new Set();

  function ensureDir(dir) {
    if (madeDirs.has(dir)) return;
    const parts = dir.split('/').filter(Boolean);
    let cur = '';
    for (const p of parts) {
      cur += '/' + p;
      if (!madeDirs.has(cur)) {
        try {
          FS.mkdir(cur);
        } catch (_) {}
        madeDirs.add(cur);
      }
    }
  }

  ensureDir(mountRoot);

  while (offset + 512 <= tarBuf.length) {
    const header = tarBuf.subarray(offset, offset + 512);
    let allZero = true;
    for (let i = 0; i < 512; i++) {
      if (header[i] !== 0) {
        allZero = false;
        break;
      }
    }
    if (allZero) break;

    const nameRaw = decoder.decode(header.subarray(0, 100)).replace(/\0.*$/, '');
    const prefixRaw = decoder.decode(header.subarray(345, 500)).replace(/\0.*$/, '');
    const fullName = prefixRaw ? `${prefixRaw}/${nameRaw}` : nameRaw;
    const sizeOct = decoder.decode(header.subarray(124, 136)).replace(/\0.*$/, '').trim();
    const size = parseInt(sizeOct, 8) || 0;
    const typeFlag = header[156];
    offset += 512;

    if ((typeFlag === 0 || typeFlag === 48) && fullName) {
      const dest = `${mountRoot}/${fullName}`;
      const lastSlash = dest.lastIndexOf('/');
      if (lastSlash > 0) ensureDir(dest.slice(0, lastSlash));
      FS.writeFile(dest, tarBuf.subarray(offset, offset + size));
      count++;
    }
    offset += Math.ceil(size / 512) * 512;
  }
  return count;
}

async function ensureInitialized() {
  if (initialized && wasmModule) return { cached: true, pob2Version: bundleManifest?.version || 'pob2' };
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const tStart = performance.now();
    postProgress('download', 2, 'Checking PoB2 WASM engine manifest…');

    const manifestUrl = resolveUrl(`${WASM_BASE}pob2-data-manifest.json`);
    const manRes = await fetch(manifestUrl, { credentials: 'same-origin' });
    if (!manRes.ok) {
      throw new Error(`Could not load WASM manifest (HTTP ${manRes.status})`);
    }
    bundleManifest = await manRes.json();
    const version = bundleManifest.version || 'v1';
    const expectedBytes = Number(bundleManifest.compressedBytes) || 4900000;
    const mbLabel = (expectedBytes / (1024 * 1024)).toFixed(1);

    // Load Emscripten glue script
    if (typeof createPoB2Wasm === 'undefined') {
      importScripts(resolveUrl(`${WASM_BASE}pob2-lua.js`));
    }

    const bundleUrl = resolveUrl(`${WASM_BASE}${bundleManifest.bundleFile || 'pob2-data.tar.gz'}`);
    const bundleCacheKey = `${bundleUrl}?v=${encodeURIComponent(version)}`;

    postProgress('download', 5, `Loading PoB2 WASM Engine (${mbLabel} MB — cached locally after first run)…`, {
      loadedBytes: 0,
      totalBytes: expectedBytes,
    });

    const [mod, bundleRes] = await Promise.all([
      createPoB2Wasm({
        locateFile: (p) => resolveUrl(`${WASM_BASE}${p}`),
        print: () => {},
        printErr: () => {},
      }),
      fetchWithCacheAndProgress(bundleUrl, bundleCacheKey, expectedBytes, (loaded, total, fromCache) => {
        const ratio = total > 0 ? Math.min(1, loaded / total) : 0.5;
        const pct = 5 + ratio * 55;
        const loadedMb = (loaded / (1024 * 1024)).toFixed(1);
        const totalMb = (total / (1024 * 1024)).toFixed(1);
        postProgress(
          'download',
          pct,
          fromCache
            ? `Loaded PoB2 data pack from browser cache (${totalMb} MB)…`
            : `Downloading PoB2 WASM Engine… ${loadedMb} / ${totalMb} MB (cached after first run)`,
          { loadedBytes: loaded, totalBytes: total, cached: fromCache }
        );
      }),
    ]);

    wasmModule = mod;

    postProgress('unpack', 65, 'Decompressing PoB2 Lua modules…');
    const tarBytes = await gunzipBytes(bundleRes.bytes);

    postProgress('unpack', 76, `Mounting ${bundleManifest.fileCount || 1009} PoB2 files into virtual filesystem…`);
    unpackTarToFS(wasmModule.FS, tarBytes, '/pob2');

    postProgress('boot', 86, 'Initializing PathOfBuilding-PoE2 HeadlessWrapper in WebAssembly…');
    const rc = wasmModule.ccall('pob2_init', 'number', ['string'], ['/pob2']);
    if (rc !== 0) {
      const err = wasmModule.ccall('pob2_last_error', 'string', [], []);
      throw new Error(`PoB2 WASM init failed: ${err || 'unknown error'}`);
    }

    // Install reusable Lua calculation driver once in global Lua state
    const driverErr = installCalcDriver();
    if (driverErr) {
      throw new Error(`PoB2 driver setup failed: ${driverErr}`);
    }

    initialized = true;
    lastLoadedXmlHash = null;
    const bootMs = Math.round(performance.now() - tStart);
    postProgress('ready', 100, `PoB2 WASM Engine ready (${(bootMs / 1000).toFixed(1)}s)`, {
      cached: bundleRes.fromCache,
      bootMs,
    });

    return {
      cached: bundleRes.fromCache,
      pob2Version: version,
      pob2Commit: bundleManifest.pob2Commit || '',
      bootMs,
    };
  })();

  try {
    return await initPromise;
  } catch (err) {
    initPromise = null;
    initialized = false;
    throw err;
  }
}

function installCalcDriver() {
  const driverLua = `
function __pob2_json_escape(s)
  return tostring(s or "")
    :gsub("\\\\", "\\\\\\\\")
    :gsub('"', '\\\\"')
    :gsub("\\n", "\\\\n")
    :gsub("\\r", "\\\\r")
    :gsub("\\t", "\\\\t")
end

function __pob2_num(v)
  local n = tonumber(v)
  if not n or n ~= n or n == math.huge or n == -math.huge then return 0 end
  return n
end

function __pob2_defences_json(o)
  o = o or {}
  return string.format(
    '{"TotalEHP":%.2f,"Life":%.2f,"EnergyShield":%.2f,"PhysicalMaximumHitTaken":%.2f,"FireMaximumHitTaken":%.2f,"ColdMaximumHitTaken":%.2f,"LightningMaximumHitTaken":%.2f,"ChaosMaximumHitTaken":%.2f}',
    __pob2_num(o.TotalEHP),
    __pob2_num(o.Life),
    __pob2_num(o.EnergyShield),
    __pob2_num(o.PhysicalMaximumHitTaken),
    __pob2_num(o.FireMaximumHitTaken),
    __pob2_num(o.ColdMaximumHitTaken),
    __pob2_num(o.LightningMaximumHitTaken),
    __pob2_num(o.ChaosMaximumHitTaken)
  )
end

function __pob2_run_calc(reloadXml, includeGroups, includeFlasksOff)
  if reloadXml then
    local f = io.open('/pob2/input.xml', 'r')
    if not f then error('Missing /pob2/input.xml') end
    local xmlText = f:read('*a')
    f:close()
    loadBuildFromXML(xmlText, 'StudioBuild')
  end

  local out = build.calcsTab.mainOutput or {}
  local baseCombined = __pob2_num(out.CombinedDPS or out.TotalDPS)
  local baseEhp = __pob2_num(out.TotalEHP)

  local groupsJson = {}
  if includeGroups then
    local socketGroups = build.skillsTab.socketGroupList or {}
    for idx, sg in ipairs(socketGroups) do
      if sg.enabled and sg.displaySkillList and #sg.displaySkillList > 0 then
        local active = sg.displaySkillList[1]
        local calcFunc = build.calcsTab:GetMiscCalculator()
        local gOut = calcFunc({ mainSocketGroup = idx }) or {}
        local showAvg = (active.activeEffect and active.activeEffect.grantedEffect and active.activeEffect.grantedEffect.statSet and active.activeEffect.grantedEffect.statSet.showAverage) or false
        local skillName = (active.activeEffect and active.activeEffect.grantedEffect and active.activeEffect.grantedEffect.name) or sg.label or ("Group " .. idx)
        table.insert(groupsJson, string.format(
          '{"group":%d,"skill":"%s","total_dps":%.2f,"combined_dps":%.2f,"average_damage":%.2f,"speed":%.3f,"show_average":%s}',
          idx,
          __pob2_json_escape(skillName),
          __pob2_num(gOut.TotalDPS),
          __pob2_num(gOut.CombinedDPS or gOut.TotalDPS),
          __pob2_num(gOut.AverageDamage),
          __pob2_num(gOut.Speed),
          showAvg and "true" or "false"
        ))
      end
    end
  end

  local whatIfJson = {}
  local wf = io.open('/pob2/what_if.txt', 'r')
  local whatIfRaw = wf and wf:read('*a') or ''
  if wf then wf:close() end
  if whatIfRaw ~= '' then
    for line in whatIfRaw:gmatch('[^\\r\\n]+') do
      local modLine = line:match('^%s*(.-)%s*$')
      if modLine ~= '' then
        local prevCustom = build.configTab.input.customMods or ''
        build.configTab.input.customMods = prevCustom .. '\\n' .. modLine
        build.configTab:BuildModList()
        build.buildFlag = true
        runCallback('OnFrame')
        local wOut = build.calcsTab.mainOutput or {}
        local newDps = __pob2_num(wOut.CombinedDPS or wOut.TotalDPS)
        local newEhp = __pob2_num(wOut.TotalEHP)
        local dpsPct = baseCombined > 0 and ((newDps - baseCombined) / baseCombined * 100) or 0
        local ehpPct = baseEhp > 0 and ((newEhp - baseEhp) / baseEhp * 100) or 0
        table.insert(whatIfJson, string.format(
          '{"label":"%s","new_dps":%.2f,"new_ehp":%.2f,"dps_delta_pct":%.2f,"ehp_delta_pct":%.2f}',
          __pob2_json_escape(modLine), newDps, newEhp, dpsPct, ehpPct
        ))
        build.configTab.input.customMods = prevCustom
        build.configTab:BuildModList()
        build.buildFlag = true
        runCallback('OnFrame')
      end
    end
  end

  local flasksOffJson = 'null'
  if includeFlasksOff then
    local toggled = {}
    if build.itemsTab and build.itemsTab.slots then
      for slotName, slot in pairs(build.itemsTab.slots) do
        if (slotName:match('^Flask') or slotName:match('^Charm')) and slot.active then
          toggled[slotName] = true
          slot.active = false
        end
      end
    end
    build.buildFlag = true
    runCallback('OnFrame')
    local offOut = build.calcsTab.mainOutput or {}
    flasksOffJson = __pob2_defences_json(offOut)
    for slotName, _ in pairs(toggled) do
      build.itemsTab.slots[slotName].active = true
    end
    build.buildFlag = true
    runCallback('OnFrame')
  end

  return string.format(
    '{"groups":[%s],"defences_live":%s,"flasks_off_defences":%s,"what_if_results":[%s]}',
    table.concat(groupsJson, ','),
    __pob2_defences_json(out),
    flasksOffJson,
    table.concat(whatIfJson, ',')
  )
end
return 'ok'
`;
  const res = wasmModule.ccall('pob2_exec', 'string', ['string'], [driverLua]);
  const err = wasmModule.ccall('pob2_last_error', 'string', [], []);
  return err || (res === 'ok' ? '' : 'Driver failed to register');
}

async function runCalc(msg) {
  await ensureInitialized();
  const xml = String(msg.xml || '');
  if (!xml || !xml.includes('<PathOfBuilding')) {
    throw new Error('Valid decoded PoB2 XML is required for WASM calculation.');
  }

  const t0 = performance.now();
  const xmlHash = quickHash(xml);
  const reloadXml = xmlHash !== lastLoadedXmlHash;
  if (reloadXml) {
    wasmModule.FS.writeFile('/pob2/input.xml', xml);
  }

  const whatIfMods = Array.isArray(msg.whatIfMods) ? msg.whatIfMods : [];
  wasmModule.FS.writeFile('/pob2/what_if.txt', whatIfMods.join('\n'));

  const includeGroups = msg.includeGroups !== false;
  const includeFlasksOff = Boolean(msg.includeFlasksOff);

  const code = `return __pob2_run_calc(${reloadXml ? 'true' : 'false'}, ${includeGroups ? 'true' : 'false'}, ${includeFlasksOff ? 'true' : 'false'})`;
  const jsonStr = wasmModule.ccall('pob2_exec', 'string', ['string'], [code]);
  const err = wasmModule.ccall('pob2_last_error', 'string', [], []);
  wasmModule.ccall('pob2_gc', null, [], []);

  if (err) {
    lastLoadedXmlHash = null;
    throw new Error(`PoB2 calculation error: ${err}`);
  }
  lastLoadedXmlHash = xmlHash;

  const data = JSON.parse(jsonStr);
  data.engine = 'pob2-wasm-lua52';
  data.pob2_commit = bundleManifest?.pob2Commit || '';
  data.calc_ms = Math.round(performance.now() - t0);
  return data;
}

self.onmessage = async (event) => {
  const msg = event.data || {};
  const id = msg.id;
  try {
    if (msg.type === 'init') {
      const info = await ensureInitialized();
      self.postMessage({ id, type: 'ready', ...info });
    } else if (msg.type === 'calc') {
      const data = await runCalc(msg);
      self.postMessage({ id, type: 'result', data, calcMs: data.calc_ms });
    } else if (msg.type === 'clearCache') {
      if (typeof caches !== 'undefined') {
        await caches.delete(CACHE_NAME);
      }
      self.postMessage({ id, type: 'cacheCleared' });
    } else {
      throw new Error(`Unknown worker message type: ${msg.type}`);
    }
  } catch (err) {
    self.postMessage({
      id,
      type: 'error',
      error: err && err.message ? err.message : String(err),
    });
  }
};
