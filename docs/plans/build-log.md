# Build log (outline §9 batches)

| Batch | PR | Merged SHA | Deviations from the outline |
|---|---|---|---|
| 1 | [#18](https://github.com/Demonad112/POB2-workbench/pull/18) | `c8b44a3` | `WORKBENCH_POB2_COMMIT` removed rather than set to 5b1fd93 (one tree). Found and fixed a 5b1fd93 API break: `new("Item", raw)` → `new("Item"):Item(raw)`. PlayerStats were regenerated from PoB's export, not stripped. `ppr8rsQTaioJ.xml` never existed, so test_autoconfig uses a fixture decoded from corpus monk-configured. The branch is not deleted (the proxy refuses ref deletes). |
