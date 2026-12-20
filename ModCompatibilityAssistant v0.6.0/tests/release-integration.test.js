const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const ron={id:"ron",domain:"readyornot",name:"Ready or Not mods",platform:"Steam",steamAppId:"",latestSteamBuild:"27084019",latestGameVersion:"",latestGameVersionMode:"auto",compatibilityTargetMode:"auto",compatibilityTarget:"",updateAliases:[],mods:[]};
let data={schemaVersion:4,profiles:[ron],activeProfileId:"ron",nexusApiKey:"",lastModCheck:null};
let handler, calls=[], build="27084019", published=Date.parse("2026-12-03T20:01:28Z")/1000, branch="", failNews=false, failStore=false, notesTitle="RoN v1.6 'The Fifth Gate' Release Changelog (v1.6.1)", notesBody="The Fifth Gate DLC is available.", newsTime=published+1200;
const ev={addListener(){}};
const mockFetch=async url=>{
  calls.push(url);
  const json=data=>({ok:true,json:async()=>data});
  if(url.includes("storesearch")){
    const query=new URL(url).searchParams.get("term");
    return json({items:query==="Ready or Not"?[{id:3,name:"Ready or Not: The Fifth Gate",type:"app"}]:[{id:1144200,name:"Ready or Not",type:"app"}]});
  }
  if(url.includes("api.steamcmd.net"))return json({data:{"1144200":{depots:{branches:{public:{buildid:build,description:branch,timeupdated:published}}}}}});
  if(url.includes("ISteamNews"))return failNews?{ok:false,status:503}:json({appnews:{appid:1144200,newsitems:[{appid:1144200,feedname:"steam_community_announcements",title:notesTitle,contents:notesBody,date:newsTime}]}});
  if(url.includes("ajaxgetpartnereventspage"))return failStore?{ok:false,status:503}:json({events:[{appid:1144200,gid:"123",announcement_body:{headline:notesTitle,body:notesBody,posttime:newsTime}}]});
  throw Error(url);
};
const context=vm.createContext({console,Date,AbortSignal,URL,URLSearchParams,setTimeout,clearTimeout,
  chrome:{storage:{local:{get:async q=>structuredClone(q===null?data:{...q,...data}),set:async p=>Object.assign(data,structuredClone(p))}},runtime:{onInstalled:ev,onStartup:ev,onMessage:{addListener(fn){handler=fn;}}},alarms:{onAlarm:ev,create(){},get:async()=>null}},fetch:mockFetch});
context.importScripts=(...files)=>files.forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,"../background",f),"utf8"),context));
vm.runInContext(fs.readFileSync(path.join(__dirname,"../background/service-worker.js"),"utf8"),context);
const send=(type,more={})=>new Promise((resolve,reject)=>handler({type,...more},{url:"https://www.nexusmods.com/readyornot/mods/1"},r=>r.ok?resolve(structuredClone(r)):reject(new Error(r.error))));
const refresh=()=>send("REFRESH_STEAM_VERSION",{profileId:"ron"});
const update=profile=>send("UPDATE_GAME_PROFILE",{profile:{id:"ron",...profile}});
const profile=async()=> (await send("GET_DASHBOARD_STATUS")).profiles[0];
const check=description=>send("NEXUS_MOD_PAGE",{game:{domain:"readyornot",name:"Ready or Not"},mod:{nexusModId:"1",title:"Test mod",description,url:"https://www.nexusmods.com/readyornot/mods/1"}});
(async()=>{
  let p=(await refresh()).profile;
  assert.equal(p.name,"Ready or Not");assert.equal(p.steamAppId,"1144200");assert.ok(calls.some(u=>u.includes("term=Ready%20or%20Not")));assert.ok(calls.some(u=>u.includes("term=readyornot")));
  assert.equal(p.latestGameVersion,"1.6.1");assert.equal(p.effectiveTarget,"1.6.1");assert.equal(p.compatibilityTargetMode,"auto");
  assert.equal(p.latestSteamBuild,"27084019");assert.equal(p.versionDiscovery.confidence,"medium");
  assert.deepEqual(p.activeKeywords,["The Fifth Gate","Fifth Gate","The Fifth Gate DLC"]);
  assert.deepEqual(p.keywordSuggestions,["TFG"]);
  assert.equal((await check("Tested and working on v1.6 and The Fifth Gate DLC.")).analysis.verdict,"likely_compatible");
  calls=[];await refresh();assert.equal(calls.filter(x=>x.includes("ISteamNews")).length,0);
  await update({compatibilityTarget:"1.5.3"});p=await profile();assert.equal(p.effectiveTarget,"1.5.3");assert.deepEqual(p.activeKeywords,[]);
  await update({compatibilityTarget:""});p=await profile();assert.equal(p.effectiveTarget,"1.6.1");assert.equal(p.activeKeywords.length,3);
  await update({updateAliases:["TFG"]});p=await profile();assert.deepEqual(p.activeKeywords,["TFG"]);
  await update({updateAliases:[]});p=await profile();assert.deepEqual(p.activeKeywords,[]);assert.equal(p.keywordMode,"manual");
  // New build without a corresponding recent announcement: never treat old
  // match or keyword list as current.
  build="27084020";published+=5*86400; p=(await refresh()).profile;
  assert.equal(p.latestGameVersionStale,true);assert.equal(p.effectiveTarget,"latest");assert.deepEqual(p.activeKeywords,[]);
  // New release, primary unavailable, use Steam Store's fallback response.
  notesTitle="Patch 1.6.2 is live";newsTime=published;failNews=true;
  p=(await refresh()).profile;assert.equal(p.latestGameVersion,"1.6.2");assert.equal(p.effectiveTarget,"1.6.2");assert.equal(p.versionDiscovery.source,"Steam Store news · developer announcement");
  await update({latestGameVersion:"1.5.3",compatibilityTarget:"1.5.3"});
  p=(await refresh()).profile;assert.equal(p.latestGameVersion,"1.5.3");assert.equal(p.effectiveTarget,"1.5.3");assert.equal(p.versionDiscovery.version,"1.6.2");
  await update({useDetectedVersion:true,compatibilityTarget:""});
  p=await profile();assert.equal(p.latestGameVersion,"1.6.2");assert.equal(p.latestGameVersionMode,"auto");assert.equal(p.effectiveTarget,"1.6.2");
  build="27084021";published+=86400;branch="Version 1.7.0";newsTime=published;notesTitle="Patch 1.6.3 is live";failNews=false;
  p=(await refresh()).profile;assert.equal(p.latestGameVersion,"1.7.0");assert.equal(p.versionDiscovery,null);assert.equal(p.versionDiscoveryStatus,"branch_news_conflict");
  build="27084022";published+=86400;branch="";failNews=true;failStore=true;
  p=(await refresh()).profile;assert.equal(p.latestSteamBuild,"27084022");assert.equal(p.steamStatus,"ok");assert.equal(p.latestGameVersionStale,true);assert.equal(p.versionDiscoveryStatus,"news_unavailable");assert.equal(p.effectiveTarget,"latest");
  assert.equal(data.profiles[0].mods.length,1);
  console.log("Release integration passed: unknown-version migration, official news, keyword scope and opt-out, cached build, manual target/version, new-build staleness, fallback, branch conflict, network failure.");
})().catch(e=>{console.error(e);process.exitCode=1});
