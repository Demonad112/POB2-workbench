# Reference build spec: the 2 missing fixtures (F7 block, F8 Electrocute)

For: finding or building two PoB2 builds to add to fixtures B1–B6.
Source of truth: PoB2 at the Workbench pin `5b1fd93`, tree `0_5`, compared with poe2brain's pin `97b8e1d`. Every node, gem and unique below was checked in that data.

## Rules for both builds
| Rule | Why |
|---|---|
| A pobb.in link, tree **0_5**, character level 90+ | Must load whole, like B1–B6 |
| Main skill set as the main socket group | DOC checks read the main group |
| Main skill is a **spell**, not an attack | poe2brain can't split an attack's hit by damage type (DOC1b L4) |
| **No curse, mark, exposure or "against Rare/Unique" mods** on the main setup | Boss tiers halve curse and exposure effect and turn on rare/unique conditions (`ConfigOptions.lua:2018-2020`). That is what threw off B2's tier ratio |
| Every resist capped at 75%, no Spirit over-reservation | Keeps EHP numbers clean and avoids the B1/B4 warnings |
| Nothing both item-granted and socketed (e.g. Cast on Critical twice) | Avoids the duplicate-skill warning 5 of 6 fixtures have |
| Set "Include in Full DPS" on the main group if you can | FullDPS was 0 on all six fixtures |

---

## F7: Shield block (tests the one code difference between the two PoB2 pins)

### What the two pins disagree on
| Output | Workbench pin `5b1fd93` | poe2brain pin `97b8e1d` |
|---|---|---|
| SpellBlockChance | Only BASE `SpellBlockChance` mods. **No 0.5 item, node or gem has one**, so this is always 0 | `BlockChance` (after increases, capped) + spell block mods |
| SpellBlockChanceMax | 50 + `SpellBlockChanceMax` mods (always 50 on 0.5 data) | 50 + `SpellBlockChanceMax` + **`BlockChanceMax` BASE** mods, capped at 90 |

`CalcDefence.lua:1043,1055`. On our pin every block build shows 0% spell block. On poe2brain's pin spell block equals block. Spell EHP and spell max hits move with it.

### Must have
| Aspect | Spec | Exact sources (tree 0_5 / PoB2 data) |
|---|---|---|
| Shield | Any shield in Weapon 2 (Offhand), equipped in weapon set 1 | Base block comes from the shield's `armourData.BlockChance` |
| Block chance | **BlockChance above 54%** on the character sheet (target: capped) | Notables: Core of the Guardian [6133] 30%, Wide Barrier [46384] 30%, Shelter from the Rain [16947] 15%, Knight of Chitus [24736] 15%, Shield Expertise [37244] 12%, Defensive Reflexes [45612] 12%, Vigilance [22967] 12%, Swift Blocking [56806] 12%, Flashy Parrying [64851] 12%, Defender's Resolve [64327] 12%. Smalls: Block Chance [10636] 8%, Shield Block [440] 5%, Block [11980] 5% |
| Max block mods (BASE) | **At least +4%** "to maximum Block chance" from the tree or items | Defensive Stance [10681] +4%, Vigilance [22967] +2%, Hunker Down [57471] +2%, Maximum Block [6900] +1%. Parses to `BlockChanceMax BASE` (`ModCache.lua:195,501,1007`) |

### Best fit
- **Warrior / Warbringer**, taking **Renly's Training** [23005]: "Gain 35% Base Chance to Block from Equipped Shield instead of the Shield's value" (`ReplaceShieldBlock OVERRIDE 35`). That gives a fixed, known base, so the expected block is easy to recompute.
- Main skill: any damaging spell. A Warbringer attack is acceptable if no spell build is available, since F7 tests defence, not the damage split.

### Must avoid
| Avoid | Why |
|---|---|
| **Turtle Charm** [52068] "Maximum Block chance is 75%" | It's an `OVERRIDE` on BlockChanceMax, which both pins use for the spell cap too, so it hides the max-block difference |
| "Cannot Block" (any source) | Zeroes everything |
| Any "max block if not blocked recently" effect | Takes a different code path that both pins share |

### Expected results (formula, B = BlockChance, M = sum of BASE max block mods)
| Output | Workbench pin | poe2brain pin |
|---|---|---|
| BlockChance | B | B (same) |
| BlockChanceMax | min(50 + M, 90) | same |
| SpellBlockChanceMax | **50** | **min(50 + M, 90)** |
| SpellBlockChance | **0** | **min(B, 50 + M)** |
| Spell max hits / TotalEHP | lower | higher |
| All DPS | identical | identical |

