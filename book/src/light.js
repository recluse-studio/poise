/* A 216 × 128 excerpt from a larger world. Draw labels, then assign colours.
   The glass vector controls never enter the world buffer. */
const palettes=[
 '090d14 101825 192936 233b4b 305263 436c7b 668b94 93aeac b8c7b5 e8dcba fff2cc 222938 303745 414759 63626a 222225 382e2c 544034 876045 ac8252 663522 a8582c e88a3e f4b551 ffde8c 8c3230 c75135 f4794b 0c141d',
 '100f16 1d1925 382338 553441 865048 b4674a de9259 f7b866 ffc77b ffe7a1 fff5de 2c2030 503443 694453 935f59 261e22 403030 604130 916440 d58749 773322 a34729 e87038 f9a440 ffd885 83263e c63634 ef6350 12141d',
 '10151a 20262c 37424b 505d62 6b787d 849491 a5ada1 bfc2ad cdd0ba e3ddc4 fbf6dc 3b404a 505664 646976 82827d 272b2b 413b37 574838 81654b ad916b 703525 a9522c e48438 f7b658 ffd591 802e2a b84832 f36b49 162024'
].map(s=>s.split(' ').map(x=>'#'+x));
const dyes=['Moonrise','Copper dusk','Low cloud'];
function stencil(w,h){
 const a=new Uint8Array(w*h);
 function run(x,y,b,c){
  x=Math.max(0,Math.floor(x));b=Math.min(w,Math.ceil(b));y=Math.round(y);
  if(y>=0&&y<h&&x<b)a.fill(c,y*w+x,y*w+b);
 }
 function block(x,y,l,k,c){
  for(let j=0;j<k;j++)run(x,y+j,x+l,c);
 }
 function rule(x,y,X,Y,c,s=1){
  const count=Math.max(Math.abs(X-x),Math.abs(Y-y),1);
  for(let i=0;i<=count;i++)block(Math.round(x+i*(X-x)/count),Math.round(y+i*(Y-y)/count),s,s,c);
 }
 function loop(pts,c,s=1){
  for(let i=2;i<pts.length;i+=2)rule(pts[i-2],pts[i-1],pts[i],pts[i+1],c,s);
 }
 function disc(x,y,r,c){
   for(let Y=-r;Y<=r;Y++){
    const k=Math.round(Math.sqrt(r*r-Y*Y-.4)||0);
    run(x-k,y+Y,x+k+1,c);
   }
 }
 function paint(pts,c){
  const ys=pts.filter((v,i)=>i%2),y0=Math.min(...ys);
  for(let y=y0;y<Math.max(...ys);y++){
   let xs=[];
   for(let i=0;i<pts.length;i+=2){
    const j=(i+2)%pts.length,L=pts[i],R=pts[j],u=pts[i+1],v=pts[j+1];
    if(y>=Math.min(u,v)&&y<Math.max(u,v))xs.push(Math.round(L+(y-u+.5)*(R-L)/(v-u)));
   }
   xs.sort((x,y)=>x-y);
   for(let j=0;j<xs.length-1;j+=2)run(xs[j],y,xs[j+1]+1,c);
  }
 }
 function bitmap(colors){
  const el=document.createElement('canvas');
  el.width=w;el.height=h;
  const ctx=el.getContext('2d'),img=ctx.createImageData(w,h);
  const values=colors.map(hex=>[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16),255]);
  for(let i=0;i<a.length;i++)img.data.set(values[a[i]],i*4);
  ctx.putImageData(img,0,0);return el;
 }
 return {w,h,a,run,block,rule,loop,disc,paint,bitmap};
}
function reedpost(arrived,pose=0){
 const seconds=pose/10;
 const wind=Math.round(seconds*2.5);
 const wave=(i,speed=1)=>Math.round(Math.sin(i)*1.35-Math.sin(i-seconds*speed)*1.35);
 const p=stencil(216,128);
 const {run,block,rule,loop,disc,paint}=p;
 const random=seedRandom(417),rn=n=>Math.floor(random()*n);
 // The cold bank. Broad bands of fog give the spire a legible negative shape.
 block(0,0,216,80,2);disc(81,37,59,3);disc(81,37,38,4);disc(81,37,28,5);
 block(0,44,216,32,5);
 for(let i=0;i<26;i++){
  const x=rn(216),y=rn(43); if((x-81)**2+(y-37)**2>950)block(x,y,2,1,rn(2)?5:4);
 }
 disc(81,37,17,8);disc(81,36,16,9);disc(83,35,12,10);
 for(const [x,y,n] of [[78,45,4],[69,35,3],[85,24,2],[95,34,2],[75,26,2],[85,49,2],[72,40,3]])block(x,y,n,1,8);
 for(const [x,y,n,c] of [[39,41,33,6],[32,38,24,5],[28,43,35,6],[31,45,47,7],[17,47,75,6],[92,29,28,7],[105,26,40,5],[86,31,25,6],[94,33,16,5],[100,30,75,5],[59,48,28,7]])block(x+wind,y,n,1,c);
 for(const [x,y] of [[100,42],[110,39],[114,44]]){
  const soar=Math.round(seconds*3.5), wing=[0,0,1,1,0,-1,-1,0][(pose+x)%8];
  const u=x-soar,v=y-wave(x,.85);
  loop([u,v+wing,u+2,v+1,u+4,v-1+wing],2);
 }
 paint([0,51,18,41,46,49,59,51,77,59,93,54,106,47,128,39,159,53,184,42,216,36,216,81,0,81],4);
 const fir=(x,y,h,c)=>{
  rule(x,y-h,x,y,c);
  for(let j=2;j<h;j++){
    const w=Math.floor((j*(.22+(j%6)*.014))/(j<6?1.55:1));
    run(x-w,y-h+j,x+w+1,c);
  }
 };
 for(let x=0;x<224;x+=3+rn(4))fir(x,68,Math.floor(8+rn(13)+Math.abs(75-x)/5),3);
 paint([0,47,29,55,53,61,82,66,106,63,126,58,139,62,161,64,215,51,215,79,0,79],3);
 for(let x=0;x<230;x+=4+rn(6))if(x<56||x>105)fir(x,74,Math.floor(rn(14)+12+Math.abs(x-80)/6),2);
 // A two-step bank of mist crosses the distant pines. Its edges stay
 // behind the house and both postmarks. No multiply or alpha blending.
 const noise=seedRandom(181),height=Array.from({length:42},()=>noise()*3.6);
 for(let x=0;x<216;x++){
   const u=(x+38-wind)/7,lo=Math.floor(u),f=u-lo;
   const top=Math.round(62+Math.sin(u/2)+height[lo]*(1-f)+height[lo+1]*f);
   for(let y=top;y<=top+2;y++)if(p.a[y*216+x]<4&&p.a[y*216+x]>1)p.a[y*216+x]+=y===top+1?2:1;
 }
 for(let x=110;x<146;x+=6)block(x,67+rn(4),2,1,19);
 block(0,73,216,55,2);block(0,73,216,8,4);block(0,82,216,10,3);
 // Cold reflection appears behind the pontoon. Keep the reflected window warm.
 for(let i=0;i<130;i++){
  let x=rn(216),y=73+rn(53);
  block(x,y,2+rn(14),1,y<80?3:y<94?(i%3?4:2):rn(2)+1);
 }
 for(let i=0;i<26;i++){
  const y=73+i*2,w=6+rn(11);
  block(81-w-rn(6)+wave(i*.52),y,w+rn(20),1,i<5?7:i<10?6:5);
  block(77-rn(5)+wave(i*.74,1.4),y,6+rn(8),1,i<6?9:i<13?7:6);
  block(98+rn(6)+wave(i,1.2),y+1,rn(9),1,5);
 }
 // House on piles. Three separate faces, fish-scale tiles and a hot window.
 paint([112,83,124,75,129,73,175,70,210,55,216,52,216,87,140,88],1);
 for(let j=0;j<18;j++){
  let x=120+rn(96);
  block(x,84+j,7+rn(17),1,j<8?1:3);
  block(155+rn(18),84+j,4+rn(10),1,[20,18,21,20,17,18][j%6]);
 }
 for(let j=0;j<7;j++)block(162+rn(6),86+2*j,3+rn(5),1,j%3?22:23);
 for(let i=0;i<6;i++)block(136+i*12,69,4,15+rn(5),0);
 block(145,44,54,30,15);block(145,44,33,30,17);
 paint([145,47,160,21,178,47],16);
 paint([177,44,199,44,199,74,177,74],15);
 block(183,22,6,15,0);block(184,22,3,15,12);block(182,20,8,3,1);block(182,20,7,1,14);
 // Chimney smoke climbs in small, held poses. Remove a cluster once it
 // reaches the sky. Never move the chimney itself, or the mailbox beneath.
 for(let i=0;i<14;i++){
   const rise=Math.round(seconds*3.1+4*i)-37;
   if(rise<0||rise>17)continue;
   const diameter=3+Math.floor(rise/4);
   block(184-Math.floor(rise*.78)+wave(i,.7),17-rise,diameter,2,rise>14?2:3);
 }
 for(let j=0;j<12;j++){
  run(145,44+j*2,178,16);run(179,44+j*2,198,0);
  run(146+rn(22),45+j*2,169,18);
 }
 paint([137,48,158,12,179,21,206,47,178,49,158,21,142,48],0);
 paint([158,14,179,22,204,45,179,46],11);
 for(let i=0;i<8;i++){
   let u=162+Math.floor(2.5*i),y=20+3*i;
   rule(u,y,u+11+rn(6),y+3,i%3?12:2);
 }
 loop([137,47,145,36,159,12,180,45,202,46],1,2);loop([137,46,144,36,158,12,174,19],14);
 rule(159,6,159,17,0);block(158,8,3,3,1);block(158,9,2,1,19);
 rule(159,20,143,47,19);rule(160,20,176,47,15);
 block(144,47,3,26,1);block(174,44,4,30,1);block(145,47,1,23,18);
 for(let j=0;j<2;j++){let x=183+j*8;block(x,51,5,12,0);block(x+1,52,3,8,20);block(x+2,52,2,5,22);block(x,55,5,1,0)}
 paint([150,61,150,46,160,31,170,46,170,61],20);
 paint([152,61,152,45,160,34,168,45,168,61],15);
 paint([154,58,154,45,160,36,166,45,166,58],22);
 block(155,44,10,13,23);block(155,46,9,8,24);block(156,48,6,5,10);
 block(159,36,2,23,16);block(153,47,15,1,16);block(154,53,12,1,17);
 block(151,58,18,3,0);block(151,58,18,1,22);
 block(148,63,25,2,16);
 for(let x=148;x<175;x+=6)block(x,62,2,10,15);
 block(140,65,38,2,17);block(140,65,35,1,19);
 block(116,74,89,4,0);block(117,73,84,2,17);block(115,72,82,1,19);
 for(let x=118;x<196;x+=7)block(x,72,1,3,15);
 for(let x=117;x<=200;x+=19){block(x,72,3,12,0);block(x,72,1,8,16)}
 // A postbox with a red seal. The letter always remains on one side.
 block(127,62,3,11,0);block(128,62,1,10,19);block(120,55,17,11,0);block(121,56,14,8,18);
 block(121,57,13,5,16);block(122,58,11,2,0);block(120,55,16,1,23);
 const wax=(x,y)=>{
  // Both recipients get the three reeds pressed into the pencil version.
  const rows=['..rrr..','.rrwrr.','rwrwrwr','rwwwwwr','rrwwwrr','.rrwrh.','..rrr..'];
  rows.forEach((row,j)=>[...row].forEach((cell,i)=>{
   if(cell!=='.')block(x-3+i,y-3+j,1,1,{r:25,w:24,h:27}[cell]);
  }));
 };
 wax(128,63);
 const letter=(x,y)=>{
  block(x-7,y-4,15,10,0);block(x-6,y-3,13,8,9);block(x-6,y-3,13,3,10);
  rule(x-6,y-3,x,y+1,18);rule(x,y+1,x+6,y-3,18);wax(x,y+1);
 };
 if(arrived)letter(128,55);
 const postman=(x,y,coat)=>{
   block(x-3,y-5,3,6,0);block(x+2,y-5,3,6,0);
   paint([x-7,y-4,x-3,y-20,x+4,y-22,x+8,y-4],0);
   paint([x-5,y-6,x,y-20,x+4,y-19,x+6,y-6],coat);
   block(x-3,y-13,5,6,coat+1);rule(x+1,y-11,x+4,y-7,0,2);
   disc(x,y-24,7,0);disc(x,y-24,6,2);disc(x+2,y-23,5,0);
   block(x+4,y-24,2,2,9);block(x-7,y-19,13,2,26);block(x-2,y-19,8,1,27);
   loop([x-5,y-18,x-10,y-16,x-15,y-17],25,2);block(x-6,y-26,1,4,4);
   if(!arrived)block(x-4,y-12,5,4,16);
 };
 postman(37,94,2);if(arrived)postman(149,72,12);
 // A folded boat, a timber walkway, the near shore in silhouette.
 block(0,93,53,9,0);block(0,93,53,3,17);block(0,93,53,1,19);block(42,96,4,22,0);
 block(11,90,4,22,0);block(46,86,4,20,0);block(46,86,4,1,19);
 for(let j=0;j<7;j++)block(4+j*7,93,1,3,0);
 block(55,108,31,2,1);block(53,105,37,2,5);
 paint([50,95,64,95,70,85,78,94,91,93,82,105,59,105],0);
 paint([53,96,69,98,89,94,81,104,60,104],7);
 paint([65,97,70,86,76,96],9);paint([71,99,89,94,81,103,60,103],9);
 loop([54,96,68,100,88,94],10);rule(70,100,82,102,18);
 if(!arrived)letter(68,90);

 // A dark willow arch keeps the distant sky out of the controls.
 paint([0,0,33,0,20,16,16,34,16,60,24,83,26,100,40,112,11,125,0,128],0);
 paint([5,95,8,42,16,16,33,4,19,33,15,55,19,76,17,93],1);
 loop([12,39,31,20,45,18,66,4,78,0],0,3);loop([8,26,16,7,46,2],0,6);
 loop([16,32,33,19,45,17,69,1],3);
 for(let j=0;j<39;j++){
  let x=rn(75),limit=38-(x/2|0);
  block(x,0,2+rn(7),Math.max(2,limit-6+rn(11)),j%4?0:28);
  let length=rn(20);
  for(let i=0;i<length;i+=4)block(x-i%3,limit+i,2,3,j%3?0:1);
 }
 paint([185,0,216,0,216,124,201,91,208,55,208,34,195,12],0);
 for(let i=0;i<15;i++){
  let x=196+rn(20);block(x,0,4,13+rn(30),0);
 }
 for(let j=0;j<90;j++){
   let x=rn(115);if(x>41)x+=100;
   let y=126-rn(10);
   let h=rn(x>184?42:19)+5;
   const lean=wave(x/17,1.72);
   rule(x,y,x-5+rn(13)+lean,y-h,j%4?0:1,2);
   if(j%6===0)block(x-1+lean,y-h-5,2,7,16);
 }
 paint([0,100,53,120,88,128,0,128],0);
 paint([134,128,197,112,216,88,216,128],0);
 block(0,124,216,4,0);
 return p;
}
let inlet;
const inletPictures=new Map();
function inletURL(light,arrived,pose=0){
 const key=light+':'+arrived;
 if(pose)return reedpost(arrived,pose).bitmap(palettes[light]).toDataURL('image/png');
 if(!inletPictures.has(key)){
  const bytes=inletPNG(reedpost(arrived),palettes[light]);
  inletPictures.set(key,'data:image/png;base64,'+btoa(String.fromCharCode(...bytes)));
 }
 return inletPictures.get(key);
}
function glass(){
 const {state,layer,light}=inlet,done=state===2,sel=state===1;
 const surface=$('#inlet');
 surface.dataset.layer=layer;
 $('#pixelworld').src=inletURL(light,done,inlet.pose);
 $('#pixelworld').alt=done?'The boat is empty. Ada waits beside the delivered letter at the far pier.':'Fen at the near jetty. The envelope in a folded boat carries the same seal as the box by a lit window.';
 $('#postal').hidden=done;
 $('#postal').setAttribute('aria-pressed',String(sel));
 $('#slot').setAttribute('aria-label',done?'Delivered. Return the letter to the boat for another trial':'Ada’s postbox on the far shore');
 $('#slot').classList.toggle('finished',done);
 $('#postal').classList.toggle('waiting',!sel);
 $('#slot').classList.toggle('waiting',!sel&&!done);
 $('#postal').innerHTML=sel?mark('place',25):'';
 $('#slot').innerHTML=mark(done?'valid':'target',27);
 $('#postal').disabled=$('#slot').disabled=layer!==0;
 $('#threshold').disabled=layer===1;
 $('#ferrynote').textContent=layer===2?'UI marks only: without the pixel-art scene behind them, floating icons lose their spatial meaning.':layer===1?'Pixel world only: the lit window and matching wax seal guide the eye across the water on their own.':done?'Delivered: Ada has the letter and the paper boat is empty. Tap the postbox again to reset the trial.':sel?'Letter selected. Tap Ada’s postbox across the water to deliver it, or tap the letter again to cancel.':'Tap the sealed letter in the paper boat, then tap the matching postbox on the far pier.';
 $('#reeds').textContent=dyes[light];
 $('#pigment').innerHTML=palettes[light].map((hex,i)=>`<button data-cmd="dye:${i}" aria-label="Inspect colour ${hex}" title="${hex}" aria-pressed="${i===inlet.dye}" style="--swatch:${hex}"></button>`).join('');
 lookAtDye();updateExposure();
}
function lookAtDye(){
 const {light,dye}=inlet;
 selectChoice($('#pigment'),dye);
 const group=['Water and sky','Roof slate','Timber','Window light','Sealing wax','Willow silhouette'][[11,15,20,25,28,29].findIndex(n=>dye<n)];
 $('#sampleColor').innerHTML=`<span>${group}</span><code>${palettes[light][dye]}</code>`;
}
function world(){
 if(here[1]==='studio')return studioPage();
 inlet={light:0,layer:0,state:0,dye:22,pose:0,playing:0,detail:0,scale:false};
 $page.innerHTML=spread('Two-Layer <em>Pixel Worlds</em>',
 'Keep the pixel-art game world and the crisp vector UI on separate visual planes. Toggle each layer below to verify that the artwork guides the eye on its own and the icons never blur into the pixels.',
 `<div class="split center"><figure>
 <div id="inlet"><img id="pixelworld" alt="" width="216" height="128">
 <div class="worldoverlay">
 <button id="threshold" aria-label="Menu door. Open the picture guide" aria-haspopup="dialog" data-cmd="postGuide">${mark('door',26)}</button>
 <button id="postal" aria-label="Oren’s letter on the folded boat" data-cmd="postal"></button>
 <button id="slot" data-cmd="mailbox" aria-label="Ada’s postbox on the far shore"></button>
 </div></div>${caption('5.1','Reedpost · Ada’s inlet','216 × 128 pixel study')}
 <p class="fine" id="ferrynote"></p>
 <div class="weatherLine">
 ${button('weather','Play weather','play','control','aria-pressed="false"')}
 <label><span class="sr">Weather frame, 0 to 12 seconds</span><input type="range" id="skyTime" min="0" max="120" step="1" value="0"></label>
 <span id="secondHand" class="mono">0.0 s</span></div></figure>
 <div class="info"><div class="eyebrow">Reedpost &nbsp; / &nbsp; Layer separation</div>
 <h2>Separate world and UI</h2>
 ${choice('layers',['Together','World','Marks'],0,'Visible planes')}
 <p class="tiny banklabel">Lighting palette</p>${choice('sky',dyes,0,'Time and weather','sunChoice')}
 <div class="annotation"><div class="row"><span id="reeds" class="tiny"></span><span class="spec">29 inks</span></div>
 <div id="pigment" role="group" aria-label="Inspect each palette entry"></div>
 <div class="row fine" id="sampleColor"></div></div>
 <div class="row">${button('undopost','Reset scene','turn','bare')}${button('bankfile','Download PNG','download','bare')}</div>
 </div></div>
 ${studioLink()}
 ${detailSection()}
 ${section('Make the artwork legible before adding icons','Hide the UI layer and check whether the scene still tells the player where to look. Test the composition in grayscale and at phone size.','Composition rules')}
 <div class="columns">${aside('1. Strong silhouettes first','Give every landmark a clean silhouette: a single chimney on the roofline, a window directly under the peak, and a high fold on the paper boat. Solve the silhouette at reading distance before painting texture.',[49,52])}
 ${aside('2. Take away the colour','Find the wax seal, the boat and Ada’s window in grayscale. Keep their shapes distinct at the smallest size. The paint belongs to the scene.')}
 ${aside('3. Keep UI marks local and disposable','Floating outlines highlight the postbox, but the scene stays playable if they fade. The corner menu door opens a picture guide, sound toggles, and reduced-motion settings.',[27,71,93])}</div></section>
 ${section('Pixel-art and UI rendering rules','Keep crisp integer scaling on the world buffer while rendering UI icons cleanly at native display resolution.')}
 <div class="columns two">
 ${aside('World plane (pixel art)','Build on a 360 × 640 base, snap camera and sprites to whole pixels, scale by integer steps with nearest-neighbor sampling, and cap the scene at 16–32 colors. Animate held poses at 8–12 fps and avoid noisy screen-space dithering.')}
 ${aside('Interface plane (native vector)','Render 24-unit UI marks at native display resolution with a 1.5-unit main stroke and 1-unit detail stroke on dark backing. In photo utilities like Veilmote, keep the user’s image at full source fidelity and draw controls above it.',[52,53])}
 ${aside('Assign palette colors after labeling regions','When generating or painting pixel art, assign material and light-band indices first, then map them to the palette. Never let bilinear blending invent muddy intermediate colors along edges.')}
 ${aside('Inspect held frames for shimmer','Check every sprite edge at rest and in motion for orphan pixels, double-thick corners, and sub-pixel shimmer. A clean sprite must still read clearly against its full room background.')}
 </div></section>
 <div class="actions"><a class="quieter" href="#boards/reedpost/1">See all six Reedpost storyboards ${icon('forward',17)}</a></div>`);
 glass();bindExposure();
}
commands.dye=(b,i)=>{inlet.dye=+i;lookAtDye();say($('#sampleColor').innerText)};
commands.layers=(b,i)=>{pauseExposure();inlet.layer=+i;selectChoice(b.parentNode,+i);glass();say($('#ferrynote').textContent)};
commands.sky=commands.lensSky=(b,i)=>{inlet.light=+i;$$('.sunChoice').forEach(el=>selectChoice(el,+i));glass();say(dyes[+i])};
commands.postal=()=>{pauseExposure();inlet.state=1-inlet.state;glass();tone('felt');say($('#ferrynote').textContent)};
commands.undopost=()=>{pauseExposure();inlet.state=0;glass();say('The letter is back in the boat.')};
commands.mailbox=()=>{
 pauseExposure();
 if(!inlet.state){$('#ferrynote').textContent='The slot is empty. First choose the letter in the boat.'}
 else{inlet.state=inlet.state===2?0:2;glass();if(!inlet.state)$('#postal').focus({preventScroll:true});tone(inlet.state?'light':'wood')}
 say($('#ferrynote').textContent);
};
commands.bankfile=()=>{const a=document.createElement('a');a.href=$('#pixelworld').src;a.download='Reedpost-'+dyes[inlet.light].replaceAll(' ','-')+'.png';a.click()};

