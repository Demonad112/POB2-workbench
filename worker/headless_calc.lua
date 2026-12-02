-- PoB2 Build Studio — Headless LuaJIT Calculation Driver
-- Executed with cwd = /opt/PathOfBuilding-PoE2/src
-- Reads POB2_XML_PATH and optional POB2_WHAT_IF_PATH, runs HeadlessWrapper.lua,
-- and prints JSON after __POB2_JSON_START__ marker.

-- Include PathOfBuilding-PoE2's runtime/lua directory (xml.lua, base64.lua, sha1, etc.)
package.path = "./?.lua;./?/init.lua;../runtime/lua/?.lua;../runtime/lua/?/init.lua;" .. package.path

-- Fallback pure-Lua shim if native lua-utf8 C module is not installed
if not pcall(require, "lua-utf8") then
  package.preload["lua-utf8"] = function()
    return {
      reverse = string.reverse,
      gsub = string.gsub,
      find = string.find,
      sub = string.sub,
      len = string.len,
      lower = string.lower,
      upper = string.upper,
      byte = string.byte,
      char = string.char,
      match = string.match,
      gmatch = string.gmatch,
    }
  end
end

local xmlPath = os.getenv("POB2_XML_PATH")
local whatIfPath = os.getenv("POB2_WHAT_IF_PATH")

local function readFile(path)
  if not path or path == "" then return "" end
  local f = io.open(path, "r")
  if not f then return "" end
  local content = f:read("*a")
  f:close()
  return content or ""
end

local function jsonEscape(s)
  return tostring(s or "")
    :gsub("\\", "\\\\")
    :gsub('"', '\\"')
    :gsub("\n", "\\n")
    :gsub("\r", "\\r")
    :gsub("\t", "\\t")
end

local function numOrZero(v)
  local n = tonumber(v)
  if not n or n ~= n or n == math.huge or n == -math.huge then return 0 end
  return n
end

-- Load PoB2 HeadlessWrapper
dofile("HeadlessWrapper.lua")

local xmlText = readFile(xmlPath)
loadBuildFromXML(xmlText, "StudioBuild")

local out = build.calcsTab.mainOutput or {}
local baseCombined = numOrZero(out.CombinedDPS or out.TotalDPS)
local baseEhp = numOrZero(out.TotalEHP)

-- Collect per-skill --groups TotalDPS vs CombinedDPS + showAverage
local groupsJson = {}
local socketGroups = build.skillsTab.socketGroupList or {}
for idx, sg in ipairs(socketGroups) do
  if sg.enabled and sg.displaySkillList and #sg.displaySkillList > 0 then
    local active = sg.displaySkillList[1]
    local calcFunc = build.calcsTab:GetMiscCalculator()
    local gOut = calcFunc({ mainSocketGroup = idx }) or {}
    local showAvg = (active.activeEffect and active.activeEffect.grantedEffect and active.activeEffect.grantedEffect.statSet and active.activeEffect.grantedEffect.statSet.showAverage) or false
    local skillName = (active.activeEffect and active.activeEffect.grantedEffect and active.activeEffect.grantedEffect.name) or sg.label or ("Group " .. idx)
    table.insert(groupsJson, string.format(
      '{"group":%d,"skill":"%s","total_dps":%.2f,"combined_dps":%.2f,"average_damage":%.2f,"speed":%.3f,"show_average":%s}',
      idx,
      jsonEscape(skillName),
      numOrZero(gOut.TotalDPS),
      numOrZero(gOut.CombinedDPS or gOut.TotalDPS),
      numOrZero(gOut.AverageDamage),
      numOrZero(gOut.Speed),
      showAvg and "true" or "false"
    ))
  end
end

-- Optional What-If custom modifier simulation
local whatIfResults = {}
local whatIfRaw = readFile(whatIfPath)
if whatIfRaw ~= "" then
  for line in whatIfRaw:gmatch("[^\r\n]+") do
    local modLine = line:match("^%s*(.-)%s*$")
    if modLine ~= "" then
      local prevCustom = build.configTab.input.customMods or ""
      build.configTab.input.customMods = prevCustom .. "\n" .. modLine
      build.configTab:BuildModList()
      build.buildFlag = true
      runCallback("OnFrame")
      local wOut = build.calcsTab.mainOutput or {}
      local newDps = numOrZero(wOut.CombinedDPS or wOut.TotalDPS)
      local newEhp = numOrZero(wOut.TotalEHP)
      local dpsPct = baseCombined > 0 and ((newDps - baseCombined) / baseCombined * 100) or 0
      local ehpPct = baseEhp > 0 and ((newEhp - baseEhp) / baseEhp * 100) or 0
      table.insert(whatIfResults, string.format(
        '{"label":"%s","new_dps":%.2f,"new_ehp":%.2f,"dps_delta_pct":%.2f,"ehp_delta_pct":%.2f}',
        jsonEscape(modLine), newDps, newEhp, dpsPct, ehpPct
      ))
      build.configTab.input.customMods = prevCustom
      build.configTab:BuildModList()
      build.buildFlag = true
      runCallback("OnFrame")
    end
  end
end

local defencesJson = string.format(
  '{"TotalEHP":%.2f,"Life":%.2f,"EnergyShield":%.2f,"PhysicalMaximumHitTaken":%.2f,"FireMaximumHitTaken":%.2f,"ColdMaximumHitTaken":%.2f,"LightningMaximumHitTaken":%.2f,"ChaosMaximumHitTaken":%.2f}',
  numOrZero(out.TotalEHP),
  numOrZero(out.Life),
  numOrZero(out.EnergyShield),
  numOrZero(out.PhysicalMaximumHitTaken),
  numOrZero(out.FireMaximumHitTaken),
  numOrZero(out.ColdMaximumHitTaken),
  numOrZero(out.LightningMaximumHitTaken),
  numOrZero(out.ChaosMaximumHitTaken)
)

print("__POB2_JSON_START__")
print(string.format(
  '{"groups":[%s],"defences_live":%s,"what_if_results":[%s]}',
  table.concat(groupsJson, ","),
  defencesJson,
  table.concat(whatIfResults, ",")
))
