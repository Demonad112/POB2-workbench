# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

PoB2 Workbench is a Path of Building 2 build inspector. It has three calculation paths that must agree:

1. **Static JS decode** (`js/pob2-decoder.js`). It decodes a share code or XML straight into the UI, with no engine involved.
2. **Browser WASM engine** (`js/pob2-wasm-worker.js` + `wasm/`). Lua 5.2 is compiled to WASM and runs upstream PoB2 `HeadlessWrapper.lua` inside a Web Worker. It powers Live Calc and the Progression Advisor tools.
3. **Native LuaJIT worker** (`worker/`). A Python HTTP server drives persistent LuaJIT daemons. It powers Workbench (`/api/workbench`), AutoConfig (`/autoconfig/*`) and native `/api/calc`. It is hosted on Render at `https://pob2-workbench-worker.onrender.com`, which is the default endpoint when none is configured. A free instance takes about 45s to wake from cold.

## Commands

```bash
# Worker unit tests (stdlib only; no LuaJIT needed, Lua is mocked)
cd worker && python3 -m unittest test_server_unit
cd worker && python3 -m unittest test_server_unit.TestDaemonTimeoutRecovery.test_boot_timeout_raises_and_kills   # one test

# JS syntax check (there is no bundler, linter or package.json)
for f in js/*.js; do node --check "$f"; done

# Run the static site locally
python3 -m http.server 8000

# Build and run the native worker (needs network to clone the PoB2 trees)
cd worker && docker build -t pob2-live-worker . && docker run -p 8080:8080 -e ALLOWED_ORIGIN="*" pob2-live-worker

# Integration tests need a running worker with LuaJIT:
#   test_workbench.py needs an external Disco fixture corpus.
#   test_autoconfig.py needs fixtures that are not in the repo.
python3 worker/test_workbench.py /path/to/disco-pob-calc/fixtures/corpus --endpoint http://127.0.0.1:8080

# Refresh the browser PoB2 data pack after an upstream patch
python3 scripts/package_pob2_data.py /tmp/pob2 wasm/   # data only
./scripts/build-pob2-wasm.sh                           # full rebuild (Emscripten). Clones upstream HEAD, so pin it to the manifest commit.
```

There is no LuaJIT in the cloud sandbox, so Lua changes cannot be run there. Verify them with the Docker image.

## Deployment (both deploy on every push to `main`)

- **GitHub Pages** (`.github/workflows/pages.yml`) uploads the whole repo as the site. This is the only CI. Nothing runs tests on PRs.
- **Render** auto-deploys `worker/` (Docker, `rootDir: worker/`) on every commit to `main`. Merging a PR ships worker changes to production straight away.

## Frontend architecture

- `index.html` loads plain `<script defer>` files in a fixed order. Modules communicate through window globals such as `PoB2LiveEngine`, the decoder and `escapeHtml`. There are no imports and no build step.
- Cache-busting is a manual `?v=` query string on some script tags. When changing a file, bump its tag.
- `js/app.js` is the orchestrator: tabs, build loading, `#build=` / `#compare=` hash links (auto-decoded on page load), and the Live Calc modal.
- `js/live-engine.js` picks the engine mode (`wasm` | `http` | `static`), manages the WASM worker and builds HTTP requests to the native worker. The worker token is sent only to the endpoint it was saved with.
- `js/pob2-wasm-worker.js` embeds large Lua snippets as JS strings and runs them in the WASM VM. It answers messages by `type` (`init`, `calc`, `parity`, `stat_weights`, `passive_top_nodes`, `support_ranker`, `test_item`, `suggest_upgrade`) with `{id, type:'result', data}`.
- `js/workbench.js` and `js/autoconfig-ui.js` drive the native-only tabs.
- Build text (item names, rarity, group labels) is user-controlled and reaches `innerHTML` through share links. Escape every interpolated value, including class and attribute values.

## Native worker architecture (`worker/`)

- `server.py` is a `ThreadingHTTPServer`. Each `LuaJitDaemon` runs `luajit headless_calc.lua --daemon` from inside a PoB2 `src/` directory. The protocol is one JSON request per line on stdin, and the daemon answers on stdout with lines prefixed `__POB2_READY__` / `__POB2_RESULT__` / `__POB2_ERROR__`.
  - Build XML and what-if mods are passed through temp files (`xml_path`, `what_if_path`, `request_path`), not inline.
  - Results are cached in an LRU keyed by SHA-256 of (op, xml, extra, mods).
  - On a timeout the daemon **must be killed**. Otherwise its late output is read as the next request's result.
- **Two PoB2 source trees are pinned in the Dockerfile:**
  - `POB2_DIR` @ `5b1fd93` serves calc, autoconfig and parity, and matches `wasm/pob2-data-manifest.json`.
  - `WORKBENCH_POB2_DIR` @ `7d6f530` serves Workbench and matches the Disco fixture corpus.
  - There is one daemon per tree, and they share `RUNTIME_LOCK`. Starting one shuts the other down (`on_before_start`) to fit in 512 MB, so switching between them costs a cold boot.
  - `/health` reports both commits.
- `transpile_pob2.py` rewrites upstream PoB2 Lua (Pluto/5.4 syntax) into LuaJIT-compatible Lua at image build time. It is regex-based, so check unusual syntax against it.
- `headless_calc.lua` is the daemon entry point and dispatches on `op`:
  - `calc` uses `headless_calc.lua` itself.
  - `native_analysis` uses `native_analysis.lua`, which in turn uses `autoconfig.lua` and `groups_lib.lua`.
  - `workbench` uses `workbench.lua`.
  - `autoconfig_inspect`, `autoconfig_plan`, `autoconfig_apply`, `autoconfig_compare` and `autoconfig_export` use `autoconfig_engine.lua`.
- Lua modules are long-lived inside the daemon, so state leaks between requests. Any temporary monkey-patch (`M.load`, `SkillsTab.Load`, ConfigSet swaps, custom mods) must be restored under `pcall`. Clear `launch.promptMsg` before each `loadBuildFromXML`.
- Request validation lives in Python:
  - `analysis_options()` for native-analysis calc.
  - `validate_what_if_mods()`.
  - `workbench_request.py` for `/api/workbench`.
- Environment variables:
  - `API_TOKEN`: optional bearer auth.
  - `ALLOWED_ORIGIN`: CORS; defaults to `*`.
  - `CALC_TIMEOUT` (90) and `BOOT_TIMEOUT` (45).
  - `POB2_DIR` and `WORKBENCH_POB2_DIR`.

## Docs

- `docs/wasm-engine-architecture.md`: the Lua runtime choice, the C shim (`scripts/pob2_wasm_bridge.c`), transpilation and the worker message protocol.
- `docs/autoconfig-intelligence.md`: AutoConfig semantics. Its claim that everything uses one pin is stale; Workbench uses `7d6f530`.
