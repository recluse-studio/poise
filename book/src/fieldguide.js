const contextFields=[
 ['opening','What is already in view?'],['action','What can I try?'],['feedback','What changes immediately?'],
 ['recovery','How do I come back?'],['breakpoint','When can other things ask for attention?'],['language','Where do words matter?'],
 ['input','How can a person do it another way?'],['transfer','What will change on the second attempt?']
];
const modeNames={practice:'At my pace',live:'Live play',local:'Local work',connected:'Shared work'};
const isGame=c=>['practice','live'].includes(c.mode);
const contextDrafts=new Map();
function fieldGuide(){
 const contexts=PACKET.contexts;
 let active=contexts.find(c=>c.id===here[1])||contexts[0],category='all';
 $page.innerHTML=spread('Games and Productivity','Start from the decision in front of the person. Choose a nearby example, then change its assumptions. A single game or tool may need several briefs.',
 `<div class="contextDesk poise">
 <div class="lookup"><label for="where">Find a game or tool</label>
 <div class="lookupField">${glyph('search',19)}<input id="where" type="search" placeholder="Puzzle, FPS, audio…" autocomplete="off"></div>
 <div class="contextPicks" role="group" aria-label="Show examples">
 ${[['all','All'],['play','Games'],['work','Work']].map(([key,name])=>`<button type="button" data-choice="${key}" aria-pressed="${key==='all'}">${name}</button>`).join('')}</div>
 <p class="poise-label" role="status" id="amount"></p>
 <nav class="poise-scroll" id="contextLinks" aria-label="Examples"></nav></div>
 <div class="contextBody poise-seam" id="contextBody" tabindex="-1"></div>
 </div>${section('A brief of your own','Start with a question in your product. Separate the first safe attempt from what happens for real. Write one brief for each change in pace or consequence.','Beyond the examples')}
 <div class="briefEditor poise"><div class="actions">
 <button id="useContext">${glyph('copy',20)} Edit this example</button>
 <button id="emptyBrief">${glyph('page',20)} My own brief</button></div>
 <form id="ownBrief">
 <label>Name the activity<input name="name" type="text" required maxlength="160" autocomplete="off" placeholder="Editing a shared route"></label>
 <label>Who controls the pace?<select name="mode">${Object.entries(modeNames).map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>
 <p class="poise-line" id="modeRule"></p>
 ${contextFields.map(([k,t])=>`<label>${t}<textarea name="${k}" maxlength="1600" rows="3" required></textarea></label>`).join('')}
 <div class="actions"><button class="poise-main" type="submit">${icon('download',18)} Save brief · JSON</button><small>Each example keeps its own draft in this tab. My own brief starts empty. Save a copy before reloading or closing.</small></div>
 </form></div></section>
 <div class="sessionNote"><h3>Check a new case</h3><p>Look for the first decision that still needs an explanation. If the action carries a cost, say exactly what will happen before asking someone to commit. If a control is unclear, change its placement or its shape first. Try again with someone who has never seen the design.</p>
 <div class="actions">${poiseLink('system','Common rules')}${poiseLink('review','Run the first encounter')}</div></div>`,'general fieldGuide');
 const form=$('#ownBrief'),search=$('#where'),links=$('#contextLinks'),field=$('#contextBody');
 const read=()=>Object.fromEntries(new FormData(form));
 let draft='blank';
 const memo=()=>{
  contextDrafts.set(draft,read());
  $('#modeRule').textContent=poiseSystem.modes[form.elements.mode.value];
 };
 function fillBrief(key){
  draft=key;
  const data=contextDrafts.get(key)||(key==='blank'?{mode:'practice'}:active);
  for(const elem of form.elements)if(elem.name){elem.value=data[elem.name]||'';elem.setCustomValidity('')}
  $('#modeRule').textContent=poiseSystem.modes[form.elements.mode.value];
 }
 function detail(){
  const c=active,example=studies[c.scene];
  field.innerHTML=`<div class="contextLead"><div><div class="smallType">${isGame(c)?'Games':'Work'} &nbsp; / &nbsp; ${modeNames[c.mode]}</div>
  <h2>${esc(c.name)}</h2></div><div>${studyDrawing(c.scene,newStudy(c.scene),true)}</div></div>
  <dl class="briefRows">${contextFields.map(([k,n])=>`<div><dt>${n}</dt><dd>${esc(c[k])}</dd></div>`).join('')}</dl>
  <div class="actions">${poiseLink('first/'+c.scene,'Related exercise · '+example[0])}
  <button id="editBrief">${glyph('quill',19)} Adapt this brief</button></div>`;
  $('#editBrief').onclick=()=>{fillBrief(active.id);form.elements.name.focus()};
 }
 function fade(){
  const a=links.scrollTop>2,b=links.scrollTop+links.clientHeight+2<links.scrollHeight;
  links.dataset.overflow=a&&b?'both':a?'above':b?'below':'none';
 }
 function choices(reveal=false){
  const q=normed(search.value).filter(Boolean);
  const list=contexts.filter(c=>(category==='all'||isGame(c)===(category==='play'))&&
    q.every(word=>norm([c.name,c.id,modeNames[c.mode],...contextFields.map(([key])=>c[key])].join(' ')).includes(word)));
  $('#amount').textContent=`${list.length} of ${contexts.length} examples`;
  links.innerHTML=list.map(c=>`<a href="#guide/${c.id}" class="poise-row" data-context="${c.id}" ${c===active?'aria-current="true"':''}>${glyph(isGame(c)?'run':'page',18)}${esc(c.name)}${c===active?glyph('check',16):''}</a>`).join('')||'<p class="poise-line">Try a shorter name or choose All.</p>';
  const a=$('[aria-current]',links);
  links.scrollTop=reveal&&a?Math.max(0,a.offsetTop-links.clientHeight*.4):0;fade();
 }
 search.oninput=()=>choices();
 search.onkeydown=e=>{if(e.key==='Enter')$('a',links)?.click()};
 for(const b of $$('[data-choice]'))b.onclick=()=>{
  category=b.dataset.choice;
  for(const c of $$('[data-choice]'))c.setAttribute('aria-pressed',c===b);
  choices();
 };
 links.onclick=e=>{
  const a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  e.preventDefault();e.stopPropagation();
  active=contexts.find(c=>c.id===a.dataset.context);
  setPath('guide/'+active.id);
  const top=links.scrollTop;
  choices();links.scrollTop=top;fade();detail();
  field.focus({preventScroll:true});field.scrollIntoView({block:'nearest',behavior:'instant'});
  say(active.name);
 };
 $('#useContext').onclick=()=>{fillBrief(active.id);form.elements.name.focus()};
 $('#emptyBrief').onclick=()=>{fillBrief('blank');form.elements.name.focus()};
 form.onsubmit=e=>{
  e.preventDefault();
  const record=read();
  for(const input of form.elements)if(input.name&&!input.value.trim()){
   input.setCustomValidity('Describe this part of the decision.');input.reportValidity();return;
  }
  download('Poise-brief.json',JSON.stringify({version:poiseSystem.version,example:draft,...record},null,2),'application/json');
  say('Brief ready for download.');
 };
 form.oninput=e=>{e.target.setCustomValidity('');memo()};
 form.onchange=memo;
 detail();choices(true);fillBrief(contextDrafts.has(active.id)?active.id:'blank');
 links.onscroll=fade;const watcher=new ResizeObserver(fade);watcher.observe(links);
 cleanup=()=>watcher.disconnect();
}
