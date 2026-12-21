(() => {
  "use strict";
  // Only human-readable release labels. The public branch build ID is separate.
  const HOUR=3600000;
  const VER="\\d{1,3}(?:\\.\\d{1,5}){1,4}";
  const unique=xs=>[...new Set(xs.filter(Boolean))];
  const plain=value=>String(value||"").slice(0,24000)
    .replace(/<[^>]*>/g," ").replace(/\[\/?(?:url|img|h[1-6]|b|i|u|list|quote)(?:=[^\]]*)?\]/gi," ")
    .replace(/&quot;|&#34;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&amp;/gi,"&").replace(/&nbsp;/gi," ")
    .replace(/\s+/g," ").trim();
  const nameKey=s=>String(s||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const ahead=/\b(?:coming soon|coming next|coming on|upcoming|preview|sneak peek|roadmap|teaser|next week|next month|will release|release date|public test|test branch|beta branch|experimental branch|alpha test|beta test|opt.in|dev diary|developer diary)\b/i;
  const notGame=/\b(?:soundtrack|modding tools?|mod kit|dedicated server|launcher|demo|benchmark|editor|SDK|Unreal Engine|DirectX|graphics driver)\b/i;
  const releaseWords=/\b(?:patch(?:\s+notes)?|hotfix|changelog|(?:game\s+)?update|release notes|version|released|is live|out now|now available)\b/i;
  function versionsIn(text) {
    return unique([...text.matchAll(new RegExp("(^|[^\\w.])v?("+VER+")(?=$|[^\\w.])","gi"))].map(m=>m[2]));
  }
  function explicitVersions(text) {
    const values=[];
    for(const m of text.matchAll(new RegExp("\\b(?:patch|update|hotfix|version|release)\\s*(?:version\\s*)?v?\\s*("+VER+")(?=$|[^\\w.])","gi"))) values.push(m[1]);
    for(const m of text.matchAll(new RegExp("(^|[^\\w.])v("+VER+")(?=$|[^\\w.])","gi"))) values.push(m[2]);
    return unique(values);
  }
  function familyOf(a,b) { return b.startsWith(a+".") && a.split(".").length>=2; }
  function versionFromTitle(title,body) {
    if(!releaseWords.test(title) || ahead.test(title) || notGame.test(title) ||
      /\b(?:beta|alpha|experimental|test server|discord|giveaway|sale|trailer|recap|known issues|upcoming|maintenance)\b/i.test(title))return null;
    const titleVersions=versionsIn(title);
    let versions=explicitVersions(title);
    // Plain version numbers in a real patch/changelog title are allowed; never
    // pick an arbitrary number from a long list of gameplay changes.
    if(!versions.length)versions=titleVersions;
    // A second, unlabelled different number may be a platform-specific release.
    if(titleVersions.some(v=>!versions.includes(v)))versions=unique([...versions,...titleVersions]);
    if(!versions.length){
      const intro=body.slice(0,420);
      if(ahead.test(intro)||notGame.test(intro))return null;
      versions=explicitVersions(intro);
    }
    if(!versions.length)return null;
    const exact=versions.find(v=>versions.every(o=>o===v||familyOf(o,v)));
    if(!exact)return null; // conflicting labels, no numeric guessing
    const family=versions.filter(v=>v!==exact&&familyOf(v,exact));
    return {version:exact,familyVersions:family};
  }
  function releaseNames(title,body,gameName,version) {
    const phrases=[];
    const add=phrase=>{
      phrase=plain(phrase).replace(/\s+(?:Release|Update|Patch|DLC|Expansion|Chapter)\s*$/i,"").trim();
      if(phrase.length<4||phrase.length>55||! /^[\p{L}][\p{L}\p{N}'’ -]*$/u.test(phrase)||phrase.split(/\s+/).length>7||
        /^(?:the\s+)?(?:major|minor|new|latest|public|game|release|patch|update|changelog|notes|version|hotfix|fixed|fixes|content|official)(?:\s|$)/i.test(phrase)||
        nameKey(phrase)===nameKey(gameName)||nameKey(phrase).includes(nameKey(gameName)+" "))return;
      if(!phrases.some(p=>nameKey(p)===nameKey(phrase)))phrases.push(phrase);
    };
    // Named release in quotes, or a capitalized phrase immediately before
    // "Update/Expansion/DLC" in a title with an explicit version.
    for(const m of title.matchAll(/['“"]([^'“”"]{3,55})['”"]/g))add(m[1]);
    if(!phrases.length){
      const versionEsc=version.replace(/\./g,"\\.");
      const match=title.match(new RegExp("([A-Z][\\p{L}\\p{N}'’ -]{2,55}?)\\s+(?:Update|Expansion|DLC)\\s*\\(v?"+versionEsc+"\\)","u"));
      if(match){
        const candidate=match[1].replace(new RegExp("^"+String(gameName||"").replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[’']s\\s+","i"),"");
        add(candidate);
      }
    }
    const releaseName=phrases[0]||"";
    const autoKeywords=[],suggestions=[];
    if(releaseName){
      autoKeywords.push(releaseName);
      if(/^The\s+/i.test(releaseName))autoKeywords.push(releaseName.replace(/^The\s+/i,""));
      const exactDlc=releaseName+" DLC";
      if(body.toLowerCase().includes(exactDlc.toLowerCase()))autoKeywords.push(exactDlc);
      const acronym=releaseName.split(/\s+/).map(w=>w[0]).join("").toUpperCase();
      if(/^[A-Z]{2,6}$/.test(acronym) && !autoKeywords.includes(acronym))suggestions.push(acronym);
    }
    return {releaseName,autoKeywords:unique(autoKeywords),suggestions:unique(suggestions)};
  }
  function trustedUrl(item,appId) {
    try{
      const link=new URL(String(item.url||""));
      if(link.protocol==="https:"&&["store.steampowered.com","steamcommunity.com"].includes(link.hostname)&&
        (link.pathname.includes("/app/"+appId+"/")||/^\/gid\/\d+\/announcements\/detail\/\d+\/?$/.test(link.pathname)))return link.href;
    }catch{}
    return "https://store.steampowered.com/news/app/"+appId;
  }
  function resolveRelease(build,items,{appId,gameName}={}){
    if(!/^\d+$/.test(String(appId||""))||!/^\d+$/.test(String(build?.buildId||"")))return null;
    const buildTime=Date.parse(build.updatedAt||"");
    const candidates=[];
    for(const item of Array.isArray(items)?items.slice(0,100):[]){
      if(item?.feedname!=="steam_community_announcements"||item.appid&&String(item.appid)!==String(appId))continue;
      const title=plain(item.title).slice(0,250),body=plain(item.contents);
      const info=versionFromTitle(title,body);
      if(!info)continue;
      const time=Number(item.date)*1000;
      if(!Number.isFinite(time)||time<=0)continue;
      const claimedBuilds=[...(title+" "+body.slice(0,500)).matchAll(/\bbuild\s*(?:id\s*)?[:#]?\s*(\d{5,12})\b/gi)].map(m=>m[1]);
      const exactBuild=claimedBuilds.includes(String(build.buildId));
      if(claimedBuilds.length&&!exactBuild)continue;
      // Allow a same-release announcement just before/after the build publish.
      // Do not silently adopt a previous patch when the build is newer.
      const delta=time-buildTime;
      if(!exactBuild&&(!Number.isFinite(delta)||delta < -24*HOUR||delta>36*HOUR))continue;
      candidates.push({...info,...releaseNames(title,body,gameName,info.version),title,
        url:trustedUrl(item,appId),publishedAt:new Date(time).toISOString(),buildId:String(build.buildId),appId:String(appId),
        confidence:exactBuild?"high":"medium",match:exactBuild?"explicit_build":"release_time",deltaHours:Math.round(delta/HOUR*10)/10});
    }
    const exact=candidates.filter(c=>c.match==="explicit_build");
    const pool=exact.length?exact:candidates;
    if(!pool.length)return null;
    // Multiple different releases close together need user review.
    if(unique(pool.map(c=>c.version)).length!==1)return null;
    pool.sort((a,b)=>Math.abs(a.deltaHours)-Math.abs(b.deltaHours));
    return pool[0];
  }
  // Normalize Valve Store's public partner-event response as an optional
  // fallback when the documented news JSON endpoint is unavailable.
  function storeEventsToNews(data,appId) {
    const events=Array.isArray(data?.events)?data.events:Array.isArray(data?.event_list)?data.event_list:[];
    return events.filter(x=>String(x.appid||x.app_id||"")===String(appId)&&x.announcement_body&&x.visible!==false&&x.published!==false)
      .map(x=>{const a=x.announcement_body||{};return {appid:appId,feedname:"steam_community_announcements",
        title:a.headline||x.event_name,contents:a.body||"",date:a.posttime||x.rtime32_start_time,
        url:"https://store.steampowered.com/news/app/"+appId+( /^\d+$/.test(String(x.gid||""))?"/view/"+x.gid:"")};});
  }
  globalThis.MCASteamVersion={resolveRelease,versionFromTitle,storeEventsToNews};
})();
