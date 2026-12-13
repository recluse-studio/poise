/* A small proof made from the actual rehearsal plates. The selected mark is
   rasterized on a separate film. Measure only where the pen would go. */
const houseNotes=[
 ['Greenhouse wood','Dark lead lines keep the greenhouse bench quiet so the peg’s turned rim catches the light and stays unmistakable even without a highlight.','Middle peg',[316,190],[595,355]],
 ['Lampblack optical bench','A dark room makes three small glass lenses stand out immediately. Keep the pale brass rims visible when each lens goes dark.','Center lens',[316,234],[585,185]],
 ['Workshop brass','Give the red switch a short throw and leave dark space inside the open wire gap so the broken circuit reads clearly without sparks.','Right contact',[428,274],[535,285]],
 ['Inlet blue','Save warm amber and red exclusively for Ada’s lit window, the wax seals, and the waiting figure so UI icons never fight the boat silhouette.','Wax seal',[550,147],[415,45]],
 ['Courtyard stone','Keep the pine trees, well roof, and dragon’s ears off the same contour so the eye follows the pinned tail straight to the slab.','Well mouth',[130,140],[595,355]],
 ['Bone paper','The pale sample ticket defines the active workspace while a dark margin holds the toolbar. The two redaction bars carry the entire state.','Ticket',[165,216],[565,75]]
];
const proofInk=['Line','Ground','Body','Shadow','Accent','Second light','Distance','Hatching'];
const deskInks=[
 ['Ground',PACKET.system.surfaces.ground,'Behind the work.'],
 ['Lift',PACKET.system.surfaces.lift,'A field or panel.'],
 ['Secondary',PACKET.system.inks.mid,'A value beside its name.'],
 ['Ink',PACKET.system.inks.ink,'The reading surface uses this for text.'],
 ['Bone',PACKET.system.inks.bone,'One primary action per choice.']
];
function studioNotes(){
 return {title:'Recluse Studio · Poise',context:'Study colors for the book and the six rehearsals. The interface plane has its own light rules.',
  desk:Object.fromEntries(deskInks.map(([role,color])=>[role,color])),
  type:{display:'Libre Bodoni',body:'System book face',figure:'System monospace'},
  room:Object.fromEntries(appStories.map((a,i)=>[a.name,{material:houseNotes[i][0],direction:houseNotes[i][1],
   inks:Object.fromEntries(proofInk.map((name,j)=>[name,trialInks[i][j]]))}])),
  mark:{...kit.auras[1],grid:kit.grid},otherLights:kit.auras.filter((_,i)=>i!==1)};
}
function studioLink(i=3){
 return `<a class="bare houseLink" href="#world/studio/${appStories[i].name.toLowerCase()}">${mark('door',23)} Try a mark on the artwork ${icon('out',16)}</a>`;
}
let proofRoom=null;
function roomSample(i,id='nav.door'){
 const symbols=PACKET.roles[appStories[i].name].symbols;
 const [x,y]=houseNotes[i][3];
 return {i,symbols,id:symbols.some(v=>v.icon_id===id)?id:'nav.door',x,y,px:48,ground:0,picture:null,low:null,loss:null};
}
function inkBar(row,cols){
 return `<div class="inkBar">${row.map((color,j)=>`<span style="background-color:${color}" title="${cols[j]} ${color}"></span>`).join('')}</div>`;
}
function studioPage(){
 const n=appStories.findIndex(a=>a.name.toLowerCase()===here[2]);
 proofRoom=roomSample(n===-1?3:n);
 document.title='Icon Contrast Proof Bench · Recluse Studio';
 $page.innerHTML=spread('Icon Contrast <em>Proof Bench</em>',
 'Drag any UI mark across the six app backgrounds to measure its real pixel-by-pixel contrast ratio. If bright artwork breaks up a stroke, add a subtle dark wash behind the icon.',
 `<div class="proofTabs">${choice('inkRoom',appStories.map(a=>a.name),proofRoom.i,'Choose an app background','applications')}</div>
 <div class="split studioSplit">
 <figure><div id="spotDesk"><canvas width="640" height="400" id="spotPlate" role="img" aria-label="Contrast proof canvas"></canvas></div>
 <div class="inkChoices" id="inkChoices"></div>
 <p class="fine" id="plateAction">Click or drag anywhere on the scene to move the icon and sample live contrast underneath its strokes.</p>
 <details class="measureSlips"><summary>Fine position sliders</summary>
 <div class="rulers">${['Horizontal X','Vertical Y'].map((label,i)=>`<label for="reg${i}">${label} <output id="regLabel${i}"></output></label><input type="range" id="reg${i}" step="1" min="38" max="${[602,362][i]}" value="${[proofRoom.x,proofRoom.y][i]}">`).join('')}</div></details></figure>
 <div class="info benchNotes"><div class="eyebrow">Live contrast proof &nbsp; / &nbsp; 640 × 400</div>
 <div class="typeSet"><label class="fine">Mark<select id="die"></select></label>
 <label class="fine">Size (px)<select id="dieWidth">${[16,24,32,48,60].map(v=>`<option ${v===48?'selected':''}>${v}</option>`).join('')}</select></label></div>
 <div class="tiny backing">Backing behind icon</div>
 ${choice('inkBacking',['None',Math.round(100*kit.grid.under_halo_opacity)+'% wash','Solid dark'],0,'Backing beneath the mark')}
 <div class="pressReading"><button type="button" id="isolateLine" aria-pressed="false" data-cmd="isolate"><canvas width="192" height="192" id="spotGlass" aria-hidden="true"></canvas><span>Highlight weak pixels</span></button>
 <div><div class="tiny">Lowest contrast</div><strong id="weakInk">…</strong><p class="fine" id="weakNote"></p></div></div>
 <p class="fine" id="onPlate" role="status"></p>
 <div class="row">
 ${button('roomFile','Export Proof PNG','download','bare','disabled')}
 <a class="bare" href="#marks">All 29 marks ${icon('forward',16)}</a></div></div>
 </div>
 ${section('How to read the contrast loupe','A single bright line behind an icon can wash out an entire stroke. Try nudging the icon a few pixels or adding a dark wash before redrawing it.','Measurement method')}
 <div class="columns">${aside('Stroke and backing',`The resting stroke uses ${kit.auras[1].stroke_hex} at ${100*kit.auras[1].stroke_opacity}% opacity. Compare the bare scene with a ${Math.round(100*kit.grid.under_halo_opacity)}% wash and then a solid patch of ${kit.grid.under_halo_hex}.`)}
 ${aside('What the loupe checks','The 96-pixel loupe checks every pixel where the stroke covers at least 50% alpha against the local artwork pixel directly beneath it. Toggle “Highlight weak pixels” to see the parts that fall below the minimum.',[52,53])}
 ${aside('Check the weakest part',`Any sample below ${kit.auras[1].min_contrast_ratio}∶1 needs attention. Aim above that floor. At the final size, make sure the backing leaves the target clear.`)}</div>
 <div class="actions"><a class="quieter" href="#cues">See all six uses of light ${icon('out',16)}</a><a class="quieter" href="#world">Back to Two-Layer Pixel Worlds ${icon('out',16)}</a></div></section>
 ${section('Color palettes across all six apps','Each app uses a restrained 8-ink palette rooted in one physical material so interactive accents never fight the room.','App palettes')}
 <div class="roomStudies">${houseNotes.map(([material,words],i)=>`<article>
 <button data-cmd="roomAgain:${i}" aria-label="Proof a mark in ${appStories[i].name}">${plateMini(i)}</button>
 ${inkBar(trialInks[i],proofInk)}
 <div class="row"><span class="tiny">${appStories[i].name}</span><a href="#${firstPath(i)}" class="bare">First look ${icon('out',14)}</a></div>
 <h3>${material}</h3><p>${words}</p>
 <details><summary>Eight drawing inks</summary>${proofInk.map((k,j)=>`<div class="inkEntry" style="--dye:${trialInks[i][j]}"><span>${k}</span><code>${trialInks[i][j]}</code></div>`).join('')}</details></article>`).join('')}</div></section>
 ${section('Typography and book palette','This reference book uses Libre Bodoni for headings, Inter Light for body copy, and system monospace for technical specs over dark charcoal ink.','Design system')}
 <div class="caseBook"><div class="typeProof">
 <div class="tiny">Libre Bodoni &nbsp; / &nbsp; Display headings</div>
 <div class="typeLine">A letter <em>for Ada</em></div>
 <div class="tiny">Inter &nbsp; / &nbsp; Body prose</div>
 <p>Plain, concrete writing lets every diagram and rule stand on its own.</p>
 <div class="tiny">System monospace &nbsp; / &nbsp; Specs &amp; metrics</div>
 <div class="mono">01 &nbsp; 02 &nbsp; 03 &ensp; · &ensp; 24 × 24 &ensp; · &ensp; 1.5 pt</div>
 </div><div class="inkRack">${deskInks.map(([label,color,note])=>`<div class="inkEntry" style="--dye:${color}"><span>${label}<small>${note}</small></span><code>${color}</code></div>`).join('')}</div></div>
 <div class="actions">${button('pigmentFile','Download Palette JSON','download','bare')}${button('about','Type & licenses','book','bare')}</div></section>`,'proofPage');
 bindRoom();
 refreshRoom();
}
function plateMini(i){
 const t=desk(124+i*82,trialInks[i]);
 return t.frame(trialDrawing(t,i,initialModels[i]),describeTrial(i,initialModels[i]));
}

