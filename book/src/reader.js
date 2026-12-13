/* The binding. Chapter names are stable URL fragments, including in file://. */
const $ = (q, el=document)=>el.querySelector(q);
const $$ = (q, el=document)=>Array.from(el.querySelectorAll(q));
const ns = 'http://www.w3.org/2000/svg';
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const pad=n=>String(n).padStart(2,'0');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const num=n=>Number(n.toFixed(2));
function seedRandom(seed){
  let x=seed>>>0;
  return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
}
const pages=PACKET.chapters;
const pageId=()=>pages[pageNo][0];
let pageNo=0, here=[], cleanup=()=>{}, modalOrigin, activeAudio=null, progressTimer;
const $page=$('#page'), panel=$('#panel');
const symbols={
 menu:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
 search:'M16.5 16.5L22 22M19 10.6a8.4 8.4 0 1 1-16.8 0a8.4 8.4 0 1 1 16.8 0Z',
 settings:'M3 6h5m4 0h9M3 18h10m4 0h4M12 6a2 2 0 1 1-4 0a2 2 0 1 1 4 0ZM17 18a2 2 0 1 1-4 0a2 2 0 1 1 4 0Z',
 close:'M5 5l14 14M5 19L19 5', back:'M21 12H3M11 4l-8 8 8 8',
 forward:'M3 12h18M13 4l8 8-8 8', up:'M12 21V3M4 11l8-8 8 8',
 out:'M5 19L19 5H7m12 0v12', down:'M5 9l7 7 7-7', turn:'M4 10A8.3 8.3 0 1 1 5 17M3 4l1 6 6-1',
 play:'M6 3l14 9-14 9Z', pause:'M8 4v16m8-16v16',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 download:'M12 2v13m-6-6 6 6 6-6M3 16v5h18v-5',
 expand:'M3 10V3h7M14 3h7v7m0 4v7h-7M10 21H3v-7',
 grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
 done:'M3 13l6 6L21 5', print:'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM17 11h2'
};
const icon=(name,size=20)=>`<svg class="toolicon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"><path d="${symbols[name]}"/></svg>`;
function button(cmd,label,glyph='',cls='control',attr=''){
  return `<button type="button" class="${cls}" data-cmd="${cmd}" ${attr}>${glyph?icon(glyph,18):''}${label}</button>`;
}
function tool(cmd,glyph,label,cls=''){
 return button(cmd,`<span class="sr">${label}</span>`,glyph,'tool '+cls,`title="${label}" aria-label="${label}"`);
}
function ref(...codes){
 return codes.flat().map(code=>{
  const k=typeof code==='number'?'S'+String(code).padStart(3,'0'):code;
  const item=PACKET.shelf[k];if(!item)throw Error('Missing record '+k);
  return `<button class="ref" data-ref="${k}" title="${esc(item.title||item.term||item.claim||item.question||item.finding)}" aria-label="Read ${k}">${k}</button>`
 }).join(' ');
}
const refs=(...codes)=>`<div class="refs"><span>Notes</span>${ref(...codes)}</div>`;
function section(title,desc='',label=''){
 return `<section class="section"><div class="sectionHead"><div>${label?`<div class="eyebrow">${label}</div>`:''}<h2>${title}</h2></div>${desc?`<p>${desc}</p>`:''}</div>`;
}
function spread(title,intro,body,kind=''){
 const [id,name,sub,group]=pages[pageNo];
 return `<article class="wrap chapter ${kind}" data-part="${id}">
 <div class="opener"><div><div class="eyebrow"><i></i>${pad(pageNo)} &nbsp; / &nbsp; ${group}</div>
 <h1>${title}</h1></div><p class="intro">${intro}</p></div>${body}
 ${fromShelf(pageNo)}<nav class="endnav" aria-label="End of chapter"><button data-cmd="top" class="bare">${icon('up',17)} Top</button> <a href="#${(pages[pageNo+1]||pages[0])[0]}">${pages[pageNo+1]?'Next &nbsp; / &nbsp; '+pages[pageNo+1][1]:'Return to the cover'} ${icon('forward')}</a></nav></article>`;
}
function aside(title,body,ids=[],kind=''){
 return `<div class="essay ${kind}"><h3>${title}</h3><p>${body}</p>${ids.length?refs(ids):''}</div>`;
}
function caption(n,name,info=''){
 n=String(n).replace(/^\d+\./,pageNo+'.');
 return `<figcaption><span class="fig">Fig. ${n}</span><span>${name}</span>${info?`<span class="spec">${info}</span>`:''}</figcaption>`;
}
function choice(cmd,labels,active,name,cls=''){
 return `<div class="choices ${cls}" role="group" aria-label="${esc(name)}">${labels.map((label,i)=>button(cmd+':'+i,label,'','option',`aria-pressed="${i===active}"`)).join('')}</div>`;
}
function selectChoice(parent,index){
 $$('button',parent).forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
}
const prose=(...texts)=>texts.map(t=>`<p>${t}</p>`).join('');
const locationKey='recluse.wordless.book.1';
const prefs={still:false, grayscale:false, contrast:false, large:false, sound:false};
function saved(k,fallback){
 try {return JSON.parse(localStorage.getItem(locationKey+k))??fallback}catch{return fallback}
}
function remember(k,v){
 try {localStorage.setItem(locationKey+k,JSON.stringify(v));return true}catch{return false}
}
for(const k of Object.keys(prefs))prefs[k]=saved('.'+k,false)===true;
const media=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>prefs.still||media.matches;
function paintPrefs(){
 document.documentElement.classList.toggle('still',still());
 for(let k of ['grayscale','contrast','large'])document.documentElement.classList.toggle(k,prefs[k]);
 if(!prefs.sound)stopAudio();
}
function say(s){
 const r=$('#announce');
 r.textContent='';
 clearTimeout(progressTimer);
 progressTimer=setTimeout(()=>{r.textContent=s},30);
}
function stopAudio(){
 if(activeAudio){activeAudio.close().catch(()=>{});activeAudio=null}
}
// Do not resize a canvas while its own parent is being measured. Its height
// follows the new width, especially at a portrait-to-landscape transition.
function watchWidth(node,draw){
 let ticket=0,width=node.clientWidth;
 const observer=new ResizeObserver(()=>{
  if(!node.isConnected||width===node.clientWidth)return;
  width=node.clientWidth;
  cancelAnimationFrame(ticket);
  ticket=requestAnimationFrame(()=>{if(node.isConnected&&node.clientWidth)draw()});
 });
 observer.observe(node);
 return ()=>{observer.disconnect();cancelAnimationFrame(ticket)};
}

