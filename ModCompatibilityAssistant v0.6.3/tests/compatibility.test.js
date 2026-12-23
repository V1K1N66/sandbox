// Run with: node tests/compatibility.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../engine/compatibility.js'), 'utf8');
const context = { globalThis: {}, Date };
vm.createContext(context);
vm.runInContext(source, context);
const analyze = context.globalThis.MCACompatibility.analyze;
const aliases = ['The Fifth Gate', 'TFG'];

const titleAlias = analyze({
  title: 'Girls Frontline 2 Ultimate Skin Pack and Voice Pack (The Fifth Gate)',
  description: 'Adds characters to Ready or Not.', targetVersion: '1.6', updateAliases: aliases
});
assert.equal(titleAlias.verdict, 'unverified');
assert.ok(titleAlias.matchedEvidence.some(x => x.source === 'Mod title' && x.terms.includes('The Fifth Gate')));
const autoCandidate = analyze({ title: 'Girls Frontline 2 Ultimate Skin Pack and Voice Pack (The Fifth Gate)', targetVersion: '1.6' });
assert.ok(autoCandidate.possibleUpdateNameCandidates.some(x => x.phrase === 'The Fifth Gate'));


const punctuationAlias = analyze({ title: 'Mod for T.F.G.', targetVersion: '1.6', updateAliases: ['TFG'] });
assert.ok(punctuationAlias.matchedEvidence.some(x => x.terms.includes('TFG')));

const explicitPositive = analyze({
  title: 'More Equipment Slots (15-200) v1.6.1 - Ready or Not',
  description: 'Summary: Updated for RoN v1.6 "The Fifth Gate".',
  targetVersion: '1.6', updateAliases: aliases
});
assert.equal(explicitPositive.verdict, 'likely_compatible');
assert.deepEqual(Array.from(explicitPositive.possibleVersionMismatches), []);
assert.ok(explicitPositive.versionEvidence.some(x => x.version === '1.6.1' && x.classification === 'mod_version'));

const patchReference = analyze({
  title: 'Example mod', description: 'Updated for game version 1.6.1.', targetVersion: '1.6'
});
assert.equal(patchReference.verdict, 'unverified');
assert.ok(patchReference.possibleVersionMismatches.includes('1.6.1'));

const explicitNegative = analyze({
  title: 'Example mod', description: 'Not compatible with The Fifth Gate update.',
  targetVersion: '1.6', updateAliases: aliases
});
assert.equal(explicitNegative.verdict, 'potentially_incompatible');

// Common author wording missed by the prior forward-only compatibility patterns.
const versionThenSupported = analyze({ description: 'v1.6.1 supported.', targetVersion: '1.6.1' });
assert.equal(versionThenSupported.verdict, 'likely_compatible');
const supportedOnVersion = analyze({ description: 'Supported on game version 1.6.1.', targetVersion: '1.6.1' });
assert.equal(supportedOnVersion.verdict, 'likely_compatible');
const versionNotSupported = analyze({ description: 'v1.6.1 is not supported.', targetVersion: '1.6.1' });
assert.equal(versionNotSupported.verdict, 'potentially_incompatible');
const supportDenied = analyze({ description: 'Does not support game version 1.6.1.', targetVersion: '1.6.1' });
assert.equal(supportDenied.verdict, 'potentially_incompatible');

const lowTrustTitle = analyze({ title: 'Compatible with The Fifth Gate', targetVersion: '1.6', updateAliases: aliases });
assert.equal(lowTrustTitle.verdict, 'unverified');

const lowTrustCredits = analyze({ permissionsCredits: 'This mod is compatible with The Fifth Gate.', targetVersion: '1.6', updateAliases: aliases });
assert.equal(lowTrustCredits.verdict, 'unverified');

const details = analyze({
  description: 'Requires Framework X. Conflicts with Slot Overhaul. In multiplayer, host and clients must install the same version. Install this before the patch. Choose one file only.',
  targetVersion: 'latest'
}).compatibilityDetails.modCompatibility;
assert.equal(details.dependencies.length, 1);
assert.equal(details.conflicts.length, 1);
assert.equal(details.multiplayer.length, 1);
assert.equal(details.installOrder.length, 1);
assert.equal(details.optionalFiles.length, 1);

console.log('All 7 compatibility-engine test groups passed.');