const stockSheet=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const plateLight=rgb=>rgb.map(n=>n/255).map(k=>k<=.04045?k/12.92:((k+.055)/1.055)**2.4).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0);
const plateRatio=(a,b)=>{const p=plateLight(a),q=plateLight(b);return (Math.max(p,q)+.05)/(Math.min(p,q)+.05)};
function dieFilm(p){
 const film=stockSheet(p.px,p.px),g=film.getContext('2d');
 const [,shape,fine,pin]=cuts[p.id],scale=p.px/24;
 g.scale(scale,scale);g.fillStyle=g.strokeStyle=kit.auras[1].stroke_hex;
 g.lineWidth=1.5;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(shape));
 if(fine){g.lineWidth=1;g.stroke(new Path2D(fine))}
 if(pin){g.beginPath();g.arc(pin[0],pin[1],pin[2],0,Math.PI*2);g.fill()}
 const data=g.getImageData(0,0,p.px,p.px).data,points=[];
 for(let n=3;n<data.length;n+=4)if(data[n]>=128)points.push(n-3);
 return {film,points,id:p.id,px:p.px};
}
function drawRoomProof(final=true){
 const p=proofRoom;
 for(const [i,v] of [p.x,p.y].entries()){$('#reg'+i).value=v;$('#regLabel'+i).textContent=v}
 for(const k of [0,1]){
  const [x,y]=houseNotes[p.i][k+3];
  $('[data-cmd="setPlace:'+k+'"]').setAttribute('aria-pressed',x===p.x&&y===p.y);
 }
 if(!p.picture)return;
 const art=$('#spotPlate'),g=art.getContext('2d',{willReadFrequently:true});
 const x=p.x-p.px/2,y=p.y-p.px/2,d=p.px;
 g.drawImage(p.picture,0,0,640,400);
 const a=kit.auras[1],pen=rgbOf(a.stroke_hex);
 if(p.ground){
  g.fillStyle=kit.grid.under_halo_hex;
  g.globalAlpha=p.ground===1?kit.grid.under_halo_opacity:1;
  g.fillRect(x-8,y-8,d+16,d+16);
  g.globalAlpha=1;
 }
 if(!p.die||p.die.id!==p.id||p.die.px!==p.px)p.die=dieFilm(p);
 const base=g.getImageData(x,y,d,d).data;
 const losses=[];
 let low=22,high=0;
 for(const j of p.die.points){
   const ink=[base[j],base[j+1],base[j+2]];
   const blend=ink.map((k,i)=>k*(1-a.stroke_opacity)+pen[i]*a.stroke_opacity);
   const ratio=plateRatio(blend,ink);
   if(ratio<a.min_contrast_ratio)losses.push(j/4);
   low=Math.min(low,ratio);high=Math.max(high,ratio);
 }
 const weak=losses.length;
 p.low=low;p.high=high;p.loss=weak;
 g.globalAlpha=a.stroke_opacity;g.drawImage(p.die.film,x,y);g.globalAlpha=1;
 const lens=$('#spotGlass').getContext('2d');lens.imageSmoothingEnabled=false;
 const left=clamp(p.x-48,0,544),top=clamp(p.y-48,0,304);
 if($('#isolateLine').getAttribute('aria-pressed')==='true'){
  lens.fillStyle=inkAtNight;lens.fillRect(0,0,192,192);
  lens.fillStyle='#ffd298';
  for(const j of losses)lens.fillRect(2*(x-left+j%d),2*(y-top+Math.floor(j/d)),2,2);
 }else lens.drawImage(art,left,top,96,96,0,0,192,192);
 const checked=p.die.points.length;
 const ratio=low.toFixed(2)+' ∶ 1';
 $('#weakInk').textContent=ratio;
 $('#weakNote').textContent=weak?`${weak} of ${checked} samples fall below ${a.min_contrast_ratio} to 1.`:`All ${checked} samples reach ${a.min_contrast_ratio} to 1.`;
 const subject=appStories[p.i].name+' · '+cuts[p.id][0];
 const label=subject+' at '+p.x+', '+p.y+'. '+d+' pixels. Lowest sampled contrast '+low.toFixed(2)+' to 1.';
 art.setAttribute('aria-label',describeTrial(p.i,initialModels[p.i])+' '+label);
 if(final)$('#onPlate').textContent=label;
 $('[data-cmd=roomFile]').disabled=false;
}
function refreshRoom(){
 const p=proofRoom;
 const [,,target]=houseNotes[p.i];
 $('#die').innerHTML=p.symbols.map(s=>`<option value="${s.icon_id}" ${s.icon_id===p.id?'selected':''}>${cuts[s.icon_id][0]}</option>`).join('');
 $('#dieWidth').value=p.px;
 $('#inkChoices').innerHTML=choice('setPlace',[target,'Quiet patch'],0,'Place the mark');
 selectChoice($('.proofTabs .applications'),p.i);
 selectChoice($('.benchNotes .choices'),p.ground);
 $('[data-cmd=roomFile]').disabled=true;
 const canvas=$('#spotPlate');
 canvas.getContext('2d',{willReadFrequently:true}).clearRect(0,0,640,400);
 $('#spotGlass').getContext('2d').clearRect(0,0,192,192);
 $('#weakNote').textContent='';$('#weakInk').textContent='…';
 const img=new Image(640,400);
 img.onload=()=>{
  if(p!==proofRoom||!canvas.isConnected)return;
  p.picture=img;
  drawRoomProof();
 };
 img.onerror=()=>{if(canvas.isConnected&&p===proofRoom)$('#onPlate').textContent='The drawing could not be loaded. Choose the room again.'};
 const raw=plateMini(p.i).replace('<svg ','<svg width="640" height="400" ');
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(raw);
}
function bindRoom(){
 const canvas=$('#spotPlate');
 let drag=null;
 const place=(e,announce=false)=>{
  const box=canvas.getBoundingClientRect();
  proofRoom.x=clamp(Math.round(640*(e.clientX-box.left)/box.width),38,602);
  proofRoom.y=clamp(Math.round(400*(e.clientY-box.top)/box.height),38,362);
  drawRoomProof(announce);
 };
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   drag={id:e.pointerId,x:proofRoom.x,y:proofRoom.y};
   canvas.setPointerCapture(e.pointerId);
   place(e);
 };
 canvas.onpointermove=e=>{if(drag?.id===e.pointerId)place(e)};
 canvas.onpointerup=e=>{if(drag?.id===e.pointerId){drag=null;place(e,true)}};
 const cancel=()=>{
  if(!drag)return;
  proofRoom.x=drag.x;proofRoom.y=drag.y;drag=null;drawRoomProof();
 };
 canvas.onpointercancel=canvas.onlostpointercapture=cancel;
 const esc=e=>{if(drag&&e.key==='Escape'){e.preventDefault();cancel()}};
 document.addEventListener('keydown',esc);
 for(const [i,axis] of ['x','y'].entries()){
  $('#reg'+i).oninput=e=>{proofRoom[axis]=+e.target.value;drawRoomProof(false)};
  $('#reg'+i).onchange=()=>drawRoomProof();
 }
 $('#die').onchange=e=>{proofRoom.id=e.target.value;drawRoomProof()};
 $('#dieWidth').onchange=e=>{proofRoom.px=+e.target.value;drawRoomProof()};
 cleanup=()=>{proofRoom=null;document.removeEventListener('keydown',esc)};
}
commands.inkRoom=(b,i)=>{
 const {id,px,ground}=proofRoom;
 proofRoom={...roomSample(+i,id),px,ground};
 setPath('world/studio/'+appStories[+i].name.toLowerCase());
 refreshRoom();
};
commands.roomAgain=(b,i)=>{
 commands.inkRoom(b,i);
 const rail=$('.proofTabs');
 $('[data-cmd="inkRoom:'+i+'"]').focus({preventScroll:true});rail.scrollIntoView({block:'start'});
};
commands.setPlace=(b,i)=>{
 [proofRoom.x,proofRoom.y]=houseNotes[proofRoom.i][3+Number(i)];
 drawRoomProof();
};
commands.isolate=b=>{
 b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
 drawRoomProof();say($('#weakNote').textContent);
};
commands.inkBacking=(b,i)=>{proofRoom.ground=+i;selectChoice(b.parentElement,+i);drawRoomProof()};
commands.roomFile=()=>{
 const a=document.createElement('a'),{i,id,px,ground,x,y}=proofRoom;
 a.download=[appStories[i].name,id,px,['bare','wash','ink'][ground],x,y].join('-')+'.png';
 a.href=$('#spotPlate').toDataURL('image/png');a.click();
};
commands.pigmentFile=()=>download('Recluse-study-colors.json',JSON.stringify(studioNotes(),null,2)+'\n','application/json');

