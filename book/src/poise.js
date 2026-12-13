// Each example is a local rehearsal. It never submits work or touches the reader’s files.
const jobs=[
 {name:'Writing',object:'A visit in March',symbol:'quill',action:'Keep revision',retry:'Try again',
  scene:['Draft 8','Revision 9','Saved 9','Draft 9'],basis:'Disk · revision 8',
  effect:'Keep the new paragraph in the same manuscript. Earlier revisions remain available.',
  done:'Revision 9 is on disk. The cursor stays in the paragraph you changed.',
  fail:'The disk is full. Revision 8 is safe. Your new paragraph is still in memory.',
  design:'A pen means edit. It cannot promise that the disk accepted a change. Put the revision beside the title and leave the insertion point alone. If revision 8 finishes saving while you type 9, label only 8 as saved.',
  test:'Type during a save, close the inspector and return. Which sentence could you recover after a power failure?',access:'Announce the saved revision once. Keep the text selection, scroll offset and undo history.'},
 {name:'Library',object:'Field recordings',symbol:'folder',action:'Move two',retry:'Retry move',
  scene:['Inbox · 5','Inbox · 3','Inbox · 3','Inbox · 5'],basis:'Archive · 12',
  effect:'Transfer Rain and Bridge from Inbox to Archive. Three recordings stay in Inbox. A copy would leave all five.',
  done:'Archive now holds 14 recordings. Undo puts Rain and Bridge back in their original positions.',
  fail:'Archive is read-only. Both recordings are still selected in Inbox. No files moved.',
  design:'Let the person inspect the two selected names and the three that stay behind. Preview both counts at once. When a filter hides a selected item, show the hidden count before moving anything.',
  test:'Move two items with a filter active. Clear the filter and locate both. Undo once. Did the original order return?',access:'Offer a destination menu beside drag. Read the selected count, destination and operation before commit.'},
 {name:'Image export',object:'Portrait.tif',symbol:'image',action:'Export copy',retry:'Choose new name',
  scene:['Original','Proof.png','Proof.png','Name taken'],basis:'Portrait.tif · unchanged',
  effect:'Write a flattened PNG with the crop applied. Preserve the layered original, its scale and its colour profile.',
  done:'The exported PNG is in Proofs. The layered TIFF is still open and unchanged.',
  fail:'Proof.png already exists. Nothing was overwritten. Choose a distinct filename before exporting.',
  design:'Keep scenery outside the image. Offer the actual flattened preview at output size, with a control to inspect its edges. Show the destination and extension beside the export action. A check belongs to the verified copy.',
  test:'Make the destination unwritable. Can you recover the crop, choose another folder and identify the original?',access:'Read filename, pixel dimensions and destination. Offer numeric crop values as an alternative to dragging.'},
 {name:'Audio',object:'Take 04',symbol:'mic',action:'Apply trim',retry:'Reconnect source',
  scene:['0–48 s','6–42 s','36 s edit','0–48 s'],basis:'Source · 48 s',
  effect:'Keep the middle 36 seconds in the edit. The full recording remains available. The playhead stays at its source time of 12 seconds.',
  done:'The edit starts at second 6 of the source. The playhead is now 6 seconds into the edit.',
  fail:'The source went offline. The proposed endpoints remain visible. Playback has stopped.',
  design:'A waveform belongs to the recording. Never animate a decorative waveform nearby. Put the in and out points on the time ruler. Separate stopping playback from discarding a take. Keep interface sounds off during monitoring.',
  test:'Mute the device and trim a take with keys alone. Restore the source and locate the exact sample that was selected.',access:'Provide editable in and out fields, explicit time units and a visible transport state. Speak changes on release.'},
 {name:'Automation',object:'Compile chapter',symbol:'terminal',action:'Start build',retry:'Check machine',
  scene:['Ready','Local build','Built · 42','Unconfirmed'],basis:'Smithy · build 41',
  effect:'Run one build on Smithy. Keep the editor usable. An acknowledgment that the job started cannot stand in for a finished artifact.',
  done:'Smithy returned build 42. Its output is available beside the source. Focus stays in the editor.',
  fail:'The connection dropped after dispatch. Execution is uncertain. Check the existing job before sending another.',
  design:'Give the machine a stable house. Smoke means activity. Eyes mean a decision is needed. A dim house preserves its place while offline. Keep the last confirmed result and the job identifier available together.',
  test:'Disconnect after dispatch and reconnect twice. Count executions. Can you distinguish an unknown result from a failed build?',access:'Expose machine, job number and last confirmed event in an inspectable row. Never move focus to a log as it grows.'},
 {name:'Data',object:'River gauge',symbol:'pulse',action:'Read sample',retry:'Read again',
  scene:['1.8 m','Reading…','2.1 m','Last · 1.8 m'],basis:'09:10 · 1.8 m',
  effect:'Request a new local measurement. Keep the last verified value, unit and observation time visible until a new sample arrives.',
  done:'At 09:20 the gauge read 2.1 metres. The earlier reading remains in the history.',
  fail:'No sample arrived at 09:20. The value shown is from 09:10. A missing reading is never zero.',
  design:'A gap in the trace means missing evidence. End the line at the last sample. Show a reference value with its unit and timestamp. Reserve the live accent for the selected observation, even when the view rescales.',
  test:'Cover the colours. Point to the newest valid sample, then the missing interval. Does a filter alter the underlying observations?',access:'Make each observation available in a table. Give the time zone, unit and source. Announce only requested readings.'},
 {name:'Publishing',object:'Issue 12',symbol:'book',action:'Publish issue',retry:'Check public copy',
  scene:['Private','Review','Public · 12','Status unknown'],basis:'Public · issue 11',
  effect:'Replace issue 11 on the public site. Anyone with the link could copy it. Removing the page later cannot recall copies.',
  done:'The site confirms issue 12 is public. Keep the link and revision available. Unpublishing requires a separate decision.',
  fail:'The reply was lost. Check the public edition before retrying. Issue 12 may already be visible.',
  design:'Show a reader’s preview with the audience, destination and revision. Keep the action in words. A paper plane cannot distinguish sharing a draft privately from publishing it to everyone.',
  test:'Let the server accept the change, then lose the reply. Can you establish which edition is public without posting again?',access:'Read the audience and consequence before confirmation. Return focus to the issue row with a link to the verified edition.'},
 {name:'Game',object:'The lock gate',symbol:'key',action:'Seat key',retry:'Try the other slot',
  scene:['Key in hand','Key at gate','Gate open','Still held'],basis:'Gate closed',
  effect:'Move the brass key into the matching slot. Leave its former place visible until the fit is certain.',
  done:'The gate opens. The key stays in the slot. Save the position and wait here until the player chooses to continue.',
  fail:'The key does not fit. It stays in hand. The second slot is still available.',
  design:'Light the receiving shape only while it can accept the key. Keep water, reflections and animals outside its silhouette. The gate position must tell the whole story with motion and sound off.',
  test:'Switch off the scenery, miss once, pause and return. Can the player finish without picking the key up again?',access:'Offer select then place as well as drag. Name both slots, their availability and the held key.'}
];
const kIcons=PACKET.poise;
const kArt=(key,size=28)=>Poise.drawing(kIcons,key,size);
const kButton=(cmd,label,pressed)=>`<button class="kButton" data-cmd="${cmd}" ${pressed===undefined?'':'aria-pressed="'+pressed+'"'}>${label}</button>`;
const kNote=(name,body)=>`<div><h3>${name}</h3><p>${body}</p></div>`;
const kNotes=rows=>`<div class="kNotes">${rows.map(row=>kNote(...row)).join('')}</div>`;
function work(){
 $page.innerHTML=spread('Work in <em>progress</em>',
 'A writer can see the new paragraph. Can she close the laptop? The paragraph on screen and the last copy on disk may be different. Poise gives each a place.',
 `<div class="kIntro"><p>Choose a task, preview the change and try either outcome. These examples use local sample material. Nothing leaves this book.</p></div>
 <div class="kBar" id="kJobs">${jobs.map((j,i)=>kButton('job:'+i,j.name,i===0)).join('')}</div>
 <div id="kTask"></div>
 ${section('Designing a new tool','Start with a real object from the work. Ask someone to predict what will happen before touching it.')}
 ${kNotes([
 ['Find the owner','A control beside a paragraph affects that paragraph. A control above a collection may affect every item. Draw the boundary and state the count before a bulk action.'],
 ['Choose the first action','Open at the work. For an empty shelf, put one way to add a book where the first spine will appear. For a returning reader, open the last page at the last line.'],
 ['Make room for scale','On a phone, bring the destination into a sheet with the selection still named. On a desktop, put source and destination side by side. Keep the same object identifiers, reading order and result.'],
 ['Keep the words that matter','Use pictures for familiar, reversible acts. Keep names, units, uncertain outcomes, permissions and irreversible choices in plain language. Include a permanent label option and a named keyboard action.'],
 ['Test the exception','Fill the disk, deny access, remove the network or resume with an older draft. Leave the local work intact. Offer a way to inspect the last known result before trying again.'],
 ['Check comprehension','Give a first-time user one real task without a tour. Ask what will change, where to find it afterward and what survives a restart. Record each wrong prediction before explaining the design.']
 ])}</section>
 ${section('Why Poise','The same sign can appear on a manuscript, a control or a game piece. Its position tells you what it belongs to.')}
 <p class="kIntro">The Sumerian word <i>kišib</i> meant a cylinder seal or a sealed tablet. The name brings the tool and its impression together. In this book the test is whether a person can connect an action with the change it leaves behind. ${external('https://oracc.museum.upenn.edu/epsd2/sux/o0032320','Sumerian Dictionary, kišib')}</p></section>`,'poise');
 renderJob(0,0);
}
function renderJob(i,step,recovered=false){
 const j=jobs[i],failed=step===3,done=step===2;
 const next=(n,label)=>kButton('outcome:'+i+':'+n+':'+Number(recovered||failed),label);
 const again=kButton('resetJob:'+i,'Reset example');
 const retryChoice=i===2?'Proof-2.png':i===7?'Other slot':j.scene[1];
 const label=recovered&&i===2&&done?'Proof-2.png':step===1&&recovered?retryChoice:j.scene[step];
 const reconcile=[4,6].includes(i)&&recovered;
 const detail=failed?j.fail:done?j.done:reconcile?'Look up the original request. The check sends no new work.':j.effect;
 const result=['Disk · revision 9','Archive · 14','Portrait.tif · unchanged','Source · 48 s','Smithy · build 42','09:20 · 2.1 m','Public · issue 12','Gate open'][i];
 const outcome=step===0?next(1,'Preview'):failed?next(1,j.retry)+again:done?again:
 next(2,reconcile?'Confirm existing result':j.action)+next(3,'Simulate a problem')+(recovered?again:next(0,'Cancel'));
 $('#kTask').innerHTML=`<div class="kDesk">
 <div class="kLabel">${['Before','Preview','Confirmed','Unresolved'][step]} · ${j.name}</div>
 <div class="kScape" id="jobScene"></div><div class="kPair"><div>${kArt('understory/'+j.symbol,42)}<h2>${j.object}</h2><p>${label}</p></div>
 <div>${kArt(done?'woodland/check':failed?'woodland/dust':'understory/pin',36)}<h3>${done?'Confirmed result':'Last confirmed'}</h3><p>${done?result:j.basis}</p></div></div>
 <p class="kOutcome">${detail}</p><div class="kBar">${outcome}</div></div>
 ${kNotes([['What the screen must show',j.design],['Keyboard and speech',j.access],['Try to break it',j.test]])}`;
 kScene($('#jobScene'),['empty','working','saved','failed'][step]);
 if(step===1&&i===6)$('#kTask .kOutcome').textContent+=reconcile?'':' This rehearsal never publishes.';
}
commands.job=(b,id)=>{
 $$('#kJobs button').forEach((el,n)=>el.setAttribute('aria-pressed',String(n===+id)));
 renderJob(+id,0);
 if(!b.isConnected)$('#kTask button').focus({preventScroll:true});
 say(jobs[id].name+'. '+jobs[id].effect);
};
commands.resetJob=commands.job;
commands.outcome=(b,id,n,retry)=>{
 renderJob(+id,+n,retry==='1');
 $('#kTask button').focus({preventScroll:true});
 say($('#kTask .kOutcome').textContent);
};

