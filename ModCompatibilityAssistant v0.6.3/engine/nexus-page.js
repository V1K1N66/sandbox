// Shared DOM reader: preserve author sections, scan only relevant loaded mod content.
(() => {
  "use strict";
  const clean=s=>String(s||"").replace(/\s+/g," ").trim();
  const disclosure='[id*="ai-disclosure" i],[class*="ai-disclosure" i],[data-testid*="ai-disclosure" i],[id*="ai_disclosure" i],[data-testid*="aiDisclosure" i],[aria-label="AI disclosure" i]';
  const ignored='script,style,noscript,button,nav,footer,[role="navigation"],[aria-hidden="true"],[hidden],#mca-compatibility-assistant,'+disclosure;
  const unrelated='[data-testid*="comment" i],[data-testid*="recommendation" i],[data-testid*="similar-mod" i],[data-testid*="post-list" i],#comments,#posts,.comment-list,.mod-recommendations,[role="tablist"]';
  const heading='h1,h2,h3,h4,h5,h6,summary,[role="heading"]';
  const boilerplate=/AI Assisted tag requires significant evidence|development history \(project file history/i;
  const authorHeadings={
    requirements:/^(?:mod |nexus |off-site |external |additional |required )?(?:requirements|dependencies|required mods|required files)(?:\s*\(.*\))?:?$/i,
    notes:/^(?:(?:important|version|update|author)\s+)?notes?:?$/i,
    compatibility:/^(?:compatibility(?:\s+(?:information|notes|section))?|game compatibility|supported versions|supported game versions):?$/i,
    bugs:/^(?:known )?(?:bugs|issues|limitations)(?:\s*(?:&|and)\s*(?:bugs|issues|limitations))?:?$/i,
    installation:/^(?:installation(?: instructions| guide)?|how to install|install instructions):?$/i,
    changelog:/^(?:change\s*log|version history|update history|patch notes|changes):?$/i,
    other:/^(?:weapon list|features|credits|permissions(?: and| &) credits|screenshots|faq|description|about this mod|mod description|how to obtain|optional files|recommended mods|uninstallation|usage|disclaimer|ai disclosure|shout[-\s]?outs?|special thanks|try (?:my|our) other (?:loadout )?mods?):?$/i
  };
  const uiHeading=/^(?:AI disclosure|Permissions and credits|Permissions & credits|Nexus requirements|Off-site requirements|Comments|Posts|Articles|Logs|Stats|Images|Videos|Mods you may also like|Similar mods|Recommended mods|More mods by this author)$/i;
  function kind(line){
    return Object.keys(authorHeadings).find(k=>authorHeadings[k].test(clean(line)))||"";
  }
  function query(doc,selector){try{return [...doc.querySelectorAll(selector)];}catch{return [];}}
  function extract(el,limit=40000,description=false){
    if(!el||el.closest?.(ignored+","+unrelated))return "";
    const copy=el.cloneNode(true);
    query(copy,ignored+","+unrelated).forEach(x=>x.remove());
    // Remove a Nexus disclosure or site UI section, not an author's Notes,
    // Requirements, Bugs or other subsections inside their description.
    for(const h of query(copy,heading)){
      if(!copy.contains(h))continue;
      const label=clean(h.textContent);
      if(!/^AI disclosure$/i.test(label) && !(description&&uiHeading.test(label)&&!/^Nexus requirements$|^Off-site requirements$/i.test(label)))continue;
      const wrapper=h.closest('details,section,[role="region"]');
      if(wrapper&&wrapper!==copy&&query(wrapper,heading).length===1){wrapper.remove();continue;}
      let n=h.nextElementSibling;
      while(n&&!n.matches(heading)&&!kind(n.textContent)){const next=n.nextElementSibling;n.remove();n=next;}
      h.remove();
    }
    // TextContent alone joins adjacent Nexus BBCode spans and line breaks.
    query(copy,'br').forEach(n=>n.replaceWith('\n'));
    query(copy,'p,div,li,ul,ol,h1,h2,h3,h4,h5,h6,section,article,tr,blockquote,pre,summary,dt,dd').forEach(n=>{n.prepend('\n');n.append('\n');});
    query(copy,'td,th').forEach(n=>n.append(' '));
    // Bold/underlined Nexus author headings often have no semantic heading tag.
    query(copy,'strong,b,u').forEach(n=>{if(kind(n.textContent)){n.prepend('\n');n.append('\n');}});
    let skip=false;const lines=[];
    for(const raw of copy.textContent.replace(/\r/g,'\n').split(/\n+/)){
      const line=clean(raw);if(!line)continue;
      if(/^AI disclosure:?$/i.test(line)){skip=true;continue;}
      if(skip&&kind(line))skip=false;
      if(skip||boilerplate.test(line))continue;
      lines.push(line);
    }
    return lines.join('\n').slice(0,limit);
  }
  function mergeText(values,limit=40000){
    // Eliminate duplicate/nested variants without letting a short teaser win.
    // Keep non-overlapping complete author blocks.
    const selected=[];
    for(const value of [...new Set(values.filter(Boolean))].sort((a,b)=>b.length-a.length)){
      if(selected.some(t=>t.includes(value)))continue;
      selected.push(value);
    }
    const seen=new Set(),lines=[];
    for(const value of selected)for(const line of value.split('\n'))if(!seen.has(line)){seen.add(line);lines.push(line);}
    return lines.join('\n').slice(0,limit);
  }
  function splitAuthorSections(text){
    const sections={requirements:[],notes:[],compatibility:[],bugs:[],installation:[],changelog:[]};
    let active="";
    for(const raw of String(text||"").split(/\n+/)){
      const line=clean(raw);if(!line)continue;
      const known=kind(line);
      if(known){active=known;continue;}
      // Handle headings followed immediately by their content.
      const inline=line.match(/^([^:]{2,40}):\s+(.+)$/);
      if(inline&&kind(inline[1])){active=kind(inline[1]);if(sections[active])sections[active].push(inline[2]);continue;}
      if(sections[active])sections[active].push(line);
    }
    return Object.fromEntries(Object.entries(sections).map(([k,v])=>[k,v.join('\n')]));
  }
  function candidates(doc,selectors,limit,description=false) {
    const found=[];
    for(const selector of selectors)for(const el of query(doc,selector).slice(0,60)){
      if(description&&el.matches('a,button,[role="tab"]'))continue;
      const value=extract(el,limit,description);
      if(value&&value.length>2&&!/^(?:description|about this mod|requirements|changelog|files|show more|loading)(?:…|\.\.\.)?$/i.test(value))found.push({value,selector});
    }
    return found;
  }
  function headingBlocks(doc,pattern,limit,description=false) {
    const parts=[];
    const scope=['main','#main','#content','[role="main"]','article'];
    const selector=scope.flatMap(parent=>heading.split(',').map(h=>parent+' '+h)).join(',');
    for(const h of query(doc,selector)){
      if(!pattern.test(clean(h.textContent))||h.closest?.(ignored))continue;
      if(h.tagName==='SUMMARY'){parts.push(extract(h.parentElement,limit,description));continue;}
      // A heading can be inside a header div, followed by its body as siblings.
      let anchor=h;
      if(!h.nextElementSibling&&h.parentElement&&h.parentElement.matches('div,header')&&clean(h.parentElement.textContent)===clean(h.textContent))anchor=h.parentElement;
      const blocks=[];
      let n=anchor.nextElementSibling;
      while(n){
        const name=clean(n.textContent);
        const subhead=n.matches(heading);
        if((subhead||n.matches('header,summary'))&&(!description||uiHeading.test(name)||/^(?:files|posts|changelog|images|videos)$/i.test(name)))break;
        if(n.matches('nav,footer,[role="tablist"],[role="tabpanel"]')||n.closest?.(ignored))break;
        if(n.matches('section,details')&&uiHeading.test(clean(n.querySelector(heading)?.textContent)))break;
        blocks.push(extract(n,limit,description));n=n.nextElementSibling;
      }
      if(blocks.length)parts.push(blocks.filter(Boolean).join('\n'));
    }
    return parts.filter(Boolean).map(value=>({value,selector:"Author section heading"}));
  }
  const descriptionSelectors=[
    '[data-testid="mod-description-content"]','[data-testid="mod-description"]','[data-testid*="mod-description" i]:not([role="tab"])',
    '[data-testid*="description-content" i]','[data-testid="mod-page-description"]','[data-mod-description]','#mod-description',
    '.mod_description_container','.mod-description-content','.mod-description-body','.mod-description-tab','.mod-description','.mod_description',
    '#description:not([role="tab"])','.tab-description','[data-tab-name="description"]:not([role="tab"])',
    '[role="tabpanel"][aria-label="Description" i]','[role="tabpanel"][id*="description" i]',
    'main [class*="modDescription" i]'
  ];
  function read(doc,urlString){
    const url=new URL(urlString);
    const m=url.pathname.match(/^\/games\/([^/]+)(?:\/mods(?:\/|$))?/i)||url.pathname.match(/^\/([^/]+)\/mods(?:\/|$)/i)||url.pathname.match(/^\/([^/]+)\/?$/i);
    const domain=m?.[1]?.toLowerCase()||"";
    if(!domain||/^(?:mods|games|about|users|news|site|search|collections|media|premium|myaccount|support)$/.test(domain))return null;
    const modId=url.pathname.match(/\/mods\/(\d+)(?:\/|$)/i)?.[1];
    const diag=[];
    const pick=(label,selectors,limit,opts={})=>{
      const found=candidates(doc,selectors,limit,opts.description);
      if(opts.heading)found.push(...headingBlocks(doc,opts.heading,limit,opts.description));
      const value=opts.single?found[0]?.value||"":mergeText(found.map(x=>x.value),limit);
      if(label)diag.push({source:label,chars:value.length,status:value?"captured":"not captured",method:value?(found.sort((a,b)=>b.value.length-a.value.length)[0]?.selector||""):"",preview:value.slice(0,220)});
      return value;
    };
    const links=query(doc,'a[href]').filter(a=>{try{const u=new URL(a.href||a.getAttribute("href"),url);return u.origin===url.origin&&[`/${domain}`,`/games/${domain}`].includes(u.pathname.replace(/\/$/,""));}catch{return false;}});
    const breadcrumb=links.map(x=>clean(x.textContent)).filter(x=>x&&!/^(?:mods|home|games|all mods|browse mods)$/i.test(x)).sort((a,b)=>b.length-a.length)[0];
    const gameName=pick(null,['[data-testid="game-title"]','.game-header h1'],300,{single:true})||breadcrumb||(!modId?pick(null,['main h1','h1'],300,{single:true}):"")||domain.replace(/[-_]/g," ");
    const game={domain,name:globalThis.MCAGameIdentity.cleanName(gameName)||domain,url:urlString,detectedAt:new Date().toISOString()};
    if(!modId)return {type:"NEXUS_PAGE_DETECTED",game};
    const title=pick("Mod title",['[data-testid="mod-title"]','.mod-name','main h1','h1'],500,{single:true})||clean(doc.title).replace(/\s*[-|–]\s*Nexus Mods.*$/i,"");
    let summary=pick("Summary",['.mod-description .summary','.mod-summary','[data-testid="mod-summary"]','[data-testid*="short-description" i]'],4000,{single:true});
    if(!summary){summary=clean(doc.querySelector('meta[name="description"]')?.content).slice(0,4000);if(summary)Object.assign(diag.at(-1),{status:"captured",chars:summary.length,method:"Page metadata",preview:summary.slice(0,220)});}
    let description=pick("Description",descriptionSelectors,60000,{description:true,heading:/^(?:mod description|description|about this mod)$/i});
    const descriptionRow=diag.at(-1);
    // Compare the broader fallback on the main description view even when a
    // targeted selector found text; it may have matched only a teaser or partial block.
    const tab=(url.searchParams.get("tab")||"description").toLowerCase();
    if(/^(?:description|desc)$/.test(tab)){
      const fallback=candidates(doc,['main .bbcode','#main .bbcode','[role="main"] .bbcode','main [class*="bbcode" i]','main article .prose','#main article .prose'],60000,true);
      const fallbackText=mergeText(fallback.map(x=>x.value),60000);
      const combined=mergeText([description,fallbackText],60000);
      if(combined.length>description.length){description=combined;Object.assign(descriptionRow,{status:"captured",chars:combined.length,method:"Targeted + author text fallback",preview:combined.slice(0,220)});}
    }
    if(description&&summary&&description===summary)descriptionRow.status="summary only";
    const inside=splitAuthorSections(description);
    const section=(label,key,selectors,limit,pattern)=>{
      const outside=pick(label,selectors,limit,{heading:pattern});
      const value=mergeText([outside,inside[key]],limit);
      if(inside[key])Object.assign(diag.at(-1),{status:"captured",chars:value.length,method:outside?"Page section + author heading":"Author description heading",preview:value.slice(0,220)});
      return value;
    };
    const requirements=section("Requirements","requirements",['#requirements','.tab-requirements','[data-tab-name="requirements"]','[data-testid="requirements"]','[data-testid*="mod-requirements" i]'],16000,/^(?:mod |nexus |off-site )?requirements$/i);
    const notes=section("Author notes","notes",[],16000,/^(?:(?:important|version|update|author) )?notes?:?$/i);
    const compatibility=section("Compatibility section","compatibility",[],16000,/^(?:compatibility(?:\s+(?:information|notes|section))?|game compatibility|supported versions|supported game versions):?$/i);
    const bugs=section("Known issues","bugs",[],10000,/^(?:known )?(?:bugs|issues|limitations):?$/i);
    const changelog=section("Changelog","changelog",['#changelog','.tab-changelog','[data-tab-name="changelog"]','[data-testid*="changelog" i]'],16000,/^(?:change\s*log|version history)$/i);
    const installation=section("Installation instructions","installation",['#installation','.tab-installation','[data-tab-name="installation"]','[class*="install-instruction" i]'],12000,/^(?:installation(?: instructions)?|how to install):?$/i);
    const files=pick("File titles",['.file-name','[data-testid*="file" i] h3','[data-testid*="file" i] h4'],10000);
    const fileDescriptions=pick("File descriptions",['.file-description','[data-testid*="file-description" i]'],15000);
    const permissionsCredits=pick("Permissions and credits",['#permissions','#credits','[data-tab-name="permissions"]','[data-testid="permissions-and-credits"]'],7000);
    const versionNotes=pick("Version metadata",['[data-testid="mod-version"]','.mod-version','#mod-version'],1000);
    // Collect only mod links whose displayed label actually occurs in the
    // requirements section. Do not promote unrelated links across the page.
    const requirementLinks=[];
    for(const a of query(doc,'a[href]')){
      if(a.closest?.(ignored+","+unrelated))continue;
      const name=clean(a.textContent);if(name.length<2||name.length>120||!requirements.toLowerCase().includes(name.toLowerCase()))continue;
      try{const u=new URL(a.href||a.getAttribute("href"),url);const target=u.pathname.match(/^\/(?:games\/)?([^/]+)\/mods\/(\d+)\/?$/i);
        if(u.origin===url.origin&&target&&!(target[1]===domain&&target[2]===modId)&&!requirementLinks.some(x=>x.name===name))requirementLinks.push({name,url:u.href});
      }catch{}
    }
    return {type:"NEXUS_MOD_PAGE",game,mod:{nexusModId:modId,title,url:urlString,summary,description,notes,compatibility,bugs,changelog,requirements,requirementLinks:requirementLinks.slice(0,40),permissionsCredits,installation,fileNames:files,fileDescriptions,versionNotes,scanDetails:diag}};
  }
  globalThis.MCANexusPage={read,extract,mergeText,splitAuthorSections};
})();
