// Mock the content script's browser messaging, storage change events and panel.
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
let handler,onStorage,mutationCallback,checks=0,visible=0,resolvePending=null,delay=false;
function element(){
  return {isConnected:true,style:{},classList:{toggle(){},contains(){return false;}},handlers:{},addEventListener(name,fn){this.handlers[name]=fn;},remove(){visible--;this.isConnected=false;},innerHTML:"",textContent:""};
}
const buttons={min:element(),close:element(),recheck:element(),body:element()};
const root={getElementById:k=>buttons[k],querySelector:()=>element()};
const doc={documentElement:{appendChild(){visible++;}},createElement(){const e=element();e.attachShadow=()=>root;return e;}};
const profile={id:"cp",name:"Cyberpunk 2077",domain:"cyberpunk2077",compatibilityTargetMode:"auto",latestGameVersion:"2.51",mods:[]};
const payload={type:"NEXUS_MOD_PAGE",game:{domain:profile.domain,name:profile.name},mod:{title:"Example",nexusModId:"1234",description:"Works for 2.51."}};
const context=vm.createContext({document:doc,location:{href:"https://www.nexusmods.com/cyberpunk2077/mods/1234",pathname:"/cyberpunk2077/mods/1234"},window:{addEventListener(){}},
  setInterval(){},setTimeout:(fn,ms,...args)=>setTimeout(fn,Math.min(ms,5),...args),clearTimeout,MutationObserver:class{constructor(fn){mutationCallback=fn;}observe(){}},console,Date,MCANexusPage:{read:()=>payload},
  chrome:{runtime:{onMessage:{addListener(fn){handler=fn;}},sendMessage:async()=>{checks++;if(delay)await new Promise(r=>{resolvePending=r});return {ok:true,analysis:{verdict:"likely_compatible"},profileName:profile.name,targetVersion:"2.51"};}},storage:{onChanged:{addListener(fn){onStorage=fn;}}}}});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../content/nexus-detector.js"),"utf8"),context);
const tick=()=>new Promise(r=>setTimeout(r,10));
const recheck=(showPanel=false)=>new Promise(r=>{assert.equal(handler({type:"MCA_RECHECK",showPanel},{},r),true);});
(async()=>{
  await tick();assert.equal(checks,1);assert.equal(visible,1);
  // Mod tracking metadata alone must not cause another scan.
  onStorage({profiles:{oldValue:[profile],newValue:[{...profile,mods:[{id:1}]}]}},"local");await tick();assert.equal(checks,1);
  onStorage({profiles:{oldValue:[profile],newValue:[{...profile,latestGameVersion:"2.52"}]}},"local");await tick();assert.equal(checks,2);
  // Expanding content through an attribute-only change must rescan the page.
  payload.mod.description="Newly revealed section: Works for 2.52.";
  mutationCallback([{type:"attributes",addedNodes:[],removedNodes:[]}]);await tick();assert.equal(checks,3);
  delay=true;let complete=false;const pending=recheck().then(()=>complete=true);await tick();assert.equal(complete,false);resolvePending();await pending;assert.equal(checks,4);assert.equal(complete,true);
  // Explicit recheck reopens a hidden panel; automatic rechecks do not.
  delay=false;buttons.close.handlers.click();assert.equal(visible,0);
  onStorage({profiles:{oldValue:[profile],newValue:[{...profile,latestGameVersion:"2.53"}]}},"local");await tick();assert.equal(checks,5);assert.equal(visible,0);
  await recheck(true);assert.equal(checks,6);assert.equal(visible,1);
  console.log("Content recheck passed: explicit responses, profile and attribute changes reanalyze, mod history writes do not loop.");
})().catch(e=>{console.error(e);process.exitCode=1});
