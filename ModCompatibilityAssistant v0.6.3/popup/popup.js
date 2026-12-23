const $ = (id) => document.getElementById(id);
let state = { profiles: [], activeProfileId: null, detectedGame: null, lastModCheck: null };
let selectedProfile = null;
let initialFields = {}, initialTargetMode="auto", draftTargetMode="auto", draftUseDetected=false;
let suggestedKeywords=[], previousKeywords=[];
function currentProfile(){return state.profiles.find(p=>p.id===selectedProfile);}
function autoTargetValue(){
  const p=currentProfile();
  const edit=$("editLatestGameVersion").value.trim();
  if(draftUseDetected || edit!==initialFields.editLatestGameVersion)return edit;
  return p && !p.latestGameVersionStale ? p.latestGameVersion||"" : "";
}
function displayTargetMode(){
  const manual=draftTargetMode==="manual";
  $("targetModeBadge").textContent=manual?"Manual":"Automatic";
  $("targetModeBadge").classList.toggle("manual",manual);
  $("resetTarget").classList.toggle("hidden",!manual);
}
function resetTarget(){draftTargetMode="auto";$("editTargetVersion").value=autoTargetValue();displayTargetMode();}
function mergeKeywords(values){
  const result=[...new Set([...$("editUpdateAliases").value.split(/\n/).map(x=>x.trim()).filter(Boolean),...values])];
  $("editUpdateAliases").value=result.join("\n");
}

const editorIds = ["editLatestGameVersion","editTargetVersion","editUpdateAliases","editUpdateDate","editAppId"];
const formatDate = value => value ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(value)?value+"T12:00:00":value).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"}) : "Unknown";

