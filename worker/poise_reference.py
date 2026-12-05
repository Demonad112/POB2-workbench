"""PoB2 reference numbers for the poise-buildup invariants in test_workbench.py (PoB2 pin 5b1fd93).

Copied verbatim from PoB's own data so the tests compute thresholds from PoB's numbers, not from a reference build.
If a pin bump changes either table, the stun invariants fail loudly and this file is re-copied from the new pin.
"""

# data.monsterPoiseThresholdTable, src/Data/Misc.lua:14. Index i is enemy level i + 1.
MONSTER_POISE_THRESHOLD = (
    30, 40, 48, 57, 67, 79, 93, 106, 122, 142,
    165, 192, 220, 254, 290, 344, 390, 437, 488, 542,
    599, 659, 724, 791, 862, 937, 1015, 1097, 1183, 1273,
    1367, 1464, 1567, 1660, 1758, 1864, 1976, 2093, 2219, 2352,
    2494, 2644, 2804, 2971, 3150, 3369, 3598, 3846, 4109, 4387,
    4685, 5002, 5338, 5697, 6078, 6485, 6915, 7377, 7866, 8386,
    8940, 9528, 10153, 10819, 26703, 28651, 30662, 32890, 35192, 53405,
    57263, 61392, 65810, 70537, 106973, 114630, 122820, 131580, 140949, 213635,
    225270, 236905, 248540, 260175, 271810, 283445, 295080, 306715, 318350, 329985,
    341620, 353255, 364890, 376525, 388160, 399795, 411430, 423065, 434700, 446335,
)

# Enemy `PoiseThreshold` MORE mods per enemyIsBoss tier, src/Modules/ConfigOptions.lua:2024-2025 (Boss), 2066-2067
# (Pinnacle), 2107-2108 (Uber). They apply as a product of (1 + v / 100), floored with the table value
# (CalcOffence.lua:5570). Uber also adds enemy DamageTaken MORE -70 (ConfigOptions.lua:2088), which scales hit damage,
# so buildup, by 0.3 against Pinnacle.
TIER_POISE_MORE = {
    "None": (),
    "Boss": (500, 213),
    "Pinnacle": (500, 838),
    "Uber": (500, 838),
}
UBER_DAMAGE_TAKEN_MORE = -70


def poise_threshold(level, tier):
    """floor(table[level] * product(1 + v / 100)), the enemy_poise value for a build with no other threshold mods."""
    product = 1.0
    for value in TIER_POISE_MORE[tier]:
        product *= 1 + value / 100
    return int(MONSTER_POISE_THRESHOLD[level - 1] * product)
