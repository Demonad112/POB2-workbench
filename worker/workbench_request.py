"""Validate the JSON contract before passing data to native PoB."""

import re

OPERATIONS = ("review", "scan", "support_options", "compare", "apply", "verify", "parity", "evidence", "export")
PROFILES = ("mapping", "boss")
BOOLEAN_OPTIONS = {
    "conditionCritRecently", "conditionKilledRecently", "conditionEnemyOnProfaneGround",
    "conditionUsedSkillRecently", "conditionAttackedRecently", "conditionCastSpellRecently", "conditionHitRecently",
    # "Burst window" presets (docs/plans/encounter-widening-decisions.md, W1). Both are PoB `check` options with no
    # defaultState/placeholder (ConfigOptions.lua:1708,1852), so ConfigTab.lua:723 makes their default false and
    # workbench.lua configure accepts true and false.
    "conditionEnemyHeavyStunned", "conditionEnemyShocked",
    # Sustained-boss audit (R4): imported checks the boss profile turns off and a user can turn back on
    # (ConfigOptions.lua:922,815,821,827; all `check` options, so their PoB default is false).
    "buffOnslaught", "usePowerCharges", "useFrenzyCharges", "useEnduranceCharges",
}
# List options with numeric values: resistancePenalty is Act 1 (0) to Endgame (-60), ConfigOptions.lua:113.
LIST_OPTIONS = {"resistancePenalty": (0, -10, -20, -30, -40, -50, -60)}
# Numeric enemy settings the Scenario presets use (docs/plans/scenario-presets.md). PoB's ConfigOptions types:
# enemyLevel is "count", the resists are "countAllowZero"; autoconfig_engine.validateOverrides re-checks them in Lua.
NUMERIC_OPTIONS = {
    "enemyLevel": (1, 85),  # PoB clamps at data.misc.MaxEnemyLevel = 85 (Data.lua:291, ConfigTab.lua:1161)
    "enemyFireResist": (-200, 100),
    "enemyColdResist": (-200, 100),
    "enemyLightningResist": (-200, 100),
    "enemyChaosResist": (-200, 100),
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def index(value, label):
    require(type(value) is int and 1 <= value <= 300, f"Invalid {label}.")


def overlay(values):
    require(isinstance(values, dict), "Configuration overrides must be an object.")
    for key, value in values.items():
        if key == "enemyIsBoss":
            require(value in ("None", "Boss", "Pinnacle", "Uber"), "Unknown enemy type.")
        elif key in LIST_OPTIONS:
            require(type(value) is int and value in LIST_OPTIONS[key], f"Invalid value for {key}.")
        elif key in NUMERIC_OPTIONS:
            low, high = NUMERIC_OPTIONS[key]
            require(type(value) in (int, float) and low <= value <= high, f"Invalid value for {key}.")
        else:
            require(key in BOOLEAN_OPTIONS and type(value) is bool, "Unsupported configuration override.")


def edit(candidate):
    require(isinstance(candidate, dict), "Each candidate must be an object.")
    if candidate.get("kind") == "support":
        index(candidate.get("group"), "skill group")
        index(candidate.get("position"), "support position")
        gem_id = candidate.get("id")
        require(isinstance(gem_id, str) and 0 < len(gem_id) <= 256, "Invalid support ID.")
    elif candidate.get("kind") == "gear":
        slot, raw, target = candidate.get("slot"), candidate.get("raw"), candidate.get("target", False)
        require(isinstance(slot, str) and 0 < len(slot) <= 60, "Invalid equipment slot.")
        require(type(target) is bool, "Invalid upgrade target.")
        require(target or (isinstance(raw, str) and 0 < len(raw) <= 12_000), "Invalid item tooltip.")
    else:
        raise ValueError("Unknown type of candidate.")


def validate(payload):
    require(isinstance(payload, dict), "Expected a JSON object.")
    xml = payload.get("xml")
    require(isinstance(xml, str) and re.search(r"<PathOfBuilding2(?:\s|>)", xml),
            "Expected decoded Path of Exile 2 build XML.")
    operation = payload.get("operation")
    require(operation in OPERATIONS, "Unknown Workbench operation.")
    scope = payload.get("scope", {})
    require(isinstance(scope, dict) and len(scope) <= 300, "Invalid Full DPS scope.")
    for key, value in scope.items():
        require(re.fullmatch(r"[1-9][0-9]{0,2}", key) and int(key) <= 300 and type(value) is bool,
                "Full DPS selections require a group ID and boolean value.")
    if operation == "review":
        manual = payload.get("manual", {})
        require(isinstance(manual, dict) and all(key in PROFILES for key in manual), "Unknown profile.")
        for values in manual.values():
            overlay(values)
    elif operation == "scan":
        overlay(payload.get("overlay", {}))
    elif operation == "support_options":
        index(payload.get("group"), "skill group")
        index(payload.get("position"), "support position")
    elif operation == "apply":
        edit(payload.get("edit"))
    elif operation == "compare":
        profiles, candidates = payload.get("profiles"), payload.get("candidates")
        require(isinstance(profiles, dict) and set(profiles) == set(PROFILES), "Both profiles are required.")
        for values in profiles.values():
            overlay(values)
        require(isinstance(candidates, list) and 1 <= len(candidates) <= 12, "Submit 1 to 12 swap candidates.")
        for candidate in candidates:
            edit(candidate)
        first = candidates[0]
        fields = ("kind", "slot", "group", "position")
        require(all(all(candidate.get(k) == first.get(k) for k in fields) for candidate in candidates),
                "Each comparison must use a single gear slot or support socket.")
    return payload
