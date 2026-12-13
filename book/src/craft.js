/* A bounded interval dial with a native range as the semantic control. */
const pointOnDial=(deg,r)=>[195+Math.sin(deg*Math.PI/180)*r,153-Math.cos(deg*Math.PI/180)*r].map(num);
function durationFace(v){
 const spot=i=>-121+i*22;
 const path=(a,b,r)=>`M${pointOnDial(a,r)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${pointOnDial(b,r)}`;
 const end=spot(v/5-1);
 return `<svg viewBox="0 0 390 260" aria-hidden="true" class="durationInk">
 <g stroke="currentColor" fill="none" stroke-linecap="round">
 <path d="${path(-121,121,143)}" stroke="#836345" stroke-width=".7"/>
 <path d="${path(-121,121,105)}" stroke="#484039" stroke-width="4"/>
 ${end===-121?'':`<path d="${path(-121,end,105)}" stroke-width="4"/>`}
 ${repeat(56,i=>`<path d="M${pointOnDial(spot(i/5),113)}L${pointOnDial(spot(i/5),i%5?117:125)}" stroke="${spot(i/5)<=end?'#e8b277':'#877561'}" stroke-width="${i%5?.6:1.35}"/>`)}
 ${repeat(12,i=>{const a=spot(i),[x,y]=pointOnDial(a,105),[X,Y]=pointOnDial(a,134);return `<circle cx="${x}" cy="${y}" r="${a===end?9:3.8}" stroke-width="${a===end?2:1}" fill="${a===end?'#fff7dd':'#201710'}"/>
 <text x="${X}" y="${Y+3}" stroke="none" fill="${a<=end?'#ffdfb0':'#c1b8aa'}" font-family="monospace" text-anchor="middle" font-size="9">${(i+1)*5}</text>`})}
 <circle cx="195" cy="153" r="79" stroke="#655136" stroke-width=".8"/>
 <circle cx="195" cy="153" r="74" stroke="#473627" stroke-width=".6"/>
 <path d="M195 69l-5 11h10Z" fill="#f9bf7a" transform="rotate(${end} 195 153)"/>
 <path d="M167 188h56m-42 6h28" stroke="#74583f" stroke-width=".6"/></g>
 <text x="195" y="155" text-anchor="middle" font-size="55" font-family="Bodoni,serif" fill="#f9eddd">${v}</text>
 <text x="195" y="174" text-anchor="middle" font-size="9" letter-spacing="1.2" font-family="monospace" fill="#dcc39c">MINUTES</text>
 </svg>`;
}
function updateTime(v,quiet=false){
 const slider=$('#duration');
 v=clamp(Math.round(v/5)*5,5,60);
 const value=v+' minutes',limited=v===60?'Upper stop':v===5?'Lower stop':'Five-minute steps';
 slider.value=v;slider.setAttribute('aria-valuetext',value);
 $('#durationFace').innerHTML=durationFace(v);
 $('#howLong').textContent=value;
 $('#stopName').textContent=limited;
 $('#shorter').setAttribute('aria-disabled',String(v===5));$('#longer').setAttribute('aria-disabled',String(v===60));
 if(!quiet){tone('paper');say(value+'. '+limited)}
}
commands.changeTime=(b,d)=>{
 if(b.getAttribute('aria-disabled')==='true'){say($('#stopName').textContent);return}
 updateTime(+$('#duration').value+Number(d));
};
commands.revealNames=(b,i)=>{
 selectChoice(b.parentNode,+i);
 $('#nameOverlay').textContent=['','Duration','02'][i];$('#downOverlay').textContent=['','Decrease','01'][i];$('#upOverlay').textContent=['','Increase','03'][i];
 $('#showTime').dataset.show=i;
 $('#exampleNames').textContent=['The control keeps its accessible name when the overlay is hidden.','Names stay short. The current value belongs to the control, where it updates with each step.','These are illustrated numbers for this drawing. A speech system assigns its own.'][i];
};
function access(){
 $page.innerHTML=spread('Accessibility &amp; <em>Plain Text</em>',
 'A wordless interface on screen is never nameless under the hood. Every visual dial, icon, and puzzle piece exposes clean accessible names, keyboard routes, and plain-language safety prompts.',
 `<div class="split center"><figure>
 <div class="cabinet" id="showTime" data-show="0">
 <div id="durationFace" aria-hidden="true"></div>
 <div class="durationSlide">
 <div class="stepCell"><span id="downOverlay" aria-hidden="true"></span>
 ${button('changeTime:-5','<svg viewBox="0 0 24 24" width="22" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 12h18"/></svg>','','control','id="shorter" aria-label="Decrease by five minutes"')}</div>
 <div class="stepCell"><span id="nameOverlay" aria-hidden="true"></span>
 <input id="duration" aria-label="Duration" aria-describedby="intervalUnit" type="range" min="5" max="60" step="5" value="25"></div>
 <div class="stepCell"><span id="upOverlay" aria-hidden="true"></span>
 ${button('changeTime:5','<svg viewBox="0 0 24 24" width="22" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 12h18M12 3v18"/></svg>','','control','id="longer" aria-label="Increase by five minutes"')}</div>
 </div></div>
 <p id="intervalUnit" class="sr">5 to 60 minutes. Step by 5. Home for the minimum, End for the maximum.</p>
 ${caption('10.1','12-step bounded duration dial','Drag, tap, step, or keyboard')}</figure>
 <div class="info"><div class="eyebrow">Voice Control &amp; Screen Reader &nbsp; / &nbsp; Demo</div>
 ${choice('revealNames',['Off','Names','Numbers'],0,'Show illustrative speech labels')}
 <div class="semantic"><h2>Duration</h2><dl>
 <div><dt>Role</dt><dd>Slider</dd></div><div><dt>Value</dt><dd id="howLong"></dd></div>
 <div><dt>State</dt><dd id="stopName"></dd></div>
 <div><dt>Keys</dt><dd>Arrows, Home, End</dd></div></dl></div>
 <p class="fine" id="exampleNames">The control keeps its accessible name when the overlay is hidden.</p>
 ${refs(17,18,19,20,'K010','K011')}</div></div>
 ${section('Every gesture needs a non-drag alternative','Each step on this dial snaps cleanly to a 5-minute detent between 5 and 60 minutes, with hard stops at both ends.')}
 <div class="columns">${aside('Match spatial directions everywhere','Clockwise, right, and up all increase the value. Tap buttons and arrow keys reach every value without dragging, giving switch and keyboard users full control.',[17,34,36,'C015'])}
 ${aside('Keep one shared source of truth','Drive the dial needle, range slider, step buttons, and live announcements from one state value. Dismiss overlays with Escape and always return focus to the triggering control.',[1,4,24])}
 ${aside('Name every icon for VoiceOver &amp; Voice Control','Localize both the control name and its spoken value. Even when zero words appear visually, every interactive mark needs a concise accessible name.',[4,18,19,20,'C016'])}</div></section>
 ${section('Compare values on one aligned scale','Motion helps the eye track a single change, but comparing quantities requires an aligned baseline so users can read differences accurately after animation stops.')}
 <div class="columns two"><div class="essay"><h3 id="scalePlace">Comparing four ferry stops</h3>
 ${choice('bellRead',['Time of arrival','Length of leg'],0,'Read the minutes two ways','bellRead')}
 <div id="bellChart" aria-live="polite"></div>
 <p>Aligned bars let readers compare exact minutes at a glance, whereas area-encoded shapes force rough visual guesses.</p>${refs(9,21,22,'C007')}</div>
 ${aside('Preserve meaning without sound or motion','Audio clicks are optional reinforcement. Position, numeric values, and endpoints must remain clear on muted devices and when Reduce Motion is enabled.',[2,3,12,16,'C017'])}</div></section>
 ${section('When plain words are mandatory','Wordless design ends the moment a user faces irreversible loss, privacy permissions, or file-safety decisions.')}
 <div class="columns">${aside('Write plain language for risky actions','State the source, destination, consequence, and undo path in plain text for deletes, privacy prompts, consent, or uncertain saves. Never hide legal or safety risk behind an icon.',[10,25,'K004'])}
 ${aside('Check reading direction and cultural context','Right-to-left locales flip visual scan order, and symbol metaphors vary across cultures. Anchor spatial cues to actual on-screen positions rather than assumed idioms.',[7,8,33,'C004'])}
 ${aside('Test beyond one age group','Provide an accessible help option, repeatable visuals, and a clear exit. Validate separately with older adults, first-time users, and assistive-tech users.',[5,6,39,'C028'])}</div></section>`);
 bellRead(0);
 if(here[1]==='scale')requestAnimationFrame(()=>$('#scalePlace')?.scrollIntoView({block:'start'}));
 updateTime(25,true);
 $('#duration').oninput=e=>updateTime(+e.target.value);
 const face=$('#durationFace');let active=null,angle=0;
 function hit(e,start){
   const a=face.getBoundingClientRect(),x=390*(e.clientX-a.left)/a.width-195,y=260*(e.clientY-a.top)/a.height-153;
   let deg=Math.atan2(x,-y)*180/Math.PI;
   if(start&&(Math.abs(deg)>138||Math.hypot(x,y)<60||Math.hypot(x,y)>152))return false;
   if(!start){
    if(Math.hypot(x,y)<32)return true;
    // The 118° gap is a physical stop. Unwrap the pointer near the prior
    // angle so a small movement across 180° cannot jump an entire hour.
    if(deg-angle>180)deg-=360;
    else if(angle-deg>180)deg+=360;
   }
   angle=clamp(deg,-121,121);
   const n=5*clamp(1+Math.round((deg+121)/22),1,12);
   if(n!==+$('#duration').value)updateTime(n);
   return true;
 }
 face.onpointerdown=e=>{if(e.isPrimary&&e.button===0&&hit(e,true)){face.setPointerCapture(e.pointerId);active=e.pointerId}};
 face.onpointermove=e=>{if(active===e.pointerId)hit(e,false)};
 face.onpointercancel=face.onpointerup=face.onlostpointercapture=()=>{active=null};
}

