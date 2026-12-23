// Small DOM double for targeted parser behavior; no browser or network required.
// The fuller browser_fixture.py uses actual Chromium when available.
const assert=require("node:assert/strict");
require("../engine/game-identity.js");require("../engine/nexus-page.js");require("../engine/compatibility.js");
const selectors=s=>s.split(/,(?![^[]*\])/).map(x=>x.trim());
function simple(node,s){
  if(node.tagName==="#TEXT")return false;
  const not=s.match(/:not\(([^)]+)\)/);
  if(not){if(simple(node,not[1]))return false;s=s.replace(not[0],"");}
  for(const m of s.matchAll(/\[([^\]=*]+)(?:(\*?=)"([^"]*)"( i)?)?\]/g)){
    const v=node.attrs[m[1]]; if(v===undefined)return false;
    if(m[2]){const a=m[4]?v.toLowerCase():v,b=m[4]?m[3].toLowerCase():m[3];if(m[2]==="="&&a!==b||m[2]==="*="&&!a.includes(b))return false;}
  }
  s=s.replace(/\[[^\]]+\]/g,"");
  for(const m of s.matchAll(/#([\w-]+)/g))if(node.attrs.id!==m[1])return false;
  for(const m of s.matchAll(/\.([\w-]+)/g))if(!(node.attrs.class||"").split(/\s+/).includes(m[1]))return false;
  const tag=s.match(/^[a-z][\w-]*/i)?.[0];return !tag||node.tagName===tag.toUpperCase();
}
function match(node,s){
  const parts=s.trim().split(/\s+(?![^[]*\])/);
  if(!simple(node,parts.pop()))return false;
  let p=node.parentElement;
  while(parts.length){const v=parts.pop();while(p&&!simple(p,v))p=p.parentElement;if(!p)return false;p=p.parentElement;}
  return true;
}
class N {
  constructor(tag,attrs={},...children){this.tagName=tag.toUpperCase();this.attrs=attrs;this.childNodes=[];this.parentElement=null;this.append(...children);}
  get textContent(){return this.tagName==="#TEXT"?this.attrs.value:this.childNodes.map(x=>x.textContent).join("");}
  get content(){return this.attrs.content;}
  get href(){return this.attrs.href;}
  getAttribute(k){return this.attrs[k];}
  get nextElementSibling(){const a=this.parentElement?.childNodes||[];return a.slice(a.indexOf(this)+1).find(x=>x.tagName!=="#TEXT")||null;}
  matches(s){return selectors(s).some(q=>match(this,q));}
  closest(s){let n=this;while(n){if(n.matches(s))return n;n=n.parentElement;}return null;}
  querySelectorAll(s){const out=[];function visit(n){for(const x of n.childNodes){if(x.matches(s))out.push(x);visit(x);}}visit(this);return out;}
  querySelector(s){return this.querySelectorAll(s)[0]||null;}
  contains(n){return this===n||this.childNodes.some(x=>x.contains(n));}
  cloneNode(){return new N(this.tagName,{...this.attrs},...this.childNodes.map(n=>n.cloneNode(true)));}
  wrap(v){const n=typeof v==="string"?new N("#TEXT",{value:v}):v;n.parentElement=this;return n;}
  append(...xs){this.childNodes.push(...xs.map(x=>this.wrap(x)));}
  prepend(...xs){this.childNodes.unshift(...xs.map(x=>this.wrap(x)));}
  remove(){const p=this.parentElement;if(p){p.childNodes.splice(p.childNodes.indexOf(this),1);this.parentElement=null;}}
  replaceWith(v){const p=this.parentElement;if(p){p.childNodes.splice(p.childNodes.indexOf(this),1,p.wrap(v));this.parentElement=null;}}
}
const e=(tag,attrs,...children)=>new N(tag,attrs||{},...children);
const a=(name,id)=>e("a",{href:"/cyberpunk2077/mods/"+id},name);
const br=()=>e("br");
const description=e("div",{"data-testid":"mod-description-content"},
  e("strong",{},"World War Weapon Pack"),br(),e("p",{},"Seven weapons. Features custom animations."),
  e("strong",{},"Requirements"),br(),a("AUDIOXL",33442)," is a required file for the sounds to work",br(),
  a("ArchiveXL",4198),br(),a("TweakXL",4197),br(),a("Red4ext",2380),br(),a("Redscript",1511),br(),
  e("strong",{},"Weapon List"),br(),"-C96",br(),"-M1 Garand",br(),
  e("h3",{},"Notes:"),e("p",{},"Works for 2.5 and 2.51. Also included is a 2.31 version."),
  e("h3",{},"COMPATIBILITY"),e("p",{},"✓ Cyberpunk 2077 2.51"),e("p",{},"✓ redscript 0.5.32+"),
  e("h3",{},"BUGS"),e("p",{},"If you have increased reload speed the M1 Garand reloads might be out of sync. Working on a fix."),
  e("div",{"data-testid":"ai-disclosure"},e("h3",{},"AI disclosure"),e("p",{},"Requires FakeFramework. Not compatible with 2.51.")),
  e("div",{"data-testid":"comment-list"},e("p",{},"Does not work on 2.51. Requires CommentFramework.")));
const doc=e("html",{},e("head",{},e("meta",{name:"description",content:"Seven weapons."})),
  e("body",{},e("main",{},e("a",{href:"/cyberpunk2077/mods?tab=categories"},"Weapons"),
    e("a",{href:"/cyberpunk2077"},"Cyberpunk 2077"),e("h1",{},"World War Weapon Pack 2"),
    e("div",{id:"description"},e("p",{class:"mod-summary"},"Seven weapons.")),
    description,
    e("div",{class:"mod-recommendations"},"Not compatible with 2.51."))));
doc.title="Fixture Nexus Mods";
const parsed=MCANexusPage.read(doc,"https://www.nexusmods.com/cyberpunk2077/mods/1234");
assert.equal(parsed.game.name,"Cyberpunk 2077");
assert.equal(parsed.mod.title,"World War Weapon Pack 2");
assert.ok(parsed.mod.description.includes("Works for 2.5 and 2.51."));
assert.ok(!parsed.mod.description.includes("FakeFramework"));
assert.ok(!parsed.mod.description.includes("CommentFramework"));
assert.equal(parsed.mod.requirementLinks.length,5);
assert.equal(parsed.mod.requirements.split("\n").length,5);
assert.ok(parsed.mod.scanDetails.find(x=>x.source==="Author notes").chars>0);
assert.ok(parsed.mod.compatibility.includes("✓ Cyberpunk 2077 2.51"));
assert.ok(!parsed.mod.notes.includes("Cyberpunk 2077 2.51"));
assert.ok(parsed.mod.scanDetails.find(x=>x.source==="Compatibility section").chars>0);
assert.ok(MCANexusPage.splitAuthorSections("Compatibility section:\n✓ Cyberpunk 2077 2.51").compatibility.includes("Cyberpunk 2077 2.51"));
const shoutouts=MCANexusPage.splitAuthorSections("Requirements:\nredscript\nShout outs:\nThanks to the testers.");
assert.equal(shoutouts.requirements,"redscript");
const result=MCACompatibility.analyze({...parsed.mod,gameName:parsed.game.name,targetVersion:"2.51"});
assert.equal(result.verdict,"likely_compatible");
assert.equal(result.compatibilityDetails.modCompatibility.dependencies.length,5);
assert.ok(result.compatibilityDetails.modCompatibility.dependencies.some(x=>x.url?.endsWith("/33442")));
assert.ok(result.compatibilityDetails.modCompatibility.knownIssues.length>0);
assert.ok(result.matchedEvidence.some(x=>x.source==="Author notes"&&x.polarity==="positive"));
assert.ok(result.matchedEvidence.some(x=>x.source==="Compatibility section"&&x.polarity==="positive"));

// A short targeted description must not suppress the broader author-text fallback.
const partialDoc=e("html",{},e("head",{},e("meta",{name:"description",content:"Short metadata teaser."})),
  e("body",{},e("main",{},e("a",{href:"/cyberpunk2077"},"Cyberpunk 2077"),
    e("h1",{},"World War Weapon Pack 2"),
    e("div",{"data-testid":"mod-description-content"},"Partial targeted description with several sentences about crafting, locations, and the general features of the mod. It omits the author's compatibility notes further down the page."),
    e("div",{class:"bbcode"},e("h3",{},"Notes:"),e("p",{},"Works for 2.5 and 2.51.")))));
partialDoc.title="Fixture Nexus Mods";
const partial=MCANexusPage.read(partialDoc,"https://www.nexusmods.com/cyberpunk2077/mods/5678");
assert.ok(partial.mod.description.includes("Works for 2.5 and 2.51."));
assert.equal(MCACompatibility.analyze({...partial.mod,targetVersion:"2.5.1"}).verdict,"likely_compatible");
const listing=e("html",{},e("body",{},e("main",{},e("h1",{},"Ready or Not mods"))));
assert.equal(MCANexusPage.read(listing,"https://www.nexusmods.com/readyornot/mods").game.name,"Ready or Not");
console.log("DOM-double reader passed: summary vs full description, HTML line breaks, notes/compatibility and Shout-outs heading separation, checkmarked game list, five linked requirements, boilerplate/comment exclusion and game-name cleanup.");
