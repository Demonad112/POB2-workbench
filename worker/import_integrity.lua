-- Import integrity: after PoB loads a build, compare what the build's XML asks for with what PoB resolved, and say what
-- was lost in plain words. One source for every engine: worker/headless_calc.lua and worker/workbench.lua dofile it, and
-- js/pob2-wasm-worker.js fetches this file and runs it in the WASM Lua state. Plain Lua 5.1/5.2 (LuaJIT and WASM Lua 5.2).
--
-- Every check compares the XML with PoB's own loaded state at the pin; none knows any build. Codes:
--   nodes_dropped         active <Spec nodes> ids that PoB did not allocate (unknown id, or a node PoB refused)
--   items_unresolved      active <ItemSet> slots that point at an item PoB could not load (unknown base) or a slot it lacks
--   granted_and_socketed  a skill an item or passive grants (its own group) that is also socketed as a gem in another
--                         group: PoB calculates both groups (on real builds this shows up as negative unreserved Spirit)
--   spirit_over_reserved  PoB's own SpiritUnreserved below 0 (BuildDisplayStats.lua warns "unreserved Spirit is negative")
--   main_group_mismatch   the XML's mainSocketGroup is not the group PoB calculates as the main skill
local M = {}

-- XML <Skill> groups in load order, recorded on the SkillsTab class after every Load. autoconfig_engine.lua installs the
-- same hook under the same field; whichever runs first installs it, so a Lua state never wraps Load twice.
function M.install()
  local skills = common and common.classes and common.classes.SkillsTab
  if skills and not skills.__pob2XmlCapture then
    local load = skills.Load
    skills.__pob2XmlGroups = {}
    skills.Load = function(self, ...)
      local result = load(self, ...)
      local list = {}
      for i, sg in ipairs(self.socketGroupList or {}) do list[i] = sg end
      skills.__pob2XmlGroups = list
      return result
    end
    skills.__pob2XmlCapture = true
  end
end

