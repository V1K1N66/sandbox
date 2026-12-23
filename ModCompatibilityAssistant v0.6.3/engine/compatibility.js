(() => {
  "use strict";
  const VERSION_PATTERN = /\b(?:v(?:ersion)?\s*)?(\d{1,4}(?:\.\d{1,4}){1,5}(?:[-+._]?[a-z][a-z0-9]*)?)\b/gi;
  const POSITIVE = [
    /\bcompatible\s+(?:with|on|for|under|in)\b/i, /\bsupports?\b/i, /\bworks?\s+(?:with|on|for|under)\b/i,
    /\bsupported\s+(?:(?:on|with|for|under|in)\s+)?(?:the\s+)?(?:game\s+)?(?:version\s*)?v?\d/i,
    /\bv?\d{1,4}(?:\.\d{1,4}){1,5}\s+(?:(?:is|was|now)\s+)?(?:fully\s+)?(?:supported|compatible)\b/i,
    /\btested\s+(?:on|with|for|against)\b/i, /\bupdated\s+for\b/i,
    /\bworking\s+(?:on|with|for)\b/i, /\bconfirmed\s+(?:for|working)\b/i,
    /\bfully\s+functional\s+(?:on|with|under)\b/i, /\bno\s+issues\s+(?:on|with|under)\b/i,
    /\b(?:patch(?:ed)?|updated)\s+to\s+(?:support|work\s+with)\b/i
  ];
  const NEGATIVE = [
    /\bnot\s+compatible\s+with\b/i, /\bincompatible\s+with\b/i,
    /\bnot\s+(?:fully\s+)?supported\s+(?:(?:on|with|for|under|in)\s+)?(?:the\s+)?(?:game\s+)?(?:version\s*)?v?\d/i,
    /\bv?\d{1,4}(?:\.\d{1,4}){1,5}\s+(?:(?:is|was|now)\s+)?not\s+(?:fully\s+)?(?:supported|compatible)\b/i,
    /\b(?:does\s+not|doesn[’\x27]t|will\s+not|won[’\x27]t)\s+support\b/i,
    /\b(?:does\s+not|doesn[’\x27]t|will\s+not|won[’\x27]t|cannot|can[’\x27]t)\s+work(?:\s+(?:correctly|properly|at\s+all|as\s+expected))?\s+(?:with|on|for|under|in)\b/i,
    /\bwon['’]?t\s+work\s+with\b/i, /\bno\s+longer\s+works?\s+(?:with|on|for)\b/i,
    /\bbroken\s+(?:by|on|with)\b/i, /\bunsupported\s+(?:on|for|with)\b/i,
    /\bnot\s+working\s+(?:on|with)\b/i, /\bcauses?\s+(?:crashes|issues)\s+(?:on|with)\b/i
  ];
  const REQUIRE = [/\brequires?\b/i, /\bneeds?\b/i, /\bonly\s+works?\s+with\b/i, /\bmust\s+have\b/i];
  const unique = a => [...new Set(a.filter(Boolean))];
  const norm = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
  const escapeRegExp = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function extractVersions(text) {
    const out = []; VERSION_PATTERN.lastIndex = 0; let m;
    while ((m = VERSION_PATTERN.exec(String(text || ""))) && out.length < 300) out.push(m[1]);
    return unique(out);
  }
  function splitSentences(text) {
    return String(text || "").replace(/\r/g, "\n").split(/(?<=[.!?])\s+|\n+|\s*;\s*|\s+(?:but(?!\s+not)|however|whereas)\s+/i).map(s => s.trim()).filter(Boolean).slice(0, 2200);
  }
  function aliasList(values) {
    return unique((Array.isArray(values) ? values : String(values || "").split(/[\n,;]+/)).map(x => String(x).trim()).filter(x => x.length > 1 && !/^(?:latest|current|newest|most recent)(?: game)?(?: version| update| patch| build| release)?$/i.test(x)).slice(0, 150));
  }
  function containsTerm(sentence, term) {
    const t = String(term || "").trim(); if (!t) return false;
    if (/^\d+(?:\.\d+){1,5}$/.test(t)) return new RegExp(`(^|[^0-9.])${escapeRegExp(t)}(?=$|[^0-9.])`, "i").test(sentence);
    if (/^[A-Z]{2,6}$/.test(t)) {
      const acronym = [...t].map(escapeRegExp).join("[\\s._-]*");
      if (new RegExp(`(^|[^a-z0-9])${acronym}(?=$|[^a-z0-9])`, "i").test(sentence)) return true;
    }
    const escaped = escapeRegExp(t).replace(/\s+/g, "[\\s._-]+");
    return new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, "i").test(sentence);
  }
  function numericParts(v) { const m = String(v || "").match(/\d+(?:\.\d+){1,5}/); return m ? m[0].split(".").map(Number) : null; }
  function nearbyVersion(target, candidate) {
    const a = numericParts(target), b = numericParts(candidate); if (!a || !b || a.length < 2 || b.length < 2 || a[0] !== b[0]) return false;
    const n = Math.max(a.length, b.length), aa = [...a, ...Array(n-a.length).fill(0)], bb = [...b, ...Array(n-b.length).fill(0)];
    let diff = 0; for (let i=1;i<n;i++) diff += Math.abs(aa[i]-bb[i]);
    return diff > 0 && diff <= 2;
  }
  function classifyVersion(value, source, sentence, gameName="") {
    if (/^(?:Nexus mod version|Version metadata)$/i.test(source) || /\b(?:mod|plugin|framework|loader)\s+(?:version\s*)?v?\d/i.test(sentence)) return "mod_version";
    if (/\b(?:file|download|archive)\s+(?:version|v\d)/i.test(sentence)) return "file_version";
    // A labeled compatibility list can identify the game's version without a verb,
    // but only when the line names the current game (not a dependency's version).
    if (/^Compatibility section$/i.test(source) && gameName && containsTerm(sentence,gameName)) return "game_version_candidate";
    // Explicit support/patch language is useful even in a file description.
    if (/\b(?:game|patch|update|build|hotfix|release)\s+(?:version\s*)?v?\d/i.test(sentence) ||
        /\bv?\d+(?:\.\d+)+\s+(?:game\s+)?(?:update|patch|release)\b/i.test(sentence) ||
        /\b(?:supported|unsupported|compatible|incompatible)\s+(?:(?:on|with|for|under|in)\s+)?(?:the\s+)?(?:game\s+)?(?:version\s*)?v?\d/i.test(sentence) ||
        /\bv?\d{1,4}(?:\.\d{1,4}){1,5}\s+(?:(?:is|was|now)\s+)?(?:not\s+)?(?:fully\s+)?(?:supported|compatible|unsupported|incompatible)\b/i.test(sentence) ||
        /\b(?:works?|working|compatible|supported|tested|updated|supports?)\s+(?:(?:with|on|for|under|to|against)\s+)?(?:the\s+)?(?:latest\s+)?(?:[\w'’-]+\s+){0,2}v?\d/i.test(sentence)) return "game_version_candidate";
    if (/^File/i.test(source)) return "file_version";
    if (/Mod title/i.test(source)) return "mod_version";
    return "unknown_version";
  }
  function numericEquivalent(a, b) {
    const x = numericParts(a), y = numericParts(b);
    if (!x || !y) return false;
    while(x.length > 2 && x[x.length-1] === 0) x.pop();
    while(y.length > 2 && y[y.length-1] === 0) y.pop();
    return x.join(".") === y.join(".");
  }
  function shorthandMatch(target, candidate) {
    // A compact spelling is only an inference and always medium confidence.
    const compact = v=>{const m=String(v).match(/^(\d+)\.(\d)\.(\d)$/);return m?m[1]+"."+m[2]+m[3]:null;};
    return compact(target)===candidate || compact(candidate)===target;
  }
  function compareNumericVersions(a,b) {
    const x=numericParts(a),y=numericParts(b);if(!x||!y)return null;
    for(let i=0,n=Math.max(x.length,y.length);i<n;i++){const left=x[i]??0,right=y[i]??0;if(left!==right)return left>right?1:-1;}
    return 0;
  }
  function lastPolarityCue(sentence) {
    let latest=null;
    for(const [polarity,patterns] of [["positive",POSITIVE],["negative",NEGATIVE]])for(const pattern of patterns){
      const flags=pattern.flags.replace(/[gy]/g,"")+"g",re=new RegExp(pattern.source,flags);let match;
      while((match=re.exec(sentence))){
        const cue={polarity,start:match.index,end:match.index+match[0].length};
        if(!latest||cue.end>latest.end||(cue.end===latest.end&&polarity==="negative"))latest=cue;
        if(!match[0].length)re.lastIndex++;
      }
    }
    return latest;
  }
  function openEndedVersionClaim(sentence,target,source,gameName="") {
    if(!numericParts(target))return null;
    sentence=String(sentence||"");
    const match=sentence.match(/\b(?:game\s+)?(?:patch|update|version)\s+v?(\d{1,4}(?:\.\d{1,4}){1,5})\s*(\+|(?:and|or)\s+(?:newer|higher|later|above|greater)|and\s+up|onwards?)(?=$|[^a-z0-9])/i);
    if(!match||classifyVersion(match[1],source,sentence,gameName)!=="game_version_candidate")return null;
    const gameVersions=extractVersions(sentence).filter(v=>classifyVersion(v,source,sentence,gameName)==="game_version_candidate");
    if(gameVersions.length!==1||!numericEquivalent(gameVersions[0],match[1]))return null;
    const cue=lastPolarityCue(sentence),rangeEnd=match.index+match[0].length;
    if(!cue||cue.end<match.index-80||cue.start>rangeEnd+40)return null;
    const exception=sentence.slice(rangeEnd).match(/\b(?:but\s+not|except|excluding|other than|unless|not including)\b([^.!?]*)/i);
    if(exception&&targetInText(exception[1],target,[]))return null;
    const equivalent=numericEquivalent(target,match[1])||shorthandMatch(target,match[1]);
    const comparison=equivalent?0:compareNumericVersions(target,match[1]);if(comparison===null||comparison<0)return null;
    return {floor:match[1],label:`${match[1]}+`,polarity:cue.polarity};
  }
  function targetInText(text,target,aliases) {
    const versionTarget=String(target||"").trim();
    if(numericParts(versionTarget)&&extractVersions(text).some(v=>numericEquivalent(versionTarget,v)||shorthandMatch(versionTarget,v)))return true;
    return aliasList(aliases).some(alias=>containsTerm(text,alias));
  }
  function targetInCompatibilityRelation(sentence,target,aliases,latestReference=false) {
    if(latestReference)return true;
    const cues=[
      /\b(?:compatible|incompatible|supported|unsupported)\s+(?:with|on|for|under|in)\b/gi,
      /\b(?:supports?|supporting)\b/gi,
      /\b(?:works?|working)(?:\s+(?:correctly|properly|fully|well))?\s+(?:with|on|for|under)\b/gi,
      /\btested\s+(?:on|with|for|against)\b/gi,
      /\bupdated\s+for\b/gi,
      /\b(?:patch(?:ed)?|updated)\s+to\s+(?:support|work\s+(?:with|on|for))\b/gi,
      /\bno\s+issues\s+(?:on|with|under)\b/gi,
      /\bfully\s+functional\s+(?:on|with|under)\b/gi,
      /\bbroken\s+(?:by|on|with|for)\b/gi
    ];
    for(const cue of cues){
      cue.lastIndex=0;let match;
      while((match=cue.exec(sentence))){
        const operand=sentence.slice(match.index+match[0].length);
        const stop=operand.search(/\b(?:but\s+not|except|however|whereas)\b/i);
        if(targetInText(stop<0?operand:operand.slice(0,stop),target,aliases))return true;
      }
    }
    // Also support the common reversed form “v1.6.1 supported”.
    if(numericParts(target)){
      const reversed=/\b(v?\d{1,4}(?:\.\d{1,4}){1,5})\s+(?:(?:is|was|now)\s+(?:not\s+)?)?(?:fully\s+)?(?:supported|compatible|unsupported|incompatible)\b/gi;
      let match;while((match=reversed.exec(sentence)))if(numericEquivalent(target,match[1])||shorthandMatch(target,match[1]))return true;
    }
    for(const alias of aliasList(aliases)){
      const escaped=escapeRegExp(alias).replace(/\s+/g,"[\\s._-]+");
      if(new RegExp(`(^|[^a-z0-9])${escaped}(?:\\s+(?:is|was|now))?\\s+(?:fully\\s+)?(?:supported|compatible|unsupported|incompatible)\\b`,"i").test(sentence))return true;
    }
    return false;
  }
  function compatibilityListPolarity(item,gameName) {
    if(!/^Compatibility section$/i.test(item.source)||!gameName||!containsTerm(item.sentence,gameName))return "";
    const positive=/[✓✔☑✅]/u.test(item.sentence),negative=/[✗✘☒❌]/u.test(item.sentence);
    return positive===negative?"":positive?"positive":"negative";
  }
  function unrelatedNamedSubject(sentence,title) {
    const match=String(sentence||"").match(/^\s*(?:[Tt]he\s+)?([A-Z][A-Za-z0-9'’._+-]*(?:\s+[A-Z][A-Za-z0-9'’._+-]*){0,2})(?:\s+(?:mod|plugin|framework|tool|library|loader|engine|extension))?\s+(?:(?:does\s+not|doesn[’']t|will\s+not|won[’']t|cannot|can[’']t)\s+(?:fully\s+)?(?:support|work)|(?:is|are|was|were)\s+(?:not\s+)?(?:fully\s+)?(?:compatible|incompatible|supported|unsupported|broken)|(?:supports?|works?|working)\s+)/);
    if(!match)return false;
    const subjectText=norm(match[1]);
    if(/^v?\d+(?:\.\d+)+$/i.test(match[1])||/^(?:it|this|that|they|we|i|he|she|you|there|does not|doesn t|will not|won t|cannot|can t|is not|are not|was not|were not|not|tested(?: and)?|working(?: and)?|works?|supports?|supported|updated|add|adds|added|adding|compatible|incompatible|broken|confirmed)$/i.test(subjectText))return false;
    const prefix=match[0];if(/\b(?:this|that|current|our|my|the|a|an)\s+(?:mod|plugin|framework|tool|library|loader|engine|extension)\b/i.test(prefix))return false;
    const subject=subjectText.replace(/^(?:the|a|an)\s+/,""),pageTitle=norm(title).replace(/^(?:the|a|an)\s+/,"");
    return !subject||!pageTitle||!(pageTitle===subject||pageTitle.startsWith(subject+" ")||subject.startsWith(pageTitle+" "));
  }
  function genericModStatement(sentence) {
    return /^\s*(?:(?:this|that)\s+means\s+that\s+)?(?:(?:a|an|any|some|other)\s+)?(?:location\s+)?mods?\b/i.test(sentence);
  }
  function findRules(items, requirementLinks=[]) {
    const out = { dependencies: [], conflicts: [], multiplayer: [], multiplayerFeatures: [], installOrder: [], optionalFiles: [], unverifiedFeatures: [], knownIssues: [], recommendedDependencies: [] };
    const seen = {};
    let skippingRelatedModPromos=false,previousSource="";
    const add = (key, item, kind) => {
      const id = key+"|"+norm(item.sentence); if(seen[id]) return; seen[id]=true;
      const entry={source:item.source,text:item.sentence,kind};
      if(key==="dependencies"||key==="recommendedDependencies"){
        const link=requirementLinks.find(x=>containsTerm(item.sentence,x.name));
        try{const u=new URL(link?.url);if(u.origin==="https://www.nexusmods.com"&&/^\/(?:games\/)?[^/]+\/mods\/\d+\/?$/.test(u.pathname))entry.url=u.href;}catch{}
      }
      out[key].push(entry);
    };
    for (const item of items) {
      const s = item.sentence;
      if(item.source!==previousSource){skippingRelatedModPromos=false;previousSource=item.source;}
      if(item.source==="Known issues"){
        if(/^\s*try\s+(?:my|our)\s+other\b/i.test(s)){skippingRelatedModPromos=true;continue;}
        if(!skippingRelatedModPromos&&s.length>12&&!/^(?:none|n\/a|no known issues)\b/i.test(s))add("knownIssues",item,"known_issue");
        if(skippingRelatedModPromos)continue;
      }
      if (/^(?:Permissions and credits|Mod title|Version notes|Nexus mod version|File titles)$/i.test(item.source)) continue;
      const gameContext = /\b(?:game|patch|update|dlc)\b/i.test(s) && /\d+\.\d+/.test(s);
      const inGame = /\b(?:level\s*\d+|skill|perk|crafting|vendor|attribute|quest|development history)\b/i.test(s);
      const linked = requirementLinks.find(x=>containsTerm(s,x.name));
      const requirementSource=/^Requirements$/i.test(item.source);
      const optional=/\b(?:optional|recommended|suggested|not required|only if you (?:want|use))\b/i.test(s);
      const negativeRequirement=/\b(?:does not|doesn't|no|not|do not|don't)\s+require[sd]?\b/i.test(s);
      // Mod names appear as bare links/list entries in Requirements; accept
      // short name-like entries only there (not in arbitrary descriptions).
      const standalone=requirementSource && /^[\p{L}\p{N}][\p{L}\p{N} ._+()&'’-]{1,90}$/u.test(s) &&
        /[A-Za-z]/.test(s) && s.split(/\s+/).length<=8 &&
        !/^(?:none|n\/a|no requirements|requirements|dependencies|mod name|notes|nexus requirements|off-site requirements|permissions|credits|shout[-\s]?outs?|special thanks|required|optional|download|version|level|all|any|game|base game|the game|no other mods)\b/i.test(s) &&
        !/\b(?:works?|supports?|compatible|tested|updated|install|use|needed|requires?|required|must|only|you|your|if|for|game version|patch)\b/i.test(s);
      const multiplayerPlayerNeed=/\b(?:(?:all\s+)?players?|clients?|hosts?|everyone)\s+(?:also\s+)?(?:need(?:s)?|require[sd]?|must|have to)\b/i.test(s);
      const explicit=(!multiplayerPlayerNeed&&/\b(?:requires?|depends on|dependent on)\s+(?:the\s+)?[A-Z][\w-]+/i.test(s)) ||
        (!multiplayerPlayerNeed&&/\bneeds?\s+(?:the\s+)?[A-Z][\w-]+/i.test(s)) ||
        (!multiplayerPlayerNeed&&/\bneeds?\s+(?:the\s+)?(?:mod|framework|plugin|library|dependency)\b/i.test(s)) ||
        /\b(?:is|are)\s+(?:a\s+)?required\s+(?:file|mod|framework|dependency|plugin|library)\b/i.test(s) ||
        (requirementSource && /\b(?:requires?|required|dependency|dependencies|must install)\b/i.test(s));
      if(!gameContext && !inGame && !negativeRequirement && (explicit||standalone||(requirementSource&&linked))){
        if(optional)add("recommendedDependencies",item,"optional_or_recommended");
        else add("dependencies",item,linked?"linked_requirement":standalone?"listed_requirement":"dependency");
      }
      if (!gameContext && /\b(conflict(?:s|ing)?\s+with|incompatible\s+with|do not use with|don't use with|cannot be used with|overwrites?\s+(?:the\s+)?same|same\s+(?:file|record|slot|loadout))\b/i.test(s) && !/\b(?:no|does not|doesn't|not)\s+conflict/i.test(s)) add("conflicts", item, "conflict");
      const multiplayerContext=/\b(multiplayer|co[- ]?op|lobby|host|clients?|all players)\b/i.test(s);
      const everyoneRequirement=/\beveryone\b/i.test(s)&&/\b(?:must|need(?:s)?|have to|require[sd]?|cannot|does not work)\b/i.test(s);
      if (multiplayerContext||everyoneRequirement) {
        if (/\b(?:must|need(?:s)?(?: to)?|have to|require[sd]?|only works|cannot|does not work|not supported|same version|both.*install)\b/i.test(s)) add("multiplayer", item, "multiplayer_requirement");
        else add("multiplayerFeatures", item, "multiplayer_feature");
      }
      if (/\b(install\s+(?:this|the|mod|file).{0,50}before|install\s+.{1,60}\s+before\s+(?:installing\s+)?(?:this|the|mod|file)|before\s+installing|load\s+order|installation\s+order|install\s+first)\b/i.test(s)) add("installOrder", item, "install_order");
      if (/\b(?:optional\s+(?:file|download|version|patch)|(?:download|install)\b.{0,100}\boptional|choose\s+one|only\s+install\s+one|do\s+not\s+install\s+both|don't\s+install\s+both|pick\s+one)\b/i.test(s)) add("optionalFiles", item, "optional_file_rule");
      if (/\b(not\s+(?:fully\s+)?tested|untested|not\s+verified|may\s+not\s+work|unknown\s+if|not\s+confirmed)\b/i.test(s)) add("unverifiedFeatures", item, "unverified_feature");
    }
    for (const key of Object.keys(out)) out[key] = out[key].slice(0, 40);
    return out;
  }
  function extractUpdateNameCandidates(payload) {
    const candidates = [];
    const add = (value, source, pattern) => {
      const phrase = String(value || "").replace(/\s+/g, " ").trim().replace(/\s+(?:DLC\s+)?(?:Updated|Ready|Compatible|Supported|Update|Patch)$/i, "");
      if (!phrase || phrase.length < 5 || phrase.length > 55 || /\d/.test(phrase)) return;
      const words = phrase.split(/\s+/);
      if (words.length < 2 || words.length > 6) return;
      if (/^(?:ready or not|girls frontline|ultimate skin pack|voice pack|mod compatibility|version update)$/i.test(phrase)) return;
      if (!/^[A-Z][A-Za-z’'-]*(?:\s+[A-Z][A-Za-z’'-]*){1,5}$/.test(phrase)) return;
      candidates.push({ phrase, source, pattern });
    };
    const title = String(payload.title || "");
    for (const m of title.matchAll(/[([{]([^()[\]{}]{4,55})[)\]}]/g)) add(m[1], "Mod title", "parenthetical_title_phrase");
    for (const m of title.matchAll(/(?:\s[-–—:]\s)([A-Z][A-Za-z’'-]*(?:\s+[A-Z][A-Za-z’'-]*){1,5})$/g)) add(m[1], "Mod title", "title_suffix_phrase");
    for (const [source, value] of [["Mod title", title], ["Summary", payload.summary], ["Description", payload.description], ["Changelog", payload.changelog]]) {
      const text = String(value || "");
      for (const m of text.matchAll(/[“”"']([A-Z][A-Za-z’'-]*(?:\s+[A-Z][A-Za-z’'-]*){1,5})[“”"']/g)) add(m[1], source, "quoted_title_phrase");
      for (const m of text.matchAll(/\b(?:update|patch|expansion|chapter|season|dlc)\s+(?:called|named)?\s*([A-Z][A-Za-z’'-]*(?:\s+[A-Z][A-Za-z’'-]*){1,5})/g)) add(m[1], source, "update_keyword_phrase");
    }
    const seen = new Set();
    return candidates.filter(x => { const k = norm(x.phrase); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 20);
  }
  function analyze(payload) {
    const sections = [
      ["Mod title", payload.title], ["Author notes", payload.notes], ["Compatibility section", payload.compatibility], ["Requirements", payload.requirements],
      ["Known issues", payload.bugs], ["Changelog", payload.changelog], ["Installation instructions", payload.installation],
      ["Description", payload.description], ["Summary", payload.summary],
      ["File titles", payload.fileNames], ["File descriptions", payload.fileDescriptions], ["File titles and descriptions", !payload.fileNames && !payload.fileDescriptions ? payload.filesText : ""],
      ["Permissions and credits", payload.permissionsCredits], ["Version notes", payload.versionNotes],
      ["Nexus API summary", payload.apiSummary], ["Nexus API description", payload.apiDescription], ["Nexus mod version", payload.apiModVersion]
    ].filter(x => x[1]);
    const fullText = sections.map(x => x[1]).join("\n\n").slice(0, 120000);
    const seenSentences=new Set();
    const sentences = sections.flatMap(([source, text]) => splitSentences(text).filter(sentence=>{
      if(/AI Assisted tag requires significant evidence|development history \(project file history/i.test(sentence))return false;
      // Dedupe overlapping author sections only. Titles/file metadata retain
      // their separate trust context even when prose happens to repeat them.
      if(/^(?:Mod title|Version notes|Nexus mod version|File titles)$/.test(source))return true;
      const k=sentence.toLowerCase().replace(/\s+/g," ").trim();
      if(seenSentences.has(k))return false;
      seenSentences.add(k);return true;
    }).map(sentence => ({ source, sentence })));
    const target = String(payload.targetVersion || "").trim();
    const aliases = aliasList(payload.updateAliases);
    const gameName = String(payload.gameName || "").trim();
    const releaseFamilies=aliasList(payload.releaseFamilyVersions).filter(v=>/^\d+(?:\.\d+)+$/.test(v));
    const releaseNames=aliasList(payload.releaseUpdateKeywords).filter(k=>aliases.includes(k));
    const automatic = payload.targetMode === "auto" || !target || target.toLowerCase() === "latest";
    const targetTerms = unique([target && !/^latest$/i.test(target) ? target : "", ...aliases].filter(Boolean));
    const matches = [];
    for (const item of sentences) {
      const versions = extractVersions(item.sentence);
      const title = item.source === "Mod title";
      const metadata = /^(?:Nexus mod version|Version notes)$/i.test(item.source);
      const explicitNumericTitle=title && versions.some(v=>classifyVersion(v,item.source,item.sentence,gameName)==="game_version_candidate") && (POSITIVE.some(p=>p.test(item.sentence))||NEGATIVE.some(p=>p.test(item.sentence)));
      const lowTrustSource = (title&&!explicitNumericTitle) || metadata || /^(?:Permissions and credits|File titles)$/i.test(item.source) || (item.source==="Requirements"&&!/\b(?:game|patch|update|release|dlc)\b/i.test(item.sentence));
      const gameVersions = versions.filter(v => classifyVersion(v,item.source,item.sentence,gameName) === "game_version_candidate");
      const rangeClaim=openEndedVersionClaim(item.sentence,target,item.source,gameName);
      const shorthand = gameVersions.find(v => shorthandMatch(target,v));
      const matched = targetTerms.filter(term => {
        if (/^\d+(?:\.\d+)+$/.test(term)) {
          if (metadata || !gameVersions.some(v => numericEquivalent(term,v) || shorthandMatch(term,v))) return false;
          return true;
        }
        return !metadata && containsTerm(item.sentence, term);
      });
      const latestCue=/\b(?:latest|current|newest|most recent)\s+(?:game\s+)?(?:v(?:ersion)?\s*\d+(?:\.\d+)+\s+)?(?:version|update|patch|build|release)\b/i.test(item.sentence);
      const currentGameContext=/\bgame\b/i.test(item.sentence)||(gameName&&containsTerm(item.sentence,gameName))||aliases.some(alias=>containsTerm(item.sentence,alias))||gameVersions.length>0;
      const latestCompatibilityCue=POSITIVE.some(pattern=>pattern.test(item.sentence))||NEGATIVE.some(pattern=>pattern.test(item.sentence));
      const latestReference=automatic&&latestCue&&currentGameContext&&latestCompatibilityCue;
      // A statement about an explicitly different numeric release does not become
      // current merely because it contains "latest" or a broad expansion keyword.
      const exactMatch=gameVersions.some(v=>numericEquivalent(target,v)||shorthandMatch(target,v));
      // A publisher-linked major update may be relevant to the current patch,
      // but requires the named update too; do not infer adjacent patches.
      const familyMatch=!exactMatch && gameVersions.length>0 &&
        gameVersions.every(v=>releaseFamilies.includes(v)) &&
        releaseNames.some(name=>containsTerm(item.sentence,name));
      const otherSpecific = !!numericParts(target) && gameVersions.length && !exactMatch && !familyMatch && !rangeClaim;
      const relative = (latestReference||!!rangeClaim) && !otherSpecific;
      if (!matched.length && !relative) continue;
      const terms = [...matched];
      if(rangeClaim)terms.push(rangeClaim.label);
      const ambiguousPolarity = /\b(?:but\s+not|and\s+not|except|not on|not for|not with)\b/i.test(item.sentence) && gameVersions.length>1;
      const uncertain = /\b(?:not\s+(?:fully\s+)?tested|untested|may|might|should|probably|hopefully|unknown|not confirmed|planned|working on (?:a|the) fix)\b/i.test(item.sentence);
      const listPolarity=compatibilityListPolarity(item,gameName);
      const targetLinked=!!listPolarity||targetInCompatibilityRelation(item.sentence,target,aliases,relative);
      const claimAboutPageMod=!unrelatedNamedSubject(item.sentence,payload.title)&&!genericModStatement(item.sentence);
      const negativeCue=rangeClaim?rangeClaim.polarity==="negative":NEGATIVE.some(p=>p.test(item.sentence));
      const positiveCue=rangeClaim?rangeClaim.polarity==="positive":POSITIVE.some(p=>p.test(item.sentence));
      const neg = (negativeCue||listPolarity==="negative") && !lowTrustSource && !otherSpecific && targetLinked && claimAboutPageMod;
      const pos = (positiveCue||listPolarity==="positive") && !neg && !uncertain && !ambiguousPolarity && !lowTrustSource && !otherSpecific && targetLinked && claimAboutPageMod &&
        !/\b(?:not|never)\s+(?:compatible|working|tested|supported)\b/i.test(item.sentence);
      const req = REQUIRE.some(p => p.test(item.sentence)) && !lowTrustSource && !/\b(?:does not|doesn't|do not|don't) require\b/i.test(item.sentence);
      if(familyMatch)terms.push(...gameVersions.filter(v=>!terms.includes(v)));
      matches.push({ ...item, matched: terms, neg, pos, req, latestReference: latestReference&&!otherSpecific, rangeClaim, familyMatch, shorthand: !!shorthand, evidenceType: title ? "title_mention" : /^File/.test(item.source) ? "file_mention" : "section_mention" });
    }
    const versionMentions = [];
    for (const item of sentences) {
      for (const version of extractVersions(item.sentence)) {
        versionMentions.push({ version, source: item.source, text: item.sentence, classification: classifyVersion(version, item.source, item.sentence,gameName) });
      }
    }
    const targetNumeric = numericParts(target);
    const possibleVersionMismatches = targetNumeric ? unique(versionMentions.filter(v => v.source!=="Changelog" && v.classification === "game_version_candidate" && !numericEquivalent(target,v.version) && !shorthandMatch(target,v.version) && !releaseFamilies.includes(v.version) && nearbyVersion(target, v.version)).map(v => v.version)) : [];
    const negative = matches.find(x=>x.neg&&x.source!=="Mod title") || matches.find(x=>x.neg);
    const positive = matches.find(x => x.pos && !x.neg && x.source!=="Mod title") || matches.find(x => x.pos && !x.neg);
    const requirement = matches.find(x => x.req && !x.neg);
    const recognized = matches[0];
    let verdict = "unverified", confidence = "low", reason = "";
    const chosen = negative || positive || requirement || recognized;
    if (negative) { verdict = "potentially_incompatible"; confidence = negative.rangeClaim||negative.familyMatch||negative.shorthand||negative.source==="Mod title"?"medium":"high"; reason = negative.rangeClaim ? `The author describes incompatibility from patch ${negative.rangeClaim.floor} and newer, which includes target ${target}. This is author-provided range evidence, not an independent test.` : negative.familyMatch ? "The author reports incompatibility with the named update family; the exact selected patch was not independently tested." : "The page contains a negative compatibility statement tied to the selected game update."; }
    else if (positive) { verdict = "likely_compatible"; confidence = positive.rangeClaim||positive.familyMatch || positive.shorthand || positive.source==="Mod title" || !positive.matched.length ? "medium" : "high"; reason = positive.rangeClaim ? `The author states support from patch ${positive.rangeClaim.floor} and newer, which includes target ${target}. This is author-provided range evidence, not an independent test.` : positive.familyMatch ? "The author supports the named update family linked to this patch by official release notes. Exact patch compatibility is not independently verified." : positive.shorthand ? "An author compatibility statement appears to use a compact spelling of the target version. Review the original text; this is not an independent test." : !positive.matched.length ? "The author refers to the latest/current game update, but does not name a specific version. This is time-relative evidence, not an independent test." : "The page contains a positive compatibility statement tied to the selected game update. This is author-provided evidence, not an independent test."; }
    else if (requirement) {
      const contentRequirement=matches.find(x=>x.req&&/\b(?:DLC|downloadable content|expansion|content pack)\b/i.test(x.sentence));
      if(contentRequirement){
        const excerpt=contentRequirement.sentence.length>180?contentRequirement.sentence.slice(0,177)+"…":contentRequirement.sentence;
        const selectedTarget=[gameName,target&&!/^latest$/i.test(target)?target:"the latest game version"].filter(Boolean).join(" ");
        reason=`The page lists this DLC/content requirement: “${excerpt}”. That identifies required content, not whether the mod supports ${selectedTarget}; no clear support or conflict statement for the selected game version was found.`;
      }else reason = "The selected update appears in a requirement statement. This may describe a minimum version or dependency, but does not by itself prove compatibility.";
      confidence = "medium";
    }
    else if (recognized) reason = "The selected update or one of its keywords was found, but the page does not clearly say whether the mod supports or conflicts with it.";
    else if (!target || target.toLowerCase() === "latest") reason = "The target is set to the latest available game version, but no clear latest-version or known-keyword reference was found. Missing evidence does not mean incompatible.";
    else reason = "No clear reference to the selected game version or its known update keywords was found. Missing evidence does not mean incompatible.";
    if(verdict==="unverified"&&gameName&&target&&!/^latest$/i.test(target)&&!containsTerm(payload.title,gameName)){
      const titleVersion=versionMentions.find(v=>v.source==="Mod title"&&v.classification==="mod_version");
      if(titleVersion)reason+=` The title includes a version-like reference (${titleVersion.version}), but it is not tied to ${gameName} ${target}; a title mention alone does not establish game-version compatibility.`;
    }
    if (possibleVersionMismatches.length) reason += ` Possible game-version discrepancy: ${possibleVersionMismatches.slice(0,5).join(", ")} differs from target ${target}. Review context; mod and file versions are excluded from this warning.`;
    if(chosen?.source==="Mod title" && (positive||negative))reason+=" This is an explicit claim in the mod title; check the description for confirmation.";
    const rules = findRules(sentences,payload.requirementLinks||[]);
    const possibleUpdateNameCandidates = extractUpdateNameCandidates(payload).filter(candidate => !aliases.some(alias => norm(alias) === norm(candidate.phrase)));
    const scanDetails=Array.isArray(payload.scanDetails)?payload.scanDetails.slice(0,20):[];
    if(payload.apiDescription)scanDetails.push({source:"Nexus API description",status:"captured",chars:payload.apiDescription.length,method:"Nexus API",preview:payload.apiDescription.slice(0,220)});
    if(verdict==="unverified" && scanDetails.length && !scanDetails.some(x=>/^(?:Description|Nexus API description)$/.test(x.source)&&x.chars>0&&x.status!=="summary only")){
      reason+=" The full author description was not captured; open the Description tab and recheck.";
    }
    const evidenceExcerpt = chosen ? `${chosen.source}: ${chosen.sentence}`.slice(0, 1300) : "";
    return {
      verdict, confidence, reason, evidenceExcerpt, versionsMentioned: unique(versionMentions.map(v => v.version)), versionEvidence: versionMentions.slice(0, 100),
      recognizedUpdateTerms: unique(matches.flatMap(x => x.matched)), relativeLatestEvidence: matches.some(x=>x.latestReference), possibleVersionMismatches,
      possibleUpdateNameCandidates,
      matchedEvidence: matches.slice(0, 80).map(x => ({ source: x.source, text: x.sentence, terms: x.matched, polarity: x.neg ? "negative" : x.pos ? "positive" : x.req ? "requirement" : "mention", evidenceType: x.evidenceType })),
      compatibilityDetails: { gameVersion: { verdict, confidence, reason, evidence: matches.slice(0, 80).map(x => ({ source: x.source, text: x.sentence, terms: x.matched, polarity: x.neg ? "negative" : x.pos ? "positive" : x.req ? "requirement" : "mention" })) }, modCompatibility: rules },
      scanDetails, evidenceText: fullText, evidenceSources: sections.map(x => x[0]), checkedAt: new Date().toISOString()
    };
  }
  globalThis.MCACompatibility = { analyze, extractVersions, aliasList, classifyVersion, extractUpdateNameCandidates };
})();
