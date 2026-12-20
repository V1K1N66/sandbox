// Regression fixture based on the user's pasted descriptions, not live websites.
const assert=require("node:assert/strict");
require("../engine/game-identity.js");require("../engine/nexus-page.js");require("../engine/compatibility.js");
const {cleanName,choose,queries}=MCAGameIdentity;
assert.equal(cleanName("Ready or Not mods"),"Ready or Not");
assert.equal(cleanName("Ready or Not mods and community at Nexus Mods"),"Ready or Not");
assert.equal(cleanName("The Elder Scrolls V: Skyrim Special Edition - Nexus Mods"),"The Elder Scrolls V: Skyrim Special Edition");
assert.equal(queries("Ready or Not mods","readyornot")[0],"Ready or Not");
const candidates=[{id:1,name:"Ready or Not: The Fifth Gate",type:"app"},{id:2,name:"Ready or Not Soundtrack",type:"music"},{id:1144200,name:"Ready or Not",type:"app"}];
assert.equal(choose("Ready or Not mods","readyornot",candidates).match.appid,"1144200");
assert.equal(choose("Ready or Not","readyornot",candidates.slice(0,2)).match,null);
assert.equal(choose("Ready or Not","readyornot",[...candidates,{id:3,name:"Ready or Not",type:"app"}]).match,null);
assert.equal(choose("readyornot","readyornot",candidates).match.appid,"1144200");
assert.equal(choose("Skyrim Special Edition","skyrimspecialedition",[{id:10,name:"Skyrim",type:"app"}]).match,null);
assert.equal(choose("Skyrim Special Edition","skyrimspecialedition",[{id:11,name:"The Elder Scrolls V: Skyrim Special Edition",type:"app"}]).match.appid,"11");
assert.equal(choose("Cyberpunk 2077","cyberpunk2077",[{id:1091500,name:"Cyberpunk 2077",type:"app"}]).match.appid,"1091500");

const description=`World War Weapon Pack
Seven weapons from WWI & WWII. Features custom animations for all weapons.
Requirements
AUDIOXL is a required file for the sounds to work
ArchiveXL
TweakXL
Red4ext
Redscript
Weapon List
-C96
-M1 Garand
-Winchester M1897 Trench Gun
Notes:
Works for 2.5 and 2.51. Also included is a 2.31 version
BUGS
If you have increased reload speed the M1 Garand reloads might be out of sync. Working on a fix`;
const parts=MCANexusPage.splitAuthorSections(description);
assert.equal(parts.requirements.split("\n").length,5);
assert.ok(!parts.requirements.includes("-C96"));
assert.ok(parts.notes.startsWith("Works for 2.5 and 2.51"));
assert.ok(parts.bugs.includes("reloads might be out of sync"));
const result=MCACompatibility.analyze({title:"World War Weapon Pack 2",description,...parts,targetVersion:"2.51",targetMode:"auto",scanDetails:[{source:"Description",status:"captured",chars:description.length}]});
assert.equal(result.verdict,"likely_compatible");
assert.equal(result.confidence,"high");
assert.equal(result.evidenceExcerpt,"Author notes: Works for 2.5 and 2.51.");
assert.equal(result.compatibilityDetails.modCompatibility.dependencies.length,5);
assert.ok(result.compatibilityDetails.modCompatibility.knownIssues.length);
assert.ok(!result.possibleVersionMismatches.includes("2.31"));
assert.equal(result.matchedEvidence.filter(x=>x.text==="Works for 2.5 and 2.51.").length,1);
const short=MCACompatibility.analyze({title:"Example mod",targetVersion:"2.51",scanDetails:[{source:"Description",status:"not captured",chars:0}]});
assert.match(short.reason,/description was not captured/);
const optional=MCACompatibility.analyze({requirements:"ArchiveXL (optional)\nLevel 9 requirement\nNo requirements",targetVersion:"2.51"});
assert.equal(optional.compatibilityDetails.modCompatibility.dependencies.length,0);
assert.equal(optional.compatibilityDetails.modCompatibility.recommendedDependencies.length,1);
const title=MCACompatibility.analyze({title:"Silent SWAT. Mute All SWAT Voices. Works on v1.6 and The Fifth Gate DLC.",targetVersion:"1.6.1",updateAliases:["The Fifth Gate"],releaseUpdateKeywords:["The Fifth Gate"],releaseFamilyVersions:["1.6"]});
assert.equal(title.verdict,"likely_compatible");assert.equal(title.confidence,"medium");
const alias=MCACompatibility.analyze({title:"Syringe (Fifth Gate Updated)",targetVersion:"1.6.1",updateAliases:["Fifth Gate"]});
assert.equal(alias.verdict,"unverified");assert.ok(alias.recognizedUpdateTerms.includes("Fifth Gate"));
assert.ok(MCANexusPage.mergeText(["Teaser","Teaser\nNotes:\nWorks for 2.51."]).includes("Works for 2.51."));
console.log("Page evidence regressions passed: Steam app identity, author section separation, five dependencies, notes and issues, explicit title evidence, deduplication, missing-description diagnostics.");
