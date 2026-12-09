# Test fixtures

| Path | Source | Used by |
|---|---|---|
| `corpus/*.code.txt` | Copied verbatim from [disco-pob-calc](https://github.com/Demonad112/disco-pob-calc) `fixtures/corpus/` at `fe81ee3` | `worker/test_workbench.py` (default corpus) |
| `autoconfig/monk-configured.xml` | `corpus/monk-configured.code.txt`, decoded (base64url + zlib) to XML | `worker/test_autoconfig.py` |
| `go-deeper/sample-calc.json` | Native LuaJIT `/api/calc` answer (97b8e1d, `overrides: {}`) for `SAMPLE_XML` in `js/sample-build.js`, recorded from the worker image | `tests/e2e/wasm-worker.test.cjs` (Go deeper parity) |
| `go-deeper/ranking-check.json` | Native LuaJIT answers (97b8e1d) to workbench `review`, `support_options`, `compare` and `/autoconfig/plan` for `SAMPLE_XML`, recorded from the worker image by driving the real page; fields the client doesn't read are trimmed | `tests/e2e/wasm-worker.test.cjs` (Batch 6 ranking check + AutoConfig Go deeper) |
| `real-builds/B1–B6.{code.txt,xml}` | Real pobb.in builds supplied by the repo owner, 2026-12-05; see `real-builds/README.md` | Not used by tests yet; poe2brain cross-validation (`docs/validation/poe2brain/`) |

`test_autoconfig.py` was written against `ppr8rsQTaioJ.xml`, which was never committed here or in disco-pob-calc. It still
prefers that file when `AUTOCONFIG_FIXTURES_DIR` holds it. Otherwise it uses `autoconfig/monk-configured.xml`: the same
Invoker Monk family, with the markers the test checks (quest inputs, `conditionShockEffect` 27, `overridePowerCharges` 5,
`multiplierRage` 20, Profane Ritual, Ailith's Chimes, 14 groups in Full DPS).

To regenerate the XML:

```bash
python3 -c "import sys; sys.path.insert(0, 'worker'); from test_workbench import fixture, DEFAULT_CORPUS; print(fixture(DEFAULT_CORPUS, 'monk-configured'), end='')" > tests/fixtures/autoconfig/monk-configured.xml
```
