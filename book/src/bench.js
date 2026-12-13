/* Combining subjects and consequences. A rehearsal is never an edit. */
const jointForms=[
 ['Container','M4 10V20H20V15 M12 3V13 M8 9L12 13 16 9','Where does the object go?','An open slot can look like Open, Place, or Save. Show clearly which copy stays there afterward.'],
 ['Transfer','M2 10h4v4H2ZM6 12H16M13 9l3 3-3 3M16 7H22V17H16Z','Does the original move or stay?','After a move, the starting slot is empty. After a copy, two independent items exist side by side.'],
 ['Pair','M3 4H12V16H3ZM12 8H21V20H12M7 4V2h11v6M5 11l2-2 2 2M15 15l2-2 2 2','Which two views belong together?','Two panels side by side can look like unrelated files. Keep a shared notch, seal, or corner mark in both.'],
 ['Pivot','M5 20V6h5v14H5M10 20V15h10v5H10M13 4Q20 4 20 11L17 8M20 11l2-4','What rotates around this pin?','A rotation arrow can look like Undo. Show the actual piece turning toward its new resting angle.'],
 ['Joint','M2 6h6v4l3 2-3 2v4H2M22 6h-5v4l-4 2 4 2v4h5','Are these two ends actually joined?','An empty gap and a broken wire look similar. Show both loose ends first, then show live current once joined.'],
 ['Scope','M8 3H3V21H21V3H16M7 9h3v6H7ZM14 9h3v6h-3Z','Exactly which items are affected?','Frame the selected items together and leave at least one untouched neighbor visibly outside the frame.'],
 ['Stop','M2 7H19V17H2M4 12h10m-3-3 3 3-3 3M19 3v18','Why did movement stop?','A barrier can mean blocked, completed, or waiting. Show what is holding it back and what can still move.']
];
const cardsNames=['Report','Invoice','Call'];
const slips=[
 '<path d="M6 19h17M8 16V9M14 16V4M20 16V7M8 23h12"/>',
 '<path d="M7 4h14v20l-4-3-3 3-3-3-4 3ZM10 9h8M10 12h5M10 17h8"/>',
 '<path d="M9 4 5 7Q6 20 20 23L24 19 18 14 15 17Q10 14 10 12L13 9ZM17 4q6 0 7 7M17 8q3 0 3 3"/>'
];
const transferSymbol=(copy=false,size=64)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M5 15h11v17H5z" ${copy?'':'stroke-dasharray="2 3"'}/><path d="M33 15h11v17H33ZM20 23h9l-3-3m3 3-3 3M36 20h5m-5 3h5M36 27h3${copy?'M8 20h5M8 23h5M8 27h3':''}"/></svg>`;
let plan;
const initialPlan=()=>({pick:[0],mode:0,phase:0,show:0,expanded:false});
const selectedWords=items=>items.length===3?'Report, Invoice and Call':items.map(i=>cardsNames[i]).join(' and ');
function suit(i,dup=false){
 return `<span class="slipIcon"><svg aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${slips[i]}</svg></span><span>${cardsNames[i]}</span><span class="ticketnum">${dup?'B':'A'}·0${i+1}</span>`;
}
function planBay(dest,preview,p=plan,limited=false){
 const {pick,mode}=p,slots=[];
 for(let i=0;i<3;i++){
 const inside=pick.includes(i),filled=dest?preview&&inside:(!preview||!inside||mode);
 const label=(dest?'Friday':'Today')+' · '+(filled?(dest&&mode?'Copy of ':'')+cardsNames[i]:'Empty position '+(i+1));
 if(!limited&&!dest&&!preview&&p.phase===0){
 slots.push(button('scope:'+i,suit(i),'','cardSlip',`aria-pressed="${inside}" aria-label="${label}"`));
 }else slots.push(`<div class="cardSlip ${filled?'':'vacant'}" role="img" aria-label="${label}" >${filled?suit(i,dest&&mode):''}</div>`);
 }
 return `<div class="pigeon"><span class="tiny">${dest?'Friday':'Today'}</span><div class="slots">${slots.join('')}</div></div>`;
}
function planWords(p){
 const {pick,mode,phase}=p;
 if(!pick.length)return 'Choose at least one card. The dotted seats on Friday are empty.';
 const subject=selectedWords(pick),rest=cardsNames.filter((_,i)=>!pick.includes(i)).join(' and ');
 if(phase===0)return `${subject} selected. No card has changed days.${mode?' Copies will receive new B numbers.':''}`;
 const start=phase===1?'If applied, ':'';
 const now=phase===1?'would hold':'holds';
 return `${start}Friday ${now} ${mode?'new '+(pick.length===1?'copy B':'copies B')+' of ':''}${subject}. Today ${now} ${mode?'all three originals':(rest||'nothing')}.`;
}
function namePreview(p){
 const clue=p.mode?'Solid cards at both ends of an arrow.':'Dotted card at the tail of an arrow. Solid card at its head.';
 return p.show===2?selectedWords(p.pick)+'. '+clue+' Friday at the far end.':clue;
}