let activeTab=null, recheckRunning=false;
async function readActiveTab(){
  try{activeTab=(await chrome.tabs.query({active:true,currentWindow:true}))[0]||null;}catch{activeTab=null;}
  $("recheckMod").disabled=!isModPage(activeTab?.url);
}
function isModPage(url){try{const u=new URL(url);return u.origin==="https://www.nexusmods.com" && /\/mods\/\d+(?:\/|$)/i.test(u.pathname);}catch{return false;}}
async function dashboard(){
  return send("GET_DASHBOARD_STATUS",activeTab?.url?{pageUrl:activeTab.url}:{});
}
async function recheckTab(showPanel=false){
  if(recheckRunning)return;
  await readActiveTab();
  if(!activeTab?.id||!isModPage(activeTab.url))return;
  recheckRunning=true;$("recheckMod").disabled=true;$("recheckStatus").textContent="Checking loaded page…";
  try{
    const result=await chrome.tabs.sendMessage(activeTab.id,{type:"MCA_RECHECK",showPanel});
    if(!result?.ok)throw new Error(result?.message||result?.error||"No response from mod page.");
    const updated=await dashboard();
    state.lastModCheck=updated.lastModCheck;state.detectedGame=updated.detectedGame;
    renderCurrentMod();renderDetected();
    for(const p of state.profiles){
      const fresh=updated.profiles?.find(x=>x.id===p.id);if(!fresh)continue;
      p.modCount=fresh.modCount;
      const count=[...($("profiles").querySelectorAll?.("[data-mod-count]")||[])].find(el=>el.dataset.modCount===p.id);
      if(count)count.textContent=`${p.platform} · ${p.modCount} tracked mod${p.modCount===1?"":"s"}`;
    }
    $("recheckStatus").textContent="Scan complete.";
  }catch(error){$("recheckStatus").textContent="Could not recheck. Refresh the Nexus page and try again. "+error.message;}
  finally{recheckRunning=false;$("recheckMod").disabled=!isModPage(activeTab?.url);}
}
async function send(type, extra = {}) {
  const result = await chrome.runtime.sendMessage({ type, ...extra });
  if (!result?.ok) throw new Error(result?.error || "The extension did not complete the request.");
  return result;
}
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}
function verdictLabel(v) {
  return ({
    confirmed_compatible:"Confirmed compatible",
    likely_compatible:"Likely compatible",
    unverified:"Unverified",
    potentially_incompatible:"Potentially incompatible",
    confirmed_incompatible:"Confirmed incompatible",
    check_failed:"Check failed"
  })[v] || "Unverified";
}
function renderCurrentMod() {
  const m = state.lastModCheck;
  if (!m) {
    $("currentModStatus").textContent="No result yet";
    $("currentModTitle").textContent=isModPage(activeTab?.url)?"No fresh result for this mod.":"Open an individual Nexus Mods page to check it.";
    $("currentModVerdict").textContent="—";
    $("currentModVerdict").className="verdict";
    for(const id of ["currentModReason","currentModMeta","currentModEvidence"])$(id).textContent="";
    $("currentModEvidence").classList.add("hidden");$("scanDetails").classList.add("hidden");return;
  }
  $("currentModTitle").textContent = `${m.title || "Nexus mod"} · ${m.profileName || "No game profile"}`;
  $("currentModVerdict").textContent = verdictLabel(m.verdict);
  $("currentModVerdict").className = `verdict ${m.verdict || "unverified"}`;
  $("currentModReason").textContent = m.reason || "No compatibility explanation available.";
  $("currentModMeta").textContent = `Target: ${m.targetVersion || m.targetVersionAtCheck || "Latest (automatic)"} · Checked: ${m.checkedAt ? new Date(m.checkedAt).toLocaleString() : "Unknown"}`;
  const modDetails = m.compatibilityDetails?.modCompatibility || {};
  const detailLines = [
    ["Dependencies",modDetails.dependencies],["Recommended/optional dependencies",modDetails.recommendedDependencies],
    ["Conflicts",modDetails.conflicts],["Multiplayer requirements",modDetails.multiplayer],
    ["Multiplayer features",modDetails.multiplayerFeatures],["Installation order",modDetails.installOrder],
    ["Optional file rules",modDetails.optionalFiles],["Known issues",modDetails.knownIssues]
  ].filter(([,items])=>items?.length).map(([label,items])=>label+": "+items.length);
  const candidates = (m.possibleUpdateNameCandidates || []).map(x => `Possible update-name candidate: ${x.phrase} (${x.source})`);
  $("currentModEvidence").textContent = [m.evidenceExcerpt || "No specific compatibility evidence was extracted.", ...candidates, ...detailLines].join("\n");
  $("currentModEvidence").classList.remove("hidden");
  const rows=m.scanDetails||[];
  $("scanDetails").classList.toggle("hidden",!rows.length);
  $("scanRows").innerHTML=rows.length?'<p class="muted">Loaded sections only. Open the relevant Nexus tab and recheck if needed.</p>'+rows.map(x=>`<div class="scan-row"><b>${esc(x.source)}</b><span>${x.chars?esc(x.chars.toLocaleString())+" chars"+(x.status==="summary only"?" · summary only":""):"Not captured"}</span></div>${x.chars?`<div class="evidence">${esc(x.preview||"")}</div>`:""}`).join(""):"";
  $("currentModStatus").textContent = m.needsRecheck || !m.needsProfile && m.analysisVersion !== "0.6.3" ? "Recheck needed" : m.needsProfile ? "Profile needed" : "Latest result";

}
function renderDetected() {
  const game = state.detectedGame;
  $("detectedGame").textContent = game ? `${game.name} · Nexus domain: ${game.domain}` : "Open a Nexus Mods game or mod page.";
  $("addDetected").disabled = !game || state.profiles.some((p) => p.domain === game.domain);
  $("addDetected").textContent = state.profiles.some((p) => p.domain === game?.domain) ? "Profile already exists" : "Add this game";
}
function renderProfiles() {
  $("editorParking").appendChild($("selectedActions"));
  $("profiles").innerHTML = "";
  if (!state.profiles.length) {
    $("profiles").innerHTML = '<div class="muted">No game profiles yet.</div>';
    return;
  }
  for (const p of state.profiles) {
    const div = document.createElement("div");
    div.className = `profile ${p.id === selectedProfile ? "active" : ""}`;
    const v = p.latestGameVersion ? "v"+p.latestGameVersion.replace(/^v/i,"")+(p.latestGameVersionStale?" last known":"") : "Version unknown";
    const override = p.compatibilityTargetMode === "manual" && p.compatibilityTarget;
    const update = p.gameUpdateDate || p.latestGameUpdateAt;
    div.innerHTML = `<div class="profile-title"><span>${esc(p.name)}</span><span class="version-tag">${esc(v)}</span></div>
      <div class="profile-meta" data-mod-count="${esc(p.id)}">${esc(p.platform)} · ${p.modCount} tracked mod${p.modCount===1?"":"s"}</div>
      <div class="profile-meta">${update?"Updated "+esc(formatDate(update)):"Update date unknown"}${override?" · Target: "+esc(p.compatibilityTarget):""}</div>
      ${!p.latestGameVersionStale && p.versionDiscovery?.releaseName && p.versionDiscovery.version===p.latestGameVersion?`<div class="profile-meta">${esc(p.versionDiscovery.releaseName)}</div>`:""}
      ${p.latestGameVersionStale?'<div class="mod-stale">New Steam build — version label needs review.</div>':""}
      <div class="profile-actions"><button data-select="${esc(p.id)}">${p.id===selectedProfile?"Selected":"Select"}</button><button data-delete="${esc(p.id)}">Delete</button></div>`;
    $("profiles").appendChild(div);
  }
  $("profiles").querySelectorAll("[data-select]").forEach((b) => b.addEventListener("click", async () => {
    selectedProfile = b.dataset.select;
    $("selectedEditor").open = false;
    $("trackedMods").open = false;
    $("advancedVersion").open = false;
    await send("SET_ACTIVE_PROFILE", { profileId: selectedProfile });
    await refresh();
  }));
  $("profiles").querySelectorAll("[data-delete]").forEach((b) => b.addEventListener("click", async () => {
    if (!confirm("Delete this game profile and its tracked mod records?")) return;
    await send("DELETE_GAME_PROFILE", { profileId: b.dataset.delete });
    if (selectedProfile === b.dataset.delete) selectedProfile = null;
    await refresh();
  }));
}
async function renderSelected() {
  const p = state.profiles.find((x) => x.id === selectedProfile) || state.profiles.find((x) => x.id === state.activeProfileId);
  if (!p) return;
  selectedProfile = p.id;
  const card = [...$("profiles").children].find(el=>el.querySelector("[data-select]")?.dataset.select===p.id);
  if(!card)return;
  card.querySelector("[data-select]").disabled=true;
  card.appendChild($("selectedActions"));
  $("editLatestGameVersion").value=p.latestGameVersion||"";
  draftUseDetected=false;
  initialTargetMode=draftTargetMode=p.compatibilityTargetMode==="manual"?"manual":"auto";
  $("editTargetVersion").value=draftTargetMode==="manual"?p.compatibilityTarget||"":(!p.latestGameVersionStale?p.latestGameVersion||"":"");
  $("editTargetVersion").placeholder="Latest (version unknown)";
  displayTargetMode();
  $("editUpdateAliases").value=(p.activeKeywords||[]).join("\n");
  $("editAppId").value=p.steamAppId||"";
  const release=p.versionDiscovery;
  $("latestVersionInfo").textContent=p.latestGameVersionStale?"Last known version · review needed":p.latestGameVersionMode==="manual"&&p.latestGameVersion?"Manual override":p.latestGameVersion?release&&release.version===p.latestGameVersion?"Steam patch notes · "+release.confidence+" confidence":"Steam public branch description":"Version unknown";
  $("useDetectedVersion").classList.toggle("hidden",p.latestGameVersionMode!=="manual"&&!p.latestGameVersionStale);
  $("useDetectedVersion").textContent=release?.version?"Use detected version "+release.version:"Return to automatic detection";
  const dateValue=p.gameUpdateDate||(p.latestGameUpdateAt?new Date(p.latestGameUpdateAt).toISOString().slice(0,10):"");
  $("editUpdateDate").value=dateValue;
  const keywordInactive=p.updateAliases?.length&&p.keywordTarget&&p.keywordTarget!==p.effectiveTarget;
  previousKeywords=keywordInactive?p.updateAliases:[];
  $("keywordReviewRow").classList.toggle("hidden",!keywordInactive);
  $("keywordReview").checked=false;
  $("savedKeywordsInfo").classList.toggle("hidden",!keywordInactive);
  $("savedKeywordsInfo").textContent=keywordInactive?`Saved for ${p.keywordTarget}: ${previousKeywords.join(", ")}`:"";
  $("keywordInfo").textContent=p.autoUpdateKeywords?.length?"Includes detected update keywords.":p.keywordMode==="manual"&&p.keywordTarget===p.effectiveTarget?"Manual keywords.":"";
  suggestedKeywords=p.keywordSuggestions||[];
  $("keywordSuggestions").classList.toggle("hidden",!suggestedKeywords.length);
  $("keywordSuggestionsText").textContent=suggestedKeywords.length?`Suggested: ${suggestedKeywords.join(", ")}`:"";
  $("latestSteamBuild").textContent=p.latestSteamBuild||"Unknown";
  $("lastSteamCheck").textContent=p.steamLastChecked?new Date(p.steamLastChecked).toLocaleString():"Not checked";
  $("branchUpdated").textContent=p.latestGameUpdateAt?new Date(p.latestGameUpdateAt).toLocaleString():"Unknown";
  $("refreshSteam").disabled=String(p.platform).toLowerCase()!=="steam";
  $("refreshResult").textContent="";
  $("steamStatus").textContent=p.steamError||p.latestSteamBuildSource||"No public build available.";
  const candidates=p.steamCandidates||[];
  $("steamCandidates").classList.toggle("hidden",!candidates.length||!!p.steamAppId);
  $("steamCandidate").innerHTML='<option value="">Choose a match</option>'+candidates.map(c=>`<option value="${esc(c.appid)}">${esc(c.name)} · ${esc(c.appid)}</option>`).join("");
  $("releaseDetails").classList.toggle("hidden",!release&&!p.versionDiscoveryStatus);
  $("releaseTitle").textContent=release?.title||({branch_label:"Version from Steam branch",branch_news_conflict:"Branch and announcement disagree",no_matching_release:"No matching release notes",news_unavailable:"Release notes unavailable"})[p.versionDiscoveryStatus]||"";
  $("releaseMatch").textContent=release?`${release.source} · ${release.confidence} confidence · ${release.match==="explicit_build"?"Explicit build reference":"Build date correlation"}`:(p.versionDiscoveryError||"");
  $("releaseChecked").textContent=p.versionDiscoveryCheckedAt?`News checked: ${new Date(p.versionDiscoveryCheckedAt).toLocaleString()}`:"";
  const appId=/^\d+$/.test(p.steamAppId||"")?p.steamAppId:"";
  $("versionSourceLinks").classList.toggle("hidden",!appId);
  $("steamNewsLink").href=appId?release?.url||"https://store.steampowered.com/news/app/"+appId:"#";
  $("steamDBLink").href=appId?"https://steamdb.info/app/"+appId+"/patchnotes/":"#";
  const buildId=/^\d+$/.test(p.latestSteamBuild||"")?p.latestSteamBuild:"";
  $("steamBuildLink").classList.toggle("hidden",!buildId);
  $("steamBuildLink").href=buildId?"https://steamdb.info/patchnotes/"+buildId+"/":"#";
  initialFields=Object.fromEntries(editorIds.map(id=>[id,$(id).value]));
  const details = await send("GET_PROFILE_DETAILS", { profileId: p.id });
  const mods = details.profile.mods || [];
  const updateDateForMods = p.gameUpdateDate || (p.latestGameUpdateAt ? p.latestGameUpdateAt.slice(0, 10) : "");
  const updateBoundary = updateDateForMods ? new Date(`${updateDateForMods}T00:00:00`) : null;
  $("profileMods").innerHTML = mods.length ? `<h2>Recently checked mods</h2>` + mods.slice(0, 8).map((m) => {
    const checkedDate = m.checkedAt ? new Date(m.checkedAt) : null;
    const predatesUpdate = updateBoundary && checkedDate && checkedDate < updateBoundary;
    const targetChanged = m.targetVersionAtCheck !== (p.compatibilityTargetMode==="manual"?p.compatibilityTarget:(!p.latestGameVersionStale&&p.latestGameVersion)||"latest");
    return `<div class="mod"><div><a href="${esc(m.url)}" target="_blank">${esc(m.title)}</a></div>
    <div class="verdict ${esc(m.verdict)}">${esc(verdictLabel(m.verdict))}</div>
    <div class="muted">${esc(m.reason)} · Checked ${checkedDate ? checkedDate.toLocaleDateString() : "date unknown"}</div>
    ${m.analysisVersion!=="0.6.3" || targetChanged || m.checkContext!==p.checkContext ? '<div class="mod-stale">Recheck recommended — analyzer or target changed.</div>' : ""}
    ${predatesUpdate ? '<div class="mod-stale">Checked before the recorded game update — consider rechecking.</div>' : ""}
    ${m.nexusApiMetadata ? `<div class="muted">Nexus API: v${esc(m.nexusApiMetadata.version || "unknown")} · Updated ${m.nexusApiMetadata.updatedAt ? new Date(m.nexusApiMetadata.updatedAt).toLocaleDateString() : "date unavailable"}</div>` : ""}</div>`;
  }).join("") : '<div class="muted">No mod pages checked yet. Open a Nexus mod page for this game to analyze it.</div>';
}
async function refresh() {
  await readActiveTab();
  const result = await dashboard();
  state = result;
  renderCurrentMod();
  if (!selectedProfile || !state.profiles.some((p) => p.id === selectedProfile)) selectedProfile = state.activeProfileId || state.profiles[0]?.id || null;
  renderDetected();
  renderProfiles();
  await renderSelected();
}
async function addProfileAndCheckSteam(profile) {
  const added = await send("ADD_GAME_PROFILE", { profile });
  selectedProfile=added.profile.id;
  await refresh();
  if (String(profile.platform || "Steam").toLowerCase() !== "steam"){await recheckTab();return;}
  try {
    const result = await send("REFRESH_STEAM_VERSION", { profileId: added.profile.id });
    await refresh();
    if (selectedProfile === added.profile.id) $("refreshResult").textContent = result.message || "Steam information updated.";
    await recheckTab();
  } catch (error) {
    await refresh();
    if (selectedProfile === added.profile.id) $("refreshResult").textContent = `Automatic Steam lookup failed: ${error.message}. Retry under Edit Game Settings.`;
    await recheckTab();
  }
}