local function children(node, elem)
  local list = {}
  for _, child in ipairs(node or {}) do
    if type(child) == "table" and child.elem == elem then list[#list + 1] = child end
  end
  return list
end

local function first(node, elem)
  return children(node, elem)[1]
end

-- The child PoB treats as active: the one whose id attribute matches, else the first (PoB's own fallback).
local function active(node, elem, activeId)
  local list = children(node, elem)
  for _, child in ipairs(list) do
    if activeId and child.attrib.id == activeId then return child end
  end
  return list[1]
end

local function add(warnings, code, count, message, detail)
  warnings[#warnings + 1] = { code = code, count = count, message = message, detail = detail }
end

local function nodesDropped(root, warnings)
  local tree = first(root, "Tree")
  if not tree or not (build.spec and build.spec.allocNodes) then return end
  local specs = children(tree, "Spec")
  -- TreeTab.lua:519/543: activeSpec, clamped to the number of specs.
  local spec = specs[math.min(tonumber(tree.attrib.activeSpec) or 1, #specs)] or specs[1]
  if not spec or not spec.attrib.nodes then return end
  local raw, missing = 0, {}
  for id in spec.attrib.nodes:gmatch("%d+") do
    raw = raw + 1
    if not build.spec.allocNodes[tonumber(id)] then missing[#missing + 1] = id end
  end
  -- Only a loss counts: PoB adding nodes (class start, ascendancy start) is benign.
  if #missing > 0 then
    add(warnings, "nodes_dropped", #missing,
      string.format("%d of %d passive points in this build did not load in PoB, so the tree here is missing them.", #missing, raw),
      table.concat(missing, ",", 1, math.min(#missing, 20)))
  end
end

local function itemsUnresolved(root, warnings)
  local items = first(root, "Items")
  local tab = build.itemsTab
  if not items or not tab then return end
  local set = active(items, "ItemSet", items.attrib.activeItemSet)
  local slots = set and children(set, "Slot") or children(items, "Slot")
  local lost = {}
  for _, slot in ipairs(slots) do
    local id = tonumber(slot.attrib.itemId) or 0
    if id > 0 and (not tab.slots[slot.attrib.name or ""] or not tab.items[id]) then
      lost[#lost + 1] = slot.attrib.name or "?"
    end
  end
  if #lost > 0 then
    add(warnings, "items_unresolved", #lost,
      string.format("PoB could not load the item in %d slot%s (%s), so those slots are empty here.",
        #lost, #lost == 1 and "" or "s", table.concat(lost, ", ")),
      table.concat(lost, ","))
  end
end

local function skillIdOf(gem)
  return gem and (gem.skillId or (gem.gemData and gem.gemData.grantedEffectId))
end

local function isSupport(gem)
  return gem and gem.gemData and gem.gemData.grantedEffect and gem.gemData.grantedEffect.support
end

local function grantedAndSocketed(warnings)
  local socketed, both = {}, {}
  local list = build.skillsTab and build.skillsTab.socketGroupList or {}
  for _, group in ipairs(list) do
    if not group.source and group.enabled ~= false then
      for _, gem in ipairs(group.gemList or {}) do
        local id = skillIdOf(gem)
        if id and not isSupport(gem) and gem.enabled ~= false then socketed[id] = gem.nameSpec or id end
      end
    end
  end
  for _, group in ipairs(list) do
    -- CalcSetup.lua (:1948) marks a granted group with sourceItem or sourceNode; "Default Attack" has neither.
    if (group.sourceItem or group.sourceNode) and group.enabled ~= false then
      local id = skillIdOf(group.gemList and group.gemList[1])
      if id and socketed[id] then both[#both + 1] = socketed[id] end
    end
  end
  if #both > 0 then
    add(warnings, "granted_and_socketed", #both,
      string.format("%s is granted by an item or passive and also socketed as a gem; PoB counts both.", table.concat(both, ", ")),
      table.concat(both, ","))
  end
end

local function spiritOverReserved(warnings)
  local out = build.calcsTab and build.calcsTab.mainOutput
  local unreserved = out and tonumber(out.SpiritUnreserved)
  if unreserved and unreserved < 0 then
    add(warnings, "spirit_over_reserved", 1,
      string.format("Spirit is over-reserved by %d, so in game a Spirit skill would not stay active.", math.ceil(-unreserved)),
      tostring(unreserved))
  end
end

local function mainGroupMismatch(root, warnings, captured)
  local declared = first(root, "Build")
  -- Build.lua:1145 reads mainSkillIndex first, then mainSocketGroup.
  local wanted = declared and (tonumber(declared.attrib.mainSkillIndex) or tonumber(declared.attrib.mainSocketGroup))
  if not wanted or #captured == 0 then return end
  local group, live = captured[wanted], nil
  for i, g in ipairs(build.skillsTab.socketGroupList or {}) do
    if group and g == group then live = i; break end
  end
  if live ~= build.mainSocketGroup then
    local main = build.skillsTab.socketGroupList[build.mainSocketGroup]
    local skill = main and main.displaySkillList and main.displaySkillList[1]
    local name = skill and skill.activeEffect and skill.activeEffect.grantedEffect and skill.activeEffect.grantedEffect.name
    add(warnings, "main_group_mismatch", 1,
      string.format("The build's main skill (group %d) is not what PoB calculates%s.", wanted,
        name and (": numbers here are for " .. name) or ""),
      tostring(wanted))
  end
end

-- Returns a list of { code, count, message, detail }; empty when everything the XML asked for loaded.
-- groups: the socket groups in XML order right after load (default: the list M.install records).
function M.check(xmlText, groups)
  local warnings = {}
  local parsed = xmlText and common.xml.ParseXML(xmlText)
  local root = parsed and parsed[1]
  if not root or not build then return warnings end
  nodesDropped(root, warnings)
  itemsUnresolved(root, warnings)
  grantedAndSocketed(warnings)
  spiritOverReserved(warnings)
  local skills = common.classes.SkillsTab
  mainGroupMismatch(root, warnings, groups or (skills and skills.__pob2XmlGroups) or {})
  return warnings
end

return M
