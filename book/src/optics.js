/* A painted 1× proof. Inspect the same path twice, without smoothing a
   magnified copy or inventing a new drawing for an individual screen size. */
const optical={a:'sys.undo',b:'sys.restart',px:24,fine:true,light:false,edge:false};
const trouble=[
 ['undo','restart','Undo vs. Restart','After only one move, Undo and Restart look identical. Test them after three moves: Undo steps back one move, while Restart wipes the entire board and requires a second confirmation.','boards/dimloom/try','Try three presses'],
 ['tap','hold','Tap vs. Hold','Both icons share the same hand silhouette; only the upper timer arc distinguishes Hold. Always make sure every hold-to-preview action also works with a plain tap.','boards/dimloom/try','Preview a lens'],
 ['target','valid','Target vs. Complete','Open corners invite a drop; a seated checkmark confirms completion. Keep the two silhouettes distinct so players know immediately when a piece has locked in.','boards/pegwell/try','Place a peg'],
 ['open','save','Open vs. Save Copy','Open brings an existing file onto the desk; Save Copy writes a separate new file. Keep the two icons and locations unmistakably separate.','boards/veilmote/try','Compare two sheets'],
 ['back','close','Back vs. Close','Back returns to the previous screen; Close dismisses an overlay without losing state. If both would do the exact same thing, remove one.','retained','Compare recovery actions'],
 ['blocked','locked','Blocked vs. Locked','Blocked means a piece cannot drop here right now; Locked means a prerequisite is missing. Show what unlocks a lock right beside the object.','cues/locked_hint','Inspect locked cue'],
 ['run','replay','Run vs. Replay','Run acts on the live puzzle; Replay plays a hint demonstration on a spare board without disturbing the player’s live work.','boards/wiretinker/try','Try the live switch'],
 ['valid','save','Complete vs. Save Copy','Solving a puzzle and writing a file to disk are different events. Never show a checkmark until the file write is actually confirmed.','retained','Test a failed save'],
 ['connect','flow','Connect vs. Flow','A connected wire can still carry no current when the switch is off. Use Connect for physical joints and Flow strictly for live signal direction.','boards/wiretinker/try','Bridge the wire']
];
const pairSet=(id,other)=>{optical.a=id;optical.b=other||markFor(cuts[id][6])};
function opticsHead(){
 return section('Side-by-side optical proof','Compare any two icons at 16–48 px on dark or light backgrounds. Hide fine strokes to verify the primary silhouette still tells them apart at small sizes.','Optical comparison')+
 `<div id="comparison" tabindex="-1"><div class="comparisonControls">
 ${choice('pixelSize',[16,24,32,48].map(x=>x+' px'),[16,24,32,48].indexOf(optical.px),'Proof size','sizes')}
 <div class="actions">${button('fines','Fine strokes','','control',`aria-pressed="${optical.fine}"`)}
 ${button('stock','Light paper','','control',`aria-pressed="${optical.light}"`)}
 ${button('boxes','Hit areas','','control',`aria-pressed="${optical.edge}"`)}</div></div>
 <div class="proofPair">${['a','b'].map((key,i)=>`<div class="pairSide"><label><small>${i?'B':'A'}</small>
 <select id="side${key}" aria-label="Drawing ${i?'B':'A'}">${ordered.map(id=>`<option value="${id}">${cuts[id][0]}</option>`).join('')}</select></label>
 <div class="printedMark"><div class="opticalSample"><canvas role="img"></canvas></div><canvas aria-hidden="true"></canvas></div></div>`).join('')}
 <div class="pairText"><div class="tiny">At the drawing table</div><div id="pairNote"></div><div class="pairNotes">${refs(30,35,69,76,89)}</div></div></div>
 <div class="compareLinks"><span class="tiny">Try another pair</span>${trouble.map(([x,y],j)=>button('trouble:'+j,cuts[markFor(x)][0]+' / '+cuts[markFor(y)][0],'','bare')).join('')}</div></div></section>`;
}
function drawPrint(canvas,id){
 const {px,light,fine}=optical;
 const [,key,hair,pin]=cuts[id],c=canvas.getContext('2d',{alpha:false});
 canvas.width=canvas.height=px;
 c.fillStyle=light?'#f0e6d0':'#141617';
 c.fillRect(0,0,px,px);
 c.setTransform(px/24,0,0,px/24,0,0);
 c.lineWidth=1.5;c.strokeStyle=c.fillStyle=light?'#171516':'#f4e8d5';
 c.lineCap=c.lineJoin='round';
 c.stroke(new Path2D(key));
 if(fine&&hair){c.lineWidth=1;c.stroke(new Path2D(hair))}
 if(fine&&pin){c.beginPath();c.arc(pin[0],pin[1],pin[2],0,Math.PI*2);c.fill()}
}
function showPair(announce=true){
 const {a,b,px,fine,light,edge}=optical;
 const pane=$('#comparison');
 pane.classList.toggle('onIvory',light);pane.classList.toggle('inBoxes',edge);
 const sides=$$('.pairSide',pane);
 const index=trouble.findIndex(([x,y])=>[a,b].includes(markFor(x))&&[a,b].includes(markFor(y)));
 sides.forEach((side,k)=>{
  const id=k?b:a,select=$('select',side);
  select.value=id;
  $$('option',select).forEach(o=>o.disabled=o.value===(k?a:b));
  const [small,big]=$$('canvas',side);
  small.setAttribute('aria-label',cuts[id][0]+' at '+px+' pixels'+(fine?'':' without fine strokes'));
  drawPrint(small,id);
  const ratio=Math.max(1,Math.floor(Math.min(176,side.clientWidth-18)/px));
  big.width=big.height=ratio*px;
  const ctx=big.getContext('2d',{alpha:false});
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(small,0,0,big.width,big.height);
 });
 $$('.compareLinks button').forEach((el,j)=>el.setAttribute('aria-pressed',index===j));
 const names=cuts[a][0]+' and '+cuts[b][0];
 const [, ,title,body,route,link]=trouble[index]||[null,null,names,cuts[a][5]+' '+cuts[b][5]];
 $('#pairNote').innerHTML=`<h3>${title}</h3><p>${body}</p>
 <p class="fine">At ${px} pixels the pen is ${num(px/16)} px wide. ${fine?'Hairlines measure '+num(px/24)+' px.':'Fine strokes and contact dots are hidden.'} ${edge?'The dashed boxes each span 60 CSS pixels.':''} This is a one-pixel-density proof. Check the rendered control on its device.</p>
 ${route?`<a class="trialConnection" href="#${route}">${link} ${icon('out',15)}</a>`:''}`;
 if(announce)say(names+'. '+px+' pixels. '+(fine?'With':'Without')+' fine strokes.');
}
function bindPair(){
 const a=ordered.includes(here[1])?here[1]:null;
 const target=a&&ordered.includes(here[2])&&here[2]!==here[1]?here[2]:null;
 if(a)pairSet(a,target);else pairSet('sys.undo','sys.restart');
 for(const key of ['a','b'])$('#side'+key).onchange=e=>{
   optical[key]=e.target.value;rememberPair();
 };
 showPair(false);
 const releaseWidth=watchWidth($('.pairSide'),()=>showPair(false));
 const old=cleanup;cleanup=()=>{releaseWidth();old()};
 if(target)requestAnimationFrame(()=>$('#comparison')?.scrollIntoView({block:'start'}));
}
function rememberPair(){
 setPath('marks/'+optical.a+'/'+optical.b);
 showPair();
}
commands.proofpair=(el,id)=>{
 pairSet(drawing.id,id);rememberPair();
 $('#sideb').focus({preventScroll:true});$('#comparison').scrollIntoView({block:'start'});
};
commands.trouble=(el,i)=>{
 const [a,b]=trouble[+i];
 pairSet(markFor(a),markFor(b));
 rememberPair();
 $('#comparison').scrollIntoView({block:'start'});
};
commands.pixelSize=(el,i)=>{
 selectChoice(el.parentElement,+i);optical.px=[16,24,32,48][+i];showPair();
};
for(const [name,key] of [['fines','fine'],['stock','light'],['boxes','edge']])commands[name]=el=>{
 optical[key]=!optical[key];
 el.setAttribute('aria-pressed',optical[key]);showPair();
};
function drawingIndex(){
 return {title:'Recluse Studio · Poise',edition:'Study drawings, December 2026',
  status:'The same 29 paths ship in all three Poise kits.',
  grid:PACKET.kit.grid,
  marks:ordered.map(id=>{
   const [name,primary,hairline,point,misreading,check,near]=cuts[id];
   return {...PACKET.kit.icons.find(m=>m.id===id),name,primary,hairline,point:point||null,
     misreading,check,compare:markFor(near),roles:Object.entries(PACKET.roles).flatMap(([app,r])=>r.symbols.filter(s=>s.icon_id===id).map(s=>[app,s.accessible_name]))};
  })};
}
commands.saveindex=()=>download('recluse-mark-studies.json',JSON.stringify(drawingIndex(),null,2)+'\n','application/json');