function download(name,text,type){
 let url=URL.createObjectURL(new Blob([text],{type}));
 let link=document.createElement('a');
 link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function binding(){
 $('#tools').innerHTML=button('contents','<span>Contents</span>','menu','contents bare','aria-haspopup="dialog" aria-label="Contents"')+
   tool('search','search','Search the book and records','searchTool')+
   tool('settings','settings','Reading settings');
 const paths=$$('button',$('#tools'));
 for(const b of paths)b.setAttribute('aria-haspopup','dialog');
}
function folio(){
 const last=pages.length-1, cover=pageNo===0;
 $('#running').innerHTML=cover?'A design book':`<a href="#cover">Poise</a> <span> / </span> ${pages[pageNo][1]}`;
 $('#foot').innerHTML=`<div class="wrap binding">
 <div class="counter"><span>${cover?'Cover':pad(pageNo)}</span><span class="slash">/</span>${pad(last)}</div>
 <nav class="ruler" aria-label="Choose a chapter">${pages.map(([id,label],i)=>`<a href="#${id}" ${i===pageNo?'aria-current="page"':''} aria-label="${i?pad(i)+' ':''}${label}" title="${label}" class="${i<pageNo?'read':''}"><i></i></a>`).join('')}</nav>
 <button class="mobileRuler" aria-label="Choose chapter" aria-haspopup="dialog" data-cmd="contents">${pages.map((_,i)=>`<i class="${i===pageNo?'now':i<pageNo?'past':''}"></i>`).join('')}</button>
 <div class="turn">${button('previous',`<span class="sr">Previous chapter</span>`,'back','tool',`title="Previous chapter" ${cover?'disabled':''}`)}
 ${button('next',`<span class="sr">${pageNo===last?'Return to cover':'Next chapter'}</span>`,'forward','tool',`title="${pageNo===last?'Cover':'Next chapter'}"`)}</div></div>`;
}
function closePanel(){
 if(!panel.open)return;
 panel.close();panel.className='';
 if(modalOrigin?.isConnected)modalOrigin.focus({preventScroll:true});
}
function modal(title,body,kind='',first=''){
 if(!panel.open)modalOrigin=document.activeElement;
 panel.className=kind;
 panel.innerHTML=`<div class="inside"><header><h2 id="panel-title">${title}</h2>${tool('close','close','Close panel')}</header><div class="pane">${body}</div></div>`;
 if(!panel.open)panel.showModal();
 $('.pane',panel).scrollTop=0;
 $(first||'button',panel)?.focus({preventScroll:true});
}
function contents(){
 let last='';
 modal('Contents',`<nav class="toc" aria-label="Table of contents">${pages.map(([id,title,tag,group],i)=>{
 let hdr=group!==last&&i?`<p class="eyebrow">${group}</p>`:'';
 last=group;
 return hdr+`<a href="#${id}" ${i===pageNo?'aria-current="page"':''}><small>${i?pad(i):'—'}</small><span>${title}<em>${tag}</em></span>${icon('forward',18)}</a>`
 }).join('')}<p class="eyebrow">Poise</p>
 <a href="#orientation"><small>${mark('replay',18)}</small><span>Replay the opening</span></a>
 <a href="#archive/read/unified"><small>${icon('book',16)}</small><span>Technical specification</span></a>
 <p class="eyebrow">Interactive tools</p>
 <a href="#world/studio"><small>${mark('inspect',18)}</small><span>Icon Contrast Tester<em>Preview any studio icon over live pixel art and check contrast</em></span>${icon('forward',18)}</a>
 <a href="#archive/ways"><small>${icon('book',16)}</small><span>Fourteen Design Questions<em>Jump straight from a design problem to its evidence and test</em></span>${icon('forward',18)}</a>
 <a href="#boards/pegwell/first"><small>${mark('door',18)}</small><span>Caption-Free Playtest<em>Try a microapp prototype with all helper text hidden</em></span>${icon('forward',18)}</a></nav>`,'drawer');
}
function settings(){
 modal('Reading settings',`<div class="settings">${[
 ['large','Larger text','Increase body and caption font sizes.'],
 ['contrast','High contrast','Increase contrast for words and controls.'],
 ['grayscale','Grayscale preview','Remove color to test whether shapes and values still read clearly.'],
 ['still','Reduce motion',media.matches?'Your system already prefers reduced motion.':'Pause all animations and show static equivalents.'],
 ['sound','Interactive sound','Play short synthesized audio cues during interactive demos.']
 ].map(([key,label,note])=>`<label><input type="checkbox" data-pref="${key}" ${prefs[key]||key==='still'&&media.matches?'checked':''} ${key==='still'&&media.matches?'disabled':''}><span>${label}<small>${note}</small></span></label>`).join('')}
 <p class="fine">This browser keeps your settings locally when storage is available. Only the source links need a connection.</p>
 <div class="actions">${button('print','Print the field guide','print')}${button('atelier','Download all artwork · ZIP','download')}</div> ${button('about','About &amp; licenses','book','bare')}
 <p class="fine">Shortcuts: Left/Right arrows turn chapters, / opens search, Escape closes panels. On macOS, press Option+Tab if Tab skips buttons.</p></div>`,'drawer');
}
function about(){
 modal('About this guide',`<div class="reading"><h3>Poise</h3>
 <p>An internal design reference for Recluse Studio (December 2026). The studio system covers applications, creative tools, publishing and games. It brings together Woodland, Understory and the original Wordless Interfaces studies.</p>
 <p>Interactive diagrams use local inline SVG, HTML Canvas, and bundled <a href="https://github.com/rough-stuff/rough" target="_blank" rel="noopener">Rough.js</a> with zero network requests.</p>
 <p>Citation tags link directly to the research shelf: S = Source, C = Claim, K = Case study, I = Design impact, Q = Open question, and G = Glossary term.</p>
 ${Object.entries(PACKET.licenses).map(([title,license])=>`<details><summary>${title}</summary><pre>${esc(license)}</pre></details>`).join('')}</div>`,'drawer');
}
function setPath(hash){
 if(location.hash!=='#'+hash) history.replaceState(null,'','#'+hash);
 here=hash.split('/');
}
function go(where){
 closePanel();
 if(location.hash==='#'+where){route();return}
 location.hash=where;
}
function route(initial=false){
 cleanup();cleanup=()=>{};closePanel();stopAudio();
 const opening = $('#poise-opening'), reader = $('#poise-reading');
 const showOpening = !location.hash || location.hash === '#orientation';
 const leavingOpening = !opening.hidden && !initial;
 reader.hidden = reader.inert = showOpening;
 opening.hidden = opening.inert = !showOpening;
 if (showOpening) {
   document.body.dataset.page = 'orientation';
   document.title = 'Poise · Recluse Studio';
   here = ['orientation'];
   $page.replaceChildren();
   window.scrollTo(0,0);
   cleanup = mountOpening(opening, PACKET.system, () => go('cover'), {still});
   if (!initial) $('[data-poise-tile]').focus({preventScroll:true});
   return;
 }
 if (leavingOpening && !still()) {
   reader.animate([{opacity:0.94},{opacity:1}], {
     duration:PACKET.system.time.settle,
     easing:'cubic-bezier('+PACKET.system.curves.settle+')'
   });
 }
 const pieces=location.hash.slice(1).split('/');
 pageNo=Math.max(0,pages.findIndex(p=>p[0]===pieces[0]));
 here=[pageId(),...pieces.slice(1)];
 delete document.body.dataset.first;
 document.body.dataset.page=pageId();
 document.title=(pageNo?pages[pageNo][1]+' · ':'')+'Poise · Recluse Studio';
 folio();
 $('#page').replaceChildren();
 const fn=[cover,standards,firstAction,fieldGuide,quietLab,partStudy,work,climate,atlas,hand,rooms,minute,boards,world,marks,grammar,retained,cues,access,review,archive][pageNo];
 fn();
 if(!initial){$page.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});say(pages[pageNo][1])}
}
function fill(parent,html){
 const el=typeof parent==='string'?$(parent):parent;
 let prev=el.contains(document.activeElement)?document.activeElement.dataset.cmd:null;
 el.innerHTML=html;
 if(prev){
 const next=$$('button[data-cmd]',el).find(b=>b.dataset.cmd===prev&&!b.disabled);
 (next||$('button:not([disabled])',el)||el).focus({preventScroll:true});
 }
}
const commands={
 contents,settings,about,close:closePanel,search:()=>findBook(''),
 next:()=>go(pages[pageNo+1]?.[0]||'cover'),
 previous:()=>pageNo&&go(pages[pageNo-1][0]),
 print:()=>{closePanel();pressRun();window.print()},
 top:()=>{$page.focus({preventScroll:true});window.scrollTo(0,0)}
};
