const poiseTiming=[
 ['answer','Press','Acknowledge contact right away. Allow a short change in ink. A game still answers on the next frame.'],
 ['placeholder','Loading','Keep the frame. If work takes longer, show a still placeholder in the space the result will occupy.'],
 ['settle','Change','Let autonomous changes fade in place. Keep the previous result until the replacement is known.'],
 ['tooltip','Help','Offer the same explanation to hover, focus, touch and speech. Withhold it during active input.'],
 ['check','Acknowledgement','Let the check give way to the retained result. It never confirms an unverified save.'],
 ['pause','Space','Wait after input. A pause alone never calls for a hint.'],
 ['breath','One question','Only the oldest visible question changes brightness. Under reduced motion it holds at full ink.'],
 ['undo','Recovery','Offer Undo beside the action. A history or archive still holds a recovery route afterward.'],
 ['slow','Long work','Name the specific delay and offer inspection, cancellation or a safe way to retry.']
];
const formatTime=n=>n<1000?n+' ms':n/1000+' s';
function quietLab(){
 let arb,notices=0,mode='connected',away=false,busy=false,notify=false,simulation='',timer=0,elapsed=0;
 const owners=['Mill','Harbour','Lodge'];
 const descriptions={
  working:'At work',success:'Complete',question:'Which version should I keep?',offline:'Offline. Last result kept.',failed:'Storage full. Draft safe.',
  slow:'Still working. Inspect the job.',retry:'Trying again',reconnected:'Connected'
 };
 $page.innerHTML=spread('How Much Attention?','A pass in a live game needs an answer now. So does a key press. A render can finish in the corner. A question can wait there until the person looks up.',
 `<div class="quietDesk poise">
 <div class="quietWest"><div class="smallType">Try an interruption</div>
 <h2 id="quietTitle">Three jobs</h2>
 <p id="quietExample"></p>
 <div class="quietRail">
 <label>Activity<select id="quietMode">${Object.entries(modeNames).map(([id,s])=>`<option value="${id}" ${id===mode?'selected':''}>${s}</option>`).join('')}</select></label>
 ${[['busy','Protect active input'],['away','Step away'],['notify','Allow one background notice']].map(([k,n])=>`<label><input type="checkbox" id="poise-${k}">${n}</label>`).join('')}
 </div></div>
 <div class="quietEast poise-seam">
 <div class="quietOwners">${owners.map((name,i)=>`<div data-owner="${i}"><div class="quietArt">${glyph(['windmill','boathouse','longhouse'][i],54)}</div>
 <div><strong>${name}</strong><div class="poise-label"></div></div><span class="signal"></span></div>`).join('')}</div>
 <div class="quietSignal poise-line" role="status" aria-atomic="true"></div>
 <div class="actions">${[['all','Ask three questions'],['answer','Answer oldest'],['input','Resume input'],['fault','Lose connection'],['done','Finish a job'],['reset','Reset']].map(([k,title],i)=>`<button data-event="${k}" class="${i===0?'poise-main':''}">${title}</button>`).join('')}</div>
 <p class="poise-label">This is a simulation. No notification leaves the page.</p>
 </div></div>
 ${section('Six levels of attention','Use the least interruption that lets someone understand and act. A service may report a problem. It cannot decide to open a confirmation over the work.','The calm standard')}
 <ol class="rungList">${poiseSystem.rungs.map(({title,mark,response,example})=>`<li>${glyph(mark,30)}<div><h3>${title}</h3><p>${response}</p></div><p>${example}</p></li>`).join('')}</ol></section>
 ${section('Two kinds of time','The work sets the pace of a gesture, a beat, a countdown or a game. These intervals belong to the surrounding interface. Test them in context.','Studio settings')}
 <div class="timingGrid">${poiseTiming.map(([id,name,body])=>`<div><strong>${formatTime(poiseSystem.time[id])}</strong><h3>${name}</h3><p>${body}</p></div>`).join('')}</div></section>
 ${section('What stays quiet','Sound, touch, motion and background notices have separate switches. Start with optional sound, vibration and notices off. Keep a working path with all four off.')}
 ${ruleEntries([
  ['While working','No spinner, badge, streak, unsolicited lesson or completion chime. An explicitly requested bell belongs to one job. Leave the outcome beside it.'],
  ['During play','Give a timing cue the space the player needs. Never use a service notice for it. Keep a practice route, a way to check bindings and a safe point to rejoin.'],
  ['While away','At most one opted-in notice across the away period for a work decision or requested result. Group further requests into the pending count. On return, keep focus where it was.'],
  ['On a bad connection','Dim the remote place, keep the last confirmed value and name what is uncertain. Keep retry at the source. Never repeat a request with an unknown outcome just because contact returned.'],
  ['While recording','Make the active microphone or camera unambiguous. Suppress unrelated sounds. An explicit stop ends capture. Leaving a view cannot count as permission to continue.'],
  ['Under pressure','Show missing time, lost input and hazards where the person can use them. Provide redundant cues. Defer ordinary interface changes until a break.']
 ])}${poiseLink('parts','Try drafting and recovery')}</section>`,'general quiet');
 function context(t){
  return arb.context({hidden:away||document.hidden,busy,notify,still:still()},t);
 }
 function render(){
  clearTimeout(timer);
  const t=performance.now(),v=context(t);
  const display=v.rows.filter(r=>owners.includes(r.key));
  $$('.quietOwners [data-owner]').forEach((node,i)=>{
   const item=display[i];
   const sig=$('.signal',node);
   if(sig.dataset.mark!==item.mark){sig.innerHTML=glyph(item.mark,28);sig.dataset.mark=item.mark}
   sig.dataset.breathe=item.move;
   node.dataset.status=item.event;
   $('.poise-label',node).textContent=descriptions[item.event];
  });
  $('[data-event="fault"]').textContent=display.some(r=>r.event==='offline')?'Reconnect':'Lose connection';
  const game=mode==='live'||mode==='practice';
  $('#quietExample').textContent=game?'Services run beside play. Ask three questions during a round. Release input at a safe break.':'Allow a notice, step away and ask three questions. Return, wait two seconds, then answer the oldest.';
  $('#quietTitle').textContent=game?'Between rounds':'Three jobs';
  $('#poise-notify').disabled=game;
  $('[data-event="answer"]').setAttribute('aria-disabled',!v.waiting);
  const label=v.breath?`${v.breath} is waiting for you.`:!v.waiting?'No decision waiting.':away?'Away. Decisions stay with their owners.':busy?'Input protected.':still()?'All marks held still.':'Waiting for a break.';
  const text=`${v.waiting} waiting · ${notices} ${notices===1?'notice':'notices'}. ${label} ${simulation}`;
  if($('.quietSignal').textContent!==text)$('.quietSignal').textContent=text;
  if(document.hidden)return;
  const alarms=display.filter(i=>i.event==='working').map(i=>i.since+poiseSystem.time.slow);
  if(v.waiting&&!away&&!busy&&!still()&&!v.breath)alarms.push(elapsed+poiseSystem.time.pause);
  if(alarms.length)timer=setTimeout(render,Math.max(8,Math.ceil(Math.min(...alarms)-t)+1));
 }
 function send(key,event,t,details){
  const result=arb.send(key,event,t,details);
  if(result.notice)notices++;
  return result;
 }
 function input(t){send('Input','input',t);elapsed=t}
 function start(){
  arb=PoiseAttention.create(poiseSystem,mode);notices=0;simulation='';
  const t=performance.now();context(t);
  owners.forEach(key=>send(key,'working',t));
  input(t);render();
 }
 function change(){
  const t=performance.now();
  away=$('#poise-away').checked;busy=$('#poise-busy').checked;notify=$('#poise-notify').checked;
  context(t);input(t);simulation='';render();
 }
 $('#quietMode').onchange=e=>{
  mode=e.target.value;
  if(!['local','connected'].includes(mode))$('#poise-notify').checked=notify=false;
  const t=performance.now();
  arb.activity(mode,t);input(t);simulation='';render();
 };
 for(const box of $$('.quietRail input'))box.onchange=change;
 for(const button of $$('button[data-event]'))button.onclick=()=>{
  const type=button.dataset.event;
  if(button.getAttribute('aria-disabled')==='true')return;
  const t=performance.now();input(t);
  const jobs=context(t).rows.filter(j=>owners.includes(j.key));
  const pending=jobs.filter(j=>j.event==='question').sort((a,b)=>a.order-b.order);
  const free=jobs.find(j=>!['question','offline','success'].includes(j.event));
  const offline=jobs.find(j=>j.event==='offline');
  simulation='';
  if(type==='reset'){
   for(const box of $$('.quietRail input'))box.checked=false;
   away=busy=notify=false;start();return;
  }
  if(type==='all')owners.forEach(key=>send(key,'question',t));
  if(type==='answer'&&pending.length)send(pending[0].key,'success',t,{resolved:true});
  if(type==='fault'){
   if(offline)send(offline.key,'reconnected',t,{resolved:true});
   else if(free)send(free.key,'offline',t);
   else simulation='Resolve a question or reset first.';
  }
  if(type==='done'){
   if(free)send(free.key,'success',t);
   else simulation='Resolve a question or reset first.';
  }
  render();
 };
 function visibility(){const t=performance.now();context(t);input(t);render()}
 document.addEventListener('visibilitychange',visibility);
 document.addEventListener('bookpref',visibility);
 cleanup=()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',visibility);document.removeEventListener('bookpref',visibility)};
 start();
}
