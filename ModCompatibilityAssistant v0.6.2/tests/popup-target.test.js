// Minimal mock DOM: verifies actual popup render/input/save logic without Chromium.
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"../popup/popup.html"),"utf8");
const source=fs.readFileSync(path.join(__dirname,"../popup/popup.js"),"utf8").replace(/^refresh\(\)\.then.*$/m,"");
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
function element(){
  return {value:"",textContent:"",placeholder:"",checked:false,open:false,disabled:false,children:[],dataset:{},handlers:{},
    classList:{toggle(){},add(){},remove(){}},addEventListener(name,cb){this.handlers[name]=cb;},appendChild(){}};
}
const els=Object.fromEntries(ids.map(id=>[id,element()]));
const selection=element();selection.dataset.select="ron";
const card=element();card.querySelector=()=>selection;els.profiles.children=[card];
let saved=[];
const p={id:"ron",name:"Ready or Not",platform:"Steam",latestGameVersion:"1.6.1",latestGameVersionMode:"auto",latestGameVersionStale:false,compatibilityTargetMode:"auto",compatibilityTarget:"1.6.1",effectiveTarget:"1.6.1",steamAppId:"1144200",activeKeywords:["The Fifth Gate"],keywordSuggestions:["TFG"],autoUpdateKeywords:["The Fifth Gate"],updateAliases:[],versionDiscovery:{version:"1.6.1",title:"The Fifth Gate",confidence:"medium",source:"Steam News API",releaseName:"The Fifth Gate",url:"https://store.steampowered.com/news/app/1144200",match:"release_time",buildId:"27084019",appId:"1144200"}};
const context=vm.createContext({document:{getElementById:id=>els[id]},chrome:{runtime:{sendMessage:async m=>{if(m.type==="GET_PROFILE_DETAILS")return{ok:true,profile:{mods:[]}};if(m.type==="UPDATE_GAME_PROFILE")saved.push(structuredClone(m.profile));return{ok:true};}},tabs:{query:async()=>[]}},alert:e=>{throw Error(e)},confirm:()=>true,console,Date,profileFixture:p});
vm.runInContext(source,context);
vm.runInContext('state={profiles:[profileFixture],activeProfileId:"ron"};selectedProfile="ron";refresh=async()=>{};',context);
(async()=>{
  await vm.runInContext("renderSelected()",context);
  assert.equal(els.editTargetVersion.value,"1.6.1");assert.equal(els.targetModeBadge.textContent,"Automatic");
  await els.saveProfile.handlers.click();assert.equal(saved.at(-1).compatibilityTarget,undefined);assert.equal(saved.at(-1).latestGameVersion,undefined);
  els.editTargetVersion.value="1.5.3";els.editTargetVersion.handlers.input();assert.equal(els.targetModeBadge.textContent,"Manual");
  await els.saveProfile.handlers.click();assert.equal(saved.at(-1).compatibilityTarget,"1.5.3");
  p.compatibilityTargetMode="manual";p.compatibilityTarget="1.5.3";p.effectiveTarget="1.5.3";p.activeKeywords=[];
  await vm.runInContext("renderSelected()",context);
  els.resetTarget.handlers.click();assert.equal(els.editTargetVersion.value,"1.6.1");assert.equal(els.targetModeBadge.textContent,"Automatic");
  await els.saveProfile.handlers.click();assert.equal(saved.at(-1).compatibilityTarget,"");
  p.compatibilityTargetMode="auto";p.effectiveTarget="1.6.1";p.activeKeywords=["The Fifth Gate"];
  await vm.runInContext("renderSelected()",context);
  els.addKeywordSuggestions.handlers.click();assert.equal(els.editUpdateAliases.value,"The Fifth Gate\nTFG");
  await els.saveProfile.handlers.click();assert.deepEqual(saved.at(-1).updateAliases,["The Fifth Gate","TFG"]);
  p.latestGameVersionStale=true;p.effectiveTarget="latest";
  await vm.runInContext("renderSelected()",context);assert.equal(els.editTargetVersion.value,"");assert.equal(els.editTargetVersion.placeholder,"Latest (version unknown)");
  console.log("Popup input/save logic passed: automatic populated display, no accidental override, manual edit, use latest, keyword suggestion, unknown fallback.");
})().catch(e=>{console.error(e);process.exitCode=1});
