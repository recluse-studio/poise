/* Marginal notes are a path into the same records used on the shelf. */
const shelfKinds={D:'Readings',S:'Sources',C:'Claims',K:'Cases',I:'Design impact',Q:'Questions',G:'Glossary'};
const records=Object.entries(PACKET.shelf),books=Object.entries(PACKET.readings);
const counts=Object.fromEntries(Object.keys(shelfKinds).map(k=>[k,k==='D'?books.length:records.filter(([id])=>k===id[0]).length]));
const lectures=[
 [],['unified','quiet','kit'],['orientation','mind','entry'],['quiet','controls','scope'],['fog','quiet','ambient'],['devices','kit','retention'],['composition','retention','utilities'],['quiet','atmosphere','light'],['kit','meaning'],['child','miss','mind'],['teaching-play','puzzle','story'],['unified','orientation','entry'],
 ['puzzles','journeys','utilities'],['look','pixels','pipeline','atmosphere'],['kit','precedent','meaning','controls'],
 ['composition','scope','relation','cards'],['retention','save','park'],['fog','quiet','light','ambient'],
 ['devices','detent','gaps','tools'],['comparison','pilot','acceptance','limits'],[]
];
function fromShelf(ch){
 if(!lectures[ch].length)return '';
 return `<nav class="readingTrail" aria-label="Further reading"><div class="tiny">From the studio shelf</div><div>${lectures[ch].map(id=>`<a href="#archive/read/${id}">${esc(PACKET.readings[id].title)} ${icon('out',14)}</a>`).join('')}</div></nav>`;
}
const readTitle=x=>x.title||x.claim||x.finding||x.question||x.term;
const norm=s=>String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/wui-([sckqig][0-9])/g,'$1').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const normed=s=>norm(s).split(' ').filter(Boolean);
const hasKey=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
const external=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ${icon('out',14)}</a>`;
const validUrl=url=>/^https?:\/\/[^\s"<>]+$/i.test(url);
const sourceFlag=code=>({full_text:'Full text',decisive_partial:'Partial reading',abstract:'Abstract only'})[code]||code;
const spaced=s=>String(s).replaceAll('_',' ');
const accessTag=r=>r.access?sourceFlag(r.access):r.state||r.confidence||'';
const reverse=new Map();
for(const [id,r] of records){
 for(const field of ['source_ids','claim_ids','affected_entry_ids','supports_claim_ids','depends_on']){
  for(const code of r[field]||[]){
   const target=code.replace(/^WUI-/,'');
   if(!hasKey(PACKET.shelf,target))continue;
   if(!reverse.has(target))reverse.set(target,new Set());
   reverse.get(target).add(id);
  }
 }
}
function relatedText(s){
 return esc(s).replace(/\b(?:WUI-)?([SKCQIG]\d{3})\b/g,(m,k)=>hasKey(PACKET.shelf,k)?ref(k):m);
}
function attributesFor(code,row){
 const fields={
  S:[['citation','Citation'],['locators','Where to look'],['discipline_or_method','Method or subject'],['establishes','What the source establishes'],['does_not_establish','Where the evidence ends'],['limitations','Limits'],['region_context','Setting'],['retrieved_at','Retrieved']],
  C:[['scope','Applies to'],['supported_facts','Findings'],['researcher_inference','Interpretation'],['counterevidence','Counterevidence'],['discriminating_evidence','What might distinguish the explanations'],['limitations','Limits'],['reopen_if','Revisit when']],
  K:[['scope','Setting'],['factual_record','Observation'],['analysis','Design reading'],['evidence_limit','Limits'],['inclusion_test','Why this belongs'],['boundary_result','Finding']],
  I:[['decision','Design decision'],['reason','Reason']],
  G:[['definition','Meaning'],['function','What the term does'],['negative_boundary','Keep distinct'],['neighbors','Related ideas'],['origin','Origin']],
  Q:[['decision_gated','Decision at stake'],['current_answer','Current answer'],['evidence_sought','Evidence sought'],['closing_observation','Observation'],['blocking_condition','Still needed'],['reopen_if','Revisit when']]
 };
 const seen=new Set();
 return fields[code[0]].filter(([k])=>{
  const s=row[k],tag=String(s).trim().toLowerCase();
  if(!s?.length||seen.has(tag))return false;
  seen.add(tag);return true;
 }).map(([key,title])=>{
 const x=key==='boundary_result'?spaced(row[key]):key==='retrieved_at'?row[key].slice(0,10):row[key];
 return `<section><h4>${title}</h4>${(Array.isArray(x)?x:[x]).map(t=>`<p>${relatedText(t)}</p>`).join('')}</section>`;
 }).join('');
}
let bookmarks=[];
function recordView(code,prev){
 const row=PACKET.shelf[code];
 const linked=new Set();
 for(const key of ['source_ids','claim_ids','affected_entry_ids','supports_claim_ids','depends_on']){
   for(const s of row[key]||[])if(hasKey(PACKET.shelf,s.slice(4)))linked.add(s.slice(4));
 }
 for(const s of Object.values(row).flat()){
  for(const [,k] of String(s).matchAll(/\b(?:WUI-)?([CSKIGQ]\d{3})\b/g))if(hasKey(PACKET.shelf,k)&&k!==code)linked.add(k);
 }
 const related=Array.from(reverse.get(code)||[]).filter(x=>!linked.has(x)).sort();
 const flag=[accessTag(row),row.eligibility,row.source_type,row.editorial_classification,row.classification,row.status].filter(Boolean).map(x=>esc(spaced(x))).join(' &nbsp; · &nbsp; ');
 return `<div class="referenceBody">
 <div class="row recordTools">${prev?button('refBack','Back','back','bare'):''}
 <span class="eyebrow">WUI-${code}</span>
 ${validUrl(row.stable_url)?external(row.stable_url,'Open source'):''}</div>
 <h3>${esc(readTitle(row))}</h3>
 ${flag?`<div class="recordMeta">${flag}</div>`:''}
 ${code[0]==='S'&&row.access!=='full_text'?`<p class="caveat">${row.access==='abstract'?'This reading stops at the abstract. Use it as a lead only.':'The ledger records a partial reading. Use only the identified portion.'}</p>`:''}
 ${recordWays(code,row,linked)}
 ${attributesFor(code,row)}
 ${linked.size?`<section><h4>Linked records</h4>${refs([...linked])}</section>`:''}
 ${related.length?`<section><h4>Also cited by</h4>${refs(related)}</section>`:''}
 <div class="actions"><a class="bare" href="#archive/${code[0]}">All ${shelfKinds[code[0]].toLowerCase()} ${icon('forward',17)}</a>
 <a class="bare" href="#archive/${code}">Open at the shelf ${icon('book',17)}</a></div></div>`;
}
function record(code,back=false){
 if(!hasKey(PACKET.shelf,code))return;
 if(!back){
   if(!panel.open)bookmarks=[];
   else if(panel.classList.contains('refPanel'))bookmarks.push({code:panel.dataset.id,y:$('.pane',panel).scrollTop});
   else if(panel.classList.contains('searchBox'))bookmarks=[{query:$('#bookQuery').value,y:$('.pane',panel).scrollTop}];
   else bookmarks=[];
 }
 modal(shelfKinds[code[0]],recordView(code,bookmarks.length>0),'refPanel');
 panel.dataset.id=code;
}
commands.refBack=()=>{
 const entry=bookmarks.pop();if(!entry)return;
 if(entry.code)record(entry.code,true);
 else findBook(entry.query);
 $('.pane',panel).scrollTop=entry.y;
};
let shelfView;
const findItems=entries=>entries.map(([key,r])=>({key,r,match:norm(key+' '+Object.values(r).flat().join(' '))}));
const libraryItems=findItems(books),ledgerItems=findItems(records);
function archive(){
 if(here[1]==='ways'){showWay();return}
 if(here[1]==='read'&&hasKey(PACKET.readings,here[2])){readPaper(here[2]);return}
 const onRecord=hasKey(PACKET.shelf,here[1]);
 const family=onRecord?here[1][0]:hasKey(shelfKinds,here[1])?here[1]:'D';
 shelfView={family,q:'',group:'',page:0};
 if(onRecord)shelfView.page=Math.floor(ledgerItems.filter(item=>item.key[0]===family).findIndex(item=>item.key===here[1])/18);
 $page.innerHTML=spread('Research <em>Library</em>',
 'Browse every studio specification, research note, source citation, claim, and open question in one searchable archive. All uncertainty tags and reading-depth limits stay attached to their records.',
 `<div class="waylink"><a href="#archive/ways"><span>14 Design Questions</span> ${icon('out',17)}</a><span>Start from a practical UI decision and jump straight to its interactive example.</span></div>
 <div class="shelfKind">${choice('shelf',Object.keys(shelfKinds).map(k=>shelfKinds[k]+' <small>'+counts[k]+'</small>'),Object.keys(shelfKinds).indexOf(family),'Choose a shelf','applications')}</div>
 <div class="shelfSearch">
 <label>${icon('search')}<input type="search" id="shelfSearch" aria-label="Filter this shelf" placeholder="Filter this shelf" autocomplete="off"></label>
 <select id="bookGroup" aria-label="Filter readings by subject"><option value="">Every subject</option>${[...new Set(books.map(([,r])=>r.group))].map(g=>`<option>${esc(g)}</option>`).join('')}</select>
 <select id="accessGroup" aria-label="How much of the source was read"><option value="">All readings</option><option value="full_text">Full text</option><option value="decisive_partial">Partial reading</option><option value="abstract">Abstract only</option></select>
 <select id="evidenceGroup" aria-label="Use of the source"><option value="">All uses</option><option value="claim_support">Claim support</option><option value="qualified_support">Qualified support</option><option value="context_only">Context only</option></select>
 <div class="fine" id="volumeCount" role="status"></div></div>
 <div id="catalogue"></div>
 ${section('About these counts','The six ledgers contain '+records.length+' linked records across empirical papers, standards, game design accounts, and open-source licenses.')}
 <div class="columns">${aside('Reading depth is always labeled','Of '+counts.S+' source entries, '+ledgerItems.filter(x=>x.r.access==='full_text').length+' were read in full, '+ledgerItems.filter(x=>x.r.access==='decisive_partial').length+' partially, and '+ledgerItems.filter(x=>x.r.access==='abstract').length+' from abstracts only. Abstracts serve strictly as leads, never as proof.',[13,14])}
 ${aside('Where to start','Read the <a href="#archive/read/unified">unified specification</a> first. It supersedes earlier exploratory notes and sets the current studio standard: immediate interactive surfaces, integer-scaled pixel worlds, and crisp high-res UI overlays.')}
 ${aside('Offline-ready &amp; self-contained','All studio documents and ledger records are bundled inside this single HTML file. External academic papers open at their publishers when online. Use global search (/) to query across every chapter and record.')}</div></section>`);
 $('#shelfSearch').oninput=e=>{shelfView.q=e.target.value;shelfView.page=0;renderShelf()};
 for(const [id,key] of [['#bookGroup','group'],['#accessGroup','access'],['#evidenceGroup','eligibility']]){
  $(id).onchange=e=>{shelfView[key]=e.target.value;shelfView.page=0;renderShelf()};
 }
 renderShelf();
 if(onRecord)requestAnimationFrame(()=>{if(pageId()==='archive'&&here[1]&&hasKey(PACKET.shelf,here[1])){const b=$('.ledgerRow[data-ref="'+here[1]+'"]');if(b)b.focus({preventScroll:true});record(here[1])}});
}
function ledgerRow(k,r){
 const sub=r.access?spaced(r.source_type):r.scope||r.decision||r.state||r.definition;
 return `<button data-ref="${k}" class="ledgerRow"><span class="tiny">${k}</span><span>${esc(readTitle(r))}${sub?`<small>${esc(sub)}</small>`:''}</span><span class="flag">${esc(spaced(accessTag(r)))}</span>${icon('out',17)}</button>`;
}
function renderShelf(){
 const {family,q,group,page}=shelfView,isit=family==='D',words=normed(q);
 $('#bookGroup').hidden=!isit;
 $('#accessGroup').hidden=$('#evidenceGroup').hidden=family!=='S';
 const list=(isit?libraryItems:ledgerItems).filter(({key,r,match})=>(isit?!group||r.group===group:key[0]===family)&&(family!=='S'||['access','eligibility'].every(k=>!shelfView[k]||r[k]===shelfView[k]))&&words.every(s=>match.includes(s)));
 let last='';
 const limit=isit?list.length||1:18;
 const rows=list.slice(page*limit,page*limit+limit).map(({key,r})=>{
   if(!isit)return ledgerRow(key,r);
   const head=r.group!==last?`<h2 class="catalogueGroup">${r.group}</h2>`:'';
   last=r.group;
   return head+`<a class="docLine" href="#archive/read/${key}"><div><h3>${esc(r.title)}</h3><p>${esc(r.hint)}</p></div><span>${r.date||Math.ceil(r.words/230)+' min'}</span>${icon('out',17)}</a>`;
 }).join('');
 const found=list.length;
 $('#volumeCount').textContent=found+' of '+counts[family];
 const pager=found<=limit?'':`<div class="row shelfPager">${button('shelfPage:-1','Previous','back','control',!page?'disabled':'')}<span class="mono">${page+1} / ${Math.ceil(found/limit)}</span>${button('shelfPage:1','Next','forward','control',page*limit+limit>=found?'disabled':'')}</div>`;
 $('#catalogue').innerHTML=rows?pager+rows+pager:`<div class="emptyPage"><h2>No matches on this shelf</h2><div class="actions">${button('crossSearch','Search the whole book','search')+button('clearSearch','Clear filter','','bare')}</div></div>`;
}
commands.shelf=(b,i)=>{
 const family=Object.keys(shelfKinds)[+i];selectChoice(b.parentNode,+i);
 Object.assign(shelfView,{family,page:0,group:''});for(const select of $$('.shelfSearch select'))select.value='';shelfView.access=shelfView.eligibility='';setPath('archive/'+family);renderShelf();
};
commands.clearSearch=()=>{$('#shelfSearch').value='';for(const select of $$('.shelfSearch select'))select.value='';shelfView.access=shelfView.eligibility='';Object.assign(shelfView,{q:'',group:'',page:0});renderShelf();$('#shelfSearch').focus()};
commands.crossSearch=()=>findBook(shelfView.q);
commands.shelfPage=(b,i)=>{
 shelfView.page+=+i;renderShelf();
 const el=$('.ledgerRow');el?.focus({preventScroll:true});$('#catalogue').scrollIntoView({block:'start'});
};

/* The original writings remain in PACKET. Recognize just the local Markdown
   forms used in them. No raw HTML or script, even in a title or nested link. */
function relativeBook(doc,href){
 if(!href||/^[#/:]|^[a-z]+:/i.test(href))return null;
 try{
 const base='https://studio.invalid/';
 const path=decodeURIComponent(new URL(href,base+doc.path).pathname.slice(1));
 return books.find(([,v])=>v.path===path)?.[0];
 }catch{return null}
}
function inlinePaper(doc,source,level=0){
 if(level>4)return esc(source);
 let from=0,html='';
 const re=/\[((?:[^\[\]]|\[[^\]]*\])+)\]\(((?:[^()\s]|\([^()]*\))+)\)|`([^`]+)`|\*\*([\s\S]+?)\*\*|\*([^*\n]+)\*|https?:\/\/[^\s<>"`]+|\b(?:WUI-)?([CQIGSK][0-9]{3})\b/g;
 for(const m of source.matchAll(re)){
  html+=esc(source.slice(from,m.index));from=m.index+m[0].length;
  if(m[1]){
   const label=esc(m[1].replaceAll('`','').replaceAll('**','')),key=relativeBook(doc,m[2]);
   html+=validUrl(m[2])?external(m[2],label):key?`<a href="#archive/read/${key}">${label}</a>`:label;
  }else if(m[3]){
   html+=validUrl(m[3])?external(m[3],esc(m[3])):/^(?:WUI-)?[CSQGIK]\d{3}$/.test(m[3])?relatedText(m[3]):`<code>${esc(m[3])}</code>`;
  }else if(m[4])html+='<strong>'+inlinePaper(doc,m[4],level+1)+'</strong>';
  else if(m[5])html+='<em>'+inlinePaper(doc,m[5],level+1)+'</em>';
  else if(m[6])html+=hasKey(PACKET.shelf,m[6])?ref(m[6]):esc(m[0]);
  else{
   let link=m[0].replace(/[.,?!;:]+$/,'');
   if(link.endsWith(')')&&!link.includes('('))link=link.slice(0,-1);
   html+=external(link,esc(link))+esc(m[0].slice(link.length));
  }
 }
 return html+esc(source.slice(from));
}
function layoutPaper(doc){
 const lines=doc.text.split(/\r?\n/);let heads=[],parts=[],list='',code=null;
 const add=x=>parts.push(x);
 const contents=t=>inlinePaper(doc,t);
 const closeList=()=>{if(list)add('</'+list+'>');list=''};
 const cells=t=>t.replace(/^\||\|$/g,'').split('|').map(x=>x.trim());
 for(let i=0;i<lines.length;i++){
   let line=lines[i].trim();
   if(line.startsWith('```')){
     closeList();
     if(code!==null){add('<pre>'+esc(code.join('\n'))+'</pre>');code=null}
     else code=[];
     continue;
   }
   if(code!==null){code.push(lines[i]);continue}
   const m=line.match(/^(#{1,6})\s+(.+)/);
   const item=line.match(/^(?:(\d+)[.)]|[-*])\s+(.+)/);
   if(!item)closeList();
   if(!line)continue;
   if(m){
    const title=m[2].replace(/[\*`]/g,'').trim();
    if(m[1].length===1&&i===0)continue;
    const h=Math.min(4,Math.max(2,m[1].length)),n=heads.length;
    heads.push([title,h]);add(`<h${h} tabindex="-1" id="sec${n}">${esc(title)}</h${h}>`);continue;
   }
   if(line[0]==='|'&&/^\|[\s:-]+\|/.test((lines[i+1]||'').trim())){
    const hdr=cells(line);i++;
    add(`<div class="paperTable" tabindex="0" role="region" aria-label="${esc(hdr.join(', '))}"><table><thead><tr>${hdr.map(x=>`<th scope="col">${contents(x)}</th>`).join('')}</tr></thead><tbody>`);
    while(lines[i+1]?.trim().startsWith('|')){
     add('<tr>'+cells(lines[++i].trim()).map(x=>`<td>${contents(x)}</td>`).join('')+'</tr>');
    }
    add('</tbody></table></div>');continue;
   }
   if(item){
    const kind=item[1]?'ol':'ul';
    if(list!==kind){closeList();list=kind;add('<'+kind+(kind==='ol'?' start="'+Number(item[1])+'"':'')+'>')}
    const entry=item[2].match(/^(?:WUI-)?([CSKGIQ]\d{3})\s*·\s+(.+)/);
    if(entry&&hasKey(PACKET.shelf,entry[1]))add('<li class="citedItem">'+ref(entry[1])+'<span>'+contents(entry[2])+'</span></li>');
    else add('<li>'+contents(item[2])+'</li>');
    continue;
   }
   if(line.startsWith('>'))add('<blockquote>'+contents(line.slice(1))+'</blockquote>');
   else if(line==='---')add('<hr>');
   else add('<p>'+contents(line)+'</p>');
 }
 closeList();
 if(code)add('<pre>'+esc(code.join('\n'))+'</pre>');
 return {heads,markup:parts.join('\n')};
}
function readPaper(key){
 const doc=PACKET.readings[key],{heads,markup}=layoutPaper(doc);
 const n=books.findIndex(([k])=>k===key),next=books[n+1];
 const t=doc.text.match(/^# (.*)/)?.[1]?.replace(/[\*`]/g,'')||doc.title;
 $('#running').textContent='Poise   /   Studio library';
 document.title=doc.title+' · Recluse Studio';
 const fromChapter=lectures.findIndex(list=>list.includes(key));
 const routeEntry=readingWays.findIndex(a=>a[6].includes(key));
 const app=appStories.findIndex(a=>a.name.toLowerCase()===key);
 $page.innerHTML=`<article class="wrap letterpress">
 <div class="row manuscriptNav"><a class="bare" href="#archive">${icon('back',16)} All readings</a>
 ${routeEntry!==-1?`<a href="#archive/ways/${pad(routeEntry+1)}" class="bare">${readingWays[routeEntry][0]} ${icon('out',15)}</a>`:''}
 ${app!==-1?`<a class="bare" href="#${scenePath(app)}">Try the scene ${icon('play',15)}</a>`:''}
 ${fromChapter>0?`<a class="bare" href="#${pages[fromChapter][0]}">Ch. ${pad(fromChapter)} &nbsp; ${pages[fromChapter][1]} ${icon('out',15)}</a>`:''}</div>
 <div class="eyebrow">${doc.group} &nbsp; / &nbsp; ${doc.date||pad(n+1)+' of '+books.length}</div><h1>${esc(t)}</h1>
 <p class="paperCredit">${esc(doc.hint)} <span>Studio manuscript · ${doc.words.toLocaleString('en-US')} words</span></p>
 <div class="msColumns">
 <aside><label for="contentsSelect" class="tiny">In this reading</label>
 <select id="contentsSelect"><option value="">Beginning</option>${heads.map(([title,rank],i)=>`<option value="${i}">${rank>2?'— ':''}${esc(title)}</option>`).join('')}</select>
 <label class="tiny" for="pageSearch">Find in this text</label>
 <input type="search" id="pageSearch" placeholder="Word or phrase">
 <div class="row"><span id="timesFound" class="fine" role="status"></span><div class="row">${tool('occur:-1','back','Previous match')+tool('occur:1','forward','Next match')}</div></div>
 <p class="fine">${doc.edited?'Studio text with internal routing details omitted.':'Original studio text.'} The <a href="#archive/read/unified">unified specification</a> governs the current design. Some older references point to material outside this edition.</p>
 ${button('takePaper',doc.edited?'Studio Markdown':'Original Markdown','download','bare')}
 </aside>
 <div class="manuscript">${markup}
 <div class="msSource">${esc(doc.path)}</div></div></div>
 <nav class="endnav" aria-label="Reading navigation">${button('top','Top','up','bare')}${next?`<a href="#archive/read/${next[0]}">${esc(next[1].title)} ${icon('forward')}</a>`:'<a href="#archive">Return to the shelf</a>'}</nav></article>`;
 $('#contentsSelect').onchange=e=>{
 const k=e.target.value;
 setPath('archive/read/'+key+(k===''?'':'/'+k));
 if(k==='')return commands.top();
 $('#sec'+k)?.scrollIntoView({block:'start'});
 };
 $('#pageSearch').oninput=e=>findInPaper(e.target.value);
 $('#pageSearch').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();moveMatch(e.shiftKey?-1:1)}};
 const start=Number(here[3]);
 if(Number.isInteger(start)&&heads[start])requestAnimationFrame(()=>{if(pageId()==='archive'&&$('#contentsSelect')){$('#contentsSelect').value=start;$('#sec'+start)?.scrollIntoView({block:'start'})}});
 if(readingNeedle.key===key){
   const word=readingNeedle.text;readingNeedle={};
   $('#pageSearch').value=word;
   findInPaper(word);
   requestAnimationFrame(()=>{if($('#pageSearch')&&matches.length)moveMatch(1)});
 }else findInPaper('');
 cleanup=()=>{matches=[]};
}
let matches=[],paperPosition=-1,readingNeedle={};
function findInPaper(query){
 const body=$('.manuscript');matches=[];paperPosition=-1;
 for(const m of $$('mark',body))m.replaceWith(document.createTextNode(m.textContent));
 body.normalize();query=query.trim().toLowerCase();
 if(query){
  const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT),texts=[];
  while(walker.nextNode())if(!walker.currentNode.parentElement.closest('button,svg'))texts.push(walker.currentNode);
  for(const t of texts){
   const val=t.textContent,lower=val.toLowerCase();
   let idx=lower.indexOf(query),pos=0;
   if(idx<0)continue;
   const frag=document.createDocumentFragment();
   while(idx>=0){
    const mark=document.createElement('mark');
    mark.textContent=val.slice(idx,idx+query.length);matches.push(mark);frag.append(val.slice(pos,idx),mark);
    pos=idx+query.length;idx=lower.indexOf(query,pos);
   }
   frag.append(val.slice(pos));t.replaceWith(frag);
  }
 }
 $('#timesFound').textContent=query?matches.length+' found':'';
 $$('[data-cmd^="occur:"]').forEach(el=>el.disabled=matches.length===0);
}
function moveMatch(delta){
 if(!matches.length)return;
 if(paperPosition>=0)matches[paperPosition].classList.remove('lit');
 paperPosition=(paperPosition<0?delta<0?matches.length-1:0:(paperPosition+matches.length+delta)%matches.length);
 matches[paperPosition].classList.add('lit');
 matches[paperPosition].scrollIntoView({block:'center'});
 $('#timesFound').textContent=paperPosition+1+' / '+matches.length;
}
commands.occur=(b,d)=>moveMatch(+d);
commands.takePaper=()=>{const doc=PACKET.readings[here[2]];download(doc.path.split('/').pop(),doc.text+'\n','text/markdown')};

/* A private index, built from this copy of the book with no network calls. */
const keywords=[
 'wheel belt crank light lamp engine cover',
 'writing library publishing audio data files export agents image recovery',
 'attention environment places quiet wood shore stillness motion',
 'woodland understory variants glyphs SVG drawings icons',
 'development Fitts receiver brass pin precision width release handedness attention gender boys girls psychology memory',
 'platformers games canal bridge encounters navigation onboarding lighting curiosity',
 'hint ladder lesson first look time steps trigger stillness wrong attempts Pegwell',
 'six storyboards app plans mobile Mac utility drawings',
 'palette light pixel world inlet place letter Ada Reedpost original scene',
 'icons glyphs vector construction grid optical size 24 SVG export Lucide Feather Tabler Bootstrap Heroicons Phosphor Material Symbols Radix Iconoir',
 'move copy tasks cards Today Friday compact composition subject scope relation phases preview seven relations CF01 CF02 CF03 CF04 CF05 CF06 CF07',
 'storage Veilmote working retained confirmation save attempt undo recovery retry unknown state receipt timeout',
 'triggers cues motion movement sound calm haptic aura still reduced audio',
 'accessibility speech voice labels language duration detents steps keyboard control timer duration numbers',
 'worksheet download checks prompts user test children review walkthrough',
 'open questions references archive methods sources records glossary studio documents'
];
const lookups=[];
function putSearch(key,name,type,terms,kind='page'){
 lookups.push({key,name,type,match:norm(name+' '+type+' '+terms),kind});
}
pages.forEach(([key,name,tag],i)=>putSearch(key,name,i?'Chapter '+pad(i):'Cover',tag+' '+keywords[i]));
PACKET.contexts.forEach(c=>putSearch('guide/'+c.id,c.name,'Activity brief',Object.values(c).join(' ')));
appStories.forEach((a,i)=>a.frames.forEach(([title,seen,note],j)=>putSearch(platePath(i,j),a.name+' · '+title,'Drawing '+pad(j+1),[seen,note,a.task,a.caution,a.access].join(' '))));
trouble.forEach(([a,b,title,note])=>putSearch('marks/'+markFor(a)+'/'+markFor(b),cuts[markFor(a)][0]+' and '+cuts[markFor(b)][0],'Optical comparison',title+' '+note));
trialBriefs.forEach(([title,open,note],i)=>putSearch(scenePath(i),title,'Working scene',open+' '+note+' try interactive prototype'));
appStories.forEach((a,i)=>putSearch(firstPath(i),a.name+' · First look','Wordless scene','uncaptioned first look silent play cold open'));
putSearch('world/studio','Ink against the room','Studio proof','Recluse house style contrast mark brand palette typography inks artwork colors door');
ordered.forEach(id=>putSearch('marks/'+id,cuts[id][0],'Mark',id+' '+cuts[id].slice(4).join(' ')));
roomsList.forEach(([name,title,body,use],i)=>putSearch('rooms/'+roomKey(i),name+' · '+title,'Encounter',body+' '+use));
kit.triggers.forEach((t,i)=>putSearch('cues/'+t.id.slice(5),triggerNames[i],'Event',t.id+' '+t.default_movement+' '+t.default_aura+' '+triggerLessons[i]));
PACKET.actions.forEach(([i,label,...rest])=>putSearch('grammar/'+i,label,'Action '+i,rest.join(' ')));
readingWays.forEach(([name,question,source,choice,refusal,route,read,links],i)=>putSearch('archive/ways/'+pad(i+1),question,'Study '+pad(i+1),[name,source,choice,refusal,...read].join(' ')));
for(const {r,key,match} of libraryItems)lookups.push({key,name:r.title,type:r.group,match,kind:'doc'});
for(const {r,key,match} of ledgerItems)lookups.push({key,name:readTitle(r),type:key,match,kind:'record'});
function findBook(q=''){
 bookmarks=[];
 modal('Search',`<label class="queryField">${icon('search')}<input autocomplete="off" autofocus id="bookQuery" type="search" aria-label="Search chapters, illustrations, readings and records" placeholder="Try Pegwell, undo or S062"></label>
 <div id="summarySearch" role="status" class="tiny"></div><div id="bookResults"></div>`,'searchBox','#bookQuery');
 $('#bookQuery').value=q;
 showResults();
 $('#bookQuery').oninput=()=>showResults();
 $('#bookQuery').onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();$('#bookResults .found')?.click()}
  if(e.key==='ArrowDown'){e.preventDefault();$('#bookResults .found')?.focus()}
 };
}
function showResults(limit=35){
 const q=norm($('#bookQuery').value),words=normed(q);
 const scored=[];
 for(const entry of lookups){
  if(!words.every(t=>entry.match.includes(t)))continue;
  if(!q&&entry.kind!=='page')continue;
  const name=norm(entry.name),score=!q?0:entry.key.toLowerCase()===q||name===q?100:name.startsWith(q)?70:name.includes(q)?55:entry.match.includes(q)?25:5;
  scored.push({entry,score});
 }
 scored.sort((a,b)=>b.score-a.score);
 const n=scored.length;
 $('#summarySearch').textContent=q?n+' '+(n===1?'match':'matches'):'Chapters';
 const shown=scored.slice(0,q?limit:pages.length);
 $('#bookResults').innerHTML=shown.map(({entry:e})=>{
 const body=`<span class="tiny">${esc(e.type)}</span><span>${esc(e.name)}</span>${icon('out',16)}`;
 if(e.kind==='record')return `<button class="found" data-ref="${e.key}">${body}</button>`;
 if(e.kind==='doc')return button('foundBook:'+e.key,body,'','found');
 return `<a class="found" href="#${e.key}">${body}</a>`;
 }).join('')+(q&&limit<n?button('showMore:'+limit,'More results','down','control'):'')+(n?'':'<p class="fine">Try a shorter word, an app name or a ledger number.</p>');
}
commands.showMore=(b,n)=>{showResults(+n+50);$$('#bookResults .found')[+n]?.focus()};
commands.foundBook=(b,key)=>{
 const q=$('#bookQuery').value.trim(),raw=PACKET.readings[key].text.toLowerCase();
 const text=raw.includes(q.toLowerCase())?q:q.split(/\s+/).sort((a,b)=>b.length-a.length).find(s=>raw.includes(s.toLowerCase()));
 readingNeedle=text?{key,text}:{};
 go('archive/read/'+key);
};
