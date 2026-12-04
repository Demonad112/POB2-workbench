-- Native LuaJIT adapter for Disco analysis modules. One process per request.
local json = require("dkjson")
local dir = debug.getinfo(1, "S").source:sub(2):match("^(.*)/")
local M = {}
function M.object(t) return setmetatable(t or {}, {__jsontype="object"}) end
function M.array(t) return setmetatable(t or {}, {__jsontype="array"}) end
function M.strip(s) return tostring(s):gsub("%^x%x%x%x%x%x%x",""):gsub("%^%d","") end
function M.init() end
function M.load(xml)
  launch.promptMsg = nil
  local ok, err = pcall(function()
    loadBuildFromXML(xml, "StudioBuild")
    runCallback("OnFrame")
  end)
  if not ok then return M.strip(err) end
  if launch.promptMsg then return M.strip(launch.promptMsg) end
end
table.unpack = table.unpack or unpack
local auto = dofile(dir .. "/autoconfig.lua")
local groups = dofile(dir .. "/groups_lib.lua")
local function sanitize(v, seen)
  if type(v) == "number" then
    if v ~= v then return "nan" elseif v == math.huge then return "inf" elseif v == -math.huge then return "-inf" end
  elseif type(v) == "table" then
    if seen[v] then return nil end
    seen[v] = true
    local t = setmetatable({}, getmetatable(v))
    for k,x in pairs(v) do t[k] = sanitize(x, seen) end
    seen[v] = nil
    return t
  end
  return v
end
function M.run(xml, opts)
  local baseline, stats, full, info, measured, groupList, mainSkill
  local plain = M.load
  M.load = function(x)
    local err = plain(x)
    if err then return err end
    local out = build.calcsTab.mainOutput
    baseline = out.FullDPS or 0
    auto.explicit = {}
    for tag in x:gmatch("<Input%s[^>]*>") do
      local key = tag:match('name="([^"]+)"')
      if key then auto.explicit[key] = true end
    end
    local ct = build.configTab
    for k,v in pairs(opts.overrides or {}) do
      if not ct.varControls[k] then error("Unknown configuration key: " .. k) end
      local old = ct.input[k]
      local def = ct:GetDefaultState(k, type(old))
      if def ~= nil and type(v) ~= type(def) then error("Invalid value type for " .. k) end
    end
    if opts.auto_config or opts.catalog or next(opts.overrides or {}) then
      info = auto.run(M, opts.auto_config, opts.overrides, {catalog=opts.catalog, trials=opts.trials, deltas=opts.auto_config=="suggest"})
      if info.error then error(info.error) end
    end
    if opts.full_dps ~= "export" then
      local wanted = {}
      for _,i in ipairs(opts.full_dps_groups or {}) do wanted[i] = true end
      for i,g in ipairs(build.skillsTab.socketGroupList or {}) do
        g.includeInFullDPS = g.enabled ~= false and (opts.full_dps == "all" or wanted[i] == true)
      end
      build.modFlag = true
      build.buildFlag = true
      runCallback("OnFrame")
      if launch.promptMsg then error(M.strip(launch.promptMsg)) end
    end
    if #(opts.measure or {}) > 0 then measured = auto.measure(M, opts.measure) end
  end
  local function snapshot(err)
    if err then error(err) end
    local out = build.calcsTab.mainOutput
    stats = M.object()
    for k,v in pairs(out) do
      if type(k)=="string" and (type(v)=="number" or type(v)=="boolean" or type(v)=="string") then stats[k]=v end
    end
    full = {mode=opts.full_dps, exportedTotal=baseline,total=out.FullDPS or 0,skills=M.array()}
    for _,s in ipairs(out.SkillDPS or {}) do
      full.skills[#full.skills+1]={name=s.name,count=s.count or 1,dps=s.dps,value=(s.dps or 0)*(s.count or 1),skillPart=s.skillPart,source=s.source or s.trigger}
    end
    groupList=M.array()
    for i,g in ipairs(build.skillsTab.socketGroupList or {}) do
      groupList[#groupList+1]={index=i,label=g.label or (g.gemList and g.gemList[1] and g.gemList[1].nameSpec) or ("Group "..i),enabled=g.enabled~=false,included=g.includeInFullDPS==true}
    end
    local ms=build.calcsTab.mainEnv and build.calcsTab.mainEnv.player.mainSkill
    mainSkill={group=build.mainSocketGroup,skill=ms and ms.activeEffect and ms.activeEffect.grantedEffect.name}
  end
  -- Always restore M.load, even when a run errors: otherwise the next request in this
  -- daemon inherits this request's overrides and the wrapper chain keeps growing.
  local ok, result = pcall(function()
    if opts.include_groups then return groups.run(M,xml,snapshot) end
    snapshot(M.load(xml))
  end)
  M.load=plain
  if not ok then error(result, 0) end
  local rows=M.array()
  for _,row in ipairs(result and result.rows or {}) do
    row.total_dps=row.TotalDPS
    row.combined_dps=row.CombinedDPS or row.TotalDPS
    row.average_damage=row.AverageDamage
    row.speed=row.Speed
    rows[#rows+1]=row
  end
  return json.encode(sanitize({groups=rows,stats=stats,defences_live=stats,what_if_results=M.array(),autoConfig=info,fullDps=full,skillGroups=groupList,mainSkill=mainSkill,measured=measured,engine="native-luajit",schema_version=2},{}))
end
return M