/* Sound is a quiet, opt-in colour attached to input. No audio file or timer. */
function tone(kind){
 if(!prefs.sound||document.hidden||!window.AudioContext)return;
 try{
 const ctx=activeAudio||(activeAudio=new AudioContext());
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 const now=ctx.currentTime;
 const [hz,end,length]=({wood:[238,164,.19],felt:[177,118,.125],light:[392,395,.52],paper:[322,202,.14]})[kind]||[280,237,.2];
 for(let i=0;i<2;i++){
  const o=ctx.createOscillator(),a=ctx.createGain();
  o.type='sine';o.frequency.setValueAtTime(hz*(i?1.5:1),now);
  o.frequency.exponentialRampToValueAtTime(end*(i?1.5:1),now+length);
  a.gain.setValueAtTime(.0001,now);a.gain.exponentialRampToValueAtTime(i?.014:.044,now+.014);
  a.gain.exponentialRampToValueAtTime(.0001,now+length);
  o.connect(a);a.connect(ctx.destination);o.start();o.stop(now+length+.02);
  o.onended=()=>{o.disconnect();a.disconnect()};
 }
 }catch{stopAudio()}
}
const kit=PACKET.kit;
const inkAtNight=kit.grid.under_halo_hex;
const triggerNames=['First look','Invitation','Gesture','Picture goal','Contact','Miss','Hold preview','Drag guide','Confirm twice','Success','Locked','Reveal','Unsaved','Help'];
const triggerLessons=[
 'Keep the menu door visible from frame one, and let the player act immediately before any hint appears.',
 'In a chosen lesson, place one steady highlight on the playable object. Remove it on contact.',
 'Trace the gesture once over the real object, then return the board untouched so the player makes the move.',
 'Include at least one shared landmark in both the live board and the small goal picture so players can map them.',
 'Acknowledge contact at the point of touch. Reserve completion for the actual result.',
 'Keep the piece selected after a near miss, and let legal experimental moves show their own result.',
 'A press-and-hold preview is helpful, but always provide a direct tap or keyboard equivalent for the same preview.',
 'Attach the drag guide to the active piece and highlight the target rim clearly outside the finger’s shadow.',
 'For destructive or irreversible actions, require two distinct steps: arm first, then explicitly confirm. Never auto-confirm on a timer.',
 'Settle calmly on a completed puzzle move. For file saves, show a separate explicit confirmation only after the write succeeds.',
 'Highlight the missing prerequisite clearly while keeping the rest of the room interactive and explorable.',
 'Reveal new controls right next to where they are first needed, then keep them in a fixed home.',
 'Show unsaved drafts clearly, and if a save fails, park the unsaved copy with a one-tap Retry control.',
 'Keep the live board untouched while Help is open, and return keyboard focus to the help button on close.'
];
const cueData=i=>{
 const t=kit.triggers[i];
 return {t,m:kit.movements.find(m=>m.id===t.default_movement),a:kit.auras.find(a=>a.id===t.default_aura),ids:t.allowed_icons[0]==='*'?ordered:t.allowed_icons};
};
function rgbOf(hex){return hex.match(/[0-9a-f]{2}/gi).map(h=>parseInt(h,16))}
function testRatio(a,bg=inkAtNight){
 const rgb=rgbOf(bg);
 const light=components=>components.map(c=>c/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
 const mix=rgbOf(a.stroke_hex).map((c,i)=>c*a.stroke_opacity+rgb[i]*(1-a.stroke_opacity));
 return ((light(mix)+.05)/(light(rgb)+.05)).toFixed(1);
}
function luminance(a){
 return `--hue:${a.stroke_hex};--weight:${a.stroke_opacity};--bloom:rgba(${rgbOf(a.halo_hex).join(',')},${a.halo_opacity});--span:${a.halo_radius_pt}px`;
}
let cue;
function cueFace(id,mode,a,m,staticView){
 const n=m.id.split('.')[1],radius=66;
 const accents=({still:'',breathe:'<circle r="53" stroke-width="1"/>',
  nudge:'<path d="M-118 0h53" stroke-dasharray="2 6"/><path d="M-71 -6l7 6-7 6M55-7v-9h10m0 32H55V7"/>',
  press:'<circle r="48"/><circle r="56" opacity=".65"/>',
  hold_ring:repeat(4,i=>`<path d="M3-56A56 56 0 0 1 56-3" transform="rotate(${i*90})" stroke-width="3" opacity="${(i+1)/4}"/>`),
  settle:'<path d="M-51 32v16H51V32" stroke-width="2"/>',
  recoil:'<path d="M-41-41L-33-33M33-33L41-41M41 41L33 33M-33 33L-41 41"/><circle r="53"/>'})[n];
 const rim=repeat(60,i=>`<path d="M0 -79v${i%5?4:8}" stroke-width="${i%5?.65:1.2}" transform="rotate(${i*6})" stroke="${i%5?'#625442':'#b58c5d'}"/>`);
 return `<div class="auraDial ${mode?'motionReady':''} ${staticView?'atRest':''} effect-${n}" style="${luminance(a)};--time:${m.duration_s}s;--times:${m.loop?'infinite':'1'}">
 <svg viewBox="-131 -102 262 204" aria-hidden="true" class="iris" fill="none">
 <circle r="86" stroke="#4d4236" stroke-width=".7"/>${rim}<circle r="${radius}" stroke="#302920"/>
 <path d="M-123 0h26m194 0h26M0-97v5m0 184v5" stroke="#956d41" stroke-width=".8"/>
 <g stroke="currentColor" stroke-linejoin="round" class="witness" stroke-width="1.3">${accents}</g></svg>
 <div class="needle">${mark(id,60)}</div></div>`;
}
function cueStrip(){
 const {t,m,a,ids}=cueData(cue.index),staticView=cue.fixed||still();
 $('#cueImage').innerHTML=cueFace(cue.id,cue.moving,a,m,staticView);
 $('#theTrigger').value=cue.index;
 $('#cueIcon').innerHTML=ids.map(id=>`<option value="${id}" ${id===cue.id?'selected':''}>${esc(cuts[id][0])}</option>`).join('');
 const body=`<div class="eyebrow">${t.id.replaceAll('_',' ')} &nbsp; / &nbsp; ${a.id.slice(5)}</div>
 <h2>${triggerNames[cue.index]}</h2><p>${triggerLessons[cue.index]}</p>
 <div class="annotation"><div class="row"><span class="tiny">${m.id.slice(5).replace('_',' ')}</span><span class="mono">${m.duration_s} s &nbsp; · &nbsp; ${m.loop?'Loop':'Single'}</span></div>
 <p>${esc(m.meaning)}. ${m.amplitude_pt?'The kit specifies '+m.amplitude_pt+' pt of travel.':''}</p></div>
 <div class="annotation"><span class="tiny">With motion reduced</span><p>${esc(m.reduce_motion_equivalent)}.</p></div>`;
 $('#eventNote').innerHTML=body;
 $('#playnote').textContent=staticView?'Static drawing':m.duration_s===0?'At rest':cue.moving?(m.loop?'Playing · one loop':'Playing once'):'At rest';
 $('#startCue').innerHTML=cue.moving?icon('pause')+' Stop':icon('play')+' Play cue';
 $('#startCue').disabled=staticView||!m.duration_s;
 $('#quietCue').setAttribute('aria-pressed',String(staticView));
 $('#quietCue').disabled=still();
 $('#quietCue').textContent=still()?'Still setting active':'Show still form';
 selectChoice($('#triggers'),cue.index);
}
function clearCue(){
 clearTimeout(cue.end);cue.moving=false;
}
function cueTo(i,id=''){
 clearCue();cue.index=i;cue.id=id||cueData(i).ids[0];
 setPath('cues/'+kit.triggers[i].id.slice(5)+'/'+cue.id);
 cueStrip();say(triggerNames[i]+'. '+cue.id+'. '+triggerLessons[i]);
}
function cues(){
 const index=here[1]?Math.max(0,kit.triggers.findIndex(t=>t.id.slice(5)===here[1])):1;
 const ids=cueData(index).ids;
 cue={index,id:ids.includes(here[2])?here[2]:ids[0],moving:false,fixed:false};
 $page.innerHTML=spread('Sound, Motion <em>&amp; Light</em>',
 'When a player touches an object, only that object should answer. Keep motion brief, luminance calibrated, and sound opt-in so the screen stays calm.',
 `<div class="split center">
 <figure><div class="lightBox">
 <div class="row selectors"><label><span class="tiny">Trigger</span><select id="theTrigger">${triggerNames.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
 <label><span class="tiny">Mark</span><select id="cueIcon"></select></label></div>
 <div id="cueImage"></div>
 <div class="cueActions">${button('startCue','Play cue','play','control','id="startCue"')+button('fixCue','Show still form','','control','id="quietCue"')}</div></div>
 ${caption('9.1','Cue motion and luminance','<span id="playnote"></span>')}</figure>
 <div class="info" id="eventNote"></div></div>
 ${section('Fourteen triggers, seven motions','Inspect any trigger below to see its exact duration, stroke luminance, and reduced-motion static equivalent.','Trigger catalog')}
 <div class="triggerSet" id="triggers" role="group" aria-label="Explore every trigger">${kit.triggers.map((t,i)=>button('tune:'+i,`${mark(cueData(i).ids[0],28)}<span>${triggerNames[i]}<small>${t.default_movement.slice(5).replace('_',' ')}</small></span>`,'','encounter')).join('')}</div></section>
 ${section('Six uses of light',`One 24-unit mark on ${inkAtNight}. A settled action and an active one can be equally bright. Let the object show which one took place.`)}
 <div class="swatchLine">${kit.auras.map(a=>`<div><div class="auraPatch" style="${luminance(a)}">${mark('target',49)}</div><h3>${a.id.slice(5)}</h3><code>${a.stroke_hex}<br>${testRatio(a)}∶1</code><p class="fine">${esc(a.meaning)}.</p></div>`).join('')}</div>
 <div class="columns two">${aside('Maintain 3∶1 contrast on active controls','Every interactive control or state cue needs a distinct shape and at least 3∶1 contrast against adjacent colors. Reserve faint low-contrast styles strictly for genuinely disabled items.',[2,53])}
 ${aside('Keep idle screens quiet','An idle screen keeps its resting shape. Only a decision waiting for a person may breathe, one at a time, after a break. Keep a steady mark with Reduce Motion.',[3,16,23,25])}</div></section>
 ${section('Opt-in contact audio','This book starts muted by default. Toggle sound on below to audition three subtle procedural contact tones. Audio reinforces deliberate touches — never use sound to nag an idle player.')}
 <div class="actions sounds">${button('audioSwitch','Sound off','','control','id="soundBook"')}
 ${[['paper','Select'],['wood','Seat'],['light','Light']].map(([s,v])=>button('audition:'+s,v,'play','bare')).join('')}</div>
 <p class="fine" id="listening"></p>
 <div class="columns marginal">${aside('1. Contact tones','Pair each tap with a short, dry physical sound (paper, wood, glass) and an optional light haptic on supported devices. Always keep the visual selection state visible after the sound ends.',[11,12])}
 ${aside('2. Quiet ambient beds','Leave space in the audio mix so water or wind never masks tap feedback. Give ambient audio, music, and sound effects independent volume controls.')}
 ${aside('3. Calm endings','Hold the finished scene quietly and let the player choose when to continue. No auto-advance timers, streak counters, or push notifications demanding a return visit.')}</div></section>`);
 $('#theTrigger').onchange=e=>cueTo(+e.target.value);
 $('#cueIcon').onchange=e=>cueTo(cue.index,e.target.value);
 cueStrip();listenState();
 const changed=()=>{clearCue();cueStrip();listenState()};
 const hidden=()=>{if(document.hidden){changed();stopAudio()}};
 document.addEventListener('bookpref',changed);document.addEventListener('visibilitychange',hidden);
 cleanup=()=>{clearCue();document.removeEventListener('bookpref',changed);document.removeEventListener('visibilitychange',hidden)};
}
function listenState(){
 $('#soundBook').innerHTML=mark('sound',21,!prefs.sound)+(prefs.sound?'Sound on':'Sound off');
 $('#soundBook').setAttribute('aria-pressed',String(prefs.sound));
 $$('.sounds button:not(#soundBook)').forEach(b=>b.disabled=!prefs.sound);
 $('#listening').textContent=prefs.sound?'Choose a sound. Turn this setting off to silence all examples.':'The tones are muted. Contact and outcome stay visible.';
}
commands.startCue=()=>{
 const {m}=cueData(cue.index);
 if(still()||cue.fixed||!m.duration_s)return;
 if(cue.moving)clearCue();
 else{
  cue.moving=true;
  if(!m.loop)cue.end=setTimeout(()=>{clearCue();cueStrip()},m.duration_s*1000+100);
 }
 cueStrip();say($('#playnote').innerText);
};
commands.fixCue=()=>{clearCue();cue.fixed=!cue.fixed;cueStrip()};
commands.tune=(b,i)=>{cueTo(+i);$('#theTrigger').focus({preventScroll:true});$('.lightBox').scrollIntoView({block:'start'})};
commands.audioSwitch=()=>{prefs.sound=!prefs.sound;remember('.sound',prefs.sound);paintPrefs();listenState();say($('#listening').textContent)};
commands.audition=(b,key)=>{tone(key);$('#listening').textContent=activeAudio?'Contact sample · '+b.innerText:'This device has no audio output available.'};
const inletDetails=[
 ['Boat',50,78,'A fold just above the water','The letter has a dark outside edge, two pale flaps and a mark in wax. Take the letter away and the point of the boat must still read as paper.'],
 ['Pier',108,45,'One recognizable receiver','The post stands against the lighter shore. Match the warm cap on its box to the lip of the pier. After the crossing, look for the letter above the slot.'],
 ['Window',140,30,'A light made of steps','Notice where the brightest run stops at the mullion. The frame casts a hard line across the glass. Keep that line in all three palettes.'],
 ['Chimney',154,0,'Smoke has a source','A few steps of roof make a break for the stack. The smoke can thin or vanish. The top edge of the chimney stays in place.'],
 ['Water',79,70,'The reflected moon','Move individual runs of light along the water, a pixel at a time. Keep a still band of shore behind them. Shift the whole painting and you lose the port.']
];
function detailSection(){
 return section('One square at a time','The little plate is the original size. Beside it, a lens enlarges a 40 × 32 detail by a whole number. Change the sky or move the weather by hand. Follow the same edge in both views.','The pixel desk')+
 `<div class="windowStudy"><div class="lensDesk"><div class="viewfinder"><div class="liveInset">
 <div class="negative"><img id="realSize" width="216" height="128" alt="The inlet at one CSS pixel per art pixel"><i></i></div>
 <span class="tiny">216 × 128 &nbsp; / &nbsp; 1×</span></div>
 <div class="liveInset"><canvas width="40" height="32" id="loupe" role="img" aria-label="Enlarged detail"></canvas>
 <span class="tiny" id="loupeScale"></span></div></div>
 <div class="weatherLine">
 <span class="tiny">Weather</span><label><span class="sr">Weather in the lens, 0 to 12 seconds</span><input type="range" id="lensTime" min="0" max="120" step="1" value="0"></label>
 <span id="lensHand" class="mono">0.0 s</span></div>
 ${choice('lensSky',dyes,0,'Light in the lens','sunChoice')}</div>
 <div class="info">${choice('detail',inletDetails.map(r=>r[0]),inlet.detail,'Detail to enlarge')}
 <h3 id="smallEdge"></h3><p id="smallLesson"></p>
 <p class="fine">A passing cloud can leave at any time. The address cannot. This twelve-second study stops when you take the letter. You can examine every frame with still illustrations on.</p>
 <a href="#archive/read/atmosphere" class="trialConnection">Read the atmosphere notes ${icon('out',14)}</a></div></div></section>`;
}
function refreshLens(){
 const [name,x,y,title,note]=inletDetails[inlet.detail],el=$('#loupe');
 const w=el.parentElement.clientWidth;
 const scale=clamp(Math.floor((w-12)/40),1,9);
 const ctx=el.getContext('2d');
 const source=reedpost(inlet.state===2,inlet.pose).bitmap(palettes[inlet.light]);
 el.width=40*scale;el.height=32*scale;
 ctx.imageSmoothingEnabled=false;ctx.drawImage(source,x,y,40,32,0,0,el.width,el.height);
 $('#realSize').src=$('#pixelworld').src;
 const ring=$('.negative i');ring.style.left=x+'px';ring.style.top=y+'px';
 el.setAttribute('aria-label',name+' at '+scale+' times its original scale. '+note);
 $('#loupeScale').textContent='40 × 32   /   '+scale+'×';
 $('#smallEdge').textContent=title;$('#smallLesson').textContent=note;
}
function updateExposure(){
 if(!$('#skyTime'))return;
 const el=$('[data-cmd=weather]'),label=inlet.playing?'Pause':inlet.pose===120?'Play again':'Play weather';
 el.disabled=still()||inlet.layer===2;
 el.setAttribute('aria-pressed',String(!!inlet.playing));
 el.innerHTML=icon(inlet.playing?'pause':'play',16)+(still()?'Still mode':label);
 const date=(inlet.pose/10).toFixed(1);
 for(const selector of ['#skyTime','#lensTime']){
   const range=$(selector);
   range.value=inlet.pose;
   range.setAttribute('aria-valuetext',date+' seconds');
 }
 $('#secondHand').textContent=$('#lensHand').textContent=date+' s';
 refreshLens();
}
function showPose(k){
 inlet.pose=k;
 $('#pixelworld').src=inletURL(inlet.light,inlet.state===2,k);
 updateExposure();
}
function pauseExposure(){
 if(!inlet?.playing)return;
 clearInterval(inlet.playing);inlet.playing=0;updateExposure();
}
function bindExposure(){
 $('#skyTime').oninput=$('#lensTime').oninput=e=>{const k=+e.target.value;pauseExposure();showPose(k)};
 const reset=()=>{pauseExposure();updateExposure()};
 const releaseWidth=watchWidth($('#loupe').parentElement,refreshLens);
 document.addEventListener('bookpref',reset);
 document.addEventListener('visibilitychange',pauseExposure);
 cleanup=()=>{
  clearInterval(inlet.playing);inlet.playing=0;releaseWidth();
  document.removeEventListener('bookpref',reset);
  document.removeEventListener('visibilitychange',pauseExposure);
 };
}
commands.weather=()=>{
 if(inlet.playing)return pauseExposure();
 if(still()||inlet.layer===2)return;
 if(inlet.pose===120)showPose(0);
 inlet.playing=setInterval(()=>{
   const rect=$('#inlet').getBoundingClientRect(),lens=$('#loupe').getBoundingClientRect();
   if(panel.open||document.hidden||still()||rect.top>=innerHeight||lens.bottom<0)return pauseExposure();
   showPose(inlet.pose+1);
   if(inlet.pose>=120)pauseExposure();
 },100);
 updateExposure();
};
commands.detail=(b,i)=>{inlet.detail=+i;selectChoice(b.parentNode,+i);refreshLens();say($('#smallLesson').textContent)};
commands.postGuide=()=>{
 pauseExposure();
 modal('The studio door',`<div class="reading inletHelp">
  <div class="row">${trialProof(3,{done:false})}${icon('forward',16)}${trialProof(3,{done:true})}</div>
  <h3>Across the inlet</h3>
  <p>Select the envelope in the paper boat. The box with the same seal waits on the pier. Choose the box to deliver the letter, or select the envelope again to let go.</p>
  <p>${describeTrial(3,{done:inlet.state===2})} ${inlet.state===1?'The letter is selected.':''} Closing this guide leaves the scene as you found it.</p>
  <div class="actions">${button('close','Return to the inlet','back')}${button('settings','Sound &amp; stillness','settings','bare')}</div>
  </div>`,'drawer');
};

