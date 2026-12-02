# PoB2 Workbench

A client-side **Path of Building 2 (PoB2)** build decoder, visual Build Codex dashboard, and Mapping vs. Bossing optimizer hosted on GitHub Pages.

**Live Site:** `https://demonad112.github.io/POB2-workbench/`

## Features

- **Upload or Paste PoB2 Codes:** Drag-and-drop `.txt` / `.xml` exports or paste base64url + zlib PoB2 share codes directly in the browser (100% client-side with tolerant truncation recovery).
- **Survivability & Bottleneck Diagnostics:** Automatically flags uncapped elemental resistances, tight OverCap (<15%), low Chaos Resistance, attribute shortfalls, low Hit Chance (<95%), unreserved Spirit (>=30), and low Physical/Chaos Max Hit.
- **Mapping vs. Bossing Support Gem Optimizer:** Toggle between Mapping and Bossing modes with a Lineage support toggle (excluded by default). Enforces the sustained-vs-finisher rule so combo/rage-consuming supports (`Culmination`, `Rageforged`) are never recommended on spammed multi-use skills and are reserved for one-use payoff skills (`Falling Thunder`, `Hollow Resonance`).
- **Gear Affix Workbench:** Groups Weapons, Weapon Swap, Armour, Jewellery & Belt, Flasks, Charms, and Socketed Jewels while auditing rare items for dead/redundant affixes.
- **Export & Share:** Download a complete `pob2_decoded_report.md`, raw `.xml`, structured `.json`, or copy a normalized PoB2 share code with `=` Base64 padding preserved.

## GitHub Pages Setup

This repository includes `.github/workflows/pages.yml` for automatic deployment on every push to `main`:

1. Push commits to `main`.
2. In GitHub, open **Settings -> Pages**.
3. Under **Build and deployment -> Source**, select **GitHub Actions**.
4. The workflow deploys automatically to `https://demonad112.github.io/POB2-workbench/`.