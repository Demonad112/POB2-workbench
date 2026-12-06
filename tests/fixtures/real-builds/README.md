# Real-build fixtures (B1–B6)

Six real PoE2 builds from pobb.in, supplied by the repo owner on 2026-12-05. `.code.txt` is the raw PoB2 code. `.xml` is that code decoded (base64url + zlib). They were checked against poe2brain (PoB2 `97b8e1d`) in `docs/validation/poe2brain/answers/DOC1b-answers.md` and `DOC5-answers.md`.

All six use tree 0_5 and load whole (0 nodes or items lost). FullDPS is 0 on every build because no group sets `includeInFullDPS`, so compare CombinedDPS instead. No test reads this folder yet.

| ID | pobb.in | Label (corrected) | Class / Ascendancy | Lvl | Main group | Main skill | CombinedDPS (poe2brain) | TotalEHP | Covers |
|---|---|---|---|---|---|---|---|---|---|
| B1 | N2d7TNYU1yjz | Lightning bow attack (user label "Fire") | Witch / Infernalist | 98 | 10 | Lightning Arrow | 6912388.16 | 7580.81 | Attack DPS, uncapped resists |
| B2 | H5CZfpuD-AQx | Cold bow attack | Ranger / Deadeye | 98 | 11 | Ice Shot | 2027574.48 | 43838.56 | Freeze 20.95; curse/mark boss-tier effects |
| B3 | 78tiy4yDwDif | Chaos spell, 97.7% chaos (user label "Shock") | Mercenary / Gemling Legionnaire | 97 | 2 | Ember Fusillade (Cast on Dodge) | 2364997.48 | 13600.05 | Trigger skill, conversion |
| B4 | 4jHZpRENHT8w | Pin | Witch / Blood Mage | 98 | 3 | Thrashing Vines (Cast on Crit) | 232702.47 | 134315.03 | Pin 3.36 (Bone Chains), phys→Freeze |
| B5 | IwxTrgRJQ6Yz | Lightning spell | Sorceress / Stormweaver | 100 | 11 | Spark | 587965.26 | 75162.96 | Spell hit split, 82.6% lightning |
| B6 | dwhfT0k3T__N | Minion | Witch / Lich | 100 | 7 | Skeletal Sniper | 0 (minion 1023858.12) | 13286.29 | Minion DPS |

None has block, and none has an Electrocute source; `docs/validation/poe2brain/F7-F8-reference-build-spec.md` describes builds that would add both.
