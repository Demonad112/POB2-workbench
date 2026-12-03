-- PoB2 Build Studio — Persistent Warm Headless LuaJIT Calculation Daemon
-- Executed with cwd = /opt/PathOfBuilding-PoE2/src
-- Boots HeadlessWrapper.lua ONCE at startup, prints __POB2_READY__, then reads
-- "<xml_path>\t<what_if_path>" lines from stdin and writes "__POB2_RESULT__<json>" per request.

package.path = "./?.lua;./?/init.lua;../runtime/lua/?.lua;../runtime/lua/?/init.lua;" .. package.path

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

-- Boot PathOfBuilding-PoE2 HeadlessWrapper ONCE
local gc = collectgarbage
collectgarbage = function(action, value)
  if action == "setpause" then return gc(action, math.min(value, 130)) end
  return gc(action, value)
end
gc("setpause", 130)
gc("setstepmul", 250)
dofile("HeadlessWrapper.lua")
collectgarbage = gc
assert(build, "Headless PoB did not initialize")
local zlib = require("zlib")
function Inflate(bytes)
  return (zlib.inflate()(bytes))
end
function Deflate(bytes)
  return (zlib.deflate()(bytes, "finish"))
end
table.unpack = table.unpack or unpack

local requestPath = os.getenv("POB2_REQUEST_PATH")
if requestPath and requestPath ~= "" then
  local here = debug.getinfo(1, "S").source:sub(2):match("^(.*)/") or "."
  local workbench = dofile(here .. "/workbench.lua")
  local request = assert(require("dkjson").decode(readFile(requestPath)))
  local result = workbench.run(request)
  result.pob_version = launch.versionNumber
  print("__POB2_JSON_START__")
  print(workbench.encode(result))
  return
end

local function evaluateBuild(xmlPath, whatIfPath)
  local xmlText = readFile(xmlPath)
  loadBuildFromXML(xmlText, "StudioBuild")

  local out = build.calcsTab.mainOutput or {}
  local baseCombined = numOrZero(out.CombinedDPS or out.TotalDPS)
  local baseEhp = numOrZero(out.TotalEHP)

  local groupsJson = {}
  local socketGroups = build.skillsTab.socketGroupList or {}
  for idx, sg in ipairs(os.getenv("POB2_INCLUDE_GROUPS") == "false" and {} or socketGroups) do
    if sg.enabled and sg.displaySkillList and #sg.displaySkillList > 0 then
      local active = sg.displaySkillList[1]
      local previous = build.mainSocketGroup
      build.mainSocketGroup = idx
      wipeGlobalCache()
      local calcs = build.calcsTab.calcs
      local env = calcs.initEnv(build, "MAIN")
      calcs.perform(env)
      local gOut = env.player.output
      build.mainSocketGroup = previous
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

  return string.format(
    '{"groups":[%s],"defences_live":%s,"what_if_results":[%s]}',
    table.concat(groupsJson, ","),
    defencesJson,
    table.concat(whatIfResults, ",")
  )
end

-- Support both persistent daemon mode (--daemon) and one-shot env mode
if arg and arg[1] == "--daemon" then
  io.stdout:setvbuf("line")
  io.write("__POB2_READY__\n")
  io.flush()
  for reqLine in io.lines() do
    local xmlPath, whatIfPath = reqLine:match("^([^\t]*)\t?(.*)$")
    local ok, res = pcall(evaluateBuild, xmlPath, whatIfPath)
    if ok then
      io.write("__POB2_RESULT__" .. res .. "\n")
    else
      io.write('__POB2_ERROR__' .. jsonEscape(res) .. "\n")
    end
    io.flush()
    collectgarbage("collect")
  end
else
  local res = evaluateBuild(os.getenv("POB2_XML_PATH"), os.getenv("POB2_WHAT_IF_PATH"))
  print("__POB2_JSON_START__")
  print(res)
end
