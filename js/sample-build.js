/**
 * Sample builds for the one-click demo and the A-vs-B diff. Both are real PoB2 exports (real passive node IDs and
 * real item bases), not synthetic placeholders:
 *  - Baseline (Sample A): `tests/fixtures/real-builds/B5.xml`, pobb.in IwxTrgRJQ6Yz, level 100 Stormweaver, Spark (tree 0_5).
 *  - Upgraded (Sample B): Sample A with the support in socket 2 of the main group (group 11) swapped for Ambrosia II, the top CombinedDPS candidate from the worker `compare` op (+49,902 under the boss profile)
 *    (see `docs/plans/build-log.md`, real-build corpus row), so the diff shows a real change.
 * Stored as raw XML and compressed into genuine PoB2 base64url+zlib codes on demand, so single-build inspection and
 * A-vs-B comparison exercise the real end-to-end decoder. `worker/warmup_build.xml` must equal SAMPLE_XML
 * (`worker/test_server_unit.py` checks it).
 */

(function (global) {
  'use strict';

  const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<PathOfBuilding2>
	<Build ascendClassName="Stormweaver" characterLevelAutoMode="false" className="Sorceress" level="100" mainSocketGroup="11" targetVersion="0_1" viewMode="TREE">
		<PlayerStat stat="AverageHit" value="183494.8205972"/>
		<PlayerStat stat="AverageBurstDamage" value="183494.8205972"/>
		<PlayerStat stat="Speed" value="3.2857142857143"/>
		<PlayerStat stat="PreEffectiveCritChance" value="52.74"/>
		<PlayerStat stat="CritChance" value="52.74"/>
		<PlayerStat stat="CritMultiplier" value="6.42"/>
		<PlayerStat stat="HitChance" value="100"/>
		<PlayerStat stat="TotalDPS" value="602911.5533908"/>
		<PlayerStat stat="TotalDot" value="0"/>
		<PlayerStat stat="WithBleedDPS" value="602911.5533908"/>
		<PlayerStat stat="IgniteDPS" value="390.76966846178"/>
		<PlayerStat stat="WithIgniteDPS" value="603302.32305926"/>
		<PlayerStat stat="WithPoisonDPS" value="602911.5533908"/>
		<PlayerStat stat="TotalDotDPS" value="390.76966846178"/>
		<PlayerStat stat="CullingDPS" value="0"/>
		<PlayerStat stat="ReservationDPS" value="0"/>
		<PlayerStat stat="CombinedDPS" value="603302.32305926"/>
		<PlayerStat stat="ManaCost" value="397.81420765027"/>
		<PlayerStat stat="ManaPercentCost" value="0"/>
		<PlayerStat stat="ManaPerSecondCost" value="1307.1038251366"/>
		<PlayerStat stat="ManaPercentPerSecondCost" value="0"/>
		<PlayerStat stat="LifeCost" value="0"/>
		<PlayerStat stat="LifePercentCost" value="0"/>
		<PlayerStat stat="LifePerSecondCost" value="0"/>
		<PlayerStat stat="LifePercentPerSecondCost" value="0"/>
		<PlayerStat stat="ESCost" value="0"/>
		<PlayerStat stat="ESPerSecondCost" value="0"/>
		<PlayerStat stat="ESPercentPerSecondCost" value="0"/>
		<PlayerStat stat="RageCost" value="0"/>
		<PlayerStat stat="SoulCost" value="0"/>
		<PlayerStat stat="Str" value="62"/>
		<PlayerStat stat="ReqStr" value="55"/>
		<PlayerStat stat="Dex" value="87"/>
		<PlayerStat stat="ReqDex" value="86"/>
		<PlayerStat stat="Int" value="178"/>
		<PlayerStat stat="ReqInt" value="157"/>
		<PlayerStat stat="Devotion" value="0"/>
		<PlayerStat stat="Tribute" value="0"/>
		<PlayerStat stat="TotalEHP" value="70895.514598253"/>
		<PlayerStat stat="PhysicalMaximumHitTaken" value="5748"/>
		<PlayerStat stat="LightningMaximumHitTaken" value="18982"/>
		<PlayerStat stat="FireMaximumHitTaken" value="18982"/>
		<PlayerStat stat="ColdMaximumHitTaken" value="18982"/>
		<PlayerStat stat="ChaosMaximumHitTaken" value="10938"/>
		<PlayerStat stat="Darkness" value="0"/>
		<PlayerStat stat="ReservedDarkness" value="0"/>
		<PlayerStat stat="Life" value="1428"/>
		<PlayerStat stat="Spec:LifeInc" value="5"/>
		<PlayerStat stat="LifeUnreserved" value="154"/>
		<PlayerStat stat="LifeRecoverable" value="154"/>
		<PlayerStat stat="LifeUnreservedPercent" value="10.78431372549"/>
		<PlayerStat stat="LifeRegenRecovery" value="0"/>
		<PlayerStat stat="LifeLeechGainRate" value="0"/>
		<PlayerStat stat="Mana" value="3122"/>
		<PlayerStat stat="Spec:ManaInc" value="0"/>
		<PlayerStat stat="ManaUnreserved" value="3122"/>
		<PlayerStat stat="ManaUnreservedPercent" value="100"/>
		<PlayerStat stat="ManaRegenRecovery" value="274.7"/>
		<PlayerStat stat="ManaLeechGainRate" value="0"/>
		<PlayerStat stat="Spirit" value="220"/>
		<PlayerStat stat="SpiritUnreserved" value="-98"/>
		<PlayerStat stat="SpiritUnreservedPercent" value="-44.545454545455"/>
		<PlayerStat stat="EnergyShield" value="5161"/>
		<PlayerStat stat="EnergyShieldRecoveryCap" value="5161"/>
		<PlayerStat stat="Spec:EnergyShieldInc" value="168"/>
		<PlayerStat stat="EnergyShieldRegenRecovery" value="0"/>
		<PlayerStat stat="EnergyShieldLeechGainRate" value="0"/>
		<PlayerStat stat="RageRegenRecovery" value="0"/>
		<PlayerStat stat="Evasion" value="17985"/>
		<PlayerStat stat="Spec:EvasionInc" value="306"/>
		<PlayerStat stat="EvadeChance" value="72"/>
		<PlayerStat stat="MeleeEvadeChance" value="72"/>
		<PlayerStat stat="ProjectileEvadeChance" value="72"/>
		<PlayerStat stat="SpellEvadeChance" value="72"/>
		<PlayerStat stat="SpellProjectileEvadeChance" value="72"/>
		<PlayerStat stat="DeflectionRating" value="13308.9"/>
		<PlayerStat stat="DeflectChance" value="79"/>
		<PlayerStat stat="Armour" value="2346"/>
		<PlayerStat stat="Spec:ArmourInc" value="100"/>
		<PlayerStat stat="PhysicalDamageReduction" value="33"/>
		<PlayerStat stat="EffectiveBlockChance" value="0"/>
		<PlayerStat stat="EffectiveSpellBlockChance" value="0"/>
		<PlayerStat stat="AttackDodgeChance" value="0"/>
		<PlayerStat stat="SpellDodgeChance" value="0"/>
		<PlayerStat stat="EffectiveSpellSuppressionChance" value="0"/>
		<PlayerStat stat="FireResist" value="75"/>
		<PlayerStat stat="FireResistOverCap" value="2"/>
		<PlayerStat stat="ColdResist" value="75"/>
		<PlayerStat stat="ColdResistOverCap" value="2"/>
		<PlayerStat stat="LightningResist" value="75"/>
		<PlayerStat stat="LightningResistOverCap" value="1"/>
		<PlayerStat stat="ChaosResist" value="75"/>
		<PlayerStat stat="ChaosResistOverCap" value="1"/>
		<PlayerStat stat="EffectiveMovementSpeedMod" value="1.709"/>
		<PlayerStat stat="MovementSpeedWhileUsingSkill" value="0.5127"/>
		<PlayerStat stat="PresenceRadiusMetres" value="4"/>
		<PlayerStat stat="FullDPS" value="0"/>
		<PlayerStat stat="FullDotDPS" value="0"/>
		<PlayerStat stat="PowerCharges" value="0"/>
		<PlayerStat stat="PowerChargesMax" value="3"/>
		<PlayerStat stat="FrenzyCharges" value="0"/>
		<PlayerStat stat="FrenzyChargesMax" value="3"/>
		<PlayerStat stat="EnduranceCharges" value="0"/>
		<PlayerStat stat="EnduranceChargesMax" value="3"/>
		<Buffs/>
		<TimelessData devotionVariant1="1" devotionVariant2="1" searchList="" searchListFallback=""/>
	</Build>
	<Calcs>
		<Input name="misc_buffMode" string="EFFECTIVE"/>
		<Input name="skill_number" number="11"/>
		<Section collapsed="false" id="SkillSelect" subsection="ViewSkillDetails"/>
		<Section collapsed="false" id="HitDamage" subsection="SkillHitDamage"/>
		<Section collapsed="false" id="Warcries" subsection="EmpoweredStats"/>
		<Section collapsed="false" id="Dot" subsection="SkillDamageoverTime"/>
		<Section collapsed="false" id="Speed" subsection="AttackCastRate"/>
		<Section collapsed="false" id="Crit" subsection="Crits"/>
		<Section collapsed="false" id="Impale" subsection="Impale"/>
		<Section collapsed="false" id="SkillTypeStats" subsection="SkilltypespecificStats"/>
		<Section collapsed="false" id="HitChance" subsection="Accuracy"/>
		<Section collapsed="false" id="Bleed" subsection="Bleed"/>
		<Section collapsed="false" id="Poison" subsection="Poison"/>
		<Section collapsed="false" id="Ignite" subsection="Ignite"/>
		<Section collapsed="false" id="Decay" subsection="Decay"/>
		<Section collapsed="false" id="LeechGain" subsection="LeechGainonHit"/>
		<Section collapsed="false" id="EleAilments" subsection="NonDamagingAilments"/>
		<Section collapsed="false" id="MiscEffects" subsection="OtherEffects"/>
		<Section collapsed="false" id="Attributes" subsection="Attributes"/>
		<Section collapsed="false" id="Life" subsection="Life"/>
		<Section collapsed="false" id="Mana" subsection="Mana"/>
		<Section collapsed="false" id="Spirit" subsection="Spirit"/>
		<Section collapsed="false" id="EnergyShield" subsection="EnergyShield"/>
		<Section collapsed="false" id="Resist" subsection="Resists"/>
		<Section collapsed="false" id="Armour" subsection="Armour"/>
		<Section collapsed="false" id="Evasion" subsection="Evasion"/>
		<Section collapsed="false" id="DamageAvoidance" subsection="DamageAvoidance"/>
		<Section collapsed="false" id="DamageAvoidance" subsection="Block"/>
		<Section collapsed="false" id="DamageAvoidance" subsection="Dodge"/>
		<Section collapsed="false" id="DamageAvoidance" subsection="Deflection"/>
		<Section collapsed="false" id="Flasks" subsection="Flasks"/>
		<Section collapsed="true" id="Flasks" subsection="UtilityFlasks"/>
		<Section collapsed="true" id="Flasks" subsection="LifeFlasks"/>
		<Section collapsed="true" id="Flasks" subsection="ManaFlasks"/>
		<Section collapsed="true" id="Flasks" subsection="Charms"/>
		<Section collapsed="true" id="Rage" subsection="Rage"/>
		<Section collapsed="true" id="Charges" subsection="Charges"/>
		<Section collapsed="true" id="Charges" subsection="Endurance"/>
		<Section collapsed="true" id="Charges" subsection="Frenzy"/>
		<Section collapsed="true" id="Charges" subsection="Power"/>
		<Section collapsed="false" id="MiscDefences" subsection="OtherDefences"/>
		<Section collapsed="false" id="MiscDefences" subsection="StunDuration"/>
		<Section collapsed="true" id="MiscDefences" subsection="OtherAvoidance"/>
		<Section collapsed="true" id="MiscDefences" subsection="OtherAilmentDefences"/>
		<Section collapsed="false" id="DamageTaken" subsection="DamageTaken"/>
		<Section collapsed="false" id="DamageTaken" subsection="DamagingHits"/>
		<Section collapsed="false" id="DamageTaken" subsection="EffectiveHealthPool"/>
		<Section collapsed="false" id="DamageTaken" subsection="MaximumHitTaken"/>
		<Section collapsed="true" id="DamageTaken" subsection="RecoupandHitTakenOverTime"/>
		<Section collapsed="false" id="DamageTaken" subsection="DotsandBuildDegens"/>
		<Section collapsed="true" id="DamageTaken" subsection="EnemyDegens"/>
	</Calcs>
	<Config activeConfigSet="1">
		<ConfigSet id="1">
			<Input boolean="true" name="DisableEHPGainOnBlock"/>
			<Input boolean="true" name="conditionCritRecently"/>
			<Input boolean="true" name="conditionEnemyBleeding"/>
			<Input boolean="true" name="conditionEnemyBlinded"/>
			<Input boolean="true" name="conditionEnemyChilled"/>
			<Input boolean="true" name="conditionEnemyIgnited"/>
			<Input boolean="true" name="conditionMoving"/>
			<Input name="multiplierNearbyEnemies" number="1"/>
			<Input name="multiplierNearbyRareOrUniqueEnemies" number="1"/>
			<Input name="questAct 2Valley of the TitansMedallion" string="30% increased Charm Effect Duration
	+1 Charm Slot"/>
			<Input name="questAct 3Venom CryptsVenom Draught" string="25% increased Mana Regeneration Rate"/>
			<Input name="questAct 4Abandoned PrisonGoddess of Justice" string="30% increased Mana Recovery from Flasks"/>
			<Input name="questAct 4Eye of HinekoraTribal Medicine" string="30% increased Global Armour, Evasion and Energy Shield"/>
			<Input name="questAct 4Halls Of The DeadNgamahu&apos;s Test" string="+5% to Fire Resistance"/>
			<Input name="questAct 4Halls Of The DeadTasalio&apos;s Test" string="+5% to Cold Resistance"/>
			<Input name="questAct 4Halls Of The DeadTawhoa&apos;s Test" string="+5% to Lightning Resistance"/>
			<Input name="questInterlude 2QimahSeven Pillars" string="3% increased Movement Speed"/>
			<Placeholder name="ChillStacks" number="1"/>
			<Placeholder name="ScorchStacks" number="1"/>
			<Placeholder name="ShockStacks" number="1"/>
			<Placeholder name="conditionCorruptingCryStages" number="10"/>
			<Placeholder name="configBossFaceBroken" number="60"/>
			<Placeholder name="demonFormStacks" number="10"/>
			<Placeholder name="enemyArmour" number="8063"/>
			<Placeholder name="enemyChaosDamage" number="386"/>
			<Placeholder name="enemyChaosResist" number="0"/>
			<Placeholder name="enemyColdDamage" number="965"/>
			<Placeholder name="enemyColdPen" number="3"/>
			<Placeholder name="enemyColdResist" number="50"/>
			<Placeholder name="enemyCritChance" number="5"/>
			<Placeholder name="enemyCritDamage" number="30"/>
			<Placeholder name="enemyCriticalWeaknessStacks" number="20"/>
			<Placeholder name="enemyDamageRollRange" number="70"/>
			<Placeholder name="enemyDistance" number="20"/>
			<Placeholder name="enemyEvasion" number="1175"/>
			<Placeholder name="enemyFireDamage" number="965"/>
			<Placeholder name="enemyFirePen" number="3"/>
			<Placeholder name="enemyFireResist" number="50"/>
			<Placeholder name="enemyLevel" number="82"/>
			<Placeholder name="enemyLightningDamage" number="965"/>
			<Placeholder name="enemyLightningPen" number="3"/>
			<Placeholder name="enemyLightningResist" number="50"/>
			<Placeholder name="enemyPhysicalDamage" number="965"/>
			<Placeholder name="enemySpeed" number="700"/>
			<Placeholder name="multiplierCurrentEnergyShield" number="100"/>
			<Placeholder name="multiplierDifferentAmmoFired" number="1"/>
			<Placeholder name="multiplierDifferentGrenadeFired" number="1"/>
			<Placeholder name="multiplierStunnedRecently" number="1"/>
			<Placeholder name="multiplierWarcryUsedRecently" number="1"/>
			<Placeholder name="multiplierWitheredStackCountSelf" number="15"/>
			<Placeholder name="sigilOfPowerStages" number="1"/>
		</ConfigSet>
	</Config>
	<Import exportParty="false"/>
	<Items activeItemSet="1" showStatDifferences="true" useSecondWeaponSet="false">
		<Item id="1">
			Rarity: RARE
Bramble Dew
Sapphire
Unique ID: 2d70f4fd0e51016898af596b18edbf8cb7333e4fa18f3542b9dd318b620c5ebd
Item Level: 79
LevelReq: 0
Implicits: 0
9% increased Spell Damage
25% increased Critical Hit Chance for Spells
36% increased Critical Spell Damage Bonus
28% increased Critical Damage Bonus
60% increased Effect of Suffixes
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
		</Item>
		<Item id="2">
			Rarity: RARE
Sol Prism
Sapphire
Unique ID: fe4aaf2373eaa3ccf2113252cb98c362cf8582c3f1ff15e16f35d7e634474d89
Item Level: 81
LevelReq: 0
Implicits: 0
23% increased Critical Hit Chance for Spells
16% increased Spell Damage
29% increased Critical Spell Damage Bonus
31% increased Critical Damage Bonus
58% increased Effect of Suffixes
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
		</Item>
		<Item id="3">
			Rarity: RARE
Dusk Shine
Time-Lost Sapphire
Unique ID: d152bb3706fcf2ea01d878090951f2b5c92f524c3cefd374f41858c39e2cea6e
Item Level: 80
LevelReq: 0
Radius: Very Large
Implicits: 0
Notable Passive Skills in Radius also grant 8% increased Critical Hit Chance for Spells
Notable Passive Skills in Radius also grant 12% increased Critical Spell Damage Bonus
Notable Passive Skills in Radius also grant 7% increased Magnitude of Ailments you inflict
Notable Passive Skills in Radius also grant 10% increased Critical Damage Bonus
Upgrades Radius to Very Large
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
		</Item>
		<Item id="4">
			Rarity: RARE
Damnation Sliver
Sapphire
Unique ID: de3d98c4d5946001e1c63662b093eff0816fcef2012fc189fe5629d05fbae25e
Item Level: 80
LevelReq: 0
Implicits: 0
20% increased Critical Hit Chance
23% increased Critical Hit Chance for Spells
7% increased Elemental Damage
31% increased Critical Spell Damage Bonus
55% increased Effect of Suffixes
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
		</Item>
		<Item id="5">
			Rarity: UNIQUE
From Nothing
Diamond
Unique ID: c0117ee02f57058629e039b6381d89b6ba3e7cb2dfab47890d96ac081cb00e61
Item Level: 81
LevelReq: 0
Radius: Small
Limited to: 1
Implicits: 0
Passives in Radius of Eldritch Battery can be Allocated
without being connected to your tree
Corrupted
			<ModRange id="1" range="0.5"/>
		</Item>
		<Item id="6">
			Rarity: UNIQUE
Heart of the Well
Diamond
Unique ID: 7c9a7ee610b96ec4c46c04fd7f9ae17ea0fa7bcf8bf9f710700fa24454a19d24
Item Level: 82
LevelReq: 0
Limited to: 1
Implicits: 0
Gain 18% of Damage as Extra Cold Damage
Gain 14% of Damage as Extra Lightning Damage
8% increased Critical Hit Chance
3% increased Attack Speed
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
		</Item>
		<Item id="7">
			Rarity: UNIQUE
Prism of Belief
Diamond
Unique ID: 6f158732b683ebdba6a63c6a67dc403ee306fe87ce31d1cf508b5da38d33f2ee
Item Level: 84
LevelReq: 0
Limited to: 1
Implicits: 0
+3 to Level of all Spark Skills
Corrupted
			<ModRange id="1" range="0.5"/>
		</Item>
		<Item id="8">
			Rarity: UNIQUE
Voices
Sapphire
Unique ID: 624a9fc087cff1be573897e95c451170923e3342788071f511c524765e678c8c
Item Level: 80
LevelReq: 0
Limited to: 1
Implicits: 0
Allocates 2 Sinister Jewel sockets
Corrupted
			<ModRange id="1" range="0.5"/>
		</Item>
		<Item id="9">
			Rarity: RARE
Ghoul Joy
Sapphire
Unique ID: e45111641f9c7a0c31b2ecbc536f79fd6f446c775e3e772942003df87c0c791a
Item Level: 80
LevelReq: 0
Implicits: 0
12% increased Spell Damage
20% increased Critical Hit Chance for Spells
31% increased Critical Damage Bonus
20% increased Critical Hit Chance
57% increased Effect of Suffixes
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
		</Item>
		<Item id="10">
			Rarity: UNIQUE
Megalomaniac
Diamond
Unique ID: 6dd64ab37c627df709f52346bd3b9417dbbf2f6b20f971ac07d4762409ac15bb
Item Level: 81
LevelReq: 0
Limited to: 1
Implicits: 2
{enchant}Allocates Archon of the Storm
{enchant}Allocates Mental Alacrity
Corrupted
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
		</Item>
		<Item id="11">
			Rarity: UNIQUE
Rite of Passage
Golden Charm
Unique ID: fa6de95d88d43b35bb669d181d201a13217ac2ffad2c2a54f41a1552338f331d
Item Level: 81
Quality: 9
LevelReq: 50
Implicits: 1
Used when you kill a Rare or Unique enemy
Possessed by Spirit Of The Stag for 20 seconds on use
Corrupted
		</Item>
		<Item id="12">
			Rarity: UNIQUE
For Utopia
Stone Charm
Unique ID: bb3ecd1a6eb18a3b0146203114e38899b01693ec9405e564c19f3a7ac6ffe619
Item Level: 80
Quality: 0
LevelReq: 8
Implicits: 1
Used when you become Stunned
Defend with 200% of Armour during effect
			<ModRange id="3" range="0.5"/>
		</Item>
		<Item id="13">
			Rarity: UNIQUE
Mageblood
Utility Belt
Charm Slots: 3
Unique ID: 1db0166ac76b7d9403f1ef538c2481f646f44c1e87665678de5f997248051fdc
Item Level: 82
LevelReq: 55
Implicits: 2
Has 3 Charm Slots
20% of Flask Recovery applied Instantly
Legacy of Quicksilver
Legacy of Sulphur
Legacy of Gold
Legacy of Jade
All Mage&apos;s Legacies have 44% increased effect per duplicate Mage&apos;s Legacy you have
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
		</Item>
		<Item id="14">
			Rarity: RARE
Cataclysm Spark
Daggerfoot Shoes
Evasion: 537
Energy Shield: 167
Unique ID: 9fb674833a214e41a6329f32fb9d5ca3ec07bb8bdd8bbe1e3bb464db1419c894
Item Level: 84
Quality: 25
Sockets: S S
Rune: Tecrod&apos;s Gaze
Rune: Soul Core of Tacati
LevelReq: 80
Implicits: 2
{enchant}{rune}+11% to Chaos Resistance
{enchant}{rune}10% increased Movement Speed when on Low Life
Gain Deflection Rating equal to 23% of Evasion Rating
35% increased Movement Speed
+78 to Evasion Rating
+25 to maximum Energy Shield
97% increased Evasion and Energy Shield
+42% to Fire Resistance
+45% to Cold Resistance
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
			<ModRange id="9" range="0.5"/>
		</Item>
		<Item id="15">
			Rarity: MAGIC
Concentrated Ultimate Life Flask of the Doctor
Unique ID: e95b716d8823bcb78b71b8763df7f85698ce6d4972979eba1869dae4dab96e8d
Item Level: 60
Quality: 0
LevelReq: 60
Implicits: 0
69% increased Amount Recovered
28% Chance to gain a Charge when you kill an enemy
			<ModRange id="1" range="0.5"/>
		</Item>
		<Item id="16">
			Rarity: RARE
Dragon Clasp
Absent Amulet
Unique ID: 2962f1ac1203399c9bb59162400447f8cb011e2c748eb561f8991ecf2196e698
Item Level: 82
LevelReq: 50
Implicits: 4
{enchant}Allocates Dominion
-1 Prefix Modifier allowed
-1 Suffix Modifier allowed
Grants Skill: Level 20 Cast on Critical
+50 to Spirit
+210 to maximum Mana
+4 to Level of all Spell Skills
39% increased Cast Speed
Sanctified
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
		</Item>
		<Item id="17">
			Rarity: RARE
Glyph Anthem
Tasalian Focus
Energy Shield: 488
Unique ID: 0a9df23d6f52859bd84e15c976fc4bc858ac26f270c809bf8b4a19348ff896bc
Item Level: 82
Quality: 25
Sockets: S S
Rune: Serle&apos;s Triumph
Rune: Perfect Iron Rune
LevelReq: 80
Implicits: 4
{enchant}{rune}+1 Suffix Modifier allowed
{enchant}{rune}20% increased Armour, Evasion and Energy Shield
{enchant}{rune}Bonded: +20 to maximum Life
{enchant}{rune}Bonded: +20 to maximum Mana
+2 to Level of all Spell Skills
+88 to maximum Energy Shield
89% increased Spell Damage
56% increased Critical Hit Chance for Spells
30% increased Cast Speed
18% increased Mana Cost Efficiency
Gain 11% of Elemental Damage as Extra Cold Damage
98% increased Energy Shield
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
			<ModRange id="9" range="0.5"/>
			<ModRange id="10" range="0.5"/>
			<ModRange id="11" range="0.5"/>
			<ModRange id="12" range="0.5"/>
		</Item>
		<Item id="18">
			Rarity: UNIQUE
Morior Invictus
Grand Regalia
Armour: 1020
Evasion: 925
Energy Shield: 280
Unique ID: 0989f9c5f200eb4a230c714476923525c8ee04f09585c5b18a814e2e0e163f44
Item Level: 84
Quality: 20
Sockets: S S S S S
Rune: Perfect Mind Rune
Rune: Perfect Mind Rune
Rune: Greater Desert Rune
Rune: Greater Glacial Rune
Rune: Greater Glacial Rune
LevelReq: 65
Implicits: 5
{enchant}{rune}Bonded: +100 to maximum Life
{enchant}{rune}+100 to maximum Mana
{enchant}{rune}Bonded: +100 to maximum Mana
{enchant}{rune}+18% to Fire Resistance
{enchant}{rune}+36% to Cold Resistance
367% increased Armour, Evasion and Energy Shield
+13% to Chaos Resistance per Socket filled
+54 to maximum Mana per Socket filled
+14 to Spirit per Socket filled
Corrupted
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
			<ModRange id="9" range="0.5"/>
		</Item>
		<Item id="19">
			Rarity: UNIQUE
Nascent Hope
Thawing Charm
Unique ID: cb927509e28db55848b445e47fb2d9a7bbb01706e943fddd6ec8603af8dbf170
Item Level: 82
Quality: 0
LevelReq: 12
Implicits: 1
Used when you become Frozen
25% Chance to gain a Charge when you kill an enemy
Energy Shield Recharge starts on use
		</Item>
		<Item id="20">
			Rarity: RARE
Vengeance Clutches
Secured Wraps
Evasion: 115
Energy Shield: 35
Unique ID: 01042bc8b9a5053cf718dadbcf2485e418b19b7bd0d4f1e2ff3650884b575901
Item Level: 82
Quality: 22
Sockets: S S
Rune: Kolr&apos;s Hunt
Rune: Greater Desert Rune
LevelReq: 80
Implicits: 5
{enchant}{rune}Bonded: +20 to maximum Life
{enchant}{rune}Bonded: +20 to maximum Mana
{enchant}{rune}+18% to Fire Resistance
{enchant}{rune}Bonded: 20% increased Projectile Damage
{enchant}{rune}Can roll Marksman modifiers
Gain Deflection Rating equal to 23% of Evasion Rating
+117 to maximum Mana
38% increased Projectile Speed
+2 to Level of all Projectile Skills
36% increased Projectile Damage
34% increased Critical Damage Bonus
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
			<ModRange id="9" range="0.5"/>
			<ModRange id="10" range="0.5"/>
			<ModRange id="11" range="0.5"/>
		</Item>
		<Item id="21">
			Rarity: RARE
Sol Song
Chiming Staff
Unique ID: e9d007142b91a289d257bc5e255d24c94580fa1ef8ef28cbf8ffca0cee45a1d4
Item Level: 81
Quality: 30
Sockets: S S
Rune: Sigil of Power
Rune: None
LevelReq: 25
Implicits: 1
Grants Skill: Level 20 Sigil of Power
Gain 26% of Damage as Extra Cold Damage
68% increased Spell Damage
+59 to maximum Mana
+6 to Level of all Fire Spell Skills
33% increased Critical Spell Damage Bonus
17% increased Mana Regeneration Rate
10% increased Light Radius
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
		</Item>
		<Item id="22">
			Rarity: RARE
Miracle Grip
Mnemonic Ring
Unique ID: 8a7129a955d16f6168c9ece7cf83ec6540345b3350ac028f9b69862a3f5a88ac
Item Level: 81
LevelReq: 60
Implicits: 1
8% increased maximum Mana
31% increased Mana Cost Efficiency of Spells
+245 to maximum Mana
24% increased Cast Speed
+40% to Lightning Resistance
8% increased maximum Mana
17% increased Rarity of Items found
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
		</Item>
		<Item id="23">
			Rarity: UNIQUE
Runeseeker&apos;s Call
Runemastered Runic Fork
Unique ID: 9c2c07489eb82aba7764caf82d00fa1d068f1d01b0a00681bcc56d5f60c46e0a
Item Level: 86
Quality: 20
Sockets: S S S S S S
Rune: Legacy of Lifesprig
Rune: Hedgewitch Assandra&apos;s Rune of Wisdom
Rune: Perfect Iron Rune
Rune: Perfect Vision Rune
Rune: Saqawal&apos;s Rune of the Sky
Rune: Perfect Mind Rune
LevelReq: 65
Implicits: 14
{enchant}{rune}105% increased Spell Damage
{enchant}{rune}+270 to maximum Mana
{enchant}{rune}Bonded: 15% increased maximum Mana
{enchant}{rune}+9 to Level of all Spell Skills
{enchant}{rune}84% increased Critical Hit Chance for Spells
{enchant}{rune}Bonded: 75% increased Critical Damage Bonus
{enchant}{rune}Bonded: 36% chance when collecting an Elemental Infusion to gain an
{enchant}{rune}Bonded: additional Elemental Infusion of the same type
{enchant}{rune}Bonded: Archon recovery period expires 90% faster
{enchant}{rune}Bonded: Break Armour on Critical Hit with Spells equal to 36% of Physical Damage dealt
{enchant}{rune}Bonded: Leeches 3% of maximum Life when you Cast a Spell
{enchant}{rune}Gain 15% of Damage as Extra Damage of all Elements
+300 to maximum Runic Ward
Grants Skill: Level 19 The Stars Answer
Only Runes can be Socketed in this item
200% increased effect of Socketed Runes
Corrupted
			<ModRange id="13" range="0.5"/>
			<ModRange id="14" range="0.5"/>
			<ModRange id="15" range="0.5"/>
			<ModRange id="16" range="0.5"/>
		</Item>
		<Item id="24">
			Rarity: MAGIC
Fermented Ultimate Mana Flask of the Constant
Unique ID: 8b1b082c8970114ec0971800e6bb317270b302a32b0386dcf570e7b7b9af2ca8
Item Level: 65
Quality: 0
LevelReq: 60
Implicits: 0
70% increased Mana Recovered
Removes 15% of Mana Recovered from Life when used
28% increased Charges gained
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
		</Item>
		<Item id="25">
			Rarity: UNIQUE
Kalandra&apos;s Touch
Ring
Unique ID: 4dac39e3e559245e2455feb2e5e552ffee9e0d1a111b2943871fcf1aa0470528
Item Level: 80
LevelReq: 0
Implicits: 0
Reflects opposite Ring
			<ModRange id="1" range="0.5"/>
		</Item>
		<Item id="26">
			Rarity: RARE
Beast Crown
Ancestral Tiara
Energy Shield: 542
Unique ID: e3e7def88585e96505a9c3e151199530ec373c10f9567ef44daa5b70aaeeb336
Item Level: 82
Quality: 23
Sockets: S S
Rune: Raven-Touched Shard
Rune: Idol of Eeshta
LevelReq: 80
Implicits: 4
{enchant}{rune}15% increased Cost Efficiency
{enchant}{rune}Bonded: Meta Skills have 15% increased Reservation Efficiency
{enchant}{rune}Raven-Touched
{enchant}Allocates Defiance
+73 to maximum Energy Shield
100% increased Energy Shield
+44% to Fire Resistance
+41% to Cold Resistance
+41% to Lightning Resistance
42% increased Energy Shield
+36 to maximum Mana
			<ModRange id="1" range="0.5"/>
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
			<ModRange id="9" range="0.5"/>
			<ModRange id="10" range="0.5"/>
			<ModRange id="11" range="0.5"/>
		</Item>
		<ItemSet id="1" title="Default" useSecondWeaponSet="false">
			<Slot itemId="23" itemPbURL="" name="Weapon 1"/>
			<Slot itemId="21" itemPbURL="" name="Weapon 1 Swap"/>
			<Slot itemId="17" itemPbURL="" name="Weapon 2"/>
			<Slot itemId="0" itemPbURL="" name="Weapon 2 Swap"/>
			<Slot itemId="26" itemPbURL="" name="Helmet"/>
			<Slot itemId="18" itemPbURL="" name="Body Armour"/>
			<Slot itemId="20" itemPbURL="" name="Gloves"/>
			<Slot itemId="14" itemPbURL="" name="Boots"/>
			<Slot itemId="16" itemPbURL="" name="Amulet"/>
			<Slot itemId="22" itemPbURL="" name="Ring 1"/>
			<Slot itemId="25" itemPbURL="" name="Ring 2"/>
			<Slot itemId="0" itemPbURL="" name="Ring 3"/>
			<Slot itemId="13" itemPbURL="" name="Belt"/>
			<Slot active="true" itemId="19" itemPbURL="" name="Charm 1"/>
			<Slot active="true" itemId="12" itemPbURL="" name="Charm 2"/>
			<Slot active="true" itemId="11" itemPbURL="" name="Charm 3"/>
			<Slot active="true" itemId="15" itemPbURL="" name="Flask 1"/>
			<Slot active="true" itemId="24" itemPbURL="" name="Flask 2"/>
			<Slot itemId="0" itemPbURL="" name="Arm 1"/>
			<Slot itemId="0" itemPbURL="" name="Arm 2"/>
			<Slot itemId="0" itemPbURL="" name="Leg 1"/>
			<Slot itemId="0" itemPbURL="" name="Leg 2"/>
			<SocketIdURL itemPbURL="" name="Jewel 7960" nodeId="7960"/>
			<SocketIdURL itemPbURL="" name="Jewel 21984" nodeId="21984"/>
			<SocketIdURL itemPbURL="" name="Jewel 26178" nodeId="26178"/>
			<SocketIdURL itemPbURL="" name="Jewel 26196" nodeId="26196"/>
			<SocketIdURL itemPbURL="" name="Jewel 32763" nodeId="32763"/>
			<SocketIdURL itemPbURL="" name="Jewel 46882" nodeId="46882"/>
			<SocketIdURL itemPbURL="" name="Jewel 60735" nodeId="60735"/>
			<SocketIdURL itemPbURL="" name="Jewel 61419" nodeId="61419"/>
			<SocketIdURL itemPbURL="" name="Jewel 61834" nodeId="61834"/>
			<SocketIdURL itemPbURL="" name="Jewel 62152" nodeId="62152"/>
		</ItemSet>
	</Items>
	<Notes>
		
	</Notes>
	<Party ShowAdvanceTools="false" append="false" destination="All"/>
	<Skills activeSkillSet="1" defaultGemLevel="normalMaximum" defaultGemQuality="nil" showLegacyGems="false" showSupportGemTypes="ALL" sortGemsByDPS="true" sortGemsByDPSField="CombinedDPS">
		<SkillSet id="1">
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="1" mainActiveSkillCalcs="1">
				<Gem corruptLevel="0" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SkillGemAscendancyElementalStorm" level="20" nameSpec="Elemental Storm" quality="0" skillId="ElementalStormPlayer" variantId="AscendancyElementalStorm"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemLivingLightning" level="1" nameSpec="Living Lightning" quality="0" skillId="SupportLivingLightningPlayer" skillMinion="LivingLightning" skillMinionSkill="1" variantId="LivingLightningSupport"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemIngenuityTwo" level="1" nameSpec="Cooldown Recovery II" quality="0" skillId="SupportCooldownRecoveryPlayerTwo" variantId="CooldownRecoverySupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemBlindTwo" level="1" nameSpec="Blind II" quality="0" skillId="SupportBlindPlayerTwo" variantId="BlindSupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemIgnitionThree" level="1" nameSpec="Ignite III" quality="0" skillId="SupportIgnitePlayerThree" variantId="IgniteSupportThree"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemArbitersIgnition" level="1" nameSpec="Arbiter&apos;s Ignition" quality="0" skillId="SupportArbitersIgnitionPlayer" variantId="ArbitersIngitionSupport"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="nil" mainActiveSkillCalcs="nil">
				<Gem corruptLevel="0" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemTheStarsAnswer" level="19" nameSpec="The Stars Answer" quality="0" skillId="TheStarsAnswerPlayer" variantId="TheStarsAnswer"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="3" mainActiveSkillCalcs="3">
				<Gem corruptLevel="0" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemCastOnCritical" level="20" nameSpec="Cast on Critical" quality="0" skillId="MetaCastOnCritPlayer" variantId="CastOnCriticalStrike"/>
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemArc" level="20" nameSpec="Arc" quality="20" skillId="ArcPlayer" variantId="Arc"/>
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SkillGemColdSnap" level="20" nameSpec="Snap" quality="20" skillId="SnapPlayer" variantId="Snap"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemWildshardsThree" level="1" nameSpec="Sione&apos;s Temper" quality="0" skillId="SupportWildshardsPlayerThree" variantId="WildshardsSupportThree"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemZenithTwo" level="1" nameSpec="Zenith II" quality="0" skillId="SupportZenithPlayerTwo" variantId="ZenithSupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemInspirationTwo" level="1" nameSpec="Efficiency II" quality="0" skillId="SupportEfficiencyPlayerTwo" variantId="EfficiencySupportTwo"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="1" mainActiveSkillCalcs="1">
				<Gem corruptLevel="0" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemSigilOfPower" level="20" nameSpec="Sigil of Power" quality="0" skillId="SigilOfPowerPlayer" variantId="SigilOfPower"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemMobility" level="1" nameSpec="Mobility" quality="0" skillId="SupportMobilityPlayer" variantId="MobilitySupport"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemIngenuityTwo" level="1" nameSpec="Cooldown Recovery II" quality="0" skillId="SupportCooldownRecoveryPlayerTwo" variantId="CooldownRecoverySupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemArcaneTempoTwo" level="1" nameSpec="Rapid Casting II" quality="0" skillId="SupportRapidCastingPlayerTwo" variantId="RapidCastingSupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemMagnifiedEffectTwo" level="1" nameSpec="Magnified Area II" quality="0" skillId="SupportMagnifiedAreaPlayerTwo" variantId="MagnifiedAreaSupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemPersistenceTwo" level="1" nameSpec="Prolonged Duration II" quality="0" skillId="ProlongedDurationSupportPlayerTwo" variantId="ProlongedDurationSupportTwo"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="nil" mainActiveSkillCalcs="nil">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemGhostDance" level="20" nameSpec="Ghost Dance" quality="20" skillId="GhostDancePlayer" variantId="GhostDance"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemIngenuityTwo" level="1" nameSpec="Cooldown Recovery II" quality="0" skillId="SupportCooldownRecoveryPlayerTwo" variantId="CooldownRecoverySupportTwo"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="nil" mainActiveSkillCalcs="nil">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SkillGemChargeInfusion" level="20" nameSpec="Charge Regulation" quality="20" skillId="ChargeRegulationPlayer" variantId="ChargeRegulation"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemDemolisher" level="1" nameSpec="Armour Demolisher I" quality="0" skillId="SupportArmourDemolisherPlayer" variantId="ArmourDemolisherSupport"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemUhtredsOmen" level="1" nameSpec="Uhtred&apos;s Omen" quality="0" skillId="SupportUhtredOmenPlayer" variantId="UhtredOmenSupport"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="2" mainActiveSkillCalcs="2">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemCastOnCritical" level="20" nameSpec="Cast on Critical" quality="23" skillId="MetaCastOnCritPlayer" variantId="CastOnCriticalStrike"/>
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemComet" level="20" nameSpec="Comet" quality="20" skillId="CometPlayer" variantId="Comet"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemExecuteThree" level="1" nameSpec="Execute III" quality="0" skillId="SupportExecutePlayerThree" variantId="ExecuteSupportThree"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemSpellCascade" level="1" nameSpec="Spell Cascade" quality="0" skillId="SupportSpellCascadePlayer" variantId="SpellCascadeSupport"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemZenithTwo" level="1" nameSpec="Zenith II" quality="0" skillId="SupportZenithPlayerTwo" variantId="ZenithSupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemInspirationTwo" level="1" nameSpec="Efficiency II" quality="0" skillId="SupportEfficiencyPlayerTwo" variantId="EfficiencySupportTwo"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="1" mainActiveSkillCalcs="1">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SkillGemArchmage" level="20" nameSpec="Archmage" quality="23" skillId="ArchmagePlayer" variantId="Archmage"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemAtzirisCommunion" level="1" nameSpec="Atziri&apos;s Communion" quality="0" skillId="SupportAtzirisCommunionPlayer" variantId="AtzirisCommunionSupport"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemMysticism" level="1" nameSpec="Mysticism I" quality="0" skillId="SupportMysticismPlayer" variantId="MysticismSupport"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemClarityTwo" level="1" nameSpec="Clarity II" quality="0" skillId="SupportClarityPlayerTwo" variantId="ClaritySupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemWarmBlooded" level="1" nameSpec="Warm Blooded" quality="0" skillId="SupportWarmbloodedPlayer" variantId="WarmBloodedSupport"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="1" mainActiveSkillCalcs="1">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SkillGemSiphonElements" level="20" nameSpec="Siphon Elements" quality="20" skillId="SiphonElementsPlayer" variantId="SiphonElements"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemDissipateTwo" level="1" nameSpec="Harmonic Remnants II" quality="0" skillId="SupportFleetingRemnantsPlayerTwo" variantId="FleetingRemnantsSupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemInterlude" level="1" nameSpec="Remnant Potency I" quality="0" skillId="SupportInterludePlayer" variantId="RemnantPotencySupport"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemColdMastery" level="1" nameSpec="Cold Mastery" quality="0" skillId="SupportColdMasteryPlayer" variantId="ColdMasterySupport"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="1" mainActiveSkillCalcs="1">
				<Gem corruptLevel="0" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemFrostBomb" level="18" nameSpec="Frost Bomb" quality="0" skillId="FrostBombPlayer" variantId="FrostBomb"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemIngenuity" level="1" nameSpec="Cooldown Recovery I" quality="0" skillId="SupportCooldownRecoveryPlayer" variantId="CooldownRecoverySupport"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemExpediteTwo" level="1" nameSpec="Short Fuse II" quality="0" skillId="SupportShortFusePlayerTwo" variantId="ShortFuseSupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemDissipateTwo" level="1" nameSpec="Harmonic Remnants II" quality="0" skillId="SupportFleetingRemnantsPlayerTwo" variantId="FleetingRemnantsSupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemSpellCascade" level="1" nameSpec="Spell Cascade" quality="0" skillId="SupportSpellCascadePlayer" variantId="SpellCascadeSupport"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="1" mainActiveSkillCalcs="1">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemSpark" level="20" nameSpec="Spark" quality="23" skillId="SparkPlayer" variantId="Spark"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemPierceThree" level="1" nameSpec="Pierce III" quality="0" skillId="SupportPiercePlayerThree" variantId="PierceSupportThree"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemZenithTwo" level="1" nameSpec="Zenith II" quality="0" skillId="SupportZenithPlayerTwo" variantId="ZenithSupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemExecuteThree" level="1" nameSpec="Execute III" quality="0" skillId="SupportExecutePlayerThree" variantId="ExecuteSupportThree"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemRakiatasFlow" level="1" nameSpec="Rakiata&apos;s Flow" quality="0" skillId="SupportRakiatasFlowPlayer" variantId="RakiatasFlowSupport"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemAccelerationThree" level="1" nameSpec="Projectile Acceleration III" quality="0" skillId="SupportProjectileAccelerationPlayerThree" variantId="ProjectileAccelerationSupportThree"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="1" mainActiveSkillCalcs="1">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SkillGemManaRemnants" level="20" nameSpec="Mana Remnants" quality="23" skillId="ManaRemnantsPlayer" variantId="ManaRemnants"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemDissipateTwo" level="1" nameSpec="Harmonic Remnants II" quality="0" skillId="SupportFleetingRemnantsPlayerTwo" variantId="FleetingRemnantsSupportTwo"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemInterlude" level="1" nameSpec="Remnant Potency I" quality="0" skillId="SupportInterludePlayer" variantId="RemnantPotencySupport"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemKhatalsRejuvenation" level="1" nameSpec="Khatal&apos;s Rejuvenation" quality="0" skillId="SupportKhatalsRejuvenationPlayer" variantId="KhatalsRejuvenationSupport"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemDiallasDesire" level="1" nameSpec="Dialla&apos;s Desire" quality="0" skillId="SupportDiallasDesirePlayer" variantId="DiallasDesireSupport"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemClarity" level="1" nameSpec="Clarity I" quality="0" skillId="SupportClarityPlayer" variantId="ClaritySupport"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="nil" mainActiveSkillCalcs="nil" source="Tree:12882">
				<Gem corruptLevel="nil" corrupted="nil" count="nil" enableGlobal1="true" enableGlobal2="nil" enabled="true" gemId="Metadata/Items/Gem/SkillGemAscendancyElementalStorm" level="1" nameSpec="Elemental Storm" quality="0" skillId="ElementalStormPlayer" variantId="AscendancyElementalStorm"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="nil" mainActiveSkillCalcs="nil" slot="Weapon 1" source="Item:23:Runeseeker&apos;s Call, Runemastered Runic Fork">
				<Gem corruptLevel="nil" corrupted="nil" count="nil" enableGlobal1="true" enableGlobal2="nil" enabled="true" gemId="Metadata/Items/Gems/SkillGemTheStarsAnswer" level="19" nameSpec="The Stars Answer" quality="0" skillId="TheStarsAnswerPlayer" variantId="TheStarsAnswer"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="nil" mainActiveSkillCalcs="nil" slot="Weapon 1 Swap" source="Item:21:Sol Song, Chiming Staff">
				<Gem corruptLevel="nil" corrupted="nil" count="nil" enableGlobal1="true" enableGlobal2="nil" enabled="true" gemId="Metadata/Items/Gems/SkillGemSigilOfPower" level="20" nameSpec="Sigil of Power" quality="0" skillId="SigilOfPowerPlayer" variantId="SigilOfPower"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="nil" label="" mainActiveSkill="nil" mainActiveSkillCalcs="nil" slot="Amulet" source="Item:16:Dragon Clasp, Absent Amulet">
				<Gem corruptLevel="nil" corrupted="nil" count="nil" enableGlobal1="true" enableGlobal2="nil" enabled="true" gemId="Metadata/Items/Gems/SkillGemCastOnCritical" level="20" nameSpec="Cast on Critical" quality="0" skillId="MetaCastOnCritPlayer" variantId="CastOnCriticalStrike"/>
			</Skill>
		</SkillSet>
	</Skills>
	<Tree activeSpec="1">
		<Spec ascendClassId="1" ascendancyInternalId="Sorceress1" classId="7" classInternalId="7" masteryEffects="" nodes="517,722,1433,1506,1841,2254,2335,2582,3025,3170,3251,3431,4059,5305,7338,7960,8616,8908,9405,9642,10382,11248,11679,11825,11838,12253,12488,12882,13711,13738,13823,14231,14262,14267,14446,14666,15408,15625,15775,15782,15885,17602,17672,17711,18897,19044,21568,21984,22811,24165,24287,24656,24786,25304,25557,25618,26034,26135,26196,27705,29148,30346,30562,30657,30808,31238,31692,31765,32763,33292,34006,34015,34324,34840,35896,36623,37593,38463,38578,38732,39037,40313,40399,40453,40721,40783,41017,41394,42339,42522,42805,43082,43281,43303,43453,43633,44484,44776,44871,44872,45319,45702,46124,46197,46628,46819,46882,47359,47976,48116,48552,48773,49189,49512,50498,51741,51892,51934,53185,54152,54447,54984,55668,55938,56838,57710,57821,57928,58363,59387,59538,59720,59799,60735,60974,61056,61403,61419,61834,63009,64050,64427,64990,65161,65413" secondaryAscendClassId="nil" treeVersion="0_5">
			<URL>
				https://www.pathofexile.com/passive-skill-tree/AAAABgcBkQIFAtIFmQXiBzEIzgkfChYL0QxiDLMNZw_bFLkcqh8YIagizCS9JaoojivwLZ8uMS4-L90wyDJSNY81qjX_N5c3tje7OG45SjwwPQk9nz2mPg1EwkUIRS9J0UpkVEBV4FkbXmVe32BQYNJi2GPVZBJlsmYXZkJmVGw5cdx2indid8F4WHoGe8x8FX_7ggyE1oTfhhSIGIw4jw-S2ZY_lrKXTJh9nXmdz54Fn0-gOaGypWOmGqc1qEqpEaknqb2qca3EruivR69IsQeyhrQstHW2JLbjtyK4_7tou_S9qL6FwCXBaMVCyh3KtMrez8HTiNbI2XTagt4G4W7h3eJI4_vn--iS6Ujpl-0_7i7ugO_b7-vxivLI9iH6Mvur_d7-if-FAAA=
			</URL>
			<WeaponSet1 nodes="7338,17602,19044,31692,45702,46124,46197,51892,59387,59799,64427"/>
			<WeaponSet2 nodes="3431,5305,12253,14262,17711,24656,41017,43082,43453,54152,64050"/>
			<Sockets>
				<Socket itemId="9" nodeId="7960"/>
				<Socket itemId="3" nodeId="21984"/>
				<Socket itemId="4" nodeId="26178"/>
				<Socket itemId="6" nodeId="26196"/>
				<Socket itemId="5" nodeId="32763"/>
				<Socket itemId="8" nodeId="46882"/>
				<Socket itemId="10" nodeId="60735"/>
				<Socket itemId="7" nodeId="61419"/>
				<Socket itemId="1" nodeId="61834"/>
				<Socket itemId="2" nodeId="62152"/>
			</Sockets>
			<Overrides>
				<AttributeOverride dexNodes="722,4059,10382,11679,14267,15775,15885,25557,29148,30808,34840,48773,49512,55668" intNodes="1433,2582,3025,8616,11248,11825,12253,14262,15782,17672,21568,24165,24287,24786,27705,30657,34015,38463,38732,39037,40783,41017,44872,46628,46819,48116,54984,57710" strNodes="3251,14446,31238,31765,35896,47976,48552,51741,57821,59538,61403"/>
			</Overrides>
		</Spec>
	</Tree>
	<TreeView searchStr="" showStatDifferences="true" zoomLevel="3" zoomX="0" zoomY="0"/>
</PathOfBuilding2>
`;

  const SAMPLE_XML_UPGRADED = `<?xml version="1.0" encoding="UTF-8"?>
<PathOfBuilding2>
	<Build ascendClassName="Stormweaver" characterLevelAutoMode="false" className="Sorceress" level="100" mainSocketGroup="11" targetVersion="0_1" viewMode="TREE">
		<PlayerStat stat="AverageHit" value="194020.4445704"/>
		<PlayerStat stat="AverageBurstDamage" value="194020.4445704"/>
		<PlayerStat stat="Speed" value="3.2857142857143"/>
		<PlayerStat stat="PreEffectiveCritChance" value="52.74"/>
		<PlayerStat stat="CritChance" value="52.74"/>
		<PlayerStat stat="CritMultiplier" value="6.42"/>
		<PlayerStat stat="HitChance" value="100"/>
		<PlayerStat stat="TotalDPS" value="637495.7464456"/>
		<PlayerStat stat="TotalDot" value="0"/>
		<PlayerStat stat="WithBleedDPS" value="637495.7464456"/>
		<PlayerStat stat="IgniteDPS" value="371.20858579711"/>
		<PlayerStat stat="WithIgniteDPS" value="637866.9550314"/>
		<PlayerStat stat="WithPoisonDPS" value="637495.7464456"/>
		<PlayerStat stat="TotalDotDPS" value="371.20858579711"/>
		<PlayerStat stat="CullingDPS" value="0"/>
		<PlayerStat stat="ReservationDPS" value="0"/>
		<PlayerStat stat="CombinedDPS" value="637866.9550314"/>
		<PlayerStat stat="ManaCost" value="398"/>
		<PlayerStat stat="ManaPercentCost" value="0"/>
		<PlayerStat stat="ManaPerSecondCost" value="1307.7142857143"/>
		<PlayerStat stat="ManaPercentPerSecondCost" value="0"/>
		<PlayerStat stat="LifeCost" value="0"/>
		<PlayerStat stat="LifePercentCost" value="0"/>
		<PlayerStat stat="LifePerSecondCost" value="0"/>
		<PlayerStat stat="LifePercentPerSecondCost" value="0"/>
		<PlayerStat stat="ESCost" value="0"/>
		<PlayerStat stat="ESPerSecondCost" value="0"/>
		<PlayerStat stat="ESPercentPerSecondCost" value="0"/>
		<PlayerStat stat="WardCost" value="0"/>
		<PlayerStat stat="WardPercentCost" value="0"/>
		<PlayerStat stat="WardPerSecondCost" value="0"/>
		<PlayerStat stat="RageCost" value="0"/>
		<PlayerStat stat="SoulCost" value="0"/>
		<PlayerStat stat="Str" value="62"/>
		<PlayerStat stat="ReqStr" value="55"/>
		<PlayerStat stat="Dex" value="87"/>
		<PlayerStat stat="ReqDex" value="86"/>
		<PlayerStat stat="Int" value="178"/>
		<PlayerStat stat="ReqInt" value="157"/>
		<PlayerStat stat="Devotion" value="0"/>
		<PlayerStat stat="Tribute" value="0"/>
		<PlayerStat stat="TotalEHP" value="75162.960699829"/>
		<PlayerStat stat="PhysicalMaximumHitTaken" value="6050"/>
		<PlayerStat stat="LightningMaximumHitTaken" value="20054"/>
		<PlayerStat stat="FireMaximumHitTaken" value="20054"/>
		<PlayerStat stat="ColdMaximumHitTaken" value="20054"/>
		<PlayerStat stat="ChaosMaximumHitTaken" value="12138"/>
		<PlayerStat stat="Darkness" value="0"/>
		<PlayerStat stat="ReservedDarkness" value="0"/>
		<PlayerStat stat="Spirit" value="220"/>
		<PlayerStat stat="SpiritUnreserved" value="-98"/>
		<PlayerStat stat="SpiritUnreservedPercent" value="-44.545454545455"/>
		<PlayerStat stat="Life" value="1428"/>
		<PlayerStat stat="Spec:LifeInc" value="5"/>
		<PlayerStat stat="LifeUnreserved" value="154"/>
		<PlayerStat stat="LifeRecoverable" value="154"/>
		<PlayerStat stat="LifeUnreservedPercent" value="10.78431372549"/>
		<PlayerStat stat="LifeRegenRecovery" value="0"/>
		<PlayerStat stat="LifeLeechGainRate" value="0"/>
		<PlayerStat stat="Mana" value="3122"/>
		<PlayerStat stat="Spec:ManaInc" value="0"/>
		<PlayerStat stat="ManaUnreserved" value="3122"/>
		<PlayerStat stat="ManaUnreservedPercent" value="100"/>
		<PlayerStat stat="ManaRegenRecovery" value="274.7"/>
		<PlayerStat stat="ManaLeechGainRate" value="0"/>
		<PlayerStat stat="EnergyShield" value="5161"/>
		<PlayerStat stat="EnergyShieldRecoveryCap" value="5161"/>
		<PlayerStat stat="Spec:EnergyShieldInc" value="168"/>
		<PlayerStat stat="EnergyShieldRegenRecovery" value="0"/>
		<PlayerStat stat="EnergyShieldLeechGainRate" value="0"/>
		<PlayerStat stat="Ward" value="300"/>
		<PlayerStat stat="WardRegenRecovery" value="15"/>
		<PlayerStat stat="RageRegenRecovery" value="0"/>
		<PlayerStat stat="Evasion" value="17985"/>
		<PlayerStat stat="Spec:EvasionInc" value="306"/>
		<PlayerStat stat="EvadeChance" value="72"/>
		<PlayerStat stat="MeleeEvadeChance" value="72"/>
		<PlayerStat stat="ProjectileEvadeChance" value="72"/>
		<PlayerStat stat="SpellEvadeChance" value="72"/>
		<PlayerStat stat="SpellProjectileEvadeChance" value="72"/>
		<PlayerStat stat="DeflectionRating" value="13308.9"/>
		<PlayerStat stat="DeflectChance" value="79"/>
		<PlayerStat stat="Armour" value="2346"/>
		<PlayerStat stat="Spec:ArmourInc" value="100"/>
		<PlayerStat stat="PhysicalDamageReduction" value="33"/>
		<PlayerStat stat="EffectiveBlockChance" value="0"/>
		<PlayerStat stat="EffectiveSpellBlockChance" value="0"/>
		<PlayerStat stat="AttackDodgeChance" value="0"/>
		<PlayerStat stat="SpellDodgeChance" value="0"/>
		<PlayerStat stat="EffectiveSpellSuppressionChance" value="0"/>
		<PlayerStat stat="FireResist" value="75"/>
		<PlayerStat stat="FireResistOverCap" value="2"/>
		<PlayerStat stat="ColdResist" value="75"/>
		<PlayerStat stat="ColdResistOverCap" value="2"/>
		<PlayerStat stat="LightningResist" value="75"/>
		<PlayerStat stat="LightningResistOverCap" value="1"/>
		<PlayerStat stat="ChaosResist" value="75"/>
		<PlayerStat stat="ChaosResistOverCap" value="3"/>
		<PlayerStat stat="EffectiveMovementSpeedMod" value="1.709"/>
		<PlayerStat stat="MovementSpeedWhileUsingSkill" value="0.5127"/>
		<PlayerStat stat="PresenceRadiusMetres" value="4"/>
		<PlayerStat stat="FullDPS" value="0"/>
		<PlayerStat stat="FullDotDPS" value="0"/>
		<PlayerStat stat="PowerCharges" value="0"/>
		<PlayerStat stat="PowerChargesMax" value="3"/>
		<PlayerStat stat="FrenzyCharges" value="0"/>
		<PlayerStat stat="FrenzyChargesMax" value="3"/>
		<PlayerStat stat="EnduranceCharges" value="0"/>
		<PlayerStat stat="EnduranceChargesMax" value="3"/>
		<Buffs buffList="Archmage, Charge Infusion, Clarity I, Clarity II, Mysticism I, Sigil of Power, Warm Blooded" combatList="" curseList="Elemental Storm, Frost Bomb, Living Lightning, Zap"/>
		<TimelessData devotionVariant1="1" devotionVariant2="1" searchList="" searchListFallback="" socketFilterDistance="0"/>
	</Build>
	<Calcs>
		<Input name="misc_buffMode" string="EFFECTIVE"/>
		<Input name="skill_number" number="11"/>
		<Section collapsed="false" id="SkillSelect" subsection="ViewSkillDetails"/>
		<Section collapsed="false" id="HitDamage" subsection="SkillHitDamage"/>
		<Section collapsed="false" id="Warcries" subsection="EmpoweredStats"/>
		<Section collapsed="false" id="Dot" subsection="SkillDamageoverTime"/>
		<Section collapsed="false" id="Speed" subsection="AttackCastRate"/>
		<Section collapsed="false" id="Crit" subsection="Crits"/>
		<Section collapsed="false" id="Impale" subsection="Impale"/>
		<Section collapsed="false" id="SkillTypeStats" subsection="SkilltypespecificStats"/>
		<Section collapsed="false" id="HitChance" subsection="Accuracy"/>
		<Section collapsed="false" id="Bleed" subsection="Bleed"/>
		<Section collapsed="false" id="Poison" subsection="Poison"/>
		<Section collapsed="false" id="Ignite" subsection="Ignite"/>
		<Section collapsed="false" id="Decay" subsection="Decay"/>
		<Section collapsed="false" id="LeechGain" subsection="LeechGainonHit"/>
		<Section collapsed="false" id="EleAilments" subsection="NonDamagingAilments"/>
		<Section collapsed="false" id="MiscEffects" subsection="OtherEffects"/>
		<Section collapsed="false" id="Attributes" subsection="Attributes"/>
		<Section collapsed="false" id="Life" subsection="Life"/>
		<Section collapsed="false" id="Mana" subsection="Mana"/>
		<Section collapsed="false" id="Spirit" subsection="Spirit"/>
		<Section collapsed="false" id="EnergyShield" subsection="EnergyShield"/>
		<Section collapsed="false" id="Ward" subsection="RunicWard"/>
		<Section collapsed="false" id="Resist" subsection="Resists"/>
		<Section collapsed="false" id="Armour" subsection="Armour"/>
		<Section collapsed="false" id="Evasion" subsection="Evasion"/>
		<Section collapsed="false" id="DamageAvoidance" subsection="DamageAvoidance"/>
		<Section collapsed="false" id="DamageAvoidance" subsection="Block"/>
		<Section collapsed="false" id="DamageAvoidance" subsection="Dodge"/>
		<Section collapsed="false" id="DamageAvoidance" subsection="Deflection"/>
		<Section collapsed="false" id="Flasks" subsection="Flasks"/>
		<Section collapsed="true" id="Flasks" subsection="UtilityFlasks"/>
		<Section collapsed="true" id="Flasks" subsection="LifeFlasks"/>
		<Section collapsed="true" id="Flasks" subsection="ManaFlasks"/>
		<Section collapsed="true" id="Flasks" subsection="Charms"/>
		<Section collapsed="true" id="Rage" subsection="Rage"/>
		<Section collapsed="true" id="Charges" subsection="Charges"/>
		<Section collapsed="true" id="Charges" subsection="Endurance"/>
		<Section collapsed="true" id="Charges" subsection="Frenzy"/>
		<Section collapsed="true" id="Charges" subsection="Power"/>
		<Section collapsed="false" id="MiscDefences" subsection="OtherDefences"/>
		<Section collapsed="false" id="MiscDefences" subsection="StunDuration"/>
		<Section collapsed="true" id="MiscDefences" subsection="OtherAvoidance"/>
		<Section collapsed="true" id="MiscDefences" subsection="OtherAilmentDefences"/>
		<Section collapsed="false" id="DamageTaken" subsection="DamageTaken"/>
		<Section collapsed="false" id="DamageTaken" subsection="DamagingHits"/>
		<Section collapsed="false" id="DamageTaken" subsection="EffectiveHealthPool"/>
		<Section collapsed="false" id="DamageTaken" subsection="MaximumHitTaken"/>
		<Section collapsed="true" id="DamageTaken" subsection="RecoupandHitTakenOverTime"/>
		<Section collapsed="false" id="DamageTaken" subsection="DotsandBuildDegens"/>
		<Section collapsed="true" id="DamageTaken" subsection="EnemyDegens"/>
	</Calcs>
	<Config activeConfigSet="1">
		<ConfigSet id="1" title="Default">
			<Input boolean="true" name="DisableEHPGainOnBlock"/>
			<Input boolean="true" name="conditionCritRecently"/>
			<Input boolean="true" name="conditionEnemyBleeding"/>
			<Input boolean="true" name="conditionEnemyBlinded"/>
			<Input boolean="true" name="conditionEnemyChilled"/>
			<Input boolean="true" name="conditionEnemyIgnited"/>
			<Input boolean="true" name="conditionMoving"/>
			<Input name="multiplierNearbyEnemies" number="1"/>
			<Input name="multiplierNearbyRareOrUniqueEnemies" number="1"/>
			<Input name="questAct 2Valley of the TitansMedallion" string="30% increased Charm Effect Duration
	+1 Charm Slot"/>
			<Input name="questAct 3Venom CryptsVenom Draught" string="25% increased Mana Regeneration Rate"/>
			<Input name="questAct 4Abandoned PrisonGoddess of Justice" string="30% increased Mana Recovery from Flasks"/>
			<Input name="questAct 4Eye of HinekoraTribal Medicine" string="30% increased Global Armour, Evasion and Energy Shield"/>
			<Input name="questAct 4Halls Of The DeadNgamahu&apos;s Test" string="+5% to Fire Resistance"/>
			<Input name="questAct 4Halls Of The DeadTasalio&apos;s Test" string="+5% to Cold Resistance"/>
			<Input name="questAct 4Halls Of The DeadTawhoa&apos;s Test" string="+5% to Lightning Resistance"/>
			<Input name="questInterlude 2QimahSeven Pillars" string="3% increased Movement Speed"/>
			<Placeholder name="ChillStacks" number="1"/>
			<Placeholder name="ScorchStacks" number="1"/>
			<Placeholder name="ShockStacks" number="1"/>
			<Placeholder name="conditionCorruptingCryStages" number="10"/>
			<Placeholder name="configBossFaceBroken" number="60"/>
			<Placeholder name="demonFormStacks" number="10"/>
			<Placeholder name="enemyArmour" number="8063"/>
			<Placeholder name="enemyChaosDamage" number="386"/>
			<Placeholder name="enemyChaosResist" number="0"/>
			<Placeholder name="enemyColdDamage" number="965"/>
			<Placeholder name="enemyColdPen" number="3"/>
			<Placeholder name="enemyColdResist" number="50"/>
			<Placeholder name="enemyCritChance" number="5"/>
			<Placeholder name="enemyCritDamage" number="30"/>
			<Placeholder name="enemyCriticalWeaknessStacks" number="20"/>
			<Placeholder name="enemyDamageRollRange" number="70"/>
			<Placeholder name="enemyDistance" number="20"/>
			<Placeholder name="enemyEvasion" number="1175"/>
			<Placeholder name="enemyFireDamage" number="965"/>
			<Placeholder name="enemyFirePen" number="3"/>
			<Placeholder name="enemyFireResist" number="50"/>
			<Placeholder name="enemyLevel" number="82"/>
			<Placeholder name="enemyLightningDamage" number="965"/>
			<Placeholder name="enemyLightningPen" number="3"/>
			<Placeholder name="enemyLightningResist" number="50"/>
			<Placeholder name="enemyPhysicalDamage" number="965"/>
			<Placeholder name="enemySpeed" number="700"/>
			<Placeholder name="multiplierCurrentEnergyShield" number="100"/>
			<Placeholder name="multiplierDifferentAmmoFired" number="1"/>
			<Placeholder name="multiplierDifferentGrenadeFired" number="1"/>
			<Placeholder name="multiplierStunnedRecently" number="1"/>
			<Placeholder name="multiplierWarcryUsedRecently" number="1"/>
			<Placeholder name="multiplierWitheredStackCountSelf" number="15"/>
			<Placeholder name="sigilOfPowerStages" number="1"/>
			<CustomModifierBlock enabled="true" title="Default">
				
			</CustomModifierBlock>
		</ConfigSet>
	</Config>
	<Import exportParty="false" useGeneratedItemText="true"/>
	<Items activeItemSet="1" showStatDifferences="true" useSecondWeaponSet="false">
		<Item id="1">
			Rarity: RARE
Bramble Dew
Sapphire
Unique ID: 2d70f4fd0e51016898af596b18edbf8cb7333e4fa18f3542b9dd318b620c5ebd
Item Level: 79
LevelReq: 0
Implicits: 0
9% increased Spell Damage
25% increased Critical Hit Chance for Spells
36% increased Critical Spell Damage Bonus
28% increased Critical Damage Bonus
60% increased Effect of Suffixes
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
		</Item>
		<Item id="2">
			Rarity: RARE
Sol Prism
Sapphire
Unique ID: fe4aaf2373eaa3ccf2113252cb98c362cf8582c3f1ff15e16f35d7e634474d89
Item Level: 81
LevelReq: 0
Implicits: 0
23% increased Critical Hit Chance for Spells
16% increased Spell Damage
29% increased Critical Spell Damage Bonus
31% increased Critical Damage Bonus
58% increased Effect of Suffixes
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
		</Item>
		<Item id="3">
			Rarity: RARE
Dusk Shine
Time-Lost Sapphire
Unique ID: d152bb3706fcf2ea01d878090951f2b5c92f524c3cefd374f41858c39e2cea6e
Item Level: 80
LevelReq: 0
Radius: Very Large
Implicits: 0
Notable Passive Skills in Radius also grant 8% increased Critical Hit Chance for Spells
Notable Passive Skills in Radius also grant 12% increased Critical Spell Damage Bonus
Notable Passive Skills in Radius also grant 7% increased Magnitude of Ailments you inflict
Notable Passive Skills in Radius also grant 10% increased Critical Damage Bonus
Upgrades Radius to Very Large
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
		</Item>
		<Item id="4">
			Rarity: RARE
Damnation Sliver
Sapphire
Unique ID: de3d98c4d5946001e1c63662b093eff0816fcef2012fc189fe5629d05fbae25e
Item Level: 80
LevelReq: 0
Implicits: 0
20% increased Critical Hit Chance
23% increased Critical Hit Chance for Spells
7% increased Elemental Damage
31% increased Critical Spell Damage Bonus
55% increased Effect of Suffixes
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
		</Item>
		<Item id="5">
			Rarity: UNIQUE
From Nothing
Diamond
Unique ID: c0117ee02f57058629e039b6381d89b6ba3e7cb2dfab47890d96ac081cb00e61
Item Level: 81
LevelReq: 0
Radius: Small
Limited to: 1
Implicits: 0
Passives in Radius of Eldritch Battery can be Allocated
without being connected to your tree
Corrupted
			<ModRange id="1" range="0.5"/>
		</Item>
		<Item id="6">
			Rarity: UNIQUE
Heart of the Well
Diamond
Unique ID: 7c9a7ee610b96ec4c46c04fd7f9ae17ea0fa7bcf8bf9f710700fa24454a19d24
Item Level: 82
LevelReq: 0
Limited to: 1
Implicits: 0
Gain 18% of Damage as Extra Cold Damage
Gain 14% of Damage as Extra Lightning Damage
8% increased Critical Hit Chance
3% increased Attack Speed
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
		</Item>
		<Item id="7">
			Rarity: UNIQUE
Prism of Belief
Diamond
Unique ID: 6f158732b683ebdba6a63c6a67dc403ee306fe87ce31d1cf508b5da38d33f2ee
Item Level: 84
LevelReq: 0
Limited to: 1
Implicits: 0
+3 to Level of all Spark Skills
Corrupted
			<ModRange id="1" range="0.5"/>
		</Item>
		<Item id="8">
			Rarity: UNIQUE
Voices
Sapphire
Unique ID: 624a9fc087cff1be573897e95c451170923e3342788071f511c524765e678c8c
Item Level: 80
LevelReq: 0
Limited to: 1
Implicits: 0
Allocates 2 Sinister Jewel sockets
Corrupted
			<ModRange id="1" range="0.5"/>
		</Item>
		<Item id="9">
			Rarity: RARE
Ghoul Joy
Sapphire
Unique ID: e45111641f9c7a0c31b2ecbc536f79fd6f446c775e3e772942003df87c0c791a
Item Level: 80
LevelReq: 0
Implicits: 0
12% increased Spell Damage
20% increased Critical Hit Chance for Spells
31% increased Critical Damage Bonus
20% increased Critical Hit Chance
57% increased Effect of Suffixes
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
		</Item>
		<Item id="10">
			Rarity: UNIQUE
Megalomaniac
Diamond
Unique ID: 6dd64ab37c627df709f52346bd3b9417dbbf2f6b20f971ac07d4762409ac15bb
Item Level: 81
LevelReq: 0
Limited to: 1
Implicits: 2
{enchant}Allocates Archon of the Storm
{enchant}Allocates Mental Alacrity
Corrupted
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
		</Item>
		<Item id="11">
			Rarity: UNIQUE
Rite of Passage
Golden Charm
Unique ID: fa6de95d88d43b35bb669d181d201a13217ac2ffad2c2a54f41a1552338f331d
Item Level: 81
Quality: 9
LevelReq: 50
Implicits: 1
Used when you kill a Rare or Unique enemy
Possessed by Spirit Of The Stag for 20 seconds on use
Corrupted
		</Item>
		<Item id="12">
			Rarity: UNIQUE
For Utopia
Stone Charm
Unique ID: bb3ecd1a6eb18a3b0146203114e38899b01693ec9405e564c19f3a7ac6ffe619
Item Level: 80
Quality: 0
LevelReq: 8
Implicits: 1
Used when you become Stunned
Defend with 200% of Armour during effect
			<ModRange id="3" range="0.5"/>
		</Item>
		<Item id="13">
			Rarity: UNIQUE
Mageblood
Utility Belt
Charm Slots: 3
Unique ID: 1db0166ac76b7d9403f1ef538c2481f646f44c1e87665678de5f997248051fdc
Item Level: 82
LevelReq: 55
Implicits: 2
Has 3 Charm Slots
20% of Flask Recovery applied Instantly
Legacy of Quicksilver
Legacy of Sulphur
Legacy of Gold
Legacy of Jade
All Mage&apos;s Legacies have 44% increased effect per duplicate Mage&apos;s Legacy you have
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
		</Item>
		<Item id="14">
			Rarity: RARE
Cataclysm Spark
Daggerfoot Shoes
Evasion: 537
Energy Shield: 167
Unique ID: 9fb674833a214e41a6329f32fb9d5ca3ec07bb8bdd8bbe1e3bb464db1419c894
Item Level: 84
Quality: 25
Sockets: S S
Rune: Tecrod&apos;s Gaze
Rune: Soul Core of Tacati
LevelReq: 80
Implicits: 2
{enchant}{rune}+13% to Chaos Resistance
{enchant}{rune}10% increased Movement Speed when on Low Life
Gain Deflection Rating equal to 23% of Evasion Rating
35% increased Movement Speed
+78 to Evasion Rating
+25 to maximum Energy Shield
97% increased Evasion and Energy Shield
+42% to Fire Resistance
+45% to Cold Resistance
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
			<ModRange id="9" range="0.5"/>
		</Item>
		<Item id="15">
			Rarity: MAGIC
Concentrated Ultimate Life Flask of the Doctor
Unique ID: e95b716d8823bcb78b71b8763df7f85698ce6d4972979eba1869dae4dab96e8d
Item Level: 60
Quality: 0
LevelReq: 60
Implicits: 0
69% increased Amount Recovered
28% Chance to gain a Charge when you kill an enemy
			<ModRange id="1" range="0.5"/>
		</Item>
		<Item id="16">
			Rarity: RARE
Dragon Clasp
Absent Amulet
Unique ID: 2962f1ac1203399c9bb59162400447f8cb011e2c748eb561f8991ecf2196e698
Item Level: 82
LevelReq: 50
Implicits: 4
{enchant}Allocates Dominion
-1 Prefix Modifier allowed
-1 Suffix Modifier allowed
Grants Skill: Level 20 Cast on Critical
+50 to Spirit
+210 to maximum Mana
+4 to Level of all Spell Skills
39% increased Cast Speed
Sanctified
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
		</Item>
		<Item id="17">
			Rarity: RARE
Glyph Anthem
Tasalian Focus
Energy Shield: 488
Unique ID: 0a9df23d6f52859bd84e15c976fc4bc858ac26f270c809bf8b4a19348ff896bc
Item Level: 82
Quality: 25
Sockets: S S
Rune: Serle&apos;s Triumph
Rune: Perfect Iron Rune
LevelReq: 80
Implicits: 4
{enchant}{rune}+1 Suffix Modifier allowed
{enchant}{rune}20% increased Armour, Evasion and Energy Shield
{enchant}{rune}Bonded: +20 to maximum Life
{enchant}{rune}Bonded: +20 to maximum Mana
+2 to Level of all Spell Skills
+88 to maximum Energy Shield
89% increased Spell Damage
56% increased Critical Hit Chance for Spells
30% increased Cast Speed
18% increased Mana Cost Efficiency
Gain 11% of Elemental Damage as Extra Cold Damage
98% increased Energy Shield
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
			<ModRange id="9" range="0.5"/>
			<ModRange id="10" range="0.5"/>
			<ModRange id="11" range="0.5"/>
			<ModRange id="12" range="0.5"/>
		</Item>
		<Item id="18">
			Rarity: UNIQUE
Morior Invictus
Grand Regalia
Armour: 1020
Evasion: 925
Energy Shield: 280
Unique ID: 0989f9c5f200eb4a230c714476923525c8ee04f09585c5b18a814e2e0e163f44
Item Level: 84
Quality: 20
Sockets: S S S S S
Rune: Perfect Mind Rune
Rune: Perfect Mind Rune
Rune: Greater Desert Rune
Rune: Greater Glacial Rune
Rune: Greater Glacial Rune
LevelReq: 65
Implicits: 5
{enchant}{rune}Bonded: +100 to maximum Life
{enchant}{rune}+100 to maximum Mana
{enchant}{rune}Bonded: +100 to maximum Mana
{enchant}{rune}+18% to Fire Resistance
{enchant}{rune}+36% to Cold Resistance
367% increased Armour, Evasion and Energy Shield
+13% to Chaos Resistance per Socket filled
+54 to maximum Mana per Socket filled
+14 to Spirit per Socket filled
Corrupted
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
			<ModRange id="9" range="0.5"/>
		</Item>
		<Item id="19">
			Rarity: UNIQUE
Nascent Hope
Thawing Charm
Unique ID: cb927509e28db55848b445e47fb2d9a7bbb01706e943fddd6ec8603af8dbf170
Item Level: 82
Quality: 0
LevelReq: 12
Implicits: 1
Used when you become Frozen
25% Chance to gain a Charge when you kill an enemy
Energy Shield Recharge starts on use
		</Item>
		<Item id="20">
			Rarity: RARE
Vengeance Clutches
Secured Wraps
Evasion: 115
Energy Shield: 35
Unique ID: 01042bc8b9a5053cf718dadbcf2485e418b19b7bd0d4f1e2ff3650884b575901
Item Level: 82
Quality: 22
Sockets: S S
Rune: Kolr&apos;s Hunt
Rune: Greater Desert Rune
LevelReq: 80
Implicits: 5
{enchant}{rune}Bonded: +20 to maximum Life
{enchant}{rune}Bonded: +20 to maximum Mana
{enchant}{rune}+18% to Fire Resistance
{enchant}{rune}Bonded: 20% increased Projectile Damage
{enchant}{rune}Can roll Marksman modifiers
Gain Deflection Rating equal to 23% of Evasion Rating
+117 to maximum Mana
38% increased Projectile Speed
+2 to Level of all Projectile Skills
36% increased Projectile Damage
34% increased Critical Damage Bonus
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
			<ModRange id="9" range="0.5"/>
			<ModRange id="10" range="0.5"/>
			<ModRange id="11" range="0.5"/>
		</Item>
		<Item id="21">
			Rarity: RARE
Sol Song
Chiming Staff
Unique ID: e9d007142b91a289d257bc5e255d24c94580fa1ef8ef28cbf8ffca0cee45a1d4
Item Level: 81
Quality: 30
Sockets: S S
Rune: Sigil of Power
Rune: None
LevelReq: 25
Implicits: 1
Grants Skill: Level 20 Sigil of Power
Gain 26% of Damage as Extra Cold Damage
68% increased Spell Damage
+59 to maximum Mana
+6 to Level of all Fire Spell Skills
33% increased Critical Spell Damage Bonus
17% increased Mana Regeneration Rate
10% increased Light Radius
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
		</Item>
		<Item id="22">
			Rarity: RARE
Miracle Grip
Mnemonic Ring
Unique ID: 8a7129a955d16f6168c9ece7cf83ec6540345b3350ac028f9b69862a3f5a88ac
Item Level: 81
LevelReq: 60
Implicits: 1
8% increased maximum Mana
31% increased Mana Cost Efficiency of Spells
+245 to maximum Mana
24% increased Cast Speed
+40% to Lightning Resistance
8% increased maximum Mana
17% increased Rarity of Items found
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
			<ModRange id="4" range="0.5"/>
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
		</Item>
		<Item id="23">
			Rarity: UNIQUE
Runeseeker&apos;s Call
Runemastered Runic Fork
Unique ID: 9c2c07489eb82aba7764caf82d00fa1d068f1d01b0a00681bcc56d5f60c46e0a
Item Level: 86
Quality: 20
Sockets: S S S S S S
Rune: Legacy of Lifesprig
Rune: Hedgewitch Assandra&apos;s Rune of Wisdom
Rune: Perfect Iron Rune
Rune: Perfect Vision Rune
Rune: Saqawal&apos;s Rune of the Sky
Rune: Perfect Mind Rune
LevelReq: 65
Implicits: 14
{enchant}{rune}105% increased Spell Damage
{enchant}{rune}+270 to maximum Mana
{enchant}{rune}Bonded: 15% increased maximum Mana
{enchant}{rune}+9 to Level of all Spell Skills
{enchant}{rune}84% increased Critical Hit Chance for Spells
{enchant}{rune}Bonded: 75% increased Critical Damage Bonus
{enchant}{rune}Bonded: 36% chance when collecting an Elemental Infusion to gain an
{enchant}{rune}Bonded: additional Elemental Infusion of the same type
{enchant}{rune}Bonded: Archon recovery period expires 90% faster
{enchant}{rune}Bonded: Break Armour on Critical Hit with Spells equal to 36% of Physical Damage dealt
{enchant}{rune}Bonded: Leeches 3% of maximum Life when you Cast a Spell
{enchant}{rune}Gain 15% of Damage as Extra Damage of all Elements
+300 to maximum Runic Ward
Grants Skill: Level 19 The Stars Answer
Only Runes can be Socketed in this item
200% increased effect of Socketed Runes
Corrupted
			<ModRange id="13" range="0.5"/>
			<ModRange id="14" range="0.5"/>
			<ModRange id="15" range="0.5"/>
			<ModRange id="16" range="0.5"/>
		</Item>
		<Item id="24">
			Rarity: MAGIC
Fermented Ultimate Mana Flask of the Constant
Unique ID: 8b1b082c8970114ec0971800e6bb317270b302a32b0386dcf570e7b7b9af2ca8
Item Level: 65
Quality: 0
LevelReq: 60
Implicits: 0
70% increased Mana Recovered
Removes 15% of Mana Recovered from Life when used
28% increased Charges gained
			<ModRange id="1" range="0.5"/>
			<ModRange id="2" range="0.5"/>
			<ModRange id="3" range="0.5"/>
		</Item>
		<Item id="25">
			Rarity: UNIQUE
Kalandra&apos;s Touch
Ring
Unique ID: 4dac39e3e559245e2455feb2e5e552ffee9e0d1a111b2943871fcf1aa0470528
Item Level: 80
LevelReq: 0
Implicits: 0
Reflects opposite Ring
			<ModRange id="1" range="0.5"/>
		</Item>
		<Item id="26">
			Rarity: RARE
Beast Crown
Ancestral Tiara
Energy Shield: 542
Unique ID: e3e7def88585e96505a9c3e151199530ec373c10f9567ef44daa5b70aaeeb336
Item Level: 82
Quality: 23
Sockets: S S
Rune: Raven-Touched Shard
Rune: Idol of Eeshta
LevelReq: 80
Implicits: 4
{enchant}{rune}15% increased Cost Efficiency
{enchant}{rune}Bonded: Meta Skills have 15% increased Reservation Efficiency
{enchant}{rune}Raven-Touched
{enchant}Allocates Defiance
+73 to maximum Energy Shield
100% increased Energy Shield
+44% to Fire Resistance
+41% to Cold Resistance
+41% to Lightning Resistance
42% increased Energy Shield
+36 to maximum Mana
			<ModRange id="1" range="0.5"/>
			<ModRange id="5" range="0.5"/>
			<ModRange id="6" range="0.5"/>
			<ModRange id="7" range="0.5"/>
			<ModRange id="8" range="0.5"/>
			<ModRange id="9" range="0.5"/>
			<ModRange id="10" range="0.5"/>
			<ModRange id="11" range="0.5"/>
		</Item>
		<ItemSet id="1" title="Default" useSecondWeaponSet="false">
			<Slot itemId="23" itemPbURL="" name="Weapon 1"/>
			<Slot itemId="21" itemPbURL="" name="Weapon 1 Swap"/>
			<Slot itemId="17" itemPbURL="" name="Weapon 2"/>
			<Slot itemId="0" itemPbURL="" name="Weapon 2 Swap"/>
			<Slot itemId="26" itemPbURL="" name="Helmet"/>
			<Slot itemId="18" itemPbURL="" name="Body Armour"/>
			<Slot itemId="20" itemPbURL="" name="Gloves"/>
			<Slot itemId="14" itemPbURL="" name="Boots"/>
			<Slot itemId="16" itemPbURL="" name="Amulet"/>
			<Slot itemId="22" itemPbURL="" name="Ring 1"/>
			<Slot itemId="25" itemPbURL="" name="Ring 2"/>
			<Slot itemId="0" itemPbURL="" name="Ring 3"/>
			<Slot itemId="13" itemPbURL="" name="Belt"/>
			<Slot active="true" itemId="19" itemPbURL="" name="Charm 1"/>
			<Slot active="true" itemId="12" itemPbURL="" name="Charm 2"/>
			<Slot active="true" itemId="11" itemPbURL="" name="Charm 3"/>
			<Slot active="true" itemId="15" itemPbURL="" name="Flask 1"/>
			<Slot active="true" itemId="24" itemPbURL="" name="Flask 2"/>
			<Slot itemId="0" itemPbURL="" name="Arm 1"/>
			<Slot itemId="0" itemPbURL="" name="Arm 2"/>
			<Slot itemId="0" itemPbURL="" name="Leg 1"/>
			<Slot itemId="0" itemPbURL="" name="Leg 2"/>
			<SocketIdURL itemPbURL="" name="Jewel 7960" nodeId="7960"/>
			<SocketIdURL itemPbURL="" name="Jewel 21984" nodeId="21984"/>
			<SocketIdURL itemPbURL="" name="Jewel 26178" nodeId="26178"/>
			<SocketIdURL itemPbURL="" name="Jewel 26196" nodeId="26196"/>
			<SocketIdURL itemPbURL="" name="Jewel 32763" nodeId="32763"/>
			<SocketIdURL itemPbURL="" name="Jewel 46882" nodeId="46882"/>
			<SocketIdURL itemPbURL="" name="Jewel 60735" nodeId="60735"/>
			<SocketIdURL itemPbURL="" name="Jewel 61419" nodeId="61419"/>
			<SocketIdURL itemPbURL="" name="Jewel 61834" nodeId="61834"/>
			<SocketIdURL itemPbURL="" name="Jewel 62152" nodeId="62152"/>
			<RuneSlot runeName="None" slotName="Helmet Rune #1"/>
			<RuneSlot runeName="None" slotName="Body Armour Rune #1"/>
			<RuneSlot runeName="None" slotName="Body Armour Rune #2"/>
			<RuneSlot runeName="None" slotName="Gloves Rune #1"/>
			<RuneSlot runeName="None" slotName="Boots Rune #1"/>
		</ItemSet>
		<TradeSearchWeights/>
	</Items>
	<Notes>
		
	</Notes>
	<Party ShowAdvanceTools="false" append="false" destination="All"/>
	<Skills activeSkillSet="1" defaultGemLevel="normalMaximum" defaultGemQuality="0" showLegacyGems="false" showSupportGemTypes="ALL" sortGemsByDPS="true" sortGemsByDPSField="CombinedDPS">
		<SkillSet id="1">
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="1" mainActiveSkillCalcs="1" set1="true" set2="true" source="Tree:12882">
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SkillGemAscendancyElementalStorm" level="20" nameSpec="Elemental Storm" quality="0" skillId="ElementalStormPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="AscendancyElementalStorm"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemLivingLightning" level="1" nameSpec="Living Lightning" quality="0" skillId="SupportLivingLightningPlayer" skillMinion="LivingLightning" skillMinionSkill="1" skillMinionSkillCalcs="1" statSetIndex="nil" statSetIndexCalcs="nil" variantId="LivingLightningSupport"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemIngenuityTwo" level="1" nameSpec="Cooldown Recovery II" quality="0" skillId="SupportCooldownRecoveryPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="CooldownRecoverySupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemBlindTwo" level="1" nameSpec="Blind II" quality="0" skillId="SupportBlindPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="BlindSupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemIgnitionThree" level="1" nameSpec="Ignite III" quality="0" skillId="SupportIgnitePlayerThree" statSetIndex="nil" statSetIndexCalcs="nil" variantId="IgniteSupportThree"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemArbitersIgnition" level="1" nameSpec="Arbiter&apos;s Ignition" quality="0" skillId="SupportArbitersIgnitionPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ArbitersIngitionSupport"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="1" mainActiveSkillCalcs="1" set1="true" set2="false" slot="Weapon 1" source="Item:23:Runeseeker&apos;s Call, Runemastered Runic Fork">
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemTheStarsAnswer" level="19" nameSpec="The Stars Answer" quality="0" skillId="TheStarsAnswerPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="TheStarsAnswer"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="3" mainActiveSkillCalcs="3" set1="true" set2="true">
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemCastOnCritical" level="20" nameSpec="Cast on Critical" quality="0" skillId="MetaCastOnCritPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="CastOnCriticalStrike"/>
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemArc" level="20" nameSpec="Arc" quality="20" skillId="ArcPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="Arc"/>
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SkillGemColdSnap" level="20" nameSpec="Snap" quality="20" skillId="SnapPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="Snap"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemWildshardsThree" level="1" nameSpec="Sione&apos;s Temper" quality="0" skillId="SupportWildshardsPlayerThree" statSetIndex="nil" statSetIndexCalcs="nil" variantId="WildshardsSupportThree"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemZenithTwo" level="1" nameSpec="Zenith II" quality="0" skillId="SupportZenithPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ZenithSupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemInspirationTwo" level="1" nameSpec="Efficiency II" quality="0" skillId="SupportEfficiencyPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="EfficiencySupportTwo"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="1" mainActiveSkillCalcs="1" set1="false" set2="true" slot="Weapon 1 Swap" source="Item:21:Sol Song, Chiming Staff">
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemSigilOfPower" level="20" nameSpec="Sigil of Power" quality="0" skillId="SigilOfPowerPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="SigilOfPower"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemMobility" level="1" nameSpec="Mobility" quality="0" skillId="SupportMobilityPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="MobilitySupport"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemIngenuityTwo" level="1" nameSpec="Cooldown Recovery II" quality="0" skillId="SupportCooldownRecoveryPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="CooldownRecoverySupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemArcaneTempoTwo" level="1" nameSpec="Rapid Casting II" quality="0" skillId="SupportRapidCastingPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="RapidCastingSupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemMagnifiedEffectTwo" level="1" nameSpec="Magnified Area II" quality="0" skillId="SupportMagnifiedAreaPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="MagnifiedAreaSupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemPersistenceTwo" level="1" nameSpec="Prolonged Duration II" quality="0" skillId="ProlongedDurationSupportPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ProlongedDurationSupportTwo"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="1" mainActiveSkillCalcs="1" set1="true" set2="true">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemGhostDance" level="20" nameSpec="Ghost Dance" quality="20" skillId="GhostDancePlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="GhostDance"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemIngenuityTwo" level="1" nameSpec="Cooldown Recovery II" quality="0" skillId="SupportCooldownRecoveryPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="CooldownRecoverySupportTwo"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="1" mainActiveSkillCalcs="1" set1="true" set2="true">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SkillGemChargeInfusion" level="20" nameSpec="Charge Regulation" quality="20" skillId="ChargeRegulationPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ChargeRegulation"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemDemolisher" level="1" nameSpec="Armour Demolisher I" quality="0" skillId="SupportArmourDemolisherPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ArmourDemolisherSupport"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemUhtredsOmen" level="1" nameSpec="Uhtred&apos;s Omen" quality="0" skillId="SupportUhtredOmenPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="UhtredOmenSupport"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="2" mainActiveSkillCalcs="2" set1="true" set2="true">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemCastOnCritical" level="20" nameSpec="Cast on Critical" quality="23" skillId="MetaCastOnCritPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="CastOnCriticalStrike"/>
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemComet" level="20" nameSpec="Comet" quality="20" skillId="CometPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="Comet"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemExecuteThree" level="1" nameSpec="Execute III" quality="0" skillId="SupportExecutePlayerThree" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ExecuteSupportThree"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemSpellCascade" level="1" nameSpec="Spell Cascade" quality="0" skillId="SupportSpellCascadePlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="SpellCascadeSupport"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemZenithTwo" level="1" nameSpec="Zenith II" quality="0" skillId="SupportZenithPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ZenithSupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemInspirationTwo" level="1" nameSpec="Efficiency II" quality="0" skillId="SupportEfficiencyPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="EfficiencySupportTwo"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="1" mainActiveSkillCalcs="1" set1="true" set2="true">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SkillGemArchmage" level="20" nameSpec="Archmage" quality="23" skillId="ArchmagePlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="Archmage"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemAtzirisCommunion" level="1" nameSpec="Atziri&apos;s Communion" quality="0" skillId="SupportAtzirisCommunionPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="AtzirisCommunionSupport"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemMysticism" level="1" nameSpec="Mysticism I" quality="0" skillId="SupportMysticismPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="MysticismSupport"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemClarityTwo" level="1" nameSpec="Clarity II" quality="0" skillId="SupportClarityPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ClaritySupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemWarmBlooded" level="1" nameSpec="Warm Blooded" quality="0" skillId="SupportWarmbloodedPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="WarmBloodedSupport"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="1" mainActiveSkillCalcs="1" set1="true" set2="true">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SkillGemSiphonElements" level="20" nameSpec="Siphon Elements" quality="20" skillId="SiphonElementsPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="SiphonElements"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemDissipateTwo" level="1" nameSpec="Harmonic Remnants II" quality="0" skillId="SupportFleetingRemnantsPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="FleetingRemnantsSupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemInterlude" level="1" nameSpec="Remnant Potency I" quality="0" skillId="SupportInterludePlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="RemnantPotencySupport"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemColdMastery" level="1" nameSpec="Cold Mastery" quality="0" skillId="SupportColdMasteryPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ColdMasterySupport"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="1" mainActiveSkillCalcs="1" set1="true" set2="true">
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemFrostBomb" level="18" nameSpec="Frost Bomb" quality="0" skillId="FrostBombPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="FrostBomb"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemIngenuity" level="1" nameSpec="Cooldown Recovery I" quality="0" skillId="SupportCooldownRecoveryPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="CooldownRecoverySupport"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemExpediteTwo" level="1" nameSpec="Short Fuse II" quality="0" skillId="SupportShortFusePlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ShortFuseSupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemDissipateTwo" level="1" nameSpec="Harmonic Remnants II" quality="0" skillId="SupportFleetingRemnantsPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="FleetingRemnantsSupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemSpellCascade" level="1" nameSpec="Spell Cascade" quality="0" skillId="SupportSpellCascadePlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="SpellCascadeSupport"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="1" mainActiveSkillCalcs="1" set1="true" set2="true">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemSpark" level="20" nameSpec="Spark" quality="23" skillId="SparkPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="Spark"/>
				<Gem corruptLevel="nil" corrupted="nil" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemAmbrosiaTwo" level="1" nameSpec="Ambrosia II" quality="0" skillId="SupportAmbrosiaPlayerTwo" variantId="AmbrosiaSupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemZenithTwo" level="1" nameSpec="Zenith II" quality="0" skillId="SupportZenithPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ZenithSupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemExecuteThree" level="1" nameSpec="Execute III" quality="0" skillId="SupportExecutePlayerThree" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ExecuteSupportThree"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemRakiatasFlow" level="1" nameSpec="Rakiata&apos;s Flow" quality="0" skillId="SupportRakiatasFlowPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="RakiatasFlowSupport"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemAccelerationThree" level="1" nameSpec="Projectile Acceleration III" quality="0" skillId="SupportProjectileAccelerationPlayerThree" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ProjectileAccelerationSupportThree"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="1" mainActiveSkillCalcs="1" set1="true" set2="true">
				<Gem corruptLevel="1" corrupted="true" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SkillGemManaRemnants" level="20" nameSpec="Mana Remnants" quality="23" skillId="ManaRemnantsPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ManaRemnants"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemDissipateTwo" level="1" nameSpec="Harmonic Remnants II" quality="0" skillId="SupportFleetingRemnantsPlayerTwo" statSetIndex="nil" statSetIndexCalcs="nil" variantId="FleetingRemnantsSupportTwo"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemInterlude" level="1" nameSpec="Remnant Potency I" quality="0" skillId="SupportInterludePlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="RemnantPotencySupport"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemKhatalsRejuvenation" level="1" nameSpec="Khatal&apos;s Rejuvenation" quality="0" skillId="SupportKhatalsRejuvenationPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="KhatalsRejuvenationSupport"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gem/SupportGemDiallasDesire" level="1" nameSpec="Dialla&apos;s Desire" quality="0" skillId="SupportDiallasDesirePlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="DiallasDesireSupport"/>
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SupportGemClarity" level="1" nameSpec="Clarity I" quality="0" skillId="SupportClarityPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="ClaritySupport"/>
			</Skill>
			<Skill enabled="true" includeInFullDPS="false" label="" mainActiveSkill="1" mainActiveSkillCalcs="1" set1="true" set2="true" slot="Amulet" source="Item:16:Dragon Clasp, Absent Amulet">
				<Gem corruptLevel="0" corrupted="false" count="1" enableGlobal1="true" enableGlobal2="true" enabled="true" gemId="Metadata/Items/Gems/SkillGemCastOnCritical" level="20" nameSpec="Cast on Critical" quality="0" skillId="MetaCastOnCritPlayer" statSetIndex="nil" statSetIndexCalcs="nil" variantId="CastOnCriticalStrike"/>
			</Skill>
		</SkillSet>
	</Skills>
	<Tree activeSpec="1">
		<Spec ascendClassId="1" ascendancyInternalId="Sorceress1" classId="7" classInternalId="7" masteryEffects="" nodes="517,722,1433,1506,1841,2254,2335,2582,3025,3170,3251,3431,4059,5305,7338,7960,8616,8908,9405,9642,10382,11248,11679,11825,11838,12253,12488,12882,13711,13738,13823,14231,14262,14267,14446,14666,15408,15625,15775,15782,15885,17602,17672,17711,18897,19044,21568,21984,22811,24165,24287,24656,24786,25304,25557,25618,26034,26135,26196,27705,29148,30346,30562,30657,30808,31238,31692,31765,32763,33292,34006,34015,34324,34840,35896,36623,37593,38463,38578,38732,39037,40313,40399,40453,40721,40783,41017,41394,42339,42522,42805,43082,43281,43303,43453,43633,44484,44776,44871,44872,45319,45702,46124,46197,46628,46819,46882,47359,47976,48116,48552,48773,49189,49512,50498,51741,51892,51934,53185,54152,54447,54984,55668,55938,56838,57710,57821,57928,58363,59387,59538,59720,59799,60735,60974,61056,61403,61419,61834,63009,64050,64427,64990,65161,65413" secondaryAscendClassId="nil" treeVersion="0_5">
			<URL>
				https://www.pathofexile.com/passive-skill-tree/AAAABgcBkQIFAtIFmQXiBzEIzgkfChYL0QxiDLMNZw_bFLkcqh8YIagizCS9JaoojivwLZ8uMS4-L90wyDJSNY81qjX_N5c3tje7OG45SjwwPQk9nz2mPg1EwkUIRS9J0UpkVEBV4FkbXmVe32BQYNJi2GPVZBJlsmYXZkJmVGw5cdx2indid8F4WHoGe8x8FX_7ggyE1oTfhhSIGIw4jw-S2ZY_lrKXTJh9nXmdz54Fn0-gOaGypWOmGqc1qEqpEaknqb2qca3EruivR69IsQeyhrQstHW2JLbjtyK4_7tou_S9qL6FwCXBaMVCyh3KtMrez8HTiNbI2XTagt4G4W7h3eJI4_vn--iS6Ujpl-0_7i7ugO_b7-vxivLI9iH6Mvur_d7-if-FAAA=
			</URL>
			<WeaponSet1 nodes="7338,17602,19044,31692,45702,46124,46197,51892,59387,59799,64427"/>
			<WeaponSet2 nodes="3431,5305,12253,14262,17711,24656,41017,43082,43453,54152,64050"/>
			<Sockets>
				<Socket itemId="9" nodeId="7960"/>
				<Socket itemId="3" nodeId="21984"/>
				<Socket itemId="4" nodeId="26178"/>
				<Socket itemId="6" nodeId="26196"/>
				<Socket itemId="5" nodeId="32763"/>
				<Socket itemId="8" nodeId="46882"/>
				<Socket itemId="10" nodeId="60735"/>
				<Socket itemId="7" nodeId="61419"/>
				<Socket itemId="1" nodeId="61834"/>
				<Socket itemId="2" nodeId="62152"/>
			</Sockets>
			<Overrides>
				<AttributeOverride dexNodes="722,4059,10382,11679,14267,15775,15885,25557,29148,30808,34840,48773,49512,55668" intNodes="1433,2582,3025,8616,11248,11825,12253,14262,15782,17672,21568,24165,24287,24786,27705,30657,34015,38463,38732,39037,40783,41017,44872,46628,46819,48116,54984,57710" strNodes="3251,14446,31238,31765,35896,47976,48552,51741,57821,59538,61403"/>
			</Overrides>
		</Spec>
	</Tree>
	<TreeView searchStr="" showStatDifferences="true" zoomLevel="3" zoomX="0" zoomY="0"/>
</PathOfBuilding2>
`;

  global.PoB2SampleBuild = {
    xml: SAMPLE_XML,
    xmlUpgraded: SAMPLE_XML_UPGRADED,
    getShareCode() {
      if (global.PoB2Decoder) {
        return global.PoB2Decoder.encodePobCode(SAMPLE_XML);
      }
      return SAMPLE_XML;
    },
    getUpgradedShareCode() {
      if (global.PoB2Decoder) {
        return global.PoB2Decoder.encodePobCode(SAMPLE_XML_UPGRADED);
      }
      return SAMPLE_XML_UPGRADED;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
