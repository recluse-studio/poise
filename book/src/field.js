/* Thirteen wordless-teaching lessons drawn on one canal lock with two banks. */
const roomsList=[
 ['Disorder','Teach the switch in mid-action','Disorder taught its world-switching button on flat ground before putting a wall in the way, so players later got stuck when they had to switch mid-jump. The developers added a delayed hint so play could continue.',
 'Show the lever lifting the bridge while a traveler is already standing on the span. Teaching the lever on shore hides the fact that you can operate it mid-crossing.',
 'Bridge lowered: the traveler stands on the span below the far bank.','Bridge raised: the lever lifts the span flush with the far bank.',[70,'C040']],
 ['Shovel Knight','Frame the jump with a low ceiling','In Specter of Torment, the first grapple room uses a low ceiling to block a tempting jump that would have carried players off-screen into a confusing failure.',
 'Lower the archway ceiling until the full jump arc stays inside the frame. If an alternate route stays visible and makes sense, keep it.',
 'Open sky: a high jump sends the arc out of the frame.','Low stone lintel: the entire jump arc stays visible across the canal.',[50,75]],
 ['Celeste','Forgive small timing errors','Celeste adds brief coyote time after leaving a ledge, buffers early jump presses, and nudges players around corners so tiny timing slips do not ruin an obvious intent.',
 'Extend an invisible safe lip on a single broad pier so a foot landing a pixel short still catches. Never guess between two destinations — stop at a fork.',
 'Strict pier edge: a foot landing a fraction short drops into the water.','Forgiving pier lip: a narrow safe margin catches the near miss.',[51,'C029']],
 ['INSIDE','Lead the eye with one pool of light','Playdead lit scenes around fixed camera angles so light alone organizes the screen before anything moves.',
 'Put the brightest beam on the single destination pier. Even if the beam turns off, keep the two pale gateposts legible so the landing still reads clearly.',
 'Competing spotlights: three pools of light split attention across the lock.','Focused spotlight: a single warm beam isolates the far landing.',[49,'C031']],
 ['Ori','Keep ambient polish quieter than interactive cues','In Will of the Wisps, hundreds of background plants react to the player. That makes the world feel alive, but reactive scenery can drown out the real interactive target.',
 'Let the shoreline reeds bend gently as the traveler passes, without any highlight. Reserve dashed outlines and bright accents strictly for objects the player can grab.',
 'Static shoreline: reeds wait beside the traveler while the focus ring marks the graspable target.','Ambient reaction: reeds bow naturally as the traveler brushes past, without stealing the focus ring.',[73,64]],
 ['Rain World','Let creatures pursue their own goals','Rain World’s creatures hunt, flee, and shelter off-screen on their own schedules. Watching how a creature behaves teaches the player its rules without a word of text.',
 'Let a school of fish chase a drifting seed down the canal on their own, wearing no UI icons. The player reads their behavior directly from motion.',
 'Idle shoal: fish wait beneath the near bank while a seed drifts above.','Living ecosystem: the fish dart after the floating seed down the canal.',[96,'C046']],
 ['OVIVO','Leave a permanent landmark after hints vanish','OVIVO uses collectible dots to trace a path and show progress. Once the player eats those dots, the route still has to make sense on the way back.',
 'Once the player collects the guiding beads across the bridge, leave the two pointed gateposts standing to mark the return route. Never make a dismissible hint the only map.',
 'Temporary trail: red beads arc across the bridge to guide the first crossing.','Permanent landmarks: after the beads are gone, two pointed gateposts still mark the crossing.',[71,'C041']],
 ['Hollow Knight','Reward curiosity on a detour','Team Cherry makes detours satisfying by ensuring the world stays coherent and placing a small discovery at the end of an optional branch.',
 'Put a small bell at the bottom of the lower stair. Ringing it wakes an echo from the gatehouse, and the stairs climb straight back to the main bridge.',
 'Unanswered stair: stone steps descend beneath the near bank into empty space.','Rewarded detour: a brass bell below the bank rings back to the gatehouse.',[72,'C041']],
 ['TUNIC','Collect a picture manual that matches the room','TUNIC lets players assemble an illustrated manual page by page, mixing recognizable maps with an undeciphered script.',
 'Draw a field page showing the exact same two gateposts the player sees in the room. Always keep a basic help control available before the player earns a single page.',
 'Waiting page: a folded diagram rests beside the near gatepost.','Opened manual leaf: the page mirrors the two gateposts and the span between them.',[90,93]],
 ['GRIS','Turn a frightening obstacle into a solvable puzzle','Conrad Roset designed GRIS with zero death states, dialogue, or text, turning intimidating dark shapes into visual puzzles with calm resolutions.',
 'A dark feathered cloud blocks the lock. Turning the sluice scatters it into a flock of birds. Even if the cloud remains, the bridge stays passable.',
 'Gathering storm: a dark feathered shape hovers over the canal lock.','Solved obstacle: the dark shape breaks into a flock of birds over the open bridge.',[97,'C046']],
 ['LIMBO','Keep the next puzzle off-screen until needed','Jeppe Carlsen moved objects out of view whenever playtesters obsessed over them too early, pacing discovery one room at a time.',
 'Hide the far bell behind a bank until after the first crossing. Never hide a warning about destructive or irreversible actions — only pace puzzle reveals.',
 'Masked bank: a steep rock wall hides the far landing until the player crosses.','Revealed landmark: once across the gate, the far bell enters the frame.','https://www.gamedeveloper.com/game-platforms/gdc-europe-i-limbo-i-s-carlsen-on-making-players-your-worst-enemy-and-your-best-friend'],
 ['Journey','Keep social calls open, but receipts exact','Journey’s single musical chime lets strangers greet, warn, or follow each other without text chat or toxicity.',
 'Let two travelers trade a chime across the canal. Use open-ended signals for social play, never for file saves or transfers — storage always needs an exact confirmation.',
 'First call: one traveler sends a chime out from the near bank.','Answered call: a second traveler chimes back from the opposite bank.','https://www.gamedeveloper.com/design/how-i-journey-i-eliminated-online-toxicity-with-a-simple-ping'],
 ['Moving Out','Turn repeated player attempts into a real verb','When playtesters kept trying to throw a heavy photocopier together, the developers turned that spontaneous attempt into a real co-op mechanic.',
 'Place a heavy plank between two travelers. When both lift at once, let the plank rise smoothly. Repeated failed player attempts often reveal a missing control.',
 'Grounded plank: two travelers reach for opposite ends of a heavy beam.','Shared lift: both travelers hoist the plank together above the bridge.',[74,'C042']]
];
function lockScene(n,after){
 const t=desk(592),{g,d,line,box,ink,paper,wash,lead,sea,pale,red,chalk,hatch,solid,poly,figure,ellipse,bird,circle,paleLayer,dotted,halo,arrow,frame,windowPane}=t;
 const sky=
  solid('M0 0H640V218H0Z',paper)+
  d('M0 154Q38 114 80 106L135 57 202 112 232 84 340 127 442 79 487 109 640 59V218H0Z',pale,1.15,wash)+
  hatch('M0 180L135 57 98 125 128 115 186 195ZM235 88L216 121 262 113 368 172ZM442 79L431 110 414 128 550 176Z',pale,.55,6)+
  circle(321,71,34,lead,1.1,chalk)+circle(321,71,38,pale,.7,'none')+
  bird(191,41,.9)+bird(235,21,.67)+bird(399,69,1.35)+
  repeat(11,i=>{const x=12+i*62,y=127+t.r()*31;return g(x,y,d('M0 48L16 0 23 31 18 28 35 55H-15L0 36Z',lead,1.1,wash),.6+t.r()*.7)});
 const waterBand=solid('M0 214H640V360H0Z','#ebe4d6')+line(0,214,640,214,sea,1.1);
 const pier=(x,rev=false)=>g(x,0,`<g transform="scale(${rev?-1:1} 1)">`+
    d('M-60 214H0V322H-60Z',ink,1.9,wash)+hatch('M-60 214H0V322H-60Z',lead,.55,5)+
    d('M-280 222H-69V316H-280Z',ink,1.65,paper)+
    repeat(4,i=>line(-69,244+i*17,-270,244+i*17,lead,1.1))+
    repeat(11,i=>line(-75-i*18,235+16*(i%4),-75-i*18,251+16*(i%4),lead,.95))+
    d('M-265 207H4V222H-265M-53 222L-51 318M-4 222V318M-250 306H0',ink,2,paper)+
    repeat(4,i=>line(-38,234+20*i,-20,234+20*i,ink,1.8))+
    d('M-26 200V143L-17 125 -8 143V211H-26ZM-27 145H-9M-26 163H-10M-26 170H-10',ink,2,chalk)+hatch('M-21 142L-16 129 -10 142V209H-19Z',lead,.5,4)+
    '</g>');
 const cabin=g(495,73,d('M0 134V41L36 0 88 16 113 51V135Z',ink,1.75,wash)+d('M0 134V41L36 0 73 41V134Z',ink,1.55,paper)+
    d('M-11 49L35 -11 95 0 125 54 74 51 35 2 -2 53Z',ink,1.9,lead)+hatch('M37 -9L95 1 123 53 76 48Z',paper,.75,4)+windowPane(15,48,35,30)+
    d('M17 133V108Q29 80 43 108V134Z',ink,2.1,lead)+line(81,53,81,132,lead,1.1));
 const reeds=(x,y,f)=>g(x,y,repeat(13,i=>{
    const a=i*6-36,dx=a+f,b=-20-t.r()*60;
    return d(`M${a} 0 Q${a-12} ${b*.68} ${dx*1.7} ${b} q5 10 -1 17`,i%5?lead:ink,1.25);
 }));
 const ripples=repeat(42,i=>{let x=5+t.r()*620,y=220+t.r()*130;return line(x,y,x+24*t.r()+6,y+1.5*t.r(),sea,.85)});
 const bell=(x,y)=>g(x,y,d('M-9 0Q-14 24-21 27H21Q13 20 11 0Q1-18-9 0Z',ink,1.8,chalk)+line(-18,21,17,21,lead,1.4)+circle(0,30,4,ink,1.8,ink)+halo(0,12,27,red,7));
 const traveler=(x,y=207,s=.92,c=red)=>figure(x,y,s,c);
 const bridge=(y)=>g(207,y,box(0,0,224,13,ink,1.8,chalk)+repeat(13,i=>line(i*16+7,1,i*16+11,12,lead,1.15))+line(-5,15,229,15,ink,2));
 let art=paleLayer(sky,.65)+waterBand+line(-2,198,640,198,pale,1)+ripples+cabin+pier(207)+pier(431,true);
 if(![1,2].includes(n))art+=bridge(n===0&&!after?261:206);
 art+=reeds(48,221,n===4&&after?55:0)+reeds(600,373,-12);
 if(n!==12)art+=n===0?traveler(298,after?204:259):n===2?traveler(after?184:216,after?204:225,.76):traveler(n===10&&after?384:n===4?100:122);
 if(n===0){
  art+=d('M188 184L168 149M450 184L474 149',ink,3)+circle(168,148,6,ink,2,red)+circle(474,148,6,ink,2,red)+
   line(230,206,230,307,ink,2.8)+line(405,206,405,307,ink,2.8)+
   dotted(after?'M358 274V229':'M358 249V204')+arrow(358,after?229:204,-90)+halo(166,148,14,red,6);
 }else if(n===1){
  if(after)art+=box(162,27,293,25,ink,2,wash)+hatch('M162 27H455V52H162Z');
  art+=dotted(after?'M134 135Q297 6 469 172':'M134 135Q310 -184 469 172')+arrow(469,172,70);
 }else if(n===2){
  art+=dotted('M208 93Q298 59 443 169')+arrow(443,169,37);
  if(after)art+=d('M205 208h24v15h-23',red,2,chalk)+halo(220,217,22,red,8);
  else art+=line(213,228,213,274,red,2.5)+arrow(213,274,90);
 }else if(n===3){
  const beam=(x,y)=>g(x,y,solid('M-51 16L-8 -119 8 -119 51 16Z','#fff1bc99')+ellipse(0,15,51,12,red,1.4,'#f5de90')+halo(0,5,47,red,8));
  if(!after)art+=beam(145,196)+beam(300,194);art+=beam(452,194);
 }else if(n===4)art+=after?d('M74 111q44 7 43 38M77 128q21 3 24 22',red,1.8):halo(128,190,31,red,7);
 else if(n===5)art+=g(after?359:246,279,repeat(4,i=>g(i%2*31-15,Math.floor(i/2)*14,d('M0 0Q-8 -9-17 0L-24-5V5L-17 0Q-9 8 0 0Z',ink,1.4,sea)))+circle(22,-25,4,red,2,red));
 else if(n===6)art+=after?halo(189,144,23,red,6)+halo(449,144,23,red,6):repeat(8,i=>circle(211+i*31,175-30*Math.sin(Math.PI*i/7),5,red,1.8,red));
 else if(n===7)art+=dotted('M142 210L178 232V310H262')+arrow(262,310,0)+(after?bell(290,302):'');
 else if(n===8)art+=after?g(258,36,d('M0 9L109 0 118 121 8 124Z',ink,2,chalk)+d('M27 81V39L37 22 44 38V93H27ZM75 89V38L82 24 90 38V88ZM36 69H86',lead,1.9)+dotted('M31 56Q48 31 85 57')+arrow(85,57,30)):g(232,176,box(0,0,26,29,ink,1.8,chalk)+d('M6 7h11m-12 5h18m-18 5h15',red,1),1,-12);
 else if(n===9)art+=after?repeat(15,i=>bird(120+i*21,33+(i%5)*19,1.12)):d('M144 49Q220 17 329 51Q471 10 498 55L427 75 463 84 390 97 412 106 336 119 322 169 288 124 219 108 240 99 154 92 196 80Z',ink,1.7,lead);
 else if(n===10)art+=after?bell(450,80):d('M402-6L373 46 407 90 400 137 349 193 414 244 359 296 377 363H650V-6Z',ink,2,lead);
 else if(n===11)art+=g(545,208,`<g transform="scale(-1 1)">${traveler(0,0,.93,sea)}</g>`)+g(after?507:162,145,repeat(3,i=>d(`M${i*15} ${-20-i*6}q${28+i*7} ${20+i*6} 0 ${40+12*i}`,red,2.4)),1,after?180:0);
 else if(n===12)art+=traveler(219)+g(404,208,`<g transform="scale(-1 1)">${traveler(0,0,.93,sea)}</g>`)+g(231,after?174:193,box(0,0,165,11,red,2.5,chalk)+line(5,5,159,6,red,1));
 return frame(art,roomsList[n][after?5:4],'0 0 640 360');
}
const roomKey=i=>roomsList[i][0].toLowerCase().replaceAll(' ','-');
let thisRoom,changeRoom;
function rooms(){
 thisRoom=Math.max(0,roomsList.findIndex((r,i)=>roomKey(i)===here[1]));
 changeRoom=here[2]==='after';
 $page.innerHTML=spread('Teaching <em>Through Level Design</em>',
 'Thirteen lessons from indie games that teach without text, translated onto the same canal lock so you can compare the Before and After side by side.',
 `<div class="roomNav"><label class="selectLine"><span class="tiny">Case study</span><select id="games" aria-label="Choose a game">${roomsList.map(([name],i)=>`<option value="${i}" ${i===thisRoom?'selected':''}>${pad(i+1)} &nbsp; ${name}</option>`).join('')}</select></label>
 <div class="row">${tool('roomprev','back','Previous case study')}${tool('roomnext','forward','Next case study')}</div></div>
 <div class="split center"><figure>
 <div id="lock"></div><div class="row switcher">
 ${choice('turnLock',['Before','After'],+changeRoom,'Compare before and after')}
 <p id="lockNote" class="fine"></p></div>
 </figure><div class="info" id="roomNotes"></div></div>
 ${section('Browse all thirteen studies','Each pair applies one game’s wordless-teaching rule to the same canal crossing. Treat these as tested design patterns to prototype, not guarantees of how every ten-year-old will react.')}
 <div class="routes">${roomsList.map(([name,title],i)=>button('jumpRoom:'+i,`<small>${pad(i+1)}</small><span>${name}<em>${title}</em></span>${icon('up',15)}`,'','encounter')).join('')}</div></section>
 ${section('Three visual layers on every screen','Keep world objects, lighting cues, and temporary overlays clearly separated so players know what they can touch.')}
 <div class="columns">${aside('1. World objects','A flag on a lock gate shows the real water level and belongs to the scene. If it looks touchable, players will try to pull it — decide in advance how it responds.',[73,74])}
 ${aside('2. Composition and light','A spotlight across a pier directs attention without adding a button. Test the scene with the light off to make sure the pier still reads clearly on its own.',[49,37])}
 ${aside('3. Temporary overlays','An animated ghost hand can teach a drag without words, but it sits above the world and must vanish the instant the player touches the screen. Always keep a labeled accessible equivalent.',[34,70,90])}</div></section>`);
 $('#games').onchange=e=>roomTo(+e.target.value);drawRoom();
}
function drawRoom(){
 const [name,title,fact,use,first,last,source]=roomsList[thisRoom];
 $('#lock').innerHTML=lockScene(thisRoom,changeRoom);
 $('#lockNote').textContent=changeRoom?last:first;
 $('#roomNotes').innerHTML=`<div class="eyebrow">${pad(thisRoom+1)} / 13 &nbsp; ${name}</div><h2>${title}</h2><p>${fact}</p>
 <div class="annotation"><span class="tiny">How to apply it</span><p>${use}</p></div>${Array.isArray(source)?refs(source):`<a href="${source}" class="fine" target="_blank" rel="noopener noreferrer">Secondary account in Game Developer ↗</a>`}`;
 $('#games').value=String(thisRoom);
 selectChoice($('.switcher .choices'),+changeRoom);selectChoice($('.routes'),thisRoom);
}
function roomTo(k,after=false){
 thisRoom=(k+roomsList.length)%roomsList.length;
 changeRoom=after;setPath('rooms/'+roomKey(thisRoom)+(changeRoom?'/after':''));
 drawRoom();say(roomsList[thisRoom][0]+'. '+$('#lockNote').textContent);
}
commands.roomprev=()=>roomTo(thisRoom-1);
commands.roomnext=()=>roomTo(thisRoom+1);
commands.jumpRoom=(b,i)=>{roomTo(+i);$('#games').focus({preventScroll:true});$('.roomNav').scrollIntoView({block:'start'})};
commands.turnLock=(b,i)=>roomTo(thisRoom,i==='1');