Example: B = 56, M = 6 gives spell block **0 / 50 max** on our pin and **56 / 56 max** on poe2brain's.

### Open question (not a build requirement)
Which pin matches the game, i.e. whether block applies to spells in 0.5. Ask `poe2_explain_mechanic` / `poe2_search_knowledge` in DOC6. If poe2brain's pin is right, the Workbench underreports spell defence on every shield build.

---

## F8: Electrocute (the positive case B1–B6 couldn't cover)

### Rule it tests
Electrocute has **no** default damage type (`Data.lua:421`, empty `ScalesFrom`). Buildup is above 0 only when a `<Type>CanElectrocute` or `CanElectrocute` flag exists (`CalcOffence.lua:4999-5016`).

### Must have: one source of the flag
| Option | Source | Type | Notes |
|---|---|---|---|
| **A (best)** | **Enervating Nova** as the main skill | Spell, lightning | Grants `base_lightning_damage_can_electrocute` on the skill itself. Spell, so poe2brain can split its hit |
| B | **Electrocute** support gem on a lightning spell (e.g. Spark) | Support (green) | `LightningCanElectrocute` + `never_shock`: the skill can no longer Shock |
| C | **Kitoko's Current** (Jewelled Gloves) | Unique | "Lightning damage from Hits Contributes to Electrocution Buildup". Item-wide |
| D | Eonyr's Thunder support, Voltaic Grenade, Valako's Charge, Conductive Runes, Voltaic Barrier | Gems | Also carry the flag, but they are attacks, grenades or utility |
| Avoid | Brain Rattler (2H mace, "All damage with this Weapon…") | Unique | Attack only. poe2brain can't split it |
| Avoid | Beyond Reach (quiver, chaos → Electrocute + Freeze) | Unique | Attack, and it mixes in Freeze |

**Ideal: Option A as the main skill, plus Option C equipped.** That makes two independent flag sources, so DOC6 can remove one at a time and check that buildup only drops to 0 when both are gone.

### Should have (scales buildup, makes the number obvious)
| Node | Tree 0_5 id | Stat |
|---|---|---|
| Coursing Energy | 50687 | 40% increased Electrocute Buildup |
| Electrotherapy | 43090 | 30% increased Electrocute Buildup |
| Emboldened Avatar | 43423 | 25% increased Electrocute Buildup (plus freeze/shock/ignite) |
| Electrocute Buildup | 4046 | 15% increased |
| Lightning Damage and Electrocute Buildup | 16401 | 10% increased + 8% lightning damage |
| Electrocution | 36364 | Electrocuted enemies take 20% increased damage (DPS conditional, good config test) |

### Nice to have: trap check
- **Thunderstruck** [63585]: "50% increased Electrocute Buildup against Shocked Enemies". With the Electrocute *support* (`never_shock`) the build can't Shock by itself. The buildup should then change only when the config "Is the enemy Shocked?" is ticked, which tests that condition handling.
- Best class fit: **Sorceress / Stormweaver** (lightning spell base, like B5). Avoid Morgana, the Storm Seer [64770]: it's defensive only ("You cannot be Electrocuted") and could confuse a label check.

### Must avoid
- Curses, exposure, marks (see the rules for both builds).
- Cold or physical on the main skill, if possible. Keeps Freeze and HeavyStun small so Electrocute stands out.

### Expected results
| Check | Expected |
|---|---|
| ElectrocuteBuildupAvg | **> 0** |
| Remove the flag source(s) | Exactly **0** (with A+C: only after both are removed) |
| Damage split | Lightning dominant (> 80%) |
| ×2 damage (`edit_slot` Amulet, "100% more Damage") | Electrocute ratio ≈ 2.0 |
| Uber ÷ Pinnacle / None ÷ Pinnacle | 0.30 / 56.28 (holds only if no curse or exposure is present) |
| With the Electrocute support only: ShockChance | 0 (`never_shock`) |

---

## Quick fallbacks if no real build turns up
| Need | Fallback | Cost |
|---|---|---|
| F8 | Copy **B5** (Stormweaver, Spark) and swap the weakest Spark support for **Electrocute** (Option B), or add Kitoko's Current | Fast. Loses the "two sources" test unless you add the gloves too |
| F7 | Copy **B4** or **B5** and equip any shield in the offhand, plus Defensive Stance [10681] + Core of the Guardian [6133] | B5 holds a staff (2H), so the weapon has to change. Fine for a defence-only fixture |

## When you have them
Send the pobb.in links. I'll write a short **DOC6** covering:
- load and drop check;
- the F7 block terms against the formula table above, on both pins (ours locally);
- F8 Electrocute presence, ablation and linearity;
- the "does block apply to spells in 0.5" question.