$("addDetected").addEventListener("click", async () => {
  const g = state.detectedGame;
  if (!g) return;
  try { await addProfileAndCheckSteam({ name: g.name, domain: g.domain, platform: "Steam" }); }
  catch (error) { alert(error.message); }
});
$("toggleAdd").addEventListener("click", () => $("addForm").classList.toggle("hidden"));
$("createProfile").addEventListener("click", async () => {
  try {
    await addProfileAndCheckSteam({
      name: $("gameName").value, domain: $("gameDomain").value,
      platform: $("platform").value, steamAppId: $("steamAppId").value,
      compatibilityTarget: $("compatibilityTarget").value
    });
    $("addForm").classList.add("hidden");
  } catch (e) { alert(e.message); }
});
$("editTargetVersion").addEventListener("input",()=>{
  draftTargetMode=$("editTargetVersion").value.trim()?"manual":"auto";
  displayTargetMode();
});
$("editTargetVersion").addEventListener("blur",()=>{if(!$("editTargetVersion").value.trim())resetTarget();});
$("resetTarget").addEventListener("click",resetTarget);
$("editLatestGameVersion").addEventListener("input",()=>{draftUseDetected=false;if(draftTargetMode==="auto")resetTarget();});
$("useDetectedVersion").addEventListener("click",()=>{
  const release=currentProfile()?.versionDiscovery;
  draftUseDetected=true;
  $("editLatestGameVersion").value=release?.version||"";
  $("latestVersionInfo").textContent="Automatic";
  if(draftTargetMode==="auto")resetTarget();
});
$("addKeywordSuggestions").addEventListener("click",()=>{
  mergeKeywords(suggestedKeywords);$("keywordSuggestions").classList.add("hidden");
});
$("keywordReview").addEventListener("change",()=>{if($("keywordReview").checked)mergeKeywords(previousKeywords);});
$("saveProfile").addEventListener("click", async () => {
  try {
    const profile = {id:selectedProfile};
    const fields={editLatestGameVersion:"latestGameVersion",editUpdateDate:"gameUpdateDate",editAppId:"steamAppId"};
    for(const [id,key] of Object.entries(fields)) if($(id).value!==initialFields[id]) profile[key]=$(id).value;
    if(draftUseDetected){delete profile.latestGameVersion;profile.useDetectedVersion=true;}
    if(draftTargetMode!==initialTargetMode || (draftTargetMode==="manual" && $("editTargetVersion").value!==initialFields.editTargetVersion))profile.compatibilityTarget=draftTargetMode==="manual"?$("editTargetVersion").value.trim():"";
    if($("editUpdateAliases").value!==initialFields.editUpdateAliases || $("keywordReview").checked) profile.updateAliases=$("editUpdateAliases").value.split(/\n/).map(x=>x.trim()).filter(Boolean);
    const selected=state.profiles.find(p=>p.id===selectedProfile);
    if(selected?.latestGameVersionStale && !draftUseDetected && profile.latestGameVersion===undefined && $("editLatestGameVersion").value && confirm("Confirm that the last known game version still applies to the new Steam build?")) profile.latestGameVersion=$("editLatestGameVersion").value;
    await send("UPDATE_GAME_PROFILE", {profile});
    await refresh();
    $("selectedEditor").open = false;
    await recheckTab();
  } catch (e) { alert(e.message); }
});
$("refreshSteam").addEventListener("click", async () => {
  try {
    if((editorIds.some(id=>$(id).value!==initialFields[id])||draftTargetMode!==initialTargetMode||draftUseDetected)&&!confirm("Refresh will discard unsaved settings. Continue?"))return;
    $("refreshResult").textContent = "Checking Steam build and release notes…";
    $("refreshSteam").disabled=true;
    const result = await send("REFRESH_STEAM_VERSION", { profileId: selectedProfile, appId: $("editAppId").value });
    await refresh();
    $("refreshResult").textContent = result.message || "Steam refreshed.";
    await recheckTab();
  } catch (e) {
    $("refreshResult").textContent = `Steam refresh failed: ${e.message}`;
    $("refreshSteam").disabled=false;
  }
});
$("recheckMod").addEventListener("click",()=>recheckTab(true));
$("applySteamCandidate").addEventListener("click",()=>{
  if($("steamCandidate").value){$("editAppId").value=$("steamCandidate").value;$("refreshResult").textContent="App ID selected. Select Refresh Steam to check it, or Save changes.";}
});
chrome.storage?.onChanged?.addListener(async(changes,area)=>{
  if(area!=="local"||!changes.lastModCheck||recheckRunning)return;
  try{const updated=await dashboard();state.lastModCheck=updated.lastModCheck;renderCurrentMod();}catch{}
});
refresh().then(()=>{if(isModPage(activeTab?.url)&&(!state.lastModCheck||state.lastModCheck.needsRecheck||state.lastModCheck.analysisVersion!=="0.6.3"))return recheckTab();}).catch((e) => { $("detectedGame").textContent = e.message; });