// Regression cases supplied by the user (representative excerpts, not live-page tests).
const silent = analyze({title:"Silent SWAT. Mute All SWAT Voices. Works on v1.6 and The Fifth Gate DLC.",description:"Tested and working on the latest v1.6 update and The Fifth Gate DLC.",targetVersion:"latest",targetMode:"auto",aiDisclosure:"The AI Assisted tag requires significant evidence of development"});
assert.equal(silent.verdict,"likely_compatible");
assert.equal(silent.confidence,"medium");
assert.ok(!silent.recognizedUpdateTerms.includes("latest"));
assert.equal(silent.compatibilityDetails.modCompatibility.dependencies.length,0);
assert.ok(!silent.evidenceSources.includes("AI disclosure"));
const syringe=analyze({title:"Syringe - Revive and Heal Teammates (Fifth Gate Updated)",description:"Heal yourself and revive teammates in solo missions and friends-only co-op.\nIn friends-only co-op, players can revive each other.\nDownload the All-in-one under Optional files.",targetVersion:"latest"});
assert.equal(syringe.verdict,"unverified");
assert.ok(syringe.possibleUpdateNameCandidates.some(x=>x.phrase==="Fifth Gate"));
assert.equal(syringe.compatibilityDetails.modCompatibility.multiplayer.length,0);
assert.ok(syringe.compatibilityDetails.modCompatibility.multiplayerFeatures.length>0);
assert.ok(syringe.compatibilityDetails.modCompatibility.optionalFiles.length>0);
const carrier=analyze({title:"LSPD First Spear Siege-R Plate Carrier Vests (Fifth Gate DLC Ready)",description:"Default has markings, optional included with Lore Branding.",targetVersion:"1.6",updateAliases:["Fifth Gate"]});
assert.equal(carrier.verdict,"unverified");
assert.ok(carrier.recognizedUpdateTerms.includes("Fifth Gate"));
assert.equal(carrier.compatibilityDetails.modCompatibility.optionalFiles.length,0);
const cyberpunk=analyze({title:"World War Weapon Pack 2",description:"Notes:\nWorks for 2.5 and 2.51. Also included is a 2.31 version.\nLevel 9 requirement",targetVersion:"2.5.1"});
assert.equal(cyberpunk.verdict,"likely_compatible");
assert.equal(cyberpunk.confidence,"medium");
assert.ok(cyberpunk.versionEvidence.some(x=>x.version==="2.31"));
assert.equal(cyberpunk.compatibilityDetails.modCompatibility.dependencies.length,0);
assert.equal(analyze({description:"Works on the latest game update.",targetVersion:"1.6",targetMode:"manual"}).verdict,"unverified");
assert.equal(analyze({description:"Works on the latest v1.5 update.",targetVersion:"1.6",targetMode:"auto"}).verdict,"unverified");
assert.equal(analyze({description:"Does not work on v1.6.",targetVersion:"1.6"}).verdict,"potentially_incompatible");
assert.equal(analyze({description:"Should work on v1.6.",targetVersion:"1.6"}).verdict,"unverified");
assert.equal(analyze({description:"Works on update 1.6.0.",targetVersion:"1.6"}).verdict,"likely_compatible");
assert.equal(analyze({apiModVersion:"2.5.1",targetVersion:"2.5.1"}).verdict,"unverified");
assert.equal(analyze({description:"Requires Framework X version 2.5.1.",targetVersion:"2.5.1"}).verdict,"unverified");

// v0.6.2 regressions from the reported live-page results.
const archiveXl=analyze({
  title:"ArchiveXL",gameName:"Cyberpunk 2077",targetVersion:"2.51",targetMode:"auto",
  compatibility:"✓ Cyberpunk 2077 2.51\n✓ redscript 0.5.32+",
  installation:"Download the latest release\nRED4ext 1.32.0+"
});
assert.equal(archiveXl.verdict,"likely_compatible");
assert.ok(archiveXl.matchedEvidence.some(x=>x.source==="Compatibility section"&&x.polarity==="positive"&&x.text.includes("Cyberpunk 2077 2.51")));
assert.ok(archiveXl.versionEvidence.some(x=>x.version==="2.51"&&x.source==="Compatibility section"&&x.classification==="game_version_candidate"));
assert.ok(archiveXl.versionEvidence.some(x=>x.version==="0.5.32"&&x.classification==="unknown_version"));
assert.equal(archiveXl.relativeLatestEvidence,false);
const otherGameChecklist=analyze({title:"ArchiveXL",gameName:"Cyberpunk 2077",targetVersion:"2.51",compatibility:"✓ Ready or Not 2.51"});
assert.equal(otherGameChecklist.verdict,"unverified");
assert.equal(otherGameChecklist.matchedEvidence.length,0);
assert.ok(otherGameChecklist.versionEvidence.some(x=>x.version==="2.51"&&x.classification==="unknown_version"));
const archiveXlCross=analyze({title:"ArchiveXL",gameName:"Cyberpunk 2077",targetVersion:"2.51",compatibility:"✗ Cyberpunk 2077 2.51"});
assert.equal(archiveXlCross.verdict,"potentially_incompatible");
assert.ok(archiveXlCross.matchedEvidence.some(x=>x.source==="Compatibility section"&&x.polarity==="negative"));
const genericLatestRelease=analyze({title:"ArchiveXL",gameName:"Cyberpunk 2077",targetVersion:"2.51",targetMode:"auto",installation:"Download the latest release"});
assert.equal(genericLatestRelease.verdict,"unverified");
assert.equal(genericLatestRelease.relativeLatestEvidence,false);
assert.equal(genericLatestRelease.matchedEvidence.length,0);
const gameNamedGenericLatestRelease=analyze({title:"ArchiveXL",gameName:"Cyberpunk 2077",targetVersion:"2.51",targetMode:"auto",installation:"Download the latest release for Cyberpunk 2077"});
assert.equal(gameNamedGenericLatestRelease.verdict,"unverified");
assert.equal(gameNamedGenericLatestRelease.relativeLatestEvidence,false);
assert.equal(gameNamedGenericLatestRelease.matchedEvidence.length,0);