const beats=[
 [0,'0.0 s · Ready','Open directly on the board','Both pegs and the empty socket are immediately visible and playable. Nothing flashes or interrupts the player’s first look.'],
 [1.8,'1.8 s · Quiet window','Give the player time to inspect','Hold hints back during the first seconds so players can read the board themselves. Any tap immediately starts play.'],
 [10,'10 s · First hint','Mark the movable peg','In this lesson, ten seconds or three mistaken attempts reveal a steady ring on the left peg. Touching the board removes it.'],
 [18,'18 s · Goal picture','Show the target end state','At 18 seconds, show a small picture of the solved tray (one peg in the far hole) so the player sees the goal without being handed the move.'],
 [26,'26 s · Demonstration','Trace the jump once','At 26 seconds, a ghost hand traces the arc over the middle peg (or shows start and end together in reduced-motion mode). The real board never moves by itself.'],
 [29,'29 s · Hand back','Return control to the player','The demonstration ends with both pegs untouched in their starting holes. The player always makes the real move.']
];
let clockwork;
function minuteArt(k,moving=false){
 const t=desk(72);
 const goal=k===3;
 let art=pegScene(t,goal?1:k===6?4:-1)+t.signal('door',20,18,36);
 if(k===2)art+=`<g class="beckon">${t.halo(164,192,34,t.red,12)}</g>`;
 if(goal)art+=`<path d="M0 0H640V400H0Z M394 222a72 53 0 1 0 144 0a72 53 0 1 0-144 0 M217 93a85 63 0 1 0 170 0a85 63 0 1 0-170 0" fill="#302b23" fill-opacity=".38" fill-rule="evenodd"/>`+t.ellipse(466,225,49,23,t.red,2.5);
 if(k===4){
 art+=t.dotted('M168 197Q311 58 469 221')+t.arrow(469,221,43)+t.ellipse(466,227,45,19,t.red,2.2);
 if(!moving)art+=t.paleLayer(t.hand(168,197,.72,-22),.67);
 art+=`<g id="lessonGhost" transform="translate(469 221)">${t.hand(0,0,.75,-22)}</g>`;
 }
 return t.frame(art,k===6?'Jump complete: one peg sits in the third hole while the first and second holes are empty.':beats[k][3]);
}
function minute(){
 clockwork={t:0,at:0,wins:0,errors:0,playing:false,solved:false,manual:false,stamp:'',handle:0};
 $page.innerHTML=spread('The First <em>Sixty Seconds</em>',
 'This is a lesson someone chose in Pegwell. Try the clock or make a move. Ordinary play, reading and work stay quiet until help is requested.',
 `<div class="split center">
 <figure><div id="lesson"></div><div class="playerLine">
 ${button('watch',icon('play',20)+'<span>Play</span>','','control')}
 <input type="range" min="0" max="29" step=".1" value="0" aria-label="Seconds along the idle hint timeline" id="elapsed">
 <span id="reading" class="mono"></span></div></figure>
 <div><div class="info" id="beatInfo"></div>
 <div class="beats" role="group" aria-label="Idle time in seconds">${beats.map(([sec,name],i)=>button('seek:'+i,`${sec} s`,'','control',`title="${name}" aria-label="${sec} seconds, ${name}"`)).join('')}</div>
 <div class="annotation"><div class="row"><span class="tiny">Simulate player input</span>${button('cleanClock','Reset','turn','bare')}</div>
 <div class="actions tight">${button('intervene','Player touches')+button('mistake','Wrong attempt')+button('win','Unaided jump')}</div>
 <p id="outcomes"></p></div></div></div>
 ${section('Opening, first win, and return','Skip splash walls and tutorial pop-ups. Start directly on the playable surface, reveal extra controls only after the first move, and restore state cleanly on return.')}
 <div class="columns">
 ${aside('1. Opening frame','Put the entire playable tray in view from frame one with one clear starting action. Any player touch immediately cancels an active hint.',[49,50])}
 ${aside('2. First win','After the first successful jump, reveal Undo next to the tray. Keep the menu door reachable for sound, help, replay, and reduced motion — never interrupt a small win with badge pop-ups.',[6,11,23])}
 ${aside('3. Returning player','Restore the last stable board automatically. If a player has been away, keep the goal picture and optional replay one tap away behind the help door — never force a returning player through onboarding again.',[90,'Q010'])}
 </div></section>
 ${section('Match the hint to the mistake','Three wrong attempts do not always mean the same thing. Tailor the response to what actually happened on screen instead of playing a generic tutorial video.','Refining the 3-error rule')}
 <div class="columns alternatives">${[
 [0,3,'Case A · Finger slip','If the player aimed right but released just outside the hole, keep the peg selected and highlight the target rim. Do not replay a full demo for a motor slip.',[62,63]],
 [2,4,'Case B · Plausible wrong slot','If the player wired a socket that looks sensible, show why the circuit stops there — or reconsider whether that socket should actually work.',[70,74]],
 [1,4,'Case C · Deliberate testing','If a player toggles a lens on and off to see which neighbors flip, they are experimenting, not stuck. Keep Undo visible and wait for them to ask for help.',[46,47]]
 ].map(([i,k,title,body,s])=>`<div><a href="#${platePath(i,k)}" aria-label="Open ${appStories[i].name}, drawing ${k+1}">${sketch(i,k)}</a>${aside(title,body,s)}</div>`).join('')}</div></section>
 ${section('The microapp profile','These limits belong to the six microapp plans. In live play or a dense editor, keep the next action clear and let the activity set the pace.')}
 <div class="columns two">${aside('Eight marks in each microapp','Each of these six plans uses up to eight marks and introduces at most two new ideas together. Let the physical object teach whenever possible.',[45,87,'Q010'])}
 ${aside('Retire hints after 2 unaided wins','Once a player completes the core move twice without help, turn off automatic hints for that skill. Keep manual replay permanently reachable through the help door.',[93,'K025'])}</div></section>`);
 $('#elapsed').oninput=e=>seekBeat(+e.target.value);
 const pause=()=>{if(document.hidden||still())pauseLesson();clockwork.stamp='';renderBeat()};
 const touch=e=>{if(clockwork.playing&&!e.target.closest('[data-cmd="watch"]'))pauseLesson()};
 const key=e=>{if(clockwork.playing&&!e.target.closest('[data-cmd="watch"]')||e.key==='Escape')pauseLesson()};
 document.addEventListener('visibilitychange',pause);document.addEventListener('bookpref',pause);
 document.addEventListener('pointerdown',touch,true);document.addEventListener('keydown',key,true);
 renderBeat();
 cleanup=()=>{cancelAnimationFrame(clockwork.handle);document.removeEventListener('visibilitychange',pause);document.removeEventListener('bookpref',pause);document.removeEventListener('pointerdown',touch,true);document.removeEventListener('keydown',key,true)};
}
function pauseLesson(){clockwork.playing=false;cancelAnimationFrame(clockwork.handle);renderBeat()}
function seekBeat(t,manual=true){
 const c=clockwork;
 cancelAnimationFrame(c.handle);
 Object.assign(c,{t,manual,playing:false,solved:false});
 renderBeat();say($('#beatInfo').innerText);
}
function renderBeat(){
 const c=clockwork,stage=beats.findLastIndex(b=>b[0]<=c.t),rested=c.wins>=2&&!c.manual;
 const k=c.solved?6:rested?0:stage;
 const key=[k,c.playing,!still(),c.manual,c.wins,c.errors,c.note].join('/');
 if(key!==c.stamp){
  c.stamp=key;
  const beat=c.solved?[0,'Jump complete','One peg remains','This button represents a completed unaided attempt on a fresh tray. Both the starting seat and the middle seat are empty.']:
   rested?[0,'Retired','Automatic help rests','Two unaided jumps have retired this lesson. The time buttons remain available for a requested replay.']:beats[k];
  $('#beatInfo').innerHTML=`<div class="eyebrow">Pegwell &nbsp; / &nbsp; ${beat[1]}</div><h2>${beat[2]}</h2><p>${beat[3]}</p>`;
  $('#lesson').innerHTML=minuteArt(k,!still()&&k===4);
  $('[data-cmd="watch"]').innerHTML=c.playing?icon('pause',18)+'<span>Pause</span>':icon('play',18)+'<span>'+(c.t>=29||c.solved?'Replay':'Play')+'</span>';
  $('[data-cmd="watch"]').disabled=rested&&!c.solved;
  selectChoice($('.beats'),k===6?-1:stage);
  $('#outcomes').textContent=`${c.errors} of 3 wrong attempts · ${c.wins} of 2 unaided jumps. ${c.wins>=2?'Automatic guidance retired. Choose a time for manual review.':c.note||'Try an input during a hint.'}`;
 }
 if(k===4&&!still()){
   const v=clamp((c.t-26.15)/2.35,0,1),u=1-v;
   $('#lessonGhost').setAttribute('transform',`translate(${168*u*u+622*u*v+469*v*v} ${197*u*u+116*u*v+221*v*v})`);
 }
 $('#elapsed').value=c.t;$('#reading').textContent=c.t.toFixed(1)+' s';
}
commands.watch=()=>{
 const c=clockwork;
 if(c.playing){pauseLesson();return}
 if(c.t>=29||c.solved){c.t=0;c.manual=true;c.solved=false}
 c.start=performance.now()-1000*c.t;c.playing=true;
 function tick(){
 if(!c.playing)return;
 c.t=Math.min(29,(performance.now()-c.start)/1000);
 if(c.t>=29)c.playing=false;
 renderBeat();
 if(c.playing)c.handle=requestAnimationFrame(tick);
 }
 tick();
};
commands.seek=(b,i)=>seekBeat(beats[+i][0]);
commands.cleanClock=()=>{Object.assign(clockwork,{wins:0,errors:0,note:''});seekBeat(0,false)};
commands.mistake=()=>{
 const c=clockwork;
 if(c.errors===3)c.errors=0;
 c.errors++;c.note=c.errors===3?'Invitation requested by the third attempt.':'This input cancels any preceding hint.';
 seekBeat(c.errors===3&&c.wins<2?10:0,false);
};
commands.intervene=()=>{clockwork.note='Player input. Guidance stepped aside.';seekBeat(0,false)};
commands.win=()=>{
 const c=clockwork;
 Object.assign(c,{solved:true,manual:false,errors:0,wins:Math.min(2,c.wins+1),t:0,note:'The next jump is a new trial.'});
 pauseLesson();tone('wood');say($('#outcomes').textContent);
};
