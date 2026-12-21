(() => {
  "use strict";
  const SENTINEL="__mcaNexusDetectorInstalled";
  if(globalThis[SENTINEL]) return;
  globalThis[SENTINEL]=true;
  let lastUrl="", debounceTimer, panelHost=null, panelRoot=null, manuallyHidden=false, scanQueued=false;
  const labels={confirmed_compatible:"Confirmed compatible",likely_compatible:"Likely compatible",unverified:"Unverified",potentially_incompatible:"Potentially incompatible",confirmed_incompatible:"Confirmed incompatible",check_failed:"Check failed"};
  function parsePage(){return globalThis.MCANexusPage.read(document,location.href);}
  function ensurePanel(){if(panelHost?.isConnected)return;panelHost=document.createElement("div");panelHost.id="mca-compatibility-assistant";panelHost.style.cssText="all:initial;position:fixed;z-index:2147483647;right:18px;bottom:18px;width:360px;max-width:calc(100vw - 24px);font-family:Arial,sans-serif;color:#edf3fa;";panelRoot=panelHost.attachShadow({mode:"open"});document.documentElement.appendChild(panelHost);
    panelRoot.innerHTML=`<style>:host{all:initial}.card{background:#151c26;color:#edf3fa;border:1px solid #40536a;border-radius:11px;box-shadow:0 8px 32px #0009;overflow:hidden;font:13px/1.45 Arial,sans-serif}.head{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:#202b39}.brand{font-weight:700}.controls{display:flex;gap:5px}button{border:1px solid #52677f;border-radius:5px;background:#2b3b4e;color:#fff;padding:4px 7px;cursor:pointer;font-size:12px}.body{padding:12px;max-height:calc(100vh - 110px);overflow:auto}.status{display:flex;align-items:center;gap:9px;margin-bottom:8px}.dot{width:10px;height:10px;border-radius:50%;background:#d8b75d;flex:none}.verdict{font-weight:700;font-size:15px}.muted{color:#aebdce;font-size:11px;margin-top:5px}.reason{font-size:12px;margin-top:8px}.details{margin-top:10px;border-top:1px solid #344354;padding-top:8px}.evidence{white-space:pre-wrap;max-height:130px;overflow:auto;background:#0d131b;padding:7px;border-radius:5px;font-size:11px;color:#cbd7e4}.collapsed .body{display:none}.good .dot{background:#63c58b}.bad .dot{background:#e58c7e}.warn .dot{background:#d8b75d}.link{color:#8fc4ff;text-decoration:none}.target{font-size:11px;color:#bdcadd}.terms{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.term{background:#30465c;border-radius:4px;padding:2px 5px;font-size:10px}.rulegroup{margin-top:8px}.rulegroup>b{display:block;font-size:11px;margin-bottom:4px;color:#d8e5f4}.rulegroup .evidence{margin:4px 0;max-height:100px}</style><div class="card"><div class="head"><div class="brand">Mod Compatibility Assistant</div><div class="controls"><button id="recheck" title="Scan the currently loaded mod again">Recheck</button><button id="min">Minimize</button><button id="close" title="Hide until next page">×</button></div></div><div class="body" id="body"><div class="muted">Checking this Nexus mod…</div></div></div>`;
    panelRoot.getElementById("recheck").addEventListener("click",()=>requestRecheck(true));
    panelRoot.getElementById("min").addEventListener("click",()=>{const card=panelRoot.querySelector(".card");card.classList.toggle("collapsed");panelRoot.getElementById("min").textContent=card.classList.contains("collapsed")?"Expand":"Minimize";});
    panelRoot.getElementById("close").addEventListener("click",()=>{manuallyHidden=true;panelHost.remove();panelHost=null;panelRoot=null;});
  }
  function renderModDetails(details,esc){
    const groups=[['Dependencies',details.dependencies],['Recommended / optional dependencies',details.recommendedDependencies],['Conflicts',details.conflicts],['Multiplayer requirements',details.multiplayer],['Multiplayer features',details.multiplayerFeatures],['Installation order',details.installOrder],['Optional file rules',details.optionalFiles],['Untested or unverified notes',details.unverifiedFeatures],['Known issues',details.knownIssues]];
    const present=groups.filter(([,items])=>items?.length);
    if(!present.length)return `<div class="details"><div class="muted">Mod-to-mod compatibility</div><div class="muted">No dependency, conflict, multiplayer, or installation-order statements were detected in the scanned page text. This is not proof that none exist.</div></div>`;
    return `<div class="details"><div class="muted">Mod-to-mod compatibility &amp; requirements</div>${present.map(([label,items])=>`<div class="rulegroup"><b>${label}</b>${items.slice(0,8).map(x=>`<div class="evidence"><span class="muted">${esc(x.source)}</span>\n${esc(x.text)}${x.url?` <a class="link" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Open mod</a>`:""}</div>`).join('')}</div>`).join('')}</div>`;
  }
  function renderCandidateAliases(items,esc){
    if(!items?.length)return "";
    return `<div class="details"><div class="muted">Suggested game update keywords</div><div class="muted">Review these possible update names. Add relevant ones to Game Update Keywords in Edit Game Settings; a match alone is not proof.</div><div class="terms">${items.map(x=>`<span class="term" title="${esc(x.source)}">${esc(x.phrase)}</span>`).join("")}</div></div>`;
  }
  function renderEvidenceList(items,esc){
    if(!items?.length)return "";
    return `<div class="details"><div class="muted">All detected game-update evidence</div>${items.slice(0,16).map(x=>`<div class="evidence"><b>${esc(x.polarity||"mention")} · ${esc(x.source||"Page text")}</b>\n${esc(x.text)}${x.terms?.length?`\nMatched: ${esc(x.terms.join(", "))}`:""}</div>`).join("")}</div>`;
  }
  function renderVersions(items,esc){
    if(!items?.length)return "";
    const labels={game_version_candidate:"Possible game version",file_version:"File version",mod_version:"Mod version",unknown_version:"Unclassified version"};
    const seen=new Set(), list=items.filter(x=>{const key=x.version+"|"+x.source+"|"+x.classification;if(seen.has(key))return false;seen.add(key);return true;});
    return `<details class="details"><summary>Version references (${list.length})</summary>${list.slice(0,20).map(x=>`<div class="evidence"><b>${esc(x.version)} · ${esc(labels[x.classification]||"Unclassified")}</b>
${esc(x.source)}: ${esc(x.text)}</div>`).join("")}</details>`;
  }
  function renderScanDetails(items,esc){
    if(!items?.length)return "";
    return `<details class="details"><summary>Scan details</summary><div class="muted">Only currently loaded page sections can be read. Open the relevant Nexus tab and recheck if a section is missing.</div>${items.map(x=>`<div class="rulegroup"><b>${esc(x.source)} · ${x.chars?`${x.chars.toLocaleString()} characters${x.status==="summary only"?" · summary only":""}`:"Not captured"}</b>${x.chars?`<div class="evidence">${esc(x.preview||"")}</div>`:""}</div>`).join("")}</details>`;
  }
  function render(result,mod){if(manuallyHidden)return;ensurePanel();const a=result.analysis;const v=a?.verdict||(result?.ok?"unverified":"check_failed");const cls=(v.includes("compatible")&&!v.includes("incompatible"))?"good":v.includes("incompatible")?"bad":"warn";const body=panelRoot.getElementById("body");const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const terms=(a?.recognizedUpdateTerms||[]).map(t=>`<span class="term">${esc(t)}</span>`).join("");
    body.innerHTML=`<div class="status ${cls}"><span class="dot"></span><div><div class="verdict">${esc(labels[v]||"Unverified")}</div><div class="muted">${esc(mod?.title||"Nexus mod")} · ${esc(result.profileName||"No game profile")}</div></div></div><div class="reason">${esc(a?.reason||result.message||result.error||"Create a game profile for this Nexus game to check compatibility.")}</div><div class="target">Target: ${esc(result.targetVersion||"Not set")} · Confidence: ${esc(a?.confidence||"—")}</div>${terms?`<div class="muted">Recognized update references</div><div class="terms">${terms}</div>`:""}${a?.possibleVersionMismatches?.length?`<div class="details"><div class="muted">Possible version mismatch</div><div class="reason">${esc(a.possibleVersionMismatches.join(", "))} differs from the selected target. Review the page text for a typo or separate patch.</div></div>`:""}${result.apiMetadata?`<div class="details"><div class="muted">Nexus API metadata · v${esc(result.apiMetadata.version||"unknown")} · Updated ${esc(result.apiMetadata.updatedAt?new Date(result.apiMetadata.updatedAt).toLocaleDateString():"date unavailable")}</div></div>`:""}${result.apiMetadataError?`<div class="muted">Nexus API metadata unavailable: ${esc(result.apiMetadataError)}</div>`:""}${a?.matchedEvidence?.length?renderEvidenceList(a.matchedEvidence,esc):a?.evidenceExcerpt?`<div class="details"><div class="muted">Game-version compatibility evidence</div><div class="evidence">${esc(a.evidenceExcerpt)}</div></div>`:""}${a?.versionEvidence?.length?renderVersions(a.versionEvidence,esc):""}${a?.possibleUpdateNameCandidates?.length?renderCandidateAliases(a.possibleUpdateNameCandidates,esc):""}${a?.compatibilityDetails?.modCompatibility?renderModDetails(a.compatibilityDetails.modCompatibility,esc):""}<div class="muted">${a?.checkedAt?`Checked ${esc(new Date(a.checkedAt).toLocaleString())}`:"Open the extension for profile setup and details."} · <a class="link" href="${esc(location.href)}" target="_blank">Mod page</a></div>${renderScanDetails(a?.scanDetails||result.scanDetails||mod?.scanDetails,esc)}`;
  }
  let lastSignature="", scanGeneration=0, inFlight=null;
  async function scan(force=false,explicit=false){
    if(inFlight){await inFlight;return scan(force,explicit);}
    const url=location.href, changed=lastUrl!==url;
    if(!changed&&!force)return {ok:true};
    lastUrl=url;
    if(changed){manuallyHidden=false;lastSignature="";scanGeneration++;if(panelHost){panelHost.remove();panelHost=null;panelRoot=null;}}
    const payload=parsePage(); if(!payload)return {ok:false,message:"Open a Nexus game or mod page."};
    const signature=JSON.stringify([payload.type,payload.game.domain,payload.mod]);
    if(signature===lastSignature&&!explicit)return {ok:true,unchanged:true};
    lastSignature=signature;const generation=++scanGeneration;
    if(payload.type==="NEXUS_MOD_PAGE"&&!manuallyHidden)ensurePanel();
    const job=(async()=>{
      try{
        const response=await chrome.runtime.sendMessage(payload);
        if(!response?.ok)lastSignature="";
        if(generation===scanGeneration && url===location.href && !manuallyHidden && payload.type==="NEXUS_MOD_PAGE")render(response||{ok:false,message:"No response from extension."},payload.mod);
        return response||{ok:false,message:"No response from extension."};
      }catch(error){
        lastSignature="";
        const response={ok:false,message:"Compatibility check failed: "+error.message};
        if(generation===scanGeneration && url===location.href && !manuallyHidden && payload.type==="NEXUS_MOD_PAGE")render(response,payload.mod);
        return response;
      }
    })();
    inFlight=job;
    try{return await job;}finally{if(inFlight===job)inFlight=null;}
  }
  async function requestRecheck(showPanel=false){
    if(showPanel){manuallyHidden=false;ensurePanel();panelRoot.getElementById("body").textContent="Rechecking loaded mod content…";}
    return await scan(true,true);
  }
  function schedule(){if(scanQueued)return;scanQueued=true;clearTimeout(debounceTimer);debounceTimer=setTimeout(()=>{scanQueued=false;scan(true);},1000);}
  scan();const observer=new MutationObserver(records=>{if(records.some(r=>r.type==="characterData" || r.type==="attributes" || ![...r.addedNodes,...r.removedNodes].every(n=>n.nodeType===1&&n.id==="mca-compatibility-assistant")))schedule();});
  observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["hidden","aria-hidden","aria-expanded"]});
  window.addEventListener("popstate",schedule);window.addEventListener("pageshow",schedule);
  setInterval(()=>{if(location.href!==lastUrl)schedule();},1000);
  chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
    if(message?.type==="MCA_RECHECK"){requestRecheck(message.showPanel===true).then(sendResponse,e=>sendResponse({ok:false,message:e.message}));return true;}
  });
  // Changes to tracked mods alone must not trigger another check.
  function config(profiles){
    const domain=location.pathname.match(/^\/(?:games\/)?([^/]+)\/mods(?:\/|$)/i)?.[1]?.toLowerCase();
    const p=(Array.isArray(profiles)?profiles:[]).find(x=>x.domain===domain);
    if(!p)return "";
    return JSON.stringify([p.id,p.name,p.compatibilityTargetMode,p.compatibilityTarget,p.latestGameVersion,p.latestGameVersionStale,p.latestSteamBuild,p.updateAliases,p.keywordTarget,p.keywordMode,p.versionDiscovery?.version,p.versionDiscovery?.autoKeywords,p.versionDiscovery?.familyVersions]);
  }
  chrome.storage.onChanged.addListener((changes,area)=>{
    if(area==="local"&&(changes.nexusApiKey||changes.profiles&&config(changes.profiles.oldValue)!==config(changes.profiles.newValue)))requestRecheck();
  });
})();