function planView(p,locked=false){
 const {pick,mode,phase,show,expanded}=p;
 if(phase===1&&show&&!expanded){
  return `<div class="signOnly ${show===2?'joined':''}">${show===2?`<div class="sampleGroup">${pick.map(i=>`<span class="cardSlip">${suit(i)}</span>`).join('')}</div>`:''}
   <span class="sr">${namePreview(p)}</span>${transferSymbol(mode,96)}
   ${show===2?`<div class="pigeon"><span class="tiny">Friday</span><div class="slots">${pick.map(i=>`<span class="cardSlip">${suit(i,mode)}</span>`).join('')}</div></div>`:''}
   </div>`;
 }
 return `<div class="bays">${planBay(false,phase>0,p,locked)}${planBay(true,phase>0,p,locked)}</div>`;
}
function planBoard(){
 const {mode,phase,pick,show,expanded}=plan;
 const subject=selectedWords(pick);
 fill('#workcards',`<div class="pinhdr row"><span class="tiny">${['01 &nbsp; / &nbsp; Choose','02 &nbsp; / &nbsp; Proposed','03 &nbsp; / &nbsp; Applied'][phase]}</span>
 ${phase===0?button('selectall',pick.length===3?'Clear selection':'Select all','','bare'):phase===1&&show?button('expandPlan',expanded?'Collapse':'Show both trays',expanded?'turn':'expand','bare'):`<span class="fine">${mode?'Copy':'Move'} · ${pick.length}</span>`}</div>
 ${planView(plan)}
 <div class="fitStrip"><span>${phase===1&&show&&!expanded?'Which cards would still be here? Reveal both trays to check.':planWords(plan)}</span>${phase===2?button('undoapply','Undo','turn','bare'):phase===1?button('cancelapply','Cancel','close','bare'):`<span class="tiny">${pick.length} / 3</span>`}</div>`);
 const name=mode?'copy':'move';
 fill('#bookmarks',`<div class="eyebrow">An appointment book</div>
 <h2>${['Which cards?',show&&!expanded?'Can you tell?':'If you agree…','Look back at Today'][phase]}</h2>
 ${phase?`<p>${phase===1?(show&&!expanded?'Read the small sign first. Which originals should remain? Open the trays to see the proposed result before making the edit.':'Check both days, including the cards left behind. Nothing changes until you apply the proposal.'):'The change belongs to this page only. Undo restores all three cards and their identities.'}</p>`:`<p>Choose the affected cards on the left tray. Compare the two operations on the same selection.</p>${choice('divide',['Move','Copy'],mode,'Proposed action')}`}
 ${phase<2?`<div class="annotation"><p class="tiny">Form of the preview</p>${choice('makeform',['Full trays','Sign alone','With cards'],show,'Choose a construction')}</div>`:''}
 <div class="actions">${phase<2?button(phase?'approve':'preview',phase?show&&!expanded?'Apply after reveal':'Apply '+name:'Preview '+name,'forward','primary',(!pick.length||phase&&show&&!expanded)?'disabled':''):button('undoapply','Undo '+name,'turn','primary')}
 ${phase===0?'':button('resetplans','Reset example','','bare')}</div>
 <p class="fine">${['A · Show the actual result in its place.','B · The compact sign can conceal which items are affected.','C · The subjects travel with the relation. Expand it to check the original places.'][show]}</p>`);
}
function updatePlans(focus){
 planBoard();
 say(plan.phase===1&&plan.show&&!plan.expanded?namePreview(plan)+' Open both trays to check.':planWords(plan));
 if(focus){
 const go=$('[data-cmd="'+focus+'"]:not(:disabled)')||$('#workcards');
 go.focus({preventScroll:true});
 if(go.getBoundingClientRect().bottom>innerHeight-90||go.getBoundingClientRect().top<85)go.scrollIntoView({block:'center'});
 }
}
commands.scope=(b,i)=>{
 if(plan.phase)return;
 const choose=new Set(plan.pick);
 if(choose.has(+i))choose.delete(+i);else choose.add(+i);
 plan.pick=[...choose].sort();updatePlans();
};
commands.selectall=()=>{plan.pick=plan.pick.length===3?[]:[0,1,2];updatePlans()};
commands.divide=(b,i)=>{plan.mode=+i;updatePlans()};
commands.makeform=(b,i)=>{plan.show=+i;plan.expanded=false;updatePlans()};
commands.expandPlan=()=>{plan.expanded=!plan.expanded;updatePlans()};
commands.preview=()=>{if(plan.phase||!plan.pick.length)return;plan.phase=1;plan.expanded=false;updatePlans('workcards')};
commands.approve=()=>{if(plan.phase!==1||plan.show&&!plan.expanded)return;plan.phase=2;updatePlans('workcards');tone('wood')};
commands.cancelapply=()=>{plan.phase=0;updatePlans('preview')};
commands.undoapply=()=>{plan.phase=0;updatePlans('scope:'+plan.pick[0])};
commands.resetplans=()=>{plan=initialPlan();updatePlans('scope:0')};
function activeForm(i){
 const [title,path,q,body]=jointForms[i];
 return `<div class="tiny">CF${pad(i+1)} / ${title}</div><h3>${q}</h3><p>${body}</p>`;
}
function wire(id,size=47){
 return `<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"><path d="${jointForms[id][1]}"/></svg>`;
}
function collision(i){
 const [num,subject,risk,other,answer]=PACKET.actions[i];
 const clean=s=>esc(s.replaceAll('; ','. ').replace(/\. ([a-z])/g,(m,a)=>'. '+a.toUpperCase()));
 return `<div class="eyebrow">Example ${num}</div><h3>${esc(subject)}</h3><dl>${[['Construction',risk],['Could also mean',other],['What we owe the player',answer]].map(([k,v])=>`<div><dt>${k}</dt><dd>${clean(v)}</dd></div>`).join('')}</dl>`;
}
function grammar(){
 plan=initialPlan();
 const which=clamp((parseInt(here[1],10)||3)-1,0,23);
 $page.innerHTML=spread('Visual <em>Grammar</em> &amp; Scope',
 'An arrow from Today to Friday never tells you whether Today still keeps the card. Show both trays side by side so the player sees the difference between Move and Copy before committing.',
 `<div class="split center contact"><figure><div id="workcards" tabindex="-1" class="cabinet"></div>
 ${caption('7.1','Move vs. Copy rehearsal','Interactive preview')}</figure><div class="info" id="bookmarks"></div></div>
 ${section('Seven ways to show a relationship','Combine one object, one action, and its exact affected scope inside a clear frame. These seven patterns arrange existing UI elements without adding new icons to the 29-mark kit.','Composition patterns')}
 <div class="joints" role="group" aria-label="Compare seven constructions">${jointForms.map(([name],i)=>button('wire:'+i,wire(i)+'<span>'+name+'</span>','','pair',`aria-pressed="${i===0}"`)).join('')}</div>
 <div id="wireNote" class="centerline" aria-live="polite">${activeForm(0)}</div>
 <div class="columns">${aside('Use shared geometry for families','Pentagram’s MIT Media Lab identity shows how one grid unifies a diverse set, while WalkNYC orients maps using physical surroundings. Let UI controls inherit the shape of the room they belong to.',[26,27])}
 ${aside('Test for the most plausible misreading','Vignelli distinguishes neat visual construction from what a viewer actually infers. Even a clean Move icon can be misread as Copy if the vacated slot is hidden.',[28,33,'C019'])}
 ${aside('Know when to stop stacking symbols','Blissymbolics proves that combining small symbols quickly requires a complex grammar. Stop adding modifiers the moment two actions look alike — preview the real result or use a plain label.',[29,31,32])}</div></section>
 ${section('24 common icon collisions','Inspect 24 real action pairs from Recluse Studio’s composition study to see where a wordless symbol can be misread and what visual proof resolves the ambiguity.')}
 <div class="split study24"><div><label for="collision" class="tiny">Choose an action</label>
 <select id="collision">${PACKET.actions.map(([num,title],i)=>`<option value="${i}" ${i===which?'selected':''}>${num} · ${esc(title)}</option>`).join('')}</select>
 <div class="caseTiles" role="group" aria-label="Example number">${PACKET.actions.map(([num,title],i)=>button('collision:'+i,num,'','option',`title="${esc(title)}" aria-label="${num} ${esc(title)}" aria-pressed="${i===which}"`)).join('')}</div></div>
 <div id="caseReading" class="info" aria-live="polite">${collision(which)}</div></div></section>
 ${section('Previews must match the real game','In Recluse Studio’s Infini-Wizard study, a level-select card is a contract. Recoloring the same route three ways gives the player a fake choice.')}
 <div class="columns">
 ${aside('Generate the preview from live rules','Build every preview from the exact same level data used in play, tracing real sockets and constraints. Reject any decorative preview that promises an unreachable route.')}
 ${aside('Offer genuinely different routes','Give each choice card a distinct branching topology, spacing, or position while keeping one shared landmark so the player stays oriented.',[27,72,93])}
 ${aside('Keep rehearsal free of side effects','Let the player preview a placement and back out cleanly before committing. Previewing a move must never advance a turn counter or spend a resource.',[32,33,'C011'])}</div></section>`);
 planBoard();$('#collision').onchange=e=>collisionTo(+e.target.value);
 if(here[1])requestAnimationFrame(()=>{if(pageId()==='grammar')$('.study24').scrollIntoView({block:'start'})});
}
commands.wire=(b,i)=>{selectChoice(b.parentNode,+i);$('#wireNote').innerHTML=activeForm(+i)};
function collisionTo(i){$('#collision').value=i;selectChoice($('.caseTiles'),i);$('#caseReading').innerHTML=collision(i);setPath('grammar/'+pad(i+1))}
commands.collision=(b,i)=>collisionTo(+i);

