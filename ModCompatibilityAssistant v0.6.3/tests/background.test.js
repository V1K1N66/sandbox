// Simulate browser storage and Steam metadata without network or a browser.
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const legacy={id:"cp",name:"Cyberpunk 2077",domain:"cyberpunk2077",platform:"Steam",steamAppId:"1091500",latestGameVersion:"2.5.1",latestGameVersionMode:"auto",compatibilityTargetMode:"auto",compatibilityTarget:"2.5.1",latestSteamBuild:"1234",installedBuildId:"1234",updateAliases:["Patch 2.5.1"],mods:[]};
let data={schemaVersion:3,profiles:[legacy],activeProfileId:"cp",nexusApiKey:"",lastModCheck:null};
let handler;let buildid="5678",description="";
const events={addListener(){}};
const context=vm.createContext({console,Date,AbortSignal,URL,URLSearchParams, setTimeout,clearTimeout,
  chrome:{storage:{local:{get:async q=>structuredClone(q===null?data:{...q,...data}),set:async p=>Object.assign(data,structuredClone(p))}},runtime:{onInstalled:events,onStartup:events,onMessage:{addListener(fn){handler=fn;}}},alarms:{onAlarm:events,create(){},get:async()=>null}},
  fetch:async url=>url.includes("api.steamcmd.net")?({ok:true,json:async()=>({data:{"1091500":{depots:{branches:{public:{buildid,description,timeupdated:1796716800}}}}}})}):({ok:true,json:async()=>url.includes("ISteamNews")?{appnews:{appid:1091500,newsitems:[]}}:{events:[]}})
});
context.importScripts=(...files)=>files.forEach(file=>vm.runInContext(fs.readFileSync(path.join(__dirname,"../background",file),"utf8"),context));
vm.runInContext(fs.readFileSync(path.join(__dirname,"../background/service-worker.js"),"utf8"),context);
const send=(type,extra={},url="https://www.nexusmods.com/cyberpunk2077/mods/1234")=>new Promise((resolve,reject)=>handler({type,...extra},{url},r=>r.ok?resolve(r):reject(new Error(r.error))));
(async()=>{
 const first=await send("GET_DASHBOARD_STATUS");
 assert.equal(first.profiles[0].keywordTarget,"2.5.1");
 await send("UPDATE_GAME_PROFILE",{profile:{id:"cp",compatibilityTarget:"2.3.1"}});
 assert.equal(data.profiles[0].latestGameVersionMode,"auto");
 assert.equal(data.profiles[0].keywordTarget,"2.5.1");
 let r=await send("NEXUS_MOD_PAGE",{game:{domain:"cyberpunk2077",name:"Cyberpunk 2077"},mod:{nexusModId:"1234",title:"Example",description:"Works for Patch 2.5.1.",url:"https://www.nexusmods.com/cyberpunk2077/mods/1234"}});
 assert.equal(r.analysis.verdict,"unverified");
 await send("UPDATE_GAME_PROFILE",{profile:{id:"cp",compatibilityTarget:""}});
 r=await send("NEXUS_MOD_PAGE",{game:{domain:"cyberpunk2077",name:"Cyberpunk 2077"},mod:{nexusModId:"1234",title:"Example",description:"Works for 2.5 and 2.51.",url:"https://www.nexusmods.com/cyberpunk2077/mods/1234"}});
 assert.equal(r.analysis.verdict,"likely_compatible");
 r=await send("NEXUS_MOD_PAGE",{game:{domain:"cyberpunk2077",name:"Cyberpunk 2077"},mod:{nexusModId:"1234",title:"ArchiveXL",compatibility:"✓ Cyberpunk 2077 2.5.1",url:"https://www.nexusmods.com/cyberpunk2077/mods/1234"}});
 assert.equal(r.analysis.verdict,"likely_compatible");
 assert.ok(r.analysis.matchedEvidence.some(x=>x.source==="Compatibility section"&&x.polarity==="positive"));
 assert.equal(data.profiles[0].mods.length,1);
 await send("REFRESH_STEAM_VERSION",{profileId:"cp"});
 assert.equal(data.profiles[0].latestSteamBuild,"5678");
 assert.equal(data.profiles[0].latestGameVersionStale,true);
 assert.equal(data.profiles[0].installedBuildId,"1234");
 assert.equal(data.profiles[0].keywordTarget,"2.5.1");
 buildid="5679";description="Version 2.6";
 await send("REFRESH_STEAM_VERSION",{profileId:"cp"});
 assert.equal(data.profiles[0].latestGameVersion,"2.6");
 assert.equal(data.profiles[0].latestGameVersionStale,false);
 await send("UPDATE_GAME_PROFILE",{profile:{id:"cp",compatibilityTarget:"2.5.1"}});
 buildid="5680";description="Version 2.7";
 await send("REFRESH_STEAM_VERSION",{profileId:"cp"});
 assert.equal(data.profiles[0].latestGameVersion,"2.7");
 assert.equal(data.profiles[0].compatibilityTarget,"2.5.1");
 assert.equal(data.profiles[0].mods.length,1);
 console.log("Background integration passed: storage migration, target switching, keyword isolation, Steam updates, stale labels, tracking, manual override.");
})().catch(e=>{console.error(e);process.exitCode=1});
