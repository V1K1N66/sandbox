importScripts("../engine/compatibility.js", "../engine/steam-version.js", "../engine/game-identity.js");

const DEFAULTS = {
  profiles: [],
  activeProfileId: null,
  detectedGame: null,
  settings: { autoRefreshSteam: true, refreshIntervalHours: 24 },
  schemaVersion: 5,
  nexusApiKey: "",
  lastModCheck: null
};

function nexusPageIdentity(value){
  try{
    const u=new URL(value);
    if(u.origin!=="https://www.nexusmods.com")return null;
    const m=u.pathname.match(/^\/(?:games\/)?([^/]+)\/mods(?:\/(\d+)(?:\/|$))?(?:\/|$)/i)||u.pathname.match(/^\/games\/([^/]+)\/?$/i);
    if(!m)return null;
    return {domain:m[1].toLowerCase(),modId:m[2]||""};
  }catch{return null;}
}
function makeId() {
  return `game_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
function effectiveTarget(p) {
  return p.compatibilityTargetMode === "manual" && p.compatibilityTarget ? p.compatibilityTarget :
    (!p.latestGameVersionStale && p.latestGameVersion || "latest");
}
function currentRelease(p) {
  const r=p.versionDiscovery;
  return r && r.buildId===p.latestSteamBuild && r.appId===p.steamAppId && r.version===effectiveTarget(p) ? r : null;
}
function manualKeywordsActive(p) {
  return !p.keywordTarget || p.keywordTarget===effectiveTarget(p);
}
function autoKeywords(p) {
  const r=currentRelease(p);
  if(!r || (p.keywordMode==="manual" && p.keywordTarget===effectiveTarget(p)))return [];
  return r.autoKeywords || [];
}
function scopedKeywords(p) {
  return globalThis.MCACompatibility.aliasList([...(manualKeywordsActive(p)?p.updateAliases||[]:[]),...autoKeywords(p)]);
}
function checkContext(p){
  const release=currentRelease(p);
  return JSON.stringify([effectiveTarget(p),p.compatibilityTargetMode||"auto",p.latestSteamBuild||"",scopedKeywords(p).slice().sort(),release?.familyVersions||[],release?.autoKeywords||[]]);
}
function syncAutomaticTarget(p) {
  if(p.compatibilityTargetMode!=="manual"){
    p.compatibilityTarget=effectiveTarget(p)==="latest"?"":effectiveTarget(p);
    p.compatibilityTargetMode="auto";
    p.compatibilityTargetSource=p.compatibilityTarget?"Automatic · latest detected game version":"Automatic · latest (version unknown)";
  }
}
function migrateKeywords(p) {
  const out = {...p};
  out.updateAliases = globalThis.MCACompatibility.aliasList(p.updateAliases || []);
  out.keywordTarget = p.keywordTarget || (out.updateAliases.length ? effectiveTarget(out) : "");
  return out;
}
let migrationPromise = null;
async function ensureProfileMigration() {
  if (!migrationPromise) {
    migrationPromise = (async () => {
      const stored = await chrome.storage.local.get(null);
      const rawProfiles = stored.profiles;
      if (Array.isArray(rawProfiles)) {
        const normalized = rawProfiles.map((p) => migrateKeywords({
          ...p,
          name: globalThis.MCAGameIdentity.cleanName(p.name) || p.name,
          compatibilityTargetMode: p.compatibilityTargetMode === "manual" && p.compatibilityTarget ? "manual" : "auto",
          compatibilityTargetSource: p.compatibilityTargetSource || (p.compatibilityTarget ? "Preserved manual target" : "Automatic · latest detected version"),
          latestGameVersion: String(p.latestGameVersion || ""),
          latestGameVersionMode: p.latestGameVersionMode || (p.latestGameVersion ? "auto" : "auto"),
          latestGameVersionSource: p.latestGameVersionSource || "",
          installedBuildId: String(p.installedBuildId || ""),
          mods: Array.isArray(p.mods) ? p.mods : []
        }));
        if (stored.schemaVersion !== 5 || JSON.stringify(normalized) !== JSON.stringify(rawProfiles)) await chrome.storage.local.set({ profiles: normalized, schemaVersion: 5 });
        return;
      }
      const entries = rawProfiles && typeof rawProfiles === "object" ? Object.entries(rawProfiles) : [];
      const migrated = entries.map(([key, value]) => {
        const old = value && typeof value === "object" ? value : {};
        const profile = {
          ...old,
          id: String(old.id || key),
          name: globalThis.MCAGameIdentity.cleanName(old.name || old.domain || "Unknown game"),
          domain: String(old.domain || "").toLowerCase(),
          platform: old.platform || "Other",
          installedVersion: String(old.installedVersion || old.version || ""),
          compatibilityTarget: String(old.compatibilityTarget || ""),
          compatibilityTargetMode: old.compatibilityTarget ? (old.compatibilityTargetMode || "manual") : "auto",
          compatibilityTargetSource: old.compatibilityTarget ? "Preserved from previous profile" : "Not set",
          installedVersionStatus: (old.installedVersion || old.version) ? "manual" : "unknown",
          installedVersionSource: (old.installedVersion || old.version) ? "Preserved from previous profile" : "",
          installedVersionCheckedAt: "",
          installedBuildId: "",
          latestGameVersion: String(old.latestGameVersion || ""),
          latestGameVersionSource: String(old.latestGameVersionSource || "Preserved from previous profile"),
          latestGameVersionMode: old.latestGameVersion ? (old.latestGameVersionMode || "manual") : "auto",
          latestGameUpdateAt: String(old.latestGameUpdateAt || ""),
          latestGameUpdateSource: String(old.latestGameUpdateSource || ""),
          gameUpdateDate: String(old.gameUpdateDate || ""),
          steamAppId: String(old.steamAppId || ""),
          latestSteamBuild: String(old.latestSteamBuild || ""),
          steamStatus: old.steamStatus || "not_checked",
          mods: Array.isArray(old.mods) ? old.mods : [],
          createdAt: old.createdAt || new Date().toISOString()
        };
        delete profile.version;
        return migrateKeywords(profile);
      });
      await chrome.storage.local.set({ profiles: migrated, activeProfileId: stored.activeProfileId || migrated[0]?.id || null, schemaVersion: 5 });
    })().catch((error) => { migrationPromise = null; throw error; });
  }
  await migrationPromise;
}
async function getState() {
  await ensureProfileMigration();
  return await chrome.storage.local.get(DEFAULTS);
}
async function saveState(patch) {
  await chrome.storage.local.set(patch);
}
function publicProfile(profile) {
  return {
    id: profile.id, name: profile.name, domain: profile.domain,
    platform: profile.platform, installedVersion: profile.installedVersion || "",
    compatibilityTarget: profile.compatibilityTarget || "",
    compatibilityTargetMode: profile.compatibilityTargetMode || "auto",
    updateAliases: Array.isArray(profile.updateAliases) ? profile.updateAliases : [],
    keywordTarget: profile.keywordTarget || "",
    keywordMode: profile.keywordMode || "auto",
    activeKeywords: scopedKeywords(profile),
    autoUpdateKeywords: autoKeywords(profile),
    keywordSuggestions: (currentRelease(profile)?.suggestions || []).filter(k=>!scopedKeywords(profile).includes(k)),
    versionDiscovery: profile.versionDiscovery || null,
    versionDiscoveryStatus: profile.versionDiscoveryStatus || "",
    versionDiscoveryError: profile.versionDiscoveryError || "",
    versionDiscoveryCheckedAt: profile.versionDiscoveryCheckedAt || "",
    effectiveTarget: effectiveTarget(profile),
    checkContext:checkContext(profile),
    latestGameVersionStale: !!profile.latestGameVersionStale,
    steamAppId: profile.steamAppId || "",
    latestSteamBuild: profile.latestSteamBuild || "",
    steamLastChecked: profile.steamLastChecked || "",
    steamStatus: profile.steamStatus || "not_checked",
    steamError: profile.steamError || "",
    steamCandidates: profile.steamCandidates || [],
    steamAppIdSource: profile.steamAppIdSource || "",
    latestSteamBuildSource: profile.latestSteamBuildSource || "",
    latestGameVersion: profile.latestGameVersion || "",
    latestGameVersionSource: profile.latestGameVersionSource || "",
    latestGameVersionMode: profile.latestGameVersionMode || "auto",
    latestGameUpdateAt: profile.latestGameUpdateAt || "",
    latestGameUpdateSource: profile.latestGameUpdateSource || "",
    gameUpdateDate: profile.gameUpdateDate || "",
    installedVersionStatus: profile.installedVersionStatus || "unknown",
    installedBuildId: profile.installedBuildId || "",
    installedVersionSource: profile.installedVersionSource || "",
    installedVersionCheckedAt: profile.installedVersionCheckedAt || "",
    compatibilityTargetSource: profile.compatibilityTargetSource || (profile.compatibilityTargetMode === "manual" ? "Manual entry" : "Automatic · latest detected version"),
    modCount: (profile.mods || []).length,
    isActive: !!profile.isActive
  };
}
async function detectSteamApp(gameName,domain) {
  const identity=globalThis.MCAGameIdentity, items=new Map(), errors=[];
  let successful=0;
  for(const query of identity.queries(gameName,domain)){
    try{
      const url=`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(query)}&l=english&cc=US`;
      const response=await fetch(url,{signal:AbortSignal.timeout(15000)});
      if(!response.ok)throw new Error("Steam search HTTP "+response.status);
      const data=await response.json();
      if(!Array.isArray(data.items))throw new Error("Unexpected Steam search response");
      successful++;
      for(const item of data.items)items.set(String(item.id),item);
      // A confident exact search match is sufficient; fallback queries are
      // attempted only if the primary human-readable title did not resolve.
      const result=identity.choose(gameName,domain,[...items.values()]);
      if(result.match)return result;
    }catch(error){errors.push(error.message);}
  }
  if(!successful&&errors.length)throw new Error(errors.join(" · "));
  return identity.choose(gameName,domain,[...items.values()]);
}
async function getSteamPublicBuild(appId) {
  // api.steamcmd.net is a third-party data service, not an official Steam API.
  const url = `https://api.steamcmd.net/v1/info/${encodeURIComponent(appId)}`;
  const response = await fetch(url, {signal:AbortSignal.timeout(15000)});
  if (!response.ok) throw new Error(`Steam build lookup returned HTTP ${response.status}`);
  const json = await response.json();
  const app = json?.data?.[String(appId)] || json?.data?.[appId];
  const branches = app?.depots?.branches || {};
  const publicBranch = branches.public || {};
  const buildId = publicBranch.buildid ? String(publicBranch.buildid) : "";
  if (!buildId) throw new Error("The lookup did not return a public branch build ID.");
  const rawUpdated = Number(publicBranch.timeupdated || 0);
  const updatedAt = Number.isFinite(rawUpdated) && rawUpdated > 0
    ? new Date(rawUpdated * 1000).toISOString() : "";
  const branchDescription = String(publicBranch.description || "").trim();
  // Only adopt a human-readable version when Steam explicitly supplies a branch description
  // that looks like a version label. Never treat the numeric build ID as a game version.
  const versionMatch = branchDescription.match(/^(?:v(?:ersion)?\s*)?(\d+(?:\.\d+){1,5})(?:\s*(?:[-–:|]|\(|['"“]).*)?$/i);
  const gameVersion = versionMatch ? versionMatch[1] : "";
  return {
    buildId, branch: "public", updatedAt, gameVersion, appType:String(app?.common?.type||""),
    source: "api.steamcmd.net (third-party Steam metadata; public branch timeupdated)"
  };
}

async function discoverReleaseFromNews(appId,build,gameName) {
  const params=new URLSearchParams({appid:appId,count:"50",maxlength:"4500",feeds:"steam_community_announcements"});
  const errors=[];
  try{
    const response=await fetch("https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?"+params,{signal:AbortSignal.timeout(12000),cache:"no-store"});
    if(!response.ok)throw new Error("Steam News HTTP "+response.status);
    const data=await response.json();
    if(String(data?.appnews?.appid)!==String(appId)||!Array.isArray(data?.appnews?.newsitems))throw new Error("Unexpected Steam News response");
    // The feed was explicitly restricted in the request. Respect a different
    // explicit feed value, but accept an omitted name from this filtered API.
    const items=data.appnews.newsitems.map(x=>({...x,feedname:x.feedname||"steam_community_announcements"}));
    const result=globalThis.MCASteamVersion.resolveRelease(build,items,{appId,gameName});
    if(result)return {release:{...result,source:"Steam News API · developer announcement"},error:""};
  }catch(e){errors.push(e.message);}
  // Official Steam Store's public news-event transport as a best-effort
  // fallback. It is not a documented stable Web API.
  try{
    const query=new URLSearchParams({appid:appId,offset:"0",count:"30",l:"english"});
    const response=await fetch("https://store.steampowered.com/events/ajaxgetpartnereventspage/?"+query,{signal:AbortSignal.timeout(10000),cache:"no-store"});
    if(!response.ok)throw new Error("Steam Store news HTTP "+response.status);
    const items=globalThis.MCASteamVersion.storeEventsToNews(await response.json(),appId);
    const result=globalThis.MCASteamVersion.resolveRelease(build,items,{appId,gameName});
    if(result)return {release:{...result,source:"Steam Store news · developer announcement"},error:""};
  }catch(e){errors.push(e.message);}
  return {release:null,error:errors.join(" · ")};
}

function cleanApiText(html) {
  return String(html||"").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,"")
    .replace(/<\/?(?:br|p|div|li|h[1-6]|tr|blockquote)\b[^>]*>/gi,"\n").replace(/<[^>]*>/g," ")
    .replace(/&nbsp;|&#160;/gi," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'")
    .split(/\n+/).filter(line=>!/^\s*AI disclosure\s*$/i.test(line)&&!/AI Assisted tag requires significant evidence/i.test(line)).map(line=>line.trim()).filter(Boolean).join("\n");
}
async function getNexusModMetadata(apiKey, domain, modId) {
  const url = `https://api.nexusmods.com/v1/games/${encodeURIComponent(domain)}/mods/${encodeURIComponent(modId)}.json`;
  const response = await fetch(url, { headers: { apikey: apiKey, accept: "application/json" }, signal:AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Nexus API returned HTTP ${response.status}`);
  const data = await response.json();
  return {
    name: String(data.name || data.mod_name || ""),
    version: String(data.version || ""),
    updatedAt: data.updated_time ? new Date(data.updated_time * 1000).toISOString() : "",
    createdAt: data.created_time ? new Date(data.created_time * 1000).toISOString() : "",
    endorsementCount: Number.isFinite(Number(data.endorsement_count)) ? Number(data.endorsement_count) : null,
    summary: String(data.summary || "").slice(0, 4000),
    description: String(data.description || "").slice(0, 16000),
    category: String(data.category_name || data.category || ""),
    source: "Nexus Mods API v1"
  };
}


async function refreshSteam(profileId, requestedAppId) {
  const state = await getState();
  const profiles = [...state.profiles];
  const index = profiles.findIndex((p) => p.id === profileId);
  if (index < 0) throw new Error("Game profile not found.");
  const profile = { ...profiles[index] };
  if(String(profile.platform).toLowerCase()!=="steam") throw new Error("Steam refresh is available for Steam profiles only.");
  let appId = String(requestedAppId || profile.steamAppId || "").trim();
  if(appId&&!/^\d+$/.test(appId))throw new Error("Steam App ID must contain digits only.");
  let discovery = null;
  profile.name=globalThis.MCAGameIdentity.cleanName(profile.name)||profile.name;

  if (!appId) {
    discovery = await detectSteamApp(profile.name,profile.domain);
    if (!discovery.match) {
      profile.steamStatus = "needs_app_id";
      profile.steamCandidates = discovery.candidates;
      profile.steamError="";
      profile.steamLastChecked = new Date().toISOString();
      profiles[index] = profile;
      await saveState({ profiles });
      return { ok: true, profile: publicProfile(profile), discovery, message: "No confident Steam app match. Select a matching Steam candidate or enter the App ID manually." };
    }
    appId = discovery.match.appid;
    profile.name=discovery.match.name;
    profile.steamCandidates=[];
    profile.steamAppIdSource="Steam store name match";
  }

  if(profile.steamAppId && profile.steamAppId!==appId){
    // A corrected App ID invalidates all metadata from the old app.
    profile.latestSteamBuild="";profile.latestGameUpdateAt="";profile.versionDiscovery=null;
    profile.latestGameVersionStale=!!profile.latestGameVersion;
    if(profile.latestGameVersionMode!=="manual")profile.latestGameVersion="";
  }
  if(requestedAppId && String(requestedAppId)!==profile.steamAppId)profile.steamAppIdSource="Manual entry";
  profile.steamAppId = appId;
  profile.steamCandidates=[];
  let build;
  try {
    build = await getSteamPublicBuild(appId);
    if(discovery?.match && build.appType && !/^game$/i.test(build.appType)){
      profile.steamAppId="";profile.steamAppIdSource="";profile.steamCandidates=discovery.candidates;
      profile.steamStatus="needs_app_id";profile.steamLastChecked=new Date().toISOString();
      profile.steamError="The automatically matched Steam item is not a base game. Choose the correct App ID.";
      profiles[index]=profile;await saveState({profiles});
      return {ok:true,profile:publicProfile(profile),discovery,message:profile.steamError};
    }
    const buildChanged = !!profile.latestSteamBuild && profile.latestSteamBuild !== build.buildId;
    profile.latestSteamBuild = build.buildId;
    profile.latestSteamBuildBranch = build.branch;
    profile.latestSteamBuildSource = build.source;
    profile.latestGameUpdateAt = build.updatedAt || profile.latestGameUpdateAt || "";
    profile.latestGameUpdateSource = build.updatedAt ? build.source : (profile.latestGameUpdateSource || "");
    const previousRelease=profile.versionDiscovery;
    // Refresh release info even on an unchanged build if it was not identified
    // previously. Reuse a successful match only for the exact app/build.
    let found;
    if(previousRelease?.buildId===build.buildId && previousRelease.appId===appId &&
      previousRelease.source && previousRelease.version){
      found={release:previousRelease,error:""};
    }else{
      found=await discoverReleaseFromNews(appId,build,profile.name);
    }
    profile.versionDiscoveryCheckedAt=new Date().toISOString();
    profile.versionDiscoveryError=found.error||"";
    const note=found.release;
    // A branch-provided version is strongest. Don't import names from an
    // announcement with a conflicting explicit version, even if dates match.
    const agrees=!build.gameVersion||!note||build.gameVersion===note.version;
    const release=agrees?note:null;
    profile.versionDiscovery=release;
    profile.versionDiscoveryStatus=build.gameVersion?"branch_label":release?"release_matched":found.error?"news_unavailable":"no_matching_release";
    if(!agrees)profile.versionDiscoveryStatus="branch_news_conflict";
    const detectedVersion=build.gameVersion||release?.version||"";
    if(detectedVersion && profile.latestGameVersionMode!=="manual"){
      profile.latestGameVersion=detectedVersion;
      profile.latestGameVersionMode="auto";
      profile.latestGameVersionSource=build.gameVersion?"Steam public branch description":release.source;
      profile.latestGameVersionStale=false;
    }else if(detectedVersion && detectedVersion===profile.latestGameVersion){
      // The user-entered label is independently corroborated; keep manual mode.
      profile.latestGameVersionStale=false;
    }else if(buildChanged && profile.latestGameVersion){
      profile.latestGameVersionStale=true;
    }
    syncAutomaticTarget(profile);
    profile.steamLastChecked = new Date().toISOString();
    profile.steamStatus = "ok";
    profile.steamError = "";
  } catch (error) {
    profile.steamLastChecked = new Date().toISOString();
    profile.steamStatus = "failed";
    profile.steamError = error.message;
    profiles[index] = profile;
    await saveState({ profiles });
    throw error;
  }
  // Keep legacy installed fields untouched for backward compatibility; no installed-build comparisons.
  profiles[index] = profile;
  await saveState({ profiles });
  const detected=build.gameVersion||profile.versionDiscovery?.version;
  return {ok:true,profile:publicProfile(profile),discovery,message:detected?
    `Steam refreshed · ${detected}${profile.latestGameVersionMode==="manual" && detected!==profile.latestGameVersion?" detected; manual version retained":""}.`:
    "Steam refreshed · Version unknown."};
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create("mca-steam-refresh", {periodInMinutes:1440});
  chrome.alarms.create("mca-release-discovery", {delayInMinutes:1});
  getState().catch((error) => console.error("Profile initialization/migration failed:", error));
});

let operationQueue = Promise.resolve();
function enqueue(fn){const job=operationQueue.then(fn,fn);operationQueue=job.catch(()=>{});return job;}
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  enqueue(async () => {
    const state = await getState();
    switch (message?.type) {
      case "NEXUS_PAGE_DETECTED": {
        if (!sender.url || !sender.url.startsWith("https://www.nexusmods.com/")) return { ok: false };
        await saveState({ detectedGame: message.game });
        return { ok: true };
      }
      case "NEXUS_MOD_PAGE": {
        if (!sender.url || !sender.url.startsWith("https://www.nexusmods.com/")) return { ok: false };
        const profile = state.profiles.find((p) => p.domain === message.game?.domain);
        if (!profile) {
          await saveState({ detectedGame: message.game, lastModCheck: { url: message.mod?.url || sender.url, title: message.mod?.title || "Nexus mod", verdict: "unverified", reason: "Add this game as a profile to run a compatibility check.", checkedAt: new Date().toISOString(), profileName: "No profile", needsProfile: true, scanDetails:message.mod?.scanDetails||[], analysisVersion:"0.6.2" } });
          return { ok: true, needsProfile: true, scanDetails:message.mod?.scanDetails||[], profileName: "No profile", targetVersion: "", message: "Add this game as a profile to check this mod." };
        }
        let apiMetadata = null, apiMetadataError = "";
        if (state.nexusApiKey) { try { apiMetadata = await getNexusModMetadata(state.nexusApiKey, profile.domain, message.mod.nexusModId); } catch (error) { apiMetadataError = error.message; } }
        const target = effectiveTarget(profile);
        const release=currentRelease(profile);
        const analysis = globalThis.MCACompatibility.analyze({ ...message.mod, gameName: message.game?.name || profile.name || profile.domain, targetVersion: target, targetMode: profile.compatibilityTargetMode || "auto", updateAliases: scopedKeywords(profile), releaseFamilyVersions:release?.familyVersions||[], releaseUpdateKeywords:release?.autoKeywords||[], apiSummary: cleanApiText(apiMetadata?.summary), apiDescription: cleanApiText(apiMetadata?.description), apiModVersion: apiMetadata?.version });
        const effectiveTargetValue = target;
        const record = { checkContext:checkContext(profile), id: `${message.mod.nexusModId}_${Date.now()}`, nexusModId: String(message.mod.nexusModId), title: message.mod.title, url: message.mod.url, verdict: analysis.verdict, confidence: analysis.confidence, reason: analysis.reason, evidenceExcerpt: analysis.evidenceExcerpt || "", versionsMentioned: analysis.versionsMentioned, possibleVersionMismatches: analysis.possibleVersionMismatches || [], matchedEvidence: analysis.matchedEvidence || [], compatibilityDetails: analysis.compatibilityDetails || null, possibleUpdateNameCandidates: analysis.possibleUpdateNameCandidates || [], versionEvidence: analysis.versionEvidence || [], evidenceText: String(analysis.evidenceText||"").slice(0,3000), evidenceSources: analysis.evidenceSources, scanDetails:analysis.scanDetails||[], checkedAt: analysis.checkedAt, targetVersionAtCheck: effectiveTargetValue, analysisVersion:"0.6.2", nexusApiMetadata: apiMetadata?{...apiMetadata,description:undefined,summary:undefined}:null, nexusApiMetadataError: apiMetadataError };
        const mods = [...(profile.mods || [])]; const priorIndex = mods.findIndex((m) => m.nexusModId === record.nexusModId);
        if (priorIndex >= 0) mods[priorIndex] = { ...mods[priorIndex], ...record }; else mods.unshift(record);
        profile.mods = mods.slice(0, 500); const profiles = state.profiles.map((p) => p.id === profile.id ? profile : p);
        const lastModCheck = { ...record, profileName: profile.name, profileId: profile.id, targetVersion: effectiveTargetValue, targetMode: profile.compatibilityTargetMode || "auto" };
        await saveState({ profiles, lastModCheck, detectedGame: message.game });
        return { ok: true, analysis, profileName: profile.name, targetVersion: effectiveTargetValue === "latest" ? "Latest (version unknown)" : effectiveTargetValue, apiMetadata, apiMetadataError };
      }
      case "GET_DASHBOARD_STATUS": {
        let detectedGame=state.detectedGame, lastModCheck=state.lastModCheck||null;
        if(typeof message.pageUrl==="string"){
          const page=nexusPageIdentity(message.pageUrl);
          if(!page){detectedGame=null;lastModCheck=null;}
          else{
            const profile=state.profiles.find(p=>p.domain===page.domain);
            if(detectedGame?.domain!==page.domain)detectedGame={domain:page.domain,name:profile?.name||page.domain,url:message.pageUrl};
            const previous=nexusPageIdentity(lastModCheck?.url);
            if(!page.modId || previous?.domain!==page.domain || previous?.modId!==page.modId){
              const saved=profile?.mods?.find(m=>String(m.nexusModId)===page.modId);
              lastModCheck=saved?{...saved,profileName:profile.name,profileId:profile.id,targetVersion:saved.targetVersionAtCheck}:null;
            }
            if(lastModCheck && profile && (lastModCheck.needsProfile||lastModCheck.targetVersionAtCheck!==effectiveTarget(profile)||lastModCheck.checkContext!==checkContext(profile)))lastModCheck={...lastModCheck,needsRecheck:true};
            if(lastModCheck && !profile && !lastModCheck.needsProfile)lastModCheck=null;
          }
        }
        return {ok:true,profiles:state.profiles.map(publicProfile),activeProfileId:state.activeProfileId,detectedGame,settings:state.settings,lastModCheck,nexusApiConnected:!!state.nexusApiKey};
      }
      case "ADD_GAME_PROFILE": {
        const domain = String(message.profile?.domain || "").trim().toLowerCase();
        const name = globalThis.MCAGameIdentity.cleanName(message.profile?.name);
        if (!domain || !name) throw new Error("Game name and Nexus domain are required.");
        if (state.profiles.some((p) => p.domain === domain)) throw new Error("A profile for this Nexus game already exists.");
        const profile = {
          id: makeId(), name, domain,
          platform: message.profile.platform || "Steam",
          installedVersion: String(message.profile.installedVersion || "").trim(),
          compatibilityTarget: String(message.profile.compatibilityTarget || "").trim(),
          compatibilityTargetMode: message.profile.compatibilityTarget ? "manual" : "auto",
          compatibilityTargetSource: message.profile.compatibilityTarget ? "Manual entry" : "Automatic · latest detected version",
          updateAliases: globalThis.MCACompatibility.aliasList(message.profile.updateAliases || []),
          gameUpdateDate: String(message.profile.gameUpdateDate || "").trim(),
          installedVersionStatus: message.profile.installedVersion ? "manual" : "unknown",
          installedBuildId: "",
          installedVersionSource: message.profile.installedVersion ? "Manual entry" : "",
          installedVersionCheckedAt: "",
          latestGameVersion: "", latestGameVersionSource: "", latestGameVersionMode: "auto", latestGameUpdateAt: "", latestGameUpdateSource: "",
          steamAppId: String(message.profile.steamAppId || "").trim(),
          latestSteamBuild: "", steamStatus: "not_checked",
          mods: [], createdAt: new Date().toISOString()
        };
        profile.keywordTarget = profile.updateAliases.length ? effectiveTarget(profile) : "";
        const profiles = [...state.profiles, profile];
        await saveState({ profiles, activeProfileId: profile.id });
        return { ok: true, profile: publicProfile(profile) };
      }
      case "UPDATE_GAME_PROFILE": {
        const id = message.profile?.id;
        const existing = state.profiles.find((p) => p.id === id);
        if (!existing) throw new Error("Game profile not found.");
        const updated = { ...existing };
        if ("name" in message.profile) updated.name = String(message.profile.name).trim();
        if ("installedVersion" in message.profile) {
          updated.installedVersion = String(message.profile.installedVersion).trim();
          updated.installedVersionStatus = updated.installedVersion ? "manual" : "unknown";
          updated.installedVersionSource = updated.installedVersion ? "Manual entry" : "";
          updated.installedVersionCheckedAt = updated.installedVersion ? new Date().toISOString() : "";
          updated.installedBuildId = "";
        }
        if ("compatibilityTarget" in message.profile) {
          updated.compatibilityTarget = String(message.profile.compatibilityTarget).trim();
          updated.compatibilityTargetMode = updated.compatibilityTarget ? "manual" : "auto";
          updated.compatibilityTargetSource = updated.compatibilityTarget ? "Manual entry" : "Automatic · latest detected version";
        }
        if(message.profile.useDetectedVersion===true){
          const r=updated.versionDiscovery;
          if(r?.buildId===updated.latestSteamBuild && r?.appId===updated.steamAppId && r.version){
            updated.latestGameVersion=r.version;
            updated.latestGameVersionMode="auto";
            updated.latestGameVersionSource=r.source;
            updated.latestGameVersionStale=false;
          }else{
            updated.latestGameVersion="";
            updated.latestGameVersionMode="auto";
            updated.latestGameVersionSource="Awaiting reliable game-version label";
            updated.latestGameVersionStale=false;
          }
        }
        if ("latestGameVersion" in message.profile) {
          updated.latestGameVersion = String(message.profile.latestGameVersion || "").trim();
          updated.latestGameVersionMode = updated.latestGameVersion ? "manual" : "auto";
          updated.latestGameVersionStale = false;
          updated.latestGameVersionSource = updated.latestGameVersion ? "Manual version label override" : "Awaiting reliable game-version label";
          if (updated.compatibilityTargetMode !== "manual") {
            updated.compatibilityTarget = updated.latestGameVersion;
            updated.compatibilityTargetMode = "auto";
            updated.compatibilityTargetSource = updated.latestGameVersion ? "Automatic · latest detected game version" : "Automatic · latest (version label not supplied)";
          }
        }
        if ("updateAliases" in message.profile) {
          updated.updateAliases = globalThis.MCACompatibility.aliasList(message.profile.updateAliases || []);
          updated.keywordTarget = effectiveTarget(updated);
          updated.keywordMode = "manual";
        }
        if ("gameUpdateDate" in message.profile) {
          const enteredDate = String(message.profile.gameUpdateDate || "").trim();
          const steamDate = updated.latestGameUpdateAt ? updated.latestGameUpdateAt.slice(0, 10) : "";
          updated.gameUpdateDate = enteredDate && enteredDate !== steamDate ? enteredDate : "";
          updated.gameUpdateDateSource = updated.gameUpdateDate ? "Manual date override" : (steamDate ? "Steam public branch metadata" : "Not available");
        }
        if ("installedVersionStatus" in message.profile) {
          updated.installedVersionStatus = String(message.profile.installedVersionStatus || "unknown");
          if (updated.installedVersionStatus === "up_to_date") {
            updated.installedBuildId = updated.latestSteamBuild || "";
            updated.installedVersion = updated.latestGameVersion || "";
            updated.installedVersionSource = updated.latestGameVersion ? "User confirmed · latest known game version" : "User confirmed · human-readable version unknown";
            updated.installedVersionCheckedAt = new Date().toISOString();
          }
        }
        if ("steamAppId" in message.profile) {
          const app=String(message.profile.steamAppId).trim();
          if(app&&!/^\d+$/.test(app))throw new Error("Steam App ID must contain digits only.");
          if(app!==updated.steamAppId){updated.steamAppIdSource=app?"Manual entry":"";updated.steamCandidates=[];updated.steamAppId=app;updated.latestSteamBuild="";updated.steamLastChecked="";updated.latestGameUpdateAt="";updated.steamStatus="not_checked";updated.versionDiscovery=null;updated.versionDiscoveryStatus="";updated.latestGameVersionStale=!!updated.latestGameVersion;if(updated.latestGameVersionMode!=="manual")updated.latestGameVersion="";}
        }
        syncAutomaticTarget(updated);
        const profiles = state.profiles.map((p) => p.id === id ? updated : p);
        await saveState({ profiles });
        return { ok: true, profile: publicProfile(updated) };
      }
      case "SET_ACTIVE_PROFILE": {
        if (!state.profiles.some((p) => p.id === message.profileId)) throw new Error("Game profile not found.");
        await saveState({ activeProfileId: message.profileId });
        return { ok: true };
      }
      case "DELETE_GAME_PROFILE": {
        const profiles = state.profiles.filter((p) => p.id !== message.profileId);
        const activeProfileId = state.activeProfileId === message.profileId ? (profiles[0]?.id || null) : state.activeProfileId;
        await saveState({ profiles, activeProfileId });
        return { ok: true };
      }
      case "SAVE_NEXUS_API_KEY": {
        const key = String(message.apiKey || "").trim();
        if (!key) throw new Error("Paste a Nexus Mods API key first.");
        await saveState({ nexusApiKey: key });
        return { ok: true, connected: true };
      }
      case "REMOVE_NEXUS_API_KEY": {
        await saveState({ nexusApiKey: "" });
        return { ok: true, connected: false };
      }
      case "TEST_NEXUS_API_KEY": {
        const key = String(message.apiKey || state.nexusApiKey || "").trim();
        if (!key) throw new Error("No API key is saved or entered.");
        const response = await fetch("https://api.nexusmods.com/v1/games.json", { headers: { apikey: key, accept: "application/json" } });
        if (!response.ok) throw new Error(`Nexus API returned HTTP ${response.status}. Check the key and Nexus API access.`);
        const games = await response.json();
        if (!Array.isArray(games)) throw new Error("Nexus API responded, but the response format was unexpected.");
        return { ok: true, connected: true, gameCount: games.length };
      }
      case "REFRESH_STEAM_VERSION":
        return await refreshSteam(message.profileId, message.appId);
      case "GET_PROFILE_DETAILS": {
        const profile = state.profiles.find((p) => p.id === message.profileId);
        if (!profile) throw new Error("Game profile not found.");
        return { ok: true, profile };
      }
      default:
        return { ok: false, error: "Unknown message type." };
    }
  }).then(sendResponse).catch((error) => sendResponse({ ok: false, error: error.message || String(error) }));
  return true;
});
chrome.runtime.onStartup.addListener(()=>{chrome.alarms.get("mca-steam-refresh").then(a=>{if(!a)chrome.alarms.create("mca-steam-refresh",{periodInMinutes:1440});});});
chrome.alarms.onAlarm.addListener(alarm=>{
  if(!["mca-steam-refresh","mca-release-discovery"].includes(alarm.name))return;
  enqueue(async()=>{
    const state=await getState();
    for(const p of state.profiles.filter(p=>String(p.platform).toLowerCase()==="steam" && (alarm.name==="mca-release-discovery" ? (!p.versionDiscoveryCheckedAt || !p.steamAppId) : (!p.steamLastChecked || Date.now()-Date.parse(p.steamLastChecked)>=23*3600000)))){
      try{await refreshSteam(p.id);}catch(error){console.warn("Steam background refresh failed",error.message);}
    }
  }).catch(error=>console.warn("Steam background refresh failed",error.message));
});
