/* Chapter 1: Motor control, target sizing, and drop-error recovery. */
let fit;
function lathe(model=fit){
 const {D,W,selected,seated,miss,drag,x,y}=model;
 const home=65,rx=home+D,cy=101,rad=W/2,hover=drag&&Math.hypot(rx-x,cy-y)<=rad;
 const cx=seated?rx:drag?x:home,py=drag?y:cy;
 const brass='#f0b96e',crimson='#e06c53',ivory='#efe1c6',slate='#8e8173',grid='#35302a';
 const ticks=repeat(65,i=>`<path d="M${20+i*5} 14v${i%5?3:7}" stroke="${i%5?'#4f4437':'#b79066'}" stroke-width=".6"/>`);
 const ring=(x,y,r,col,stroke=.7,fill='none',more='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${col}" stroke-width="${stroke}" ${more}/>`;
 const cross=(x,y,r,c)=>repeat(4,i=>`<path d="M${x} ${y-r-6}v9" stroke="${c}" stroke-width=".75" transform="rotate(${i*90} ${x} ${y})"/>`);
 const dim=(a,b,y,label)=>`<path d="M${a} ${y-4}v8m0-4H${b}m0-4v8" stroke="${ivory}" stroke-width=".7" opacity=".8"/><text x="${(a+b)/2}" y="${y-7}" text-anchor="middle">${label}</text>`;
 return `<svg viewBox="0 0 360 200" aria-hidden="true" class="lathe">
 <defs>
  <radialGradient id="copperTurn" cx=".32" cy=".24"><stop stop-color="#f2c484"/><stop offset=".7" stop-color="#b56f3d"/><stop offset="1" stop-color="#693b22"/></radialGradient>
  <radialGradient id="socketWell" cx=".5" cy=".45"><stop stop-color="#09090b"/><stop offset=".8" stop-color="#191512"/><stop offset="1" stop-color="#3d2c1e"/></radialGradient>
 </defs>
 <rect x="8" y="8" width="344" height="184" rx="4" fill="#121110" stroke="#3c342b" stroke-width=".8"/>
 <g fill="none" stroke-width=".4" stroke="${grid}">${repeat(16,i=>`<path d="M${30+i*20} 26v134"/>`)}${repeat(7,i=>`<path d="M18 ${40+i*18}h324"/>`)}</g>
 ${ticks}
 <g fill="${ivory}" font-size="7.8" font-family="monospace">${dim(home,rx,38,'Distance D = '+D)}${dim(rx-rad,rx+rad,179,'Target Width W = '+W)}</g>
 <path d="M22 101H338" stroke="#8f7556" stroke-dasharray="8 4 1 4" stroke-width=".65"/>
 ${selected&&!seated?`<path d="M${home} ${cy}Q${(home+rx)/2} ${cy-38} ${rx-rad-4} ${cy-6}" fill="none" stroke="${brass}" stroke-width="1.1" stroke-dasharray="3 3" opacity=".85"/>`:''}
 ${ring(home,cy,26,selected&&!seated?brass:'#85725e',selected?1.2:.8,'#161412')}
 ${ring(home,cy,18,slate,.6,'#0b0a0a')+cross(home,cy,26,slate)}
 ${ring(rx,cy,rad+4,hover||seated?brass:selected?'#d4a66a':'#554a3d',.7,'none','stroke-dasharray="2 3"')}
 ${ring(rx,cy,rad,hover||seated?brass:selected?'#f0c98d':slate,hover?2:1.2,hover?'#47311d':'url(#socketWell)')}
 ${cross(rx,cy,rad,brass)}
 ${ring(rx,cy,Math.min(16,rad-4),slate,.65,'#09090a')}
 ${selected&&!seated?`<g transform="translate(${rx-10} ${cy-10}) scale(.83)" color="${brass}">${cut('state.target')}</g>`:''}
 ${miss?`<g transform="translate(${miss[0]} ${miss[1]})"><path stroke="${crimson}" stroke-width="1.8" d="M-5 -5 5 5M5 -5-5 5"/>${ring(0,0,9,crimson,1)}</g>`:''}
 <g transform="translate(${cx} ${py})">
  ${ring(1.5,2.5,14,'#0a0908',.8,'#0a0908')}
  ${ring(0,0,14,brass,1.2,'url(#copperTurn)')+ring(0,0,10.5,'#5e381e',.75)}
  ${repeat(16,i=>`<path stroke="#f7cf92" stroke-width=".5" transform="rotate(${i*22.5})" d="M0 11.2v2.4"/>`)}
  <path d="M-5.5 0L0 -5.5 5.5 0 0 5.5Z" fill="#3b1f14" stroke="#ffd496" stroke-width=".9"/>
 </g>
 ${seated?`<g transform="translate(${rx-9} 46) scale(.75)" color="${brass}">${cut('state.valid')}</g>`:''}
 </svg>`;
}
function fitUpdate(){
 const f=fit;
 $('#brass').innerHTML=lathe();
 if(f.drag)return;
 $('#fd').textContent=f.D;
 $('#fw').textContent=f.W;
 $('#bits').textContent=Math.log2(1+f.D/f.W).toFixed(2);
 $('#fitMemo').textContent=f.message;
 const pin=$('#brassPin'),receiver=$('#brassSlot');
 pin.setAttribute('aria-pressed',String(f.selected));
 pin.setAttribute('aria-label',f.seated?'Undo placement':f.selected?'Release selection of brass pin':'Select brass pin');
 pin.style.left=((f.seated?65+f.D:65)/3.6)+'%';
 receiver.style.left=((65+f.D)/3.6)+'%';
 receiver.style.width=(f.W/3.6)+'%';
 receiver.style.height=(f.W/2)+'%';
 receiver.hidden=f.seated;
 $('#returnPin').textContent=f.seated?'Undo placement':f.selected?'Cancel selection':'Reset';
}
function hand(){
 fit={D:180,W:60,keep:true,selected:false,seated:false,miss:null,message:'Tap the brass pin, then tap the target socket — or drag the pin across.'};
 $page.innerHTML=spread('Motor Control <em>at Age Ten</em>',
 'When a ten-year-old drags a piece across the screen and releases just outside the socket, they understood the puzzle. How your app handles that near miss matters more than the initial drag.',
 `<div class="split center handsOn">
 <figure><div class="instrument">
 <div id="instrument"><div id="brass"></div>
 <button id="brassPin" data-cmd="pin" aria-label="Select brass pin" title="Brass pin"></button><button id="brassSlot" data-cmd="socket" aria-label="Place pin in socket" title="Socket"></button></div>
 <div class="fitStrip"><span id="fitMemo"></span><button id="returnPin" data-cmd="unpin" class="bare"></button></div></div>
 ${caption('1.1','Fitts’s Law and drop-error recovery','Interactive model')}</figure>
 <div class="info"><div class="eyebrow">Interactive test</div><h2>Compare recovery rules</h2>
 ${choice('keep',['Keep selection on miss','Reset piece on miss'],0,'Recovery rule')}
 <div class="rulers"><label for="distance">Travel distance <span>D <output id="fd"></output></span></label><input id="distance" type="range" min="90" max="225" step="5" value="180">
 <label for="destination">Target width <span>W <output id="fw"></output></span></label><input type="range" id="destination" min="30" max="90" step="5" value="60"></div>
 <div class="row">${button('miss','Simulate near miss','turn','primary')}<span class="metric"><span id="bits"></span> bits</span></div>
 <p class="fine formula">Fitts’s index of difficulty, log₂(1 + D/W), measures how hard an aimed move is. Widening the target W lowers difficulty faster than shortening travel D. ${ref(41)}</p></div></div>
 ${section('Why recovery rules beat raw speed','On a clean move, dragging and tap-to-place take nearly the same time. The real penalty happens when a child misses the drop zone by a few pixels.','Empirical evidence')}
 <div class="columns two">
 <div class="essay"><h3>Small touch targets cause 1-in-5 misses</h3><p>In a tablet study of 28 eight- and nine-year-olds moving items to a target, small targets produced a 20.6% miss rate with a finger and 15.2% with a stylus. Enlarging the target dropped both to roughly 8%.</p>
 ${plot([['Finger · small',20.6],['Stylus · small',15.2],['Either · large',8]],25,'%',2)}
 <p class="fine">Mean completion times (975 ms vs. 968 ms) did not differ significantly. Target widths were scaled on a 7-inch tablet, so use this as a relative sizing rule rather than a single pixel number.</p>${refs(62,'C035')}</div>
 <div class="essay"><h3>Resetting on a drop error costs 2.4 seconds</h3><p>In a mouse study of 67 children aged nine to thirteen, clean drag and click-move trials averaged 1,342 ms and 1,261 ms. When a drop missed, forcing the piece back to its start added 2,404 ms; keeping it selected added only 468 ms.</p>
 ${plot([['Drag + reset',2404],['Click + keep',468]],2600,' ms')}
 <p class="fine">Because both input technique and error recovery changed between conditions, the lesson is concrete: always support tap-to-pick, tap-to-place alongside drag, and keep the piece selected after a near miss.</p>${refs(63,'K029')}</div></div></section>
 ${section('Five zones to check in every move','Treat the visible icon, the touch hitbox, the drag path, the drop zone, and the cancel area as separate measurements. Over-inflating one hitbox can accidentally steal taps from a neighbor.')}
 <div class="five">${[
 ['Visual silhouette','Does the empty slot read clearly against the background without text?'],
 ['Pickup hitbox','Can a finger grab this piece without accidentally selecting the one next to it?'],
 ['Travel path','Can a dragged piece cross another slot without snapping into it prematurely?'],
 ['Drop confirmation','Does the target highlight clearly outside the fingertip’s shadow?'],
 ['Safe cancel','Can the player cancel or re-aim without losing their current selection?']].map(([label,t],i)=>`<div><div class="tiny">0${i+1}</div><h3>${label}</h3><p class="fine">${t}</p></div>`).join('')}</div>
 <div class="columns two">
 ${aside('Minimum target sizes: 60 pt iOS, 44 pt macOS','Recluse Studio uses a 60 pt minimum touch target on iPhone/iPad and 44 pt on macOS. Our 24-unit icons sit comfortably inside that generous hit area. Always measure physical size on real hardware.',[40,34,'G018'])}
 ${aside('Protect screen edges and repeat taps','Touch studies show children miss more often near screen gutters and sometimes tap near their previous target out of habit. Keep destructive actions away from screen corners and away from the previous button’s footprint.',[40,91])}
 </div></section>
 ${section('One control scheme for all ten-year-olds','Build a single flexible control scheme for boys and girls alike. Let every player choose their hand, input method (drag or tap), and pace.','Developmental baseline')}
 <div class="columns">
 ${aside('No gender split in overall motor scores','In the German Motor Test at age ten, boys averaged 855.1 (SD 47.7) and girls averaged 854.1 (SD 51.8). The overlap between individuals completely swamps any group average, so never branch layouts by gender.',[42,'C030'])}
 ${aside('Task demands matter more than demographics','Pooled 7–10 data shows slight female advantages in fine manual dexterity and balance and slight male advantages in aiming and catching, with regional variation. In peg-placement tasks, sex differences disappeared. Design for comfort and low fatigue.',[43,67,68,'C037'])}
 ${aside('Never equate speed with understanding','In a virtual search task with 52 children aged 5–12, faster navigation did not produce higher accuracy — prior gaming experience drove speed. Grade puzzles on correct placement, not on reaction timers.',[44,'K024'])}</div></section>
 ${section('Keep working memory free for the puzzle','On the cover plate, lifting belt b disconnects wheel a from lamp c. The player sees the entire mechanism at once and tests cause and effect directly instead of memorizing hidden rules.')}
 <div class="columns">
 ${aside('Limit arbitrary rules','Around age ten, jumping from two arbitrary mappings to six causes steep accuracy drops, and eleven-year-olds lose spatial state when interrupted by unrelated tasks. Keep active pieces and valid sockets visible together.',[45,46,87,'C038'])}
 ${aside('Match landmarks in thumbnails and live scenes','Even at age ten, children struggle with fine spatial offsets between a map and a real scene. When showing a miniature goal picture, keep the exact same landmarks and orientation as the live board.',[93,'K032'])}
 ${aside('Expect peripheral hints to be missed','Under moderate task load, zero of 20 nine- and ten-year-olds noticed an unexpected peripheral object (compared with 13 of 24 under low load). Never rely on a subtle corner flash — place cues right on the active piece.',[64,92,'C036'])}</div></section>
 ${section('Respect pauses and private experiments','A long pause may mean a player is thinking, talking to a friend, or admiring the scene. Never punish hesitation.')}
 <div class="columns two">${aside('Let curiosity drive retention','Children and adolescents remember answers far better when they were genuinely curious before seeing the result. Let the mechanism answer every experiment directly instead of interrupting with pop-up explanations.',[65,'C039'])}
 ${aside('Keep feedback factual, never judgmental','Fifth graders react very differently to setbacks depending on whether feedback praises traits or effort. Show the exact physical result of a wrong move and offer one-tap undo — never scold, score, or nag.',[47,48,66,'C032'])}</div></section>`);
 fitUpdate();bindPin();
}
function plot(rows,max,unit,approx=-1){
 return `<div class="inkPlot">${rows.map(([label,v],i)=>`<div><span>${label}</span><i><b style="width:${v*100/max}%"></b></i><span>${i===approx?'≈ ':''}${v.toLocaleString('en-US')}${unit}</span></div>`).join('')}</div>`;
}
function liftPin(selected=true){
 Object.assign(fit,{seated:false,selected,miss:null,drag:null,message:selected?'Pin selected. Choose the empty socket or cancel.':'Pin in its starting seat. Nothing selected.'});
 fitUpdate();say(fit.message);
}
function releasePin(x,y){
 const f=fit,accepted=Math.hypot(65+f.D-x,101-y)<=f.W/2;
 f.drag=null;f.seated=accepted;f.selected=f.keep&&!accepted;
 f.miss=accepted?null:[clamp(x,10,350),clamp(y,10,190)];
 f.message=accepted?'Pin seated. Undo returns it to the first socket.':f.keep?'Outside the socket. Pin still selected. Choose the socket to finish.':'Outside the socket. Select the pin again before placing it.';
 fitUpdate();say(f.message);tone(accepted?'wood':'felt');
}
commands.pin=()=>{
 liftPin(!(fit.selected||fit.seated));
};
commands.socket=()=>{
 if(fit.selected){
 releasePin(65+fit.D,101);$('#brassPin').focus({preventScroll:true});
 }else{fit.message='An empty socket. Select the brass pin first.';fitUpdate();say(fit.message)}
};
commands.unpin=()=>liftPin(false);
commands.keep=(b,i)=>{fit.keep=i==='0';selectChoice(b.parentNode,+i);liftPin(false)};
commands.miss=()=>releasePin(65+fit.D,101+fit.W/2+11);
function bindPin(){
 const b=$('#brassPin'),tray=$('#instrument');
 const pos=e=>{const r=tray.getBoundingClientRect();return [(e.clientX-r.left)*360/r.width,(e.clientY-r.top)*200/r.height]};
 for(const [key,id] of [['D','distance'],['W','destination']])$('#'+id).oninput=e=>{fit[key]=+e.target.value;fit.miss=null;if(!fit.seated)fit.message=fit.selected?'Pin selected. Choose the socket.':'Select the brass pin, then the socket. You can also drag the pin.';fitUpdate()};
 let grab;
 b.onpointerdown=e=>{
  fit.suppress=null;
  if(!e.isPrimary||e.button!==0||fit.seated)return;
  grab={id:e.pointerId,at:pos(e),start:fit.selected};
  b.setPointerCapture(e.pointerId);
 };
 b.onpointermove=e=>{
  if(grab?.id!==e.pointerId)return;
  const [x,y]=pos(e),dx=x-grab.at[0],dy=y-grab.at[1];
  if(!fit.drag&&Math.hypot(dx,dy)<4)return;
  Object.assign(fit,{drag:true,x:clamp(65+dx,1,359),y:clamp(101+dy,1,199),selected:true,miss:null});fitUpdate();
 };
 b.onpointerup=e=>{
  if(grab?.id!==e.pointerId)return;
  if(fit.drag){
    const [x,y]=pos(e);fit.suppress=e.pointerId;
    releasePin(65+x-grab.at[0],101+y-grab.at[1]);
  }
  grab=null;
 };
 b.onclick=e=>{
  if(e.detail&&fit.suppress!=null&&(e.pointerId==null||e.pointerId===fit.suppress)){
   fit.suppress=null;e.preventDefault();e.stopPropagation();
  }
 };
 b.onpointercancel=b.onlostpointercapture=e=>{
  if(grab?.id!==e.pointerId)return;
  const keep=grab.start;grab=null;liftPin(keep);
 };
 const escape=e=>{if(panel.open||e.key!=='Escape'||!grab&&!fit.selected)return;fit.suppress=grab?.id;grab=null;liftPin(false)};
 document.addEventListener('keydown',escape);
 cleanup=()=>document.removeEventListener('keydown',escape);
}