/* A receipt model for a fictional ticket, wholly in memory. Revision numbers
   describe snapshots. Attempt numbers describe transmissions of snapshots. */
let locker;
function unopened(){
 return {working:{rev:1,masks:1},retained:{rev:0,masks:0},past:[{rev:0,masks:0}],serial:0,pending:null,failed:null,unknown:false,response:'The first line is covered only on the working ticket.',log:[]};
}
const rev=s=>'R'+pad(s.rev);
function ticket(s,mini=false){
 const r=rev(s);
 return `<svg viewBox="0 0 108 135" class="admit" role="img" aria-label="${r}, ${s.masks} of three lines covered">
 <path fill="#e9dcc0" d="M3 2h102v100a6 6 0 0 0 0 12v18H3v-18a6 6 0 0 0 0-12Z"/>
 <path d="M10 9h88v91H10ZM10 35h88M10 69h88M10 108h88" fill="none" stroke="#8b6947" stroke-width=".8"/>
 <path stroke="#7a5432" d="M10 111h88" stroke-dasharray="2 3"/>
 <text x="16" y="26" font-size="11" font-family="Bodoni,serif" fill="#322219">Ferry</text>
 <g transform="translate(68 11)" stroke="#3d3022" fill="none" stroke-width="1.2">
 <path d="M3 17h19l5-6-13 2-4-3L0 9ZM5 10l6-7 4 9M1 21h22"/></g>
 ${repeat(3,i=>`<path stroke="#73583a" stroke-width="${i?1.3:1.7}" d="M17 ${44+i*9}h${[48,73,35][i]}"/>`)}
 <path d="M17 79h40m-40 5h25m-25 5h33m-33 5h14" stroke="#75583b" stroke-width="1.3"/>
 <circle cx="79" cy="85" r="11" fill="#a63e24"/>
 <path d="M74 91q-5-9 10-12 2 12-10 12Zm-2 1 11-11" stroke="#f7daa1" stroke-width="1.25" fill="none"/>
 ${repeat(s.masks,i=>`<rect x="15" y="${41+i*9}" width="${[54,78,40][i]}" height="6.5" fill="#161411"/>`)}
 <text x="16" y="126" font-size="11" fill="#30241c" font-family="monospace">${r}</text>
 ${repeat(14,i=>`<path stroke="#282018" d="M${49+i*3} 116v10" stroke-width="${[.8,2,1][i%3]}"/>`)}
 </svg>`;
}
function storeArt(l){
 const {working:w,retained:r,pending:a,failed:f,unknown:u}=l;
 const board=(s,label,cls)=>`<div class="posted ${cls}"><span>${label}</span>${ticket(s)}<small>${rev(s)} · ${s.masks}/3</small></div>`;
 let mid='';
 if(a)mid=`<div class="carrier ${u?'uncertain':''}"><span>${u?'Unknown':'In transit'}</span><div>${ticket(a.snapshot,true)}</div><small>A${pad(a.id)} · ${rev(a.snapshot)}</small></div>`;
 else mid=`<div class="carrier noLink"><span>${f?'Stopped':r.rev===w.rev?'Confirmed':'Apart'}</span><div>${wire(f?6:r.rev===w.rev?2:4,39)}</div><small>${f?'A'+pad(f.id):' '}</small></div>`;
 const retry=f?`<button class="retryseat" data-cmd="resubmit" aria-label="Retry save with current ${rev(w)}">${ticket(w,true)}<span>Retry ${rev(w)}</span></button>`:'';
 return `<div class="postboard">${board(w,'Working','working')}${mid}${board(r,'Retained','retained')}${retry}</div>`;
}
function stateOf(l){
 const {working:w,retained:r,pending:a,failed:f,unknown:u}=l;
 if(u)return ['Outcome unknown','There is no reply for attempt '+a.id+'. The last confirmed copy is '+rev(r)+'. Check the result before retrying or restoring.'];
 if(a)return ['Save pending',`Attempt ${a.id} carries ${rev(a.snapshot)}. ${a.snapshot.rev===w.rev?'The previous copy stays at the right.':rev(w)+' is newer and still on the left.'}`];
 if(f)return ['Save failed',`Attempt ${f.id} for ${rev(f.snapshot)} failed. The previous copy is still ${rev(r)}. Retry would save ${rev(w)}. No mark is drawn twice.`];
 if(w.rev===r.rev)return ['Copy confirmed',rev(r)+' is the confirmed ticket in this rehearsal. A later edit starts another revision.'];
 return ['Working copy changed',`If the rehearsal reopened now, the last confirmed copy would be ${rev(r)} with ${r.masks} of three lines covered.`];
}
function drawSave(focus=false){
 const l=locker,{working:w,retained:r,pending:a,failed:f,unknown:u}=l;
 const [title,answer]=stateOf(l);
 const prior=document.activeElement?.dataset.cmd;
 const origin=document.activeElement?.closest('#storage,#writer');
 $('#storage').innerHTML=`<div class="row pinhdr"><div class="tiny">Veilmote &nbsp; / &nbsp; rehearsal</div>${button('rewindStorage','Reset','turn','bare')}</div>
 ${storeArt(l)}
 <div class="fitStrip"><span>${l.response}</span>${button('inspectCopy','Inspect','search','bare','aria-label="Inspect the last confirmed copy"')}</div>`;
 $('#writer').innerHTML=`<div class="eyebrow">${pad(w.rev)} edits &nbsp; / &nbsp; ${pad(l.serial)} attempts</div>
 <h2>${title}</h2><p>${answer}</p>
 <div class="actions tight">
 ${button('editTicket',w.masks===3?'Clear covers':'Cover next line','','control')}
 ${button('undoTicket','Undo','turn','control',l.past.length?'':'disabled')}
 ${f?button('retryFocus','Find retry seat','down','control'):button('ticketSave','Save copy','','primary',a||w.rev===r.rev?'disabled':'')}</div>
 <div class="annotation"><p class="tiny">Simulated storage replies</p>
 <div class="actions tight">
 ${button('confirmSave',u?'Check · saved':'Confirm','','control',a?'':'disabled')}
 ${button('failSave',u?'Check · failed':'Fail','','control',a?'':'disabled')}
 ${button('timeOut','No reply','','control',a&&!u?'':'disabled')}
 ${button('oldSave','Previous reply','','bare',a&&a.id>1?'':'disabled')}</div>
 <p class="fine">Choose a reply yourself. Nothing is written to a disk or sent over a network.</p></div>`;
 $('#historyList').innerHTML=l.log.length?l.log.map(x=>`<li>${esc(x)}</li>`).join(''):'<li>Start by saving the working ticket. While it travels, cover another line.</li>';
 if(focus) {
  say(`${l.response} ${answer}`);
  if(origin){const next=$('[data-cmd="'+prior+'"]:not(:disabled)')||(f?$('.retryseat'):$('#storage'));
   next.focus({preventScroll:true});
   if(next.getBoundingClientRect().bottom>innerHeight-80||next.getBoundingClientRect().top<85)next.scrollIntoView({block:'center'});
  }
 }
}
function logSave(s){
 const l=locker;
 l.response=s;l.log.unshift(s+' Working '+rev(l.working)+', retained '+rev(l.retained)+'.');
 l.log.length=Math.min(8,l.log.length);
 drawSave(true);
}
commands.editTicket=()=>{
 const l=locker;
 l.past.push(l.working);l.working={masks:(l.working.masks+1)%4,rev:l.working.rev+1};
 logSave(l.working.masks?'Covered line '+l.working.masks+' in '+rev(l.working)+'.':'Removed the three covers in a new working revision.');tone('felt');
};
commands.undoTicket=()=>{
 const l=locker;if(!l.past.length)return;
 const old=l.past.pop();
 l.working={...old,rev:l.working.rev+1};
 logSave('The arrangement from '+rev(old)+' returns as '+rev(l.working)+'.');
};
function startSave(retry){
 const l=locker;
 if(l.pending||Boolean(l.failed)!==retry||l.working.rev===l.retained.rev)return;
 l.pending={id:++l.serial,snapshot:{...l.working}};
 l.failed=null;l.unknown=false;
 logSave(`Attempt ${l.serial} took a snapshot of ${rev(l.working)}. No edit was repeated.`);
}
commands.ticketSave=()=>startSave(false);
commands.resubmit=()=>startSave(true);
commands.retryFocus=()=>{const el=$('.retryseat');el?.focus();el?.scrollIntoView({block:'center'})};
function respondToSave(id,ok){
 const l=locker;
 if(l.pending?.id!==id){logSave('Ignored the reply for earlier attempt '+id+'.');return}
 const attempt=l.pending;
 l.pending=null;l.unknown=false;
 if(ok){l.retained=attempt.snapshot;logSave(`Attempt ${id} confirmed ${rev(l.retained)}.${l.retained.rev!==l.working.rev?' The newer edit is still unsaved.':''}`);tone('light')}
 else{l.failed=attempt;logSave('No copy was written by attempt '+id+'. The ticket below is ready to retry.');tone('felt')}
}
commands.confirmSave=()=>respondToSave(locker.pending?.id,true);
commands.failSave=()=>respondToSave(locker.pending?.id,false);
commands.oldSave=()=>respondToSave(locker.serial-1,true);
commands.timeOut=()=>{if(locker.pending){locker.unknown=true;logSave('The connection went quiet. The outcome is unknown.')}};
commands.rewindStorage=()=>{locker=unopened();drawSave(true)};
commands.inspectCopy=()=>{
 const r=locker.retained;
 modal('Last confirmed ticket',`<div class="lastcopy">${ticket(r)}<div><p>${rev(r)} holds ${r.masks} of three covered lines. ${locker.unknown?'The current attempt has an unknown outcome.':''}</p>
 <p class="fine">This is a drawing. It contains no original document data. Restoring its arrangement adds a reversible working edit.</p>
 ${button('restoreCopy','Restore arrangement','turn','control',locker.pending||locker.working.rev===r.rev?'disabled':'')}</div></div>`);
};
commands.restoreCopy=()=>{
 const l=locker;if(l.pending||l.working.rev===l.retained.rev)return;
 closePanel();l.past.push(l.working);
 l.working={...l.retained,rev:l.working.rev+1};
 logSave('Restored the arrangement in '+rev(l.retained)+' as '+rev(l.working)+'.');
};
function retained(){
 locker=unopened();
 $page.innerHTML=spread('Saves, Copies &amp; <em>Recovery</em>',
 'Mask lines on this sample ferry ticket, start a save, then edit again before the save confirms. Watch how the working draft, in-flight snapshot, and last confirmed copy stay visibly distinct.',
 `<div class="split center"><figure>
 <div id="storage" tabindex="-1" class="cabinet" role="group" aria-label="A working ticket, attempted ticket and last confirmed ticket"></div>${caption('8.1','Working vs. confirmed revision','In-memory simulation')}
 <details><summary>Last eight events</summary><ol id="historyList" class="fine"></ol></details></figure>
 <div class="info" id="writer"></div></div>
 ${section('Handling slow or failed saves','Every save transmits a fixed snapshot. Editing the working copy afterward never alters the snapshot already in transit.','Test three failure modes')}
 <div class="columns">
 ${aside('Late confirmation','Start a save, cover another line, then click Confirm. The receipt confirms the earlier snapshot while keeping your newer edit clearly marked as unsaved. Stale replies from older attempts are safely ignored.',[24,25,'C018'])}
 ${aside('Failed save &amp; retry','Click Fail. A retry card appears below the working copy holding your latest edits, not the stale failed snapshot. Retrying starts a fresh attempt without duplicating any edit.',[31,33,'Q019'])}
 ${aside('Silent timeout','Click No reply. When storage goes silent, report the outcome as unknown, pause duplicate writes, and offer a status check. Never silently replace an unreadable file with a blank document.',[24,25,'C018'])}</div></section>
 ${section('Five recovery actions that never overlap','Each recovery button makes one exact promise. Keep their icons, labels, and destinations separate so players never lose work by accident.')}
 <div class="five">${[
 ['Cancel','Close an uncommitted preview without touching current work.'],
 ['Undo','Step back one edit in a reversible working history.'],
 ['Retry','Send one fresh save attempt for the current working state.'],
 ['Restore','Bring a specific confirmed revision back into the workspace.'],
 ['Start over','Begin a fresh session, guarded by an explicit confirmation step.']
 ].map(([verb,explain],i)=>`<div><div class="tiny">0${i+1}</div><h3>${verb}</h3><p class="fine">${explain}</p></div>`).join('')}</div>
 <div class="columns two">${aside('Claim only the durability you can prove','An in-memory change, a local disk write, a server acknowledgment, and cross-device sync are four separate milestones. Report only the boundary your app actually verifies.',[24,'C018'])}
 ${aside('Never alter the user’s original file','This ferry ticket is an in-memory simulation. In Veilmote, always leave the source document untouched, write a separate output copy, and let the user inspect the saved copy directly.',[25])}</div></section>`);
 drawSave();
}
