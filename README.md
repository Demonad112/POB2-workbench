# PoB2 Build Studio (PoB2 Workbench)

A dark-fantasy, 100% client-side **Path of Building 2 (PoB2)** Build Codex, Side-by-Side Diff Studio, Boss Readiness Matrix, Progression Timeline, and Build Card Exporter hosted on GitHub Pages — with an optional self-hosted Live LuaJIT Engine Bridge.

**Live Site:** `https://demonad112.github.io/POB2-workbench/`

## Features

- **Side-by-Side Build Diff Studio (`Compare (VS)`):** Load any two builds (drag-and-drop `.txt`/`.xml`, share codes, Recent Builds, or 1-click Sample Baseline vs. Upgraded) to view emerald/ember delta bars, a 6-axis combat & defence radar chart, segmented Resistance & Attribute gauges, and automated Support Gem & Gear Slot diffs.
- **URL Hash Sharing & Link Import:** Generate shareable `#build=<code_or_compressed>` and `#compare=<A>|<B>` links directly from the browser, or paste `pobb.in` links and raw PoB2 XML directly into the loader.
- **Boss Readiness & Pinnacle Survivability Matrix:** Benchmark Physical, Fire, Cold, Lightning, and Chaos Max Hit Taken against editable **T15 Map Boss**, **Pinnacle Boss**, and **Uber Pinnacle Boss** thresholds with a **Flask & Charm OFF** stress-test toggle and one-shot bottleneck remediation callouts.
- **Multi-Snapshot Progression Timeline:** Track 2–6 character milestones (e.g., Act 6 -> Early Maps -> T15 Farm -> Pinnacle Bossing) with multi-series Chart.js curves (Full DPS, Total EHP, Life + ES, Chaos Res) and biggest-jump table highlights.
- **Discord / Reddit Build Card PNG Exporter:** Render and download a crisp **1200×675** dark-fantasy obsidian-and-brass summary card directly from an HTML5 Canvas.
- **Mapping vs. Bossing Support Gem Optimizer:** Toggle between Mapping and Bossing modes (with optional Lineage supports) while enforcing sustained-vs-finisher mechanics (`Culmination` and `Rageforged` reserved for one-use payoff skills).
- **Optional Live Headless PoB2 Engine Bridge (`worker/`):** Zero backend required by default. When connected to a self-hosted `PathOfBuilding-PoE2` LuaJIT worker, unlocks true per-skill `--groups` TotalDPS vs. CombinedDPS (`showAverage` per-use tags), live-vs-XML defence deltas, and real custom-modifier What-If simulations.

## GitHub Pages Deployment

Automatic deployment is configured in `.github/workflows/pages.yml` on every push to `main`:

1. Push commits to `main`.
2. In GitHub, open **Settings -> Pages** and ensure **Source** is set to **GitHub Actions**.
3. The live static app publishes to `https://demonad112.github.io/POB2-workbench/`.

## Optional: Self-Hosting the Live Headless PoB2 Engine (`worker/`)

The frontend stays 100% static on GitHub Pages. To enable real LuaJIT `--groups` calculations and What-If affix simulations, deploy the included `worker/` container and paste its URL into **Live Engine Settings** in the top bar.

### Option A — Local Docker

```bash
cd worker
docker build -t pob2-live-worker .
docker run -p 8080:8080 -e ALLOWED_ORIGIN="https://demonad112.github.io" pob2-live-worker
```

Then set **Live PoB2 Calc Endpoint** in the UI to `http://localhost:8080`.

### Option B — Fly.io

```bash
cd worker
fly launch --name pob2-studio-worker --no-deploy
fly secrets set ALLOWED_ORIGIN="https://demonad112.github.io" API_TOKEN="your-secret-token"
fly deploy
```

### Option C — Render

1. Create a new **Web Service** on Render pointing to this repository with **Root Directory** set to `worker` and **Runtime** set to **Docker**.
2. Add environment variables:
   - `ALLOWED_ORIGIN=https://demonad112.github.io`
   - `API_TOKEN=<optional-bearer-token>`
3. Copy your Render service URL (e.g., `https://pob2-worker.onrender.com`) into **Live Engine Settings** inside PoB2 Build Studio.

### Worker API Contract

- `GET /health` -> `{"status":"ok","engine":"PathOfBuilding-PoE2","pob2_src_present":true}`
- `POST /api/calc`
  - Request JSON: `{"xml": "<PathOfBuilding2>...</PathOfBuilding2>", "include_groups": true, "what_if_mods": ["+20% to Chaos Resistance"]}`
  - Response JSON: `{"groups": [...], "defences_live": {...}, "what_if_results": [...]}`