const redLocations=analyze({
  title:"RedLocations",gameName:"Cyberpunk 2077",targetVersion:"2.51",targetMode:"auto",
  description:"This means that a mod made for version 2.31 of the game will not work correctly on game version 2.5 or 2.51.\nDR - Automagically patches location mods made for 2.31 to work on 2.5 and 2.51, and back again!\nLocation mods made for 2.31 work on 2.5 and 2.51.\nMods made for 2.5 work on 2.51.\nLocation mods made for 2.5 or 2.51 work on 2.31.\nArchiveXL does not support it on 2.5 and 2.51 (currently at least).\nGame version 2.31, 2.5 or 2.51."
});
assert.equal(redLocations.verdict,"likely_compatible");
assert.ok(redLocations.matchedEvidence.some(x=>x.polarity==="mention"&&x.text.startsWith("This means that a mod made for version 2.31")));
assert.ok(redLocations.matchedEvidence.some(x=>x.polarity==="positive"&&x.text.startsWith("DR - Automagically patches location mods")));
assert.ok(redLocations.matchedEvidence.some(x=>x.polarity==="mention"&&x.text.startsWith("ArchiveXL does not support it")));
assert.ok(!redLocations.matchedEvidence.some(x=>x.polarity==="negative"&&x.text.startsWith("ArchiveXL does not support it")));
const reversedVersionRoles=analyze({title:"RedLocations",targetVersion:"2.51",description:"Location mods made for 2.5 or 2.51 work on 2.31."});
assert.equal(reversedVersionRoles.verdict,"unverified");
assert.ok(reversedVersionRoles.matchedEvidence.some(x=>x.polarity==="mention"));
const explicitPageModNegative=analyze({title:"RedLocations",targetVersion:"2.51",description:"RedLocations does not work correctly on game version 2.51."});
assert.equal(explicitPageModNegative.verdict,"potentially_incompatible");
const pronounPageModNegative=analyze({title:"RedLocations",targetVersion:"2.51",description:"It does not work on game version 2.51."});
assert.equal(pronounPageModNegative.verdict,"potentially_incompatible");
const pronounPageModPositive=analyze({title:"RedLocations",targetVersion:"2.51",description:"It works on game version 2.51."});
assert.equal(pronounPageModPositive.verdict,"likely_compatible");

const marpat=analyze({
  title:"MARPAT Domestic Guard",gameName:"Ready or Not",targetVersion:"1.6.1",targetMode:"auto",
  updateAliases:["The Fifth Gate","Fifth Gate","The Fifth Gate DLC"],
  description:"Reskins the Domestic Guard Set (DLC 05/The Fifth Gate) to classic MARPAT.",
  requirements:"Requires DLC 05/The Fifth Gate."
});
assert.equal(marpat.verdict,"unverified");
assert.ok(marpat.matchedEvidence.some(x=>x.source==="Description"&&x.polarity==="mention"&&x.text.includes("The Fifth Gate")));
assert.ok(marpat.matchedEvidence.some(x=>x.source==="Requirements"&&x.polarity==="requirement"));
assert.match(marpat.reason,/DLC\/content requirement/);
assert.match(marpat.reason,/Ready or Not 1\.6\.1/);
assert.match(marpat.reason,/not whether the mod supports/);
const adaOutfit=analyze({
  title:"Ada Wong (Outfit) - Resident Evil 4 Remake (V1.6)",gameName:"Ready or Not",targetVersion:"1.6.1",targetMode:"auto",
  updateAliases:["The Fifth Gate"],description:"Outfit for Ada Wong, inspired by Resident Evil 4 Remake."
});
assert.equal(adaOutfit.verdict,"unverified");
assert.ok(adaOutfit.versionEvidence.some(x=>x.version==="1.6"&&x.classification==="mod_version"));

