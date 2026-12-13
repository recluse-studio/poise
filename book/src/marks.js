const cuts=PACKET.cuts;
const ordered=PACKET.kit.icons.map(x=>x.id);
const markFor=s=>ordered.find(id=>id===s||id.endsWith('.'+s));
function cut(id,off=false){
 return PACKET.system.art[id+(off?'-off':'')] || PACKET.system.art[id];
}
function mark(id,size=28,off=false){
 return `<svg class="mark" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${cut(markFor(id),off)}</svg>`
}
function svgFile(id,off){
 const label=esc(cuts[id][0])+(off?', '+PACKET.system.access.off:'');
 return '<svg xmlns="'+ns+'" width="24" height="24" viewBox="0 0 24 24" role="img" aria-label="'+label+'">'+cut(id,off)+'</svg>\n';
}
function spriteFile(){
 return `<svg xmlns="${ns}"><title>Recluse Studio · Poise · Study drawings</title>\n${ordered.map(id=>`<symbol id="${id.replace('.','-')}" viewBox="0 0 24 24">${cut(id)}</symbol>`).join('\n')}\n</svg>\n`;
}

const families=[['act','Actions'],['state','States'],['nav','Navigation'],['sys','System']];
const iconPrecedents=[
 ['Lucide',76,77,'ISC and inherited MIT','Study how equal visual gaps stay balanced around round caps and diagonals so corners do not thicken at 16 px.'],
 ['Heroicons',55,59,'MIT','Compare the 24 px, 20 px, and 16 px variants to see which interior details should be simplified at small sizes.'],
 ['Phosphor Core',56,60,'MIT','Watch how interior counters close up as stroke weight grows — if a hole closes, the icon changes meaning.'],
 ['Material Symbols',57,61,'Apache 2.0','Compare optical size against stroke weight and grade. A larger hitbox never fixes a cramped glyph.'],
 ['Iconoir',94,95,'MIT','Built on the same 24-unit grid with 1.5 px strokes, making it a direct benchmark for visual weight and density.'],
 ['Feather',78,79,'MIT','Test minimalism: ask which single stroke can be removed before a recognizable object turns into a generic box.'],
 ['Tabler',54,58,'MIT','Use a large uniform set to spot near-twin collisions early — keep only icons that stay distinct side by side.'],
 ['Radix',80,81,'MIT','Study its 15-unit grid at native size to see how strictly interior joints must be spaced on small controls.'],
 ['Bootstrap Icons',82,83,'MIT','Compare filled and outlined pairs to decide whether solid fill means active selection or a distinct object.']
];
let drawing={id:'act.tap',grid:true,names:true,off:false,app:''};
function familyTrays(names,active,app=''){
 const which=app?PACKET.roles[app].symbols.map(x=>x.icon_id):ordered;
 return families.map(([key,name])=>{
   const group=which.filter(id=>id.startsWith(key+'.'));
   if(!group.length)return '';
   return `<div class="family"><div class="family-name">${name}<small>${pad(group.length)}</small></div><div class="glyphs">${group.map(id=>`<button data-cmd="pickmark:${id}" aria-pressed="${id===active}" aria-label="${cuts[id][0]}">${mark(id,32)}${names?`<span>${cuts[id][0]}</span>`:''}</button>`).join('')}</div></div>`
 }).join('');
}
function detailDrawing(){
 const {id,grid,off}=drawing;
 const [name,,,,wrong,advice,neighbor]=cuts[id];
 const m=PACKET.kit.icons.find(i=>i.id===id);
 const other=markFor(neighbor);
 const dim=off&&m.toggleable;
 const lines=repeat(25,i=>`<path d="M${i} 0v24M0 ${i}h24" stroke="${i%6?'#373532':'#655645'}" stroke-width=".055"/>`);
 return `<button type="button" class="returnGrid bare" data-cmd="returnGrid">${icon('up',16)} All marks</button><div class="markTitle"><div class="tiny">${id}</div><span>${pad(ordered.indexOf(id)+1)} &nbsp;/&nbsp; 29</span></div>
 <div class="proofGrid"><svg viewBox="-.2 -.2 24.4 24.4" aria-label="${name} on a 24-unit square" role="img">
 ${grid?lines+'<circle cx="12" cy="12" r="10" stroke="#996e4e" stroke-width=".08" fill="none" stroke-dasharray=".35 .38"/>':''}${cut(id,dim)}</svg>
 <div class="samples">${[16,24,32,48].map(size=>`<div>${mark(id,size,dim)}<small>${size}</small></div>`).join('')}</div></div>
 <div class="row mini">${button('wiregrid','Grid','','control',`aria-pressed="${grid}"`)}
 ${m.toggleable?button('slash','Off state','','control',`aria-pressed="${dim}"`):''}
 ${button('saveglyph','SVG','download','bare','aria-label="Download this SVG"')}</div>
 <div class="markDesc"><h3>${name}</h3><p>${advice}</p>
 <button class="near" data-cmd="proofpair:${other}">${mark(other,24)} <span>Compare with ${cuts[other][0]}</span> ${icon('forward',17)}</button>
 <p class="fine">${m.meaning}. Someone might read this as “${wrong.toLowerCase()}.”</p>
 <p class="fine">Spoken name · ${esc(drawing.app?PACKET.roles[drawing.app].symbols.find(row=>row.icon_id===id).accessible_name:m.voiceover_label)}</p></div>`;
}
function marks(){
 drawing.id=ordered.includes(here[1])?here[1]:'act.tap';
 drawing.app='';drawing.off=false;
 $page.innerHTML=spread('Twenty-Nine <em>UI Marks</em>',
 'All 29 Recluse Studio icons share one 24 × 24 vector grid and 1.5-unit pen. Inspect any mark to check its common misreadings, hide the labels to test recognition, or filter to one app’s 8-icon subset.',
 `<div class="atlas"><div><div class="row trayhead"><label class="fine"><span class="sr">Filter icons by app</span><select id="role"><option value="">All 29 marks</option>${Object.keys(PACKET.roles).map(k=>`<option>${k}</option>`).join('')}</select></label>
 ${button('names',drawing.names?'Hide names':'Show names','','control',`aria-pressed="${drawing.names}"`)}</div>
 <div id="trays">${familyTrays(drawing.names,drawing.id)}</div>
 <div class="row export"><p class="fine">24 × 24 grid · 1.5 + 1.0 stroke · Round joins</p><div class="actions">${button('specimens','Specimen sheets','print','bare','aria-haspopup="dialog"')}${button('saveindex','Mark specs · JSON','download','bare')}${button('savesprite','All 29 · SVG sprite','download','bare')}</div></div>
 </div><aside id="proof" class="proof" tabindex="-1" aria-label="Mark details">${detailDrawing()}</aside></div>
 ${studioLink()}
 ${packLink()}
 ${opticsHead()}
 ${section('Geometry, clarity, and recognition','Keep the icon silhouette and the touch hitbox independent, and never assume a visually neat icon is automatically understood by children.','Icon design rules')}
 <div class="columns">
 ${aside('Keep interior counters open','Our primary stroke is 1.5 units and fine detail is 1.0 unit on a 24-unit grid. At 16 px, two opposing round caps eat 1.5 units of space — toggle the grid off and verify gaps stay open at 1× scale.',[52,76])}
 ${aside('Separate grid unity from clear meaning','Sharing a grid makes icons look like a family, not automatically intelligible. Always run Vignelli’s three checks separately: grid construction, visual clarity, and blind label-free prediction.',[26,28,69])}
 ${aside('Do not confuse preference with usability','In a study of 20 children aged 7–9, kids preferred realistic icons over abstract ones 89% of the time, while click-speed results were inconclusive. Test recognition, search time, and preference separately.',[30,35,88,89])}
 </div></section>
 ${section('Open-source reference sets','Nine commercially safe icon libraries studied strictly for stroke geometry and optical balance. Recluse draws every final icon from scratch — zero third-party paths are copied into our assets.','Commercial-safe references')}
 <div class="precedents">${iconPrecedents.map(([name,s,l,license,t])=>`<div><h3>${name}</h3><small>${license}</small><p>${t}</p><div>${ref(s,l)}</div></div>`).join('')}</div>
 <div class="columns two marginal">
 ${aside('Draw from the real object, not another icon','Write down what the control actually does, sketch the physical object in both states, strip it to the smallest unique feature, and test it side-by-side against its closest rival.',[54,76,94])}
 ${aside('Respect every open-source license','MIT and ISC require preserving copyright notices; Apache 2.0 adds modification and NOTICE requirements. Remix Icon restricts standalone library redistribution and is excluded from this shelf.',[77,61,84])}
 </div></section>`);
 bindPair();
 if(ordered.includes(here[1])&&!ordered.includes(here[2])&&matchMedia('(max-width:930px)').matches)requestAnimationFrame(()=>$('#proof')?.scrollIntoView({block:'start'}));
 $('#role').onchange=e=>{
   drawing.app=e.target.value;drawing.off=false;
   if(drawing.app)drawing.id=PACKET.roles[drawing.app].symbols[0].icon_id;
   refreshMarks();
 }
}
function refreshMarks(){
 if(!$('#proof'))return;
 fill('#trays',familyTrays(drawing.names,drawing.id,drawing.app));
 fill('#proof',detailDrawing());
 setPath('marks/'+drawing.id);pairSet(drawing.id);showPair(false);
}
commands.pickmark=(el,id)=>{
 const compare=el.closest('#proof');
 if(drawing.app&&!PACKET.roles[drawing.app].symbols.some(s=>s.icon_id===id)){
   drawing.app='';$('#role').value='';
 }
 drawing.id=id;drawing.off=false;refreshMarks();
 if(compare)$('#proof .near').focus({preventScroll:true});
 if(matchMedia('(max-width:930px)').matches){if(!compare)$('#proof').focus({preventScroll:true});$('#proof').scrollIntoView({block:'start'})}
 say(cuts[id][0]+'. '+cuts[id][5]);
};
commands.returnGrid=()=>{
  const b=$('#trays [aria-pressed="true"]');b?.focus({preventScroll:true});
  $('.trayhead').scrollIntoView({block:'start'});
};
commands.names=b=>{
 drawing.names=!drawing.names;
 b.textContent=drawing.names?'Hide names':'Show names';
 b.setAttribute('aria-pressed',drawing.names);refreshMarks()
};
commands.wiregrid=()=>{drawing.grid=!drawing.grid;refreshMarks()};
commands.slash=()=>{drawing.off=!drawing.off;refreshMarks()};
commands.saveglyph=()=>download('recluse-'+drawing.id+(drawing.off?'-off':'')+'.svg',svgFile(drawing.id,drawing.off),'image/svg+xml');
commands.savesprite=()=>download('recluse-29.svg',spriteFile(),'image/svg+xml');
