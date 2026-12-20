// Shared Nexus-to-Steam name normalization. Never guess a game from a partial title.
(() => {
  "use strict";
  const cleanName = value => String(value || "").normalize("NFC").replace(/[™®©]/g,"")
    .replace(/\s*(?:[-|–—]\s*)?mods\s+(?:and|&)\s+community(?:\s+at\s+Nexus Mods)?\s*$/i, "")
    .replace(/\s*(?:[-|–—]\s*)?(?:mods\s+at\s+Nexus Mods|at\s+Nexus Mods|[-|–—]\s*Nexus Mods)\s*$/i, "")
    .replace(/\s+mods\s*$/i, "").trim();
  const normalized = v => cleanName(v).normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  const compact = v => normalized(v).replace(/ /g,"");
  function queries(name,domain) {
    const n=cleanName(name), d=String(domain||"").replace(/[-_]+/g," ").trim();
    const stripped=n.replace(/[™®©]/g,"").replace(/[^\p{L}\p{N} ]+/gu," ").replace(/\s+/g," ").trim();
    return [...new Set([n,stripped,d].filter(Boolean))].slice(0,3);
  }
  function rank(name,domain,items) {
    const n=normalized(name), c=compact(name), d=compact(domain);
    return items.filter(x=>/^\d+$/.test(String(x.id)) && x.name && (!x.type || /^(?:app|game)$/i.test(x.type)))
      .map(item=>{
        const b=normalized(item.name), bc=compact(item.name);
        const exact=n===b, compactExact=c&&c===bc, domainExact=d&&d===bc;
        // Domain-only match is useful when Nexus gives a slug instead of a title.
        // If the displayed name is distinct, require it to agree as well.
        const slugLike=c===d || !c || n===String(domain||"").toLowerCase();
        const overlap=n.split(" ").filter(x=>b.split(" ").includes(x)).length / Math.max(n.split(" ").length,b.split(" ").length);
        // Some catalog titles omit a series prefix (e.g. "Skyrim
        // Special Edition"). A colon-delimited exact suffix plus an exact
        // Nexus-domain/name match is stronger than ordinary substring overlap.
        const subtitle=String(item.name).split(/[:–—]/).at(-1);
        const subtitleExact=d===c&&subtitle!==item.name&&normalized(subtitle)===n&&n.split(" ").length>=2;
        const score=exact?1:compactExact?0.99:domainExact&&slugLike||subtitleExact?0.98:Math.min(0.75,overlap*0.75);
        return {appid:String(item.id),name:item.name,score};
      }).sort((a,b)=>b.score-a.score);
  }
  function choose(name,domain,items) {
    const ranked=rank(name,domain,items);
    const best=ranked[0], ambiguous=ranked.slice(1).some(x=>x.appid!==best?.appid && x.score>=0.98);
    return {match:best&&best.score>=0.98&&!ambiguous?best:null,candidates:ranked.slice(0,5)};
  }
  globalThis.MCAGameIdentity={cleanName,normalized,compact,queries,choose};
})();