const prompts=[
 [2,4,'Which holes will be full?','One. The jumper lands at the far end and the middle peg leaves the tray.','Mirror the empty hole and ask what leaves the tray this time.'],
 [3,5,'Which lenses change together?','All three. A center press changes the glass under the finger and both immediate neighbors.','Press the end on a fresh tray. Ask whether the opposite end responds.'],
 [4,5,'Is the lamp going to light?','Once the loose end seats in the open terminal, the raised switch can complete the circuit.','Switch it off again. Ask which pieces stay connected.'],
 [4,5,'Where is the letter?','The missed drop leaves it by the boat. Only the completed delivery puts the seal at Ada’s box.','Remove the temporary route. Can the roof and the seal still identify the right pier?'],
 [3,5,'Which part can move now?','The stone lifts the near lip enough to release the tail. The traveler does not have to pull the dragon.','Try the slippery side first. Is the stone still available?'],
 [4,5,'Which ticket would reopen?','At the failed attempt, the right ticket is still the last confirmed copy. The next drawing shows a successful retry with both lines covered.','Add a new cover during a save. Ask which revision the reply can confirm.']
];
const reviewItems=[
 ['Frame','The object, all relevant destinations and the way to cancel fit in the usable viewport.'],
 ['Meaning','A plausible wrong reading has been drawn beside the intended one.'],
 ['Scope','The affected set is explicit. A nearby unaffected object can be identified.'],
 ['Preview','Looking and rehearsing leave the working arrangement intact.'],
 ['Contact','Pickup, travel, receiver and correction space have been checked independently.'],
 ['Alternatives','A tap route, keyboard and switch access reach the same result without a timed hold.'],
 ['Focus','Names, values, speech discovery, announcements and return focus have been checked on the target platform.'],
 ['Stillness','The quiet, still and grayscale versions keep the same important facts.'],
 ['Recovery','A miss, an unavailable destination and a reversible experiment each preserve appropriate work.'],
 ['Storage','A product with storage distinguishes the current, attempted and last confirmed revision. Otherwise the claim is omitted.'],
 ['Evidence','A structural check, an art review and an unassisted reading have separate records.']
];
const clipboards=appStories.map(()=>new Set()),cleared=appStories.map(()=>null);
let drill,turned,inspection;
function readingTest(){
 const {name,refs:source}=appStories[drill];
 const [k,end,challenge,answer,repeat]=prompts[drill];
 $('#unknown').innerHTML=sketch(drill,turned?end:k)+caption('11.'+(drill+1),name+' · '+(turned?'Result':'Before'),'Drawing '+pad((turned?end:k)+1));
 fill('#interview',`<div class="eyebrow">${name} &nbsp; / &nbsp; ${turned?'Reading key':'Before the result'}</div>
 <h2>${challenge}</h2><p>${turned?answer:'Point to what will change. Name what will stay. If two endings make sense, keep both in mind.'}</p>
 <div class="actions">${button('turnCard',turned?'Return to the question':'Reveal the result',turned?'turn':'forward','primary')}
 <a class="bare" href="#${platePath(drill,k)}">See the sequence ${icon('out',16)}</a></div>
 ${turned?`<div class="annotation"><span class="tiny">Try on a fresh arrangement</span><p>${repeat}</p>${refs(source)}</div>`:''}`);
 if(inspection!==drill){

   inspection=drill;$('#checkName').textContent=name;
   $('#sheet').innerHTML=reviewItems.map(([label,body],i)=>`<label><input type="checkbox" data-proof="${i}" ${clipboards[drill].has(i)?'checked':''}>
   <span><strong>${label}</strong><span>${body}</span></span></label>`).join('');
   sheetCount();
 }
}
function sheetCount(){
 $('#sheetCount').textContent=clipboards[drill].size+' / '+reviewItems.length+' marked';
 const reset=$('#clearSheet');
 reset.disabled=!clipboards[drill].size&&!cleared[drill];
 reset.dataset.cmd=cleared[drill]?'restoreSheet':'resetSheet';
 reset.textContent=cleared[drill]?'Restore checks':'Clear checks';
}
function review(){
 drill=Math.max(0,appStories.findIndex(a=>a.name.toLowerCase()===here[1]));turned=false;inspection=-1;
 $page.innerHTML=spread('Usability <em>Testing</em> &amp; Checklist',
 'Before explaining a screen, ask a fresh tester what they expect will happen next. A clear design lets them predict both what changes and what stays untouched.',
 `${choice('studyStory',appStories.map(x=>x.name),drill,'Choose an app test card and checklist','applications')}
 <div class="split center"><figure id="unknown"></figure><div class="info" id="interview"></div></div>
 ${section('Measure four behaviors separately','Spotting an icon, naming it, clicking it, and predicting its outcome are four distinct tests. Always run first-encounter tests with fresh participants who have never seen the storyboard.')}
 <div class="columns two">
 ${aside('1. Icon search vs. blind naming','First test how quickly users find an icon among its real neighbors. In a separate session, ask what it means with zero multiple-choice hints — forced choices leak clues.',[30,35,69,'K015'])}
 ${aside('2. Action vs. predicted result','Watch what they tap first, then pause before showing the result and ask what will change and what will remain. Record unprompted play separately from prompted prediction.',[31,32,33,88])}
 ${aside('3. Motor slips &amp; missed drops','Log whether the player found the handle, lost the drag mid-travel, missed the socket, or tapped the old spot. Counting only final completion hides frustrating retries.',[40,62,63,91])}
 ${aside('4. Transfer after a hint','Log spontaneous discovery, subtle visual hints, demos, and spoken help in separate columns. Always test transfer on a fresh layout that keeps the rule in a new spot.',[46,70,87,93])}
 </div></section>
 ${section('11-point pre-release checklist','Check off each item only after inspecting the real build. Progress persists in this tab and exports to a clean Markdown report.','Studio worksheet')}
 <div class="sheetWrap"><div class="info"><h2 id="checkName"></h2><div class="tiny" id="sheetCount"></div>
 <p>${esc('Checking a box logs an engineering review step — it never replaces real playtesting with children and first-time users.')}</p>
 <div class="actions">${button('writeSheet','Download sheet','download','control')+button('resetSheet','Clear checks','turn','bare','id="clearSheet"')}</div></div>
 <div id="sheet"></div></div></section>
 ${section('Why automated scripts are not enough','In the Infini-Wizard pilot, scripted tests passed while key controls sat off-screen and prose was still doing the teaching. Always combine three independent reviews.')}
 <div class="columns">
 ${aside('Engineering pass','Verify state identity, keyboard focus under open modals, rapid double-taps, and delayed save replies across every target OS and input device.',[4,18,34])}
 ${aside('Visual &amp; art pass','Inspect the smallest icon size in context, then check again in grayscale, muted audio, and Reduce Motion mode beside its closest rival icons.',[35,36,37,53])}
 ${aside('Live playtest pass','Start with Drew’s walkthrough, then run small one-on-one sessions (~5 ten-year-olds plus first-time adults) with informed consent, easy stop options, and unprompted first play.',[39,48,'Q013'])}</div>
 <div class="afterword"><h3>What to record in every session</h3><p>Time to first correct action, attempts before success, first loop completed without hints, recovery after an intentional mistake, and what the player thought each icon meant. Preserve every misreading and difference in reach or input method.</p></div></section>`);
 readingTest();
 $('#sheet').onchange=e=>{
  const i=Number(e.target.dataset.proof);
  if(e.target.checked)clipboards[drill].add(i);else clipboards[drill].delete(i);
  sheetCount();
 };
}
commands.studyStory=(b,i)=>{drill=+i;turned=false;selectChoice(b.parentNode,drill);setPath('review/'+appStories[drill].name.toLowerCase());readingTest();say(prompts[drill][2])};
commands.turnCard=()=>{turned=!turned;readingTest();say(prompts[drill][turned?3:2])};
commands.resetSheet=()=>{
 cleared[drill]=new Set(clipboards[drill]);clipboards[drill].clear();
 inspection=-1;readingTest();

 say('Checks cleared. Restore is available.');
};
commands.restoreSheet=()=>{
 if(!cleared[drill])return;
 clipboards[drill]=new Set([...cleared[drill],...clipboards[drill]]);
 cleared[drill]=null;inspection=-1;readingTest();say('Checks restored.');
};
commands.writeSheet=()=>{
 const a=appStories[drill],q=prompts[drill];
 download('Recluse-'+a.name+'-reading.md',[
 '# Recluse Studio · '+a.name,'',a.task,'',q[2],'','## Check the drawing','',
 ...reviewItems.map(([n,s],i)=>'- ['+(clipboards[drill].has(i)?'x':' ')+'] **'+n+'**  '+s),'',
 '## Keep the readings separate','','- First thing found','- First action','- Predicted consequence','- Outcome and recovery','- Any assistance','- What would change the drawing','',
 '## Reading key','','Keep this part out of view during the first reading.','',q[3],'',q[4],'',a.caution,'',a.access,'',
 'Studio worksheet. Checks are personal review marks. This sheet gives no participant or product approval.',''
 ].join('\n'),'text/markdown');
};
function bellRead(byLeg){
 const marks=[['First bell',5],['Gate',25],['Crossing',40],['Last bell',60]];
 const rows=byLeg?marks.map(([label,time],i)=>[label,time-(marks[i-1]?.[1]||0)]):marks;
 $('#bellChart').innerHTML=plot(rows,60,' min')+
  `<p class="fine">${byLeg?'Time since the previous stop. Gate and Last bell both take twenty minutes.':'Minutes since departure. Which two legs take the same time? Look at the spaces between the tips.'}</p>`;
}
commands.bellRead=(b,i)=>{selectChoice(b.parentNode,+i);bellRead(+i)};