const kStates=[
 ['empty','Empty','Put the first action in the clearing. A new shelf offers Add. A new puzzle offers one safe move.'],
 ['working','Working','Smoke stays beside the place where work began. Let the person continue elsewhere. Offer progress details on request.'],
 ['waiting','Waiting for you','Eyes mark the one object that needs a choice. Wait for a pause in typing. Show the question there and leave the keyboard where it was.'],
 ['away','Out of reach','Keep the house in place. Dim the last known state and mark when it was observed. Other places remain usable.'],
 ['failed','Interrupted','The fallen log and dust appear once. Keep the draft or held piece. Say what failed and how to recover.'],
 ['saved','At rest','Leave the result visible. No fanfare, next-level countdown or prompt to go on.']
];
const kViews={wood:'Wood',shore:'Shore',plain:'Cue only',none:'No scenery'};
const kWorld=()=>Object.hasOwn(kViews,saved('.landscape','wood'))?saved('.landscape','wood'):'wood';
function kScene(el,state,view=kWorld(),quiet=true){
 el.innerHTML=Poise.landscape(kIcons,{view,state,still:still()||!quiet||document.hidden,width:el.clientWidth||800});
 el.hidden=view==='none';
}
function climate(){
 $page.innerHTML=spread('A quiet <em>place</em>',
 'The window gets narrower. The house stays where you left it. The manuscript stays on the same line. Woodland gives the work a place, and Understory knows when to leave that place empty.',
 `<div class="kDesk"><div class="kBar">${Object.entries(kViews).map(([id,name])=>kButton('land:'+id,name,id===kWorld())).join('')}</div>
 <div id="kScape" class="kScape"></div><div id="kStatus"></div>
 <div class="kBar">${kStates.map(([key,label])=>kButton('weather:'+key,label,key==='working')).join('')}</div>
 <p class="fine">The setting follows you into the work examples. The waiting cue brightens once in four seconds. Reading settings and the system’s reduced motion preference both keep it still.</p></div>
 ${section('What belongs at the edge','Every view has three parts. The work holds the centre. The controls stay near their objects. The environment occupies what is left.')}
 ${kNotes([
 ['A place you can find again','Woodland grows its views from a seed. Keep the seed and object identities with the workspace. As the frame narrows, crop the outer trees first. Do not reorder projects, shift a target or move the cursor to fit the picture.'],
 ['A screen full of work','Understory leaves the wood outside the text. Clear the margins when a sheet opens. Keep maps, photographs, type, waveforms and measurements at their native resolution. A blank margin is a valid environment.'],
 ['Every game','Choose a local landmark, a safe resting pose and the smallest change that tells the player what happened. A lock gate may settle, a harbour lamp may light, a path may open. Keep the playable silhouette clear through every frame.'],
 ['Reading and research','Reserve the illustrated margin for entry, breaks and empty states. As soon as a page fills the view, let the prose occupy it. Return to the passage and the same selection, even after a type-size change.'],
 ['Work across machines','A house identifies a place. A line joins two places only while the relationship exists. Never turn lost contact into apparent completion. Keep a dated last result and a separate way to inspect the connection.'],
 ['Stillness and silence','No sound on entry. Allow one optional, quiet cue paired with a visible change. Do not play it during recording. Offer persistent Still, Mute and No scenery settings. Reduced motion always wins.']
 ])}</section>
 ${section('How much attention does it need?','A difference that matters should still be there when someone looks back.')}
 ${kNotes([
 ['Leave it alone','Idle time adds no demand. No badge, nag, repeated sound or wandering control. A game may demonstrate a move during a chosen lesson. A person reading a long document needs no such help.'],
 ['Make it inspectable','Keep routine work at its source. One deliberate action opens the details. Closing them restores the exact focus, selection and position.'],
 ['Wait for a decision','A question stays by its owner until answered. In a background agent tool, a person may explicitly opt into one notice for a blocked decision. Games and local utilities send none.'],
 ['Stop for consequences','Before an irreversible act, name the object, destination, people affected and limits of undo. Put the safe exit first in keyboard order. Neither colour nor a familiar checkmark can supply consent.']
 ])}</section>`,'poise');
 let current='working',view=kWorld(),ready=false,timer=0;
 const scape=$('#kScape');
 const paint=()=>{
   kScene(scape,current,view,ready);
   const [,label,note]=kStates.find(([key])=>key===current);
   $('#kStatus').innerHTML=`<h2>${label}</h2><p>${note}</p>`;
 };
 const settle=()=>{
   ready=false;clearTimeout(timer);paint();
   if(current==='waiting'&&!document.hidden&&!still()){
    timer=setTimeout(()=>{ready=true;paint()},poiseSystem.time.pause);
   }
 };
 const press=(b,group)=>{
   $$('#page [data-cmd^="'+group+':"]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
   settle();say($('#kStatus').innerText);
 };
 commands.weather=(b,id)=>{current=id;press(b,'weather')};
 commands.land=(b,id)=>{view=id;remember('.landscape',id);press(b,'land')};
 paint();
 window.addEventListener('resize',paint);
 document.addEventListener('bookpref',settle);
 document.addEventListener('visibilitychange',settle);
 cleanup=()=>{clearTimeout(timer);window.removeEventListener('resize',paint);document.removeEventListener('bookpref',settle);document.removeEventListener('visibilitychange',settle)};
}
const variantRows=[
 ['Close','nav.close','x','x','Dismiss a view. Keep the work. Never let the same unlabelled cross delete it.'],
 ['Confirmed','state.valid','check','check','The check belongs to a result. Show what completed and where.'],
 ['Open','sys.open','file','folder','Separate the file from the containing folder. Name the destination in the control.'],
 ['Undo','sys.undo',null,'undo','Reverse the last change to this object. Back leaves the view.'],
 ['Run','act.run','code','run','A code mark identifies the work. The run control starts it.'],
 ['Waiting',null,'wood/eyes','eyes','Someone must decide. Eyes do not grant access to a person or file.'],
 ['Settings',null,'settings','gear','Keep the same settings entry across workspaces.'],
 ['Activity','state.flow','smoke','smoke','Moving water is a physical flow. Smoke at a machine reports activity. Neither predicts time left.']
];
const kFile=key=>kArt(key,Number(kIcons[key].box.split(' ')[3])).replace('aria-hidden="true"','role="img"').replace('><','><title>'+esc(key)+'</title><')+'\n';
function atlas(){
 $page.innerHTML=spread('One hand, <em>three collections</em>',
 'A cross can close a window, refuse a move or mark a failed test. Look at the object beside it before deciding which drawing belongs there.',
 `<div class="kCompare">${variantRows.map(([name,base,wood,under,note])=>`<div><h2>${name}</h2><div class="kSamples">
 ${[base,wood,under].map((id,i)=>`<div>${id?(i?kArt((i===1?'woodland/':'understory/')+id,34):mark(id,34)):'—'}<small>${['Core','Woodland','Understory'][i]}</small></div>`).join('')}</div><p>${note}</p></div>`).join('')}</div>
 <p class="kIntro">A dash means we chose no counterpart. These are comparisons of use. Even two identical marks can have different owners.</p>
 ${section('The studio drawers','Compare the 29 core studies with 56 drawings in Woodland and 89 in Understory. Understory credits 31 of its entries to Woodland. Pick a drawing for its source and SVG.')}
 <div class="kBar"><label>Collection <select id="kFamily"><option value="understory">Understory</option><option value="woodland">Woodland</option><option value="core">Core studies</option></select></label>
 <label>Find a drawing <input id="kFilter" type="search" placeholder="Try smoke"></label>
 <label>Height <select id="kSize">${[16,24,32,48].map(s=>`<option ${s===24?'selected':''}>${s}</option>`).join('')}</select></label></div>
 <div id="kDetail"></div><div id="kTiles"></div>${packLink()}</section>
 ${section('When to draw another mark','First try the object itself. For a new verb, compare it with the nearest existing one at the smallest working size.')}
 ${kNotes([['Drawing','Use a 24-unit square, 1.5-unit line, rounded ends and joins. Keep small solid details for eyes and contacts. The wider Woodland buildings and place diagrams retain their original proportions.'],
 ['Meaning','Make the verb, object and scope available as the accessible name. If a reader cannot distinguish Move from Copy, show both outcomes and keep the verbs visible.'],
 ['Vocabulary','A large studio collection is a library. Introduce one or two new actions together. Keep the eight-symbol limit for a focused microapp. Group larger tools by task and expose a searchable command list.']])}</section>`,'poise');
 const family=$('#kFamily'),filter=$('#kFilter'),size=$('#kSize');
 function results(){
  const core=family.value==='core';
  const keys=(core?ordered:Object.keys(kIcons).filter(k=>k.startsWith(family.value+'/'))).filter(k=>(k+' '+(core?cuts[k][0]:'')).toLowerCase().includes(filter.value.trim().toLowerCase()));
  $('#kTiles').innerHTML=keys.map(k=>`<button data-cmd="variant:${k}">${core?mark(k,+size.value):kArt(k,+size.value)}<span>${core?cuts[k][0]:k.split('/').slice(1).join(' / ')}</span></button>`).join('');
  if(keys.length)commands.variant($('#kTiles button'),keys[0]);
  else $('#kDetail').textContent='No match in this collection. Try another name or collection.';
 }
 commands.variant=(b,key)=>{
   const row=kIcons[key];
   $$('#kTiles button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
   $('#kDetail').innerHTML=`<div class="kBar">${row?kArt(key,48):mark(key,48)}<div><strong>${key}</strong><p class="fine">${row?row.origin+' · '+row.source:cuts[key][5]}</p></div>${kButton('ksvg:'+key,'Download SVG')}</div>`;
   if(document.activeElement===b)say(key+' selected. Download above the drawings.');
 };
 family.onchange=results;filter.oninput=results;size.onchange=results;results();
}
commands.ksvg=(b,key)=>download(key.replaceAll('/','-')+'.svg',kIcons[key]?kFile(key):svgFile(key,false),'image/svg+xml');