// v0.6.3 cross-project improvements: narrow categorization and cue-bounded ranges.
const multiplayerWeapons=analyze({
  title:"Submachine Guns As Secondary Weapon",
  notes:"For the mod to work in multiplayer, all players need to have the mod (note: if you only have the MP5 and the other player only has the P90, the mod does not work, both players need the MP5 and the P90)."
}).compatibilityDetails.modCompatibility;
assert.equal(multiplayerWeapons.dependencies.length,0);
assert.ok(multiplayerWeapons.multiplayer.some(x=>x.text.includes("both players need the MP5")));
const everyoneInstall=analyze({notes:"Everyone needs to install this mod for co-op."}).compatibilityDetails.modCompatibility;
assert.equal(everyoneInstall.dependencies.length,0);
assert.equal(everyoneInstall.multiplayer.length,1);
const playerRequiresWeapon=analyze({notes:"All players require the MP5 in multiplayer."}).compatibilityDetails.modCompatibility;
assert.equal(playerRequiresWeapon.dependencies.length,0);
assert.equal(playerRequiresWeapon.multiplayer.length,1);
const publicDiscussion=analyze({installation:"I prefer public discussions so that everyone can use shared knowledge."}).compatibilityDetails.modCompatibility;
assert.equal(publicDiscussion.multiplayerFeatures.length,0);
const knownIssuePromo=analyze({bugs:"Shotguns don't have a category.\nShotguns use the PISTOL category.\nTry my other loadout mods:\nAssault Rifles As Secondary Weapon\nSubmachine Guns As Secondary Weapon"}).compatibilityDetails.modCompatibility;
assert.deepEqual(Array.from(knownIssuePromo.knownIssues,x=>x.text),["Shotguns don't have a category.","Shotguns use the PISTOL category."]);
const historicalPatch=analyze({targetVersion:"1.6.1",changelog:"Updated to Patch 1.5.2."});
assert.ok(!historicalPatch.possibleVersionMismatches.includes("1.5.2"));
assert.match(adaOutfit.reason,/title.*1\.6/i);
assert.match(adaOutfit.reason,/Ready or Not 1\.6\.1/);
const openEndedSupport=analyze({title:"RED4ext",gameName:"Cyberpunk 2077",targetVersion:"2.51",description:"Add support for patch 2.31 and newer."});
assert.equal(openEndedSupport.verdict,"likely_compatible");
assert.equal(openEndedSupport.confidence,"medium");
assert.ok(openEndedSupport.matchedEvidence.some(x=>x.polarity==="positive"&&x.terms.includes("2.31+")));
const openEndedNegative=analyze({title:"Example mod",gameName:"Ready or Not",targetVersion:"1.6.1",description:"Unsupported on game version 1.6 and newer."});
assert.equal(openEndedNegative.verdict,"potentially_incompatible");
assert.equal(openEndedNegative.confidence,"medium");
const openEndedNotCompatible=analyze({title:"Example mod",targetVersion:"1.6.1",description:"Not compatible with patch 1.6 and newer."});
assert.equal(openEndedNotCompatible.verdict,"potentially_incompatible");
assert.equal(openEndedNotCompatible.confidence,"medium");
const openEndedException=analyze({title:"Example mod",targetVersion:"2.51",description:"Supports patch 2.31 and newer, but not 2.51."});
assert.equal(openEndedException.verdict,"unverified");
assert.ok(openEndedException.matchedEvidence.some(x=>x.text.includes("but not 2.51")&&x.polarity==="mention"));
const openEndedExcluded=analyze({title:"Example mod",targetVersion:"1.6.1",description:"Unsupported on game version 1.6 and newer, except 1.6.1."});
assert.equal(openEndedExcluded.verdict,"unverified");
const belowOpenEndedFloor=analyze({title:"Example mod",targetVersion:"2.2",description:"Supports patch 2.31 and newer."});
assert.equal(belowOpenEndedFloor.verdict,"unverified");
const openEndedMention=analyze({title:"Example mod",targetVersion:"2.51",description:"Patch 2.31 and newer."});
assert.equal(openEndedMention.verdict,"unverified");
assert.ok(!openEndedMention.matchedEvidence.some(x=>x.polarity==="positive"||x.polarity==="negative"));
console.log("12 prior regression scenarios, 12 v0.6.2 report-specific cases, and v0.6.3 cross-project cases passed.");
