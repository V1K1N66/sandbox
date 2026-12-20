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
console.log("12 additional v0.5.8 regression scenarios passed.");
