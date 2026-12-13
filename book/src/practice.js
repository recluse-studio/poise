/* Practice is local. There are no file writes, accounts, permissions or real stakes. */
const studies={
 leap:['Platformer','platformer','Carry the ball across the gap. Compare the two arcs. A low jump lands on the shelf and brings the ball back to the lip.','Reverse the ledges and lift the landing. The dotted arc disappears.','The shelf catches a miss. An actual game can charge for a fall once the player knows the rule.'],
 circuit:['Puzzle','puzzle-and-logic','Join the inlet to the sprout. Turn only the elbow held in the four corners. The water stops at the first break.','Change the outlet and start the elbow in another position. Follow the inlet.','An unfinished thought needs no timer. Leave every other connection alone.'],
 look:['First person','first-person-shooter-fps','Turn until the hanging lamp sits in the four corners. Try the lamp. The view never tilts.','Approach from the other side of the hall. The direction cue is gone.','Step turns and a named way to centre the view teach the camera and interaction separately. A live round keeps its own pace.'],
 route:['Tactics','turn-based-tactics','Find the bridge. Preview one of three stops, then move the piece. The middle stop is blocked.','Find a different crossing. The selected route still shows before commitment.','A proposed move and a spent turn must look different. Promise an undo only where the rules allow it.'],
 beat:['Rhythm','rhythm-and-music','Start when ready. Tap when the moving dot meets the ring. Use single steps to learn the same position without a clock.','The ring moves to a different beat. Stop when the two shapes meet.','The beat belongs to play. Hold service messages for the break. A timing score would need its own access settings.'],
 sheet:['Spreadsheet','spreadsheets-and-budgets','Extend the selection through all three rows. The preview counts the dots in the selected cells. Keep the total.','The quantities change. Recheck the range before you keep the total.','Bring the formula, units, row names and exact values back in a working sheet. The dots here teach range and scope.'],
 trim:['Audio editor','audio-and-video-editing','Move each grip inward to keep a shorter passage. Apply the edit. The quiet ends remain in the source.','Use a different take. One edge has already been set.','In the editor, give both handles editable times and let the listener audition the cut. A trim never silently replaces a take.'],
 move:['File library','file-management','The page with three dots is selected. Choose whether to move it or make a copy, then check both folders.','The starting folder changes sides. Try the other operation and compare the originals.','The two folders reveal the difference between copy and move. In real work, name both folders, conflicts and hidden items.']
};
function newStudy(key,alt=false){
 if(!Object.hasOwn(studies,key))throw new Error('Unknown rehearsal');
 return {alt,done:false,miss:false,turn:alt?2:3,bearing:alt?-2:1,pick:1,position:0,started:false,n:alt?2:1,
  left:alt?1:0,right:0,copy:false};
}
const studyKeys=Object.keys(studies);
function describeStudy(k,s){
 const b=s.bearing;
 return {
  leap:s.done?'Ball across the gap. The window is lit.':s.miss?'Short jump. The shelf caught the ball. Ready again at the lip.':`Ball on the ${s.alt?'right':'left'} ledge. The house is across a gap.`,
  circuit:s.done?'Water reaches the outlet.':`Water stops at the ${s.turn===3?'elbow':'inlet'}. Elbow openings face ${(s.alt?['left and down','down and right','right and up','up and left']:['left and up','up and right','right and down','down and left'])[s.turn]}. The outlet is ${s.alt?'below':'above'}.`,
  look:s.done?'The lamp has opened.':(s.miss?'No lamp here. ':'')+(b?`Lamp ${Math.abs(b)} ${b>0?'right':'left'} of centre.`:'Lamp centred.'),
  route:s.done?'Piece at the crossing.':`${s.miss?'No crossing there. ':''}Previewing ${['upper','middle','lower'][s.pick]} stop. Piece still at home. Bridge at the ${s.alt?'lower':'upper'} stop.`,
  beat:s.done?'Dot and ring together.':s.started?'Running. Tap at the ring.':`${s.miss?'Missed. ':''}Dot on step ${Math.round(s.position)+1}. Ring on step ${s.alt?4:6}.`,
  sheet:`${s.miss?'Incomplete range. ':''}${s.n} of 3 rows. ${s.done?'Total kept':'Preview'} ${(s.alt?[3,5,7]:[1,4,6])[s.n-1]}. The source cells stay intact.`,
  trim:`${s.miss?'Set both edges. ':''}${s.done?'Edit kept':'Preview'} from ${s.left} to ${8-s.right} seconds. Full eight seconds in source.`,
  move:`${s.done?s.copy?'Copied.':'Moved.':s.copy?'Copy preview.':'Move preview.'} ${s.done&&!s.copy?1:2} in the ${s.alt?'right':'left'} source, ${s.done?2:1} in the destination.`
 }[k];
}
function studyChoices(k,s){
 const base={
  leap:[['low','arcLow','Short jump'],['high','arcHigh','High jump']],
  circuit:[['ccw','ccw','Turn left'],['cw','cw','Turn right']],
  look:[['left','back','Turn left'],['open','lantern','Try lamp'],['right','forward','Turn right'],['centre','frame','Centre on lamp']],
  route:[['upper','upper','Preview upper stop',s.pick===0],['middle','middle','Preview middle stop',s.pick===1],['lower','lower','Preview lower stop',s.pick===2],['keep','check','Move piece']],
  beat:[...(still()?[]:[['run',s.started?'pause':'play',s.started?'Pause':'Start']]),['step','step','Step one beat'],['tap','target','Tap at the ring']],
  sheet:[['less','minus','Select one fewer row'],['more','plus','Include one more row'],['keep','check','Keep total']],
  trim:[['in','gripL','Move start later'],['out','gripR','Move end earlier'],['keep','check','Keep edit']],
  move:[['move',s.alt?'back':'forward','Move',!s.copy],['copy','copy','Copy',s.copy],['keep','check','Apply to selected page']]
 };
 return s.done?[['again','turn','Start again'],['other','change','Try changed layout']]:base[k];
}
function studyIcon(id){
 const path={arcLow:'M2 17q10 -13 20 0M2 20h4m12 0h4',arcHigh:'M2 17q10 -26 20 0M2 20h4m12 0h4',
  ccw:'M4 11a8 8 0 1 1 1.6 6M3 5v7h7',cw:'M20 11a8 8 0 1 0 -1.6 6M21 5v7h-7',
  upper:'M3 18l13 -13H7m9 0v9',middle:'M3 12h18m-7 -7 7 7 -7 7',lower:'M3 6l13 13H7m9 0v-9',
  change:'M2 6h4c6 0 6 12 12 12h4l-4 -4m4 4l-4 4M2 18h4q3 0 4 -3M14 9q1 -3 4 -3h4l-4 -4m4 4l-4 4',
  gripL:'M5 3v18M9 12h12l-6 -6m6 6l-6 6',gripR:'M19 3v18M15 12H3l6 -6m-6 6l6 6',target:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  step:'M3 5l11 7 -11 7ZM19 5v14',minus:'M4 12h16'};
 if(path[id])return contourSVG(inkLine(path[id],'currentColor',1.65),24,24,'width="25" height="25"');
 return Object.hasOwn(symbols,id)?icon(id,24):glyph(id,24);
}
function tryAction(k,s,id){
 const a={...s,miss:false};
 if(k==='leap'){a.done=id==='high';a.miss=!a.done}
 if(k==='circuit'){a.turn=(s.turn+((id==='cw')!==s.alt?1:3))%4;a.done=a.turn===0;a.miss=!a.done}
 if(k==='look'){
  if(id==='centre')a.bearing=0;
  else if(id==='open'){a.done=!a.bearing;a.miss=!a.done}
  else a.bearing=clamp(a.bearing+(id==='left'?1:-1),-2,2);
 }
 if(k==='route'){
  if(id==='keep'){a.done=s.pick===(s.alt?2:0);a.miss=!a.done}
  else a.pick=['upper','middle','lower'].indexOf(id);
 }
 if(k==='beat'){
  if(id==='step'){a.started=false;a.position=(Math.floor(s.position)+1)%9}
  if(id==='run'){a.started=!s.started;if(a.position>=8)a.position=0}
  if(id==='tap'){a.started=false;a.done=Math.abs(s.position-(s.alt?3:5))<=.5;a.miss=!a.done}
 }
 if(k==='sheet'){
  a.n=clamp(s.n+(id==='less'?-1:id==='more'?1:0),1,3);
  if(id==='keep'){a.done=a.n===3;a.miss=!a.done}
 }
 if(k==='trim'){
  if(id==='in')a.left=Math.min(s.left+1,3);
  if(id==='out')a.right=Math.min(s.right+1,3);
  if(id==='keep'){a.done=!!(s.left&&s.right);a.miss=!a.done}
 }
 if(k==='move'){if(id==='keep')a.done=true;else a.copy=id==='copy'}
 return a;
}
function firstAction(){
 const k=Object.hasOwn(studies,here[1])?here[1]:'leap';
 const [name,profile,lesson,changed,rule]=studies[k];
 const next=studyKeys[(studyKeys.indexOf(k)+1)%studyKeys.length];
 let s=newStudy(k),undo=[],full=here[2]==='blind',words=false,frame=0,flight=null;
 const controls=`<div class="session poise" data-arrows>
 <div class="sessionRail">
 <div class="railPack">
  <button data-task="back" aria-label="Undo last action">${glyph('undo')}</button>
  <button data-task="reset" aria-label="Start again">${icon('turn',22)}</button>
 </div>
 <div class="railPack">
  <button data-task="words" aria-label="Show guidance">${glyph('speech')}</button>
  <button data-task="full" aria-label="Hide the book">${icon('expand',22)}</button>
  <button data-task="next" aria-label="Next study, ${studies[next][0]}">${icon('forward',22)}</button>
 </div></div>
 <div class="studyStage" role="img"></div>
 <div class="studyKeys" role="group" aria-label="${name} controls"></div>
 <div class="studyGuide" hidden><p></p><strong></strong></div>
 </div>`;
 $page.innerHTML=spread('The First Action','Pick a scene. Try the controls. The speech bubble reveals the lesson and the result. The four corners hide the book.',
 `<div class="tryHere">
 <div class="studySelect poise"><select id="chooseStudy" aria-label="Choose a first action">${studyKeys.map(key=>`<option value="${key}" ${key===k?'selected':''}>${studies[key][0]}</option>`).join('')}</select></div>
 <nav class="studyList poise" aria-label="First actions">${studyKeys.map(key=>`<a href="#first/${key}" ${key===k?'aria-current="page"':''}>${studies[key][0]}</a>`).join('')}</nav>
 ${controls}
 <div class="afterStudy"><div><h2>${name}</h2><p>${rule}</p>
 <a class="poiseLink" href="#guide/${profile}">Read the design brief ${icon('forward',17)}</a></div>
 <div><h3>Try the transfer</h3><p>${changed}</p><button data-task="alternate" class="control">${studyIcon('change')} Change the layout</button></div></div>
 </div><div class="sessionNote"><h3>During a first encounter</h3><p>Start with the book hidden. Let the person choose whether to open guidance. Watch where they first reach, what they believe changed and how they undo a miss. Try the second arrangement before offering a hint. In these studies, nothing leaves the page.</p>
 <p>Use Tab and Return, or move among the action buttons with the arrow keys and press Space. Escape brings the book back. Reduce Motion in reading settings keeps the jump still and the rhythm under your hand.</p>
 <a href="#review" class="poiseLink">Plan a first encounter ${icon('forward',18)}</a></div>`,'general practice');
 const wrap=$('.tryHere'),session=$('.session'),stage=$('.studyStage'),keys=$('.studyKeys');
 $('#chooseStudy').onchange=e=>go('first/'+e.target.value);
 const task=id=>$(`[data-task="${id}"]`,wrap);
 function show(){
  stage.innerHTML=studyDrawing(k,s);
  stage.setAttribute('aria-label',describeStudy(k,s));
 }
 function stateOnly(){
  if(full)document.body.dataset.blind='true';else delete document.body.dataset.blind;
  task('words').setAttribute('aria-pressed',words);
  task('full').setAttribute('aria-label',full?'Return to book':'Hide the book');
  task('full').innerHTML=icon(full?'close':'expand',22);
  task('back').setAttribute('aria-disabled',!undo.length);
  session.dataset.guidance=words;
  session.dataset.state=s.done?'done':s.miss?'miss':s.started?'running':'ready';
  session.dataset.layout=s.alt?'second':'first';
  $('.studyGuide').hidden=!words;
  $('.studyGuide p').textContent=s.alt?lesson+' '+changed:lesson;
  $('.studyGuide strong').textContent=describeStudy(k,s);
 }
 function paint(note=false){
  const active=document.activeElement,had=keys.contains(active);
  const old=active?.dataset?.action;
  keys.innerHTML=studyChoices(k,s).map(([id,mark,title,on])=>`<button data-action="${id}" aria-label="${title}" ${typeof on==='boolean'?'aria-pressed="'+on+'"':''}>${studyIcon(mark)}${words?' <span>'+title+'</span>':''}</button>`).join('');
  if(had)($('[data-action="'+old+'"]',keys)||$('button',keys)).focus({preventScroll:true});
  show();stateOnly();if(note)say(describeStudy(k,s));
 }
 function halt(){
  cancelAnimationFrame(frame);frame=0;
  if(flight){s=flight;flight=null}
  s.started=false;
 }
 function beat(){
  const start=performance.now(),origin=s.position;
  const tick=t=>{
   if(!s.started)return;
   s.position=Math.min(8,origin+Math.max(0,t-start)/460);
   if(s.position===8){s.started=false;s.miss=true;paint(true);return}
   stage.innerHTML=studyDrawing(k,s);frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
 }
 function jump(low,target){
  flight=target;
  const start=performance.now();
  function tick(t){
   const p=clamp((t-start)/(low?500:720),0,1);
   if(p<1){
    stage.innerHTML=studyDrawing(k,{...s,flying:{p,low}});frame=requestAnimationFrame(tick);
   }else{halt();paint(true)}
  }
  frame=requestAnimationFrame(tick);
 }
 function act(id){
  if(flight)return;
  cancelAnimationFrame(frame);
  const after=id==='again'||id==='other'?newStudy(k,id==='other'?!s.alt:s.alt):tryAction(k,s,id);
  if(id==='again'||id==='other')undo=[];
  else if(JSON.stringify(s)!==JSON.stringify(after)){
   undo.push({...s,started:false});if(undo.length>64)undo.shift();
  }
  if(k==='leap'&&(id==='low'||id==='high')&&!still()){
   task('back').setAttribute('aria-disabled','false');jump(id==='low',after);return;
  }
  s=after;paint(true);
  if(s.started)beat();
 }
 function toggle(){
  full=!full;stateOnly();
  setPath(`first/${k}${full?'/blind':''}`);
  if(full)window.scrollTo({top:0,behavior:'instant'});
  else session.scrollIntoView({block:'center',behavior:'instant'});
  task('full').focus({preventScroll:true});
 }
 wrap.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const t=b.dataset.task;
  if(t==='next'){go(`first/${next}${full?'/blind':''}`);return}
  if(t==='full'){toggle();return}
  if(t==='words'){words=!words;paint(words);return}
  if(t==='back'){if(undo.length){halt();s=undo.pop();paint(true)}return}
  if(t==='alternate'||t==='reset'){halt();undo=[];s=newStudy(k,t==='alternate'?!s.alt:s.alt);paint(true);session.scrollIntoView({block:'center',behavior:'instant'});return}
  if(b.dataset.action)act(b.dataset.action);
 };
 const keydown=e=>{
   if(panel.open||e.altKey||e.metaKey||e.ctrlKey)return;
   if(full&&e.key==='Escape'){e.preventDefault();toggle();return}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    if(!full&&!session.contains(e.target))return;
    e.preventDefault();
    const all=$$('button',keys),index=all.indexOf(document.activeElement);
    all[index===-1?0:(index+(e.key==='ArrowLeft'?-1:1)+all.length)%all.length].focus();
   }
 };
 const suspend=()=>{halt();paint()};
 const visible=()=>{if(document.hidden)suspend()};
 document.addEventListener('keydown',keydown);
 document.addEventListener('bookpref',suspend);
 document.addEventListener('visibilitychange',visible);
 cleanup=()=>{
  halt();delete document.body.dataset.blind;
  document.removeEventListener('keydown',keydown);
  document.removeEventListener('bookpref',suspend);
  document.removeEventListener('visibilitychange',visible);
 };
 paint();
}
