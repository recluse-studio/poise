/* Cover illustration: a belt-driven lantern dynamo drawn as a dark-ground
   Recluse print-shop architectural engraving. */
function engineSVG(){
 const ivory='#f2e5cb',mid='#bda887',dim='#6d5f4a',dark='#171614',ink='#0d0d0d',brass='#e39d52',crimson='#c84b3a';
 const path=(d,c=ivory,w=1.2,f='none',attr='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" ${attr}/>`;
 const circ=(x,y,r,c=ivory,w=1.2,f='none',args='')=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${w}" fill="${f}" ${args}/>`;
 const rect=(x,y,w,h,c=ivory,sw=1.2,f='none',attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${c}" stroke-width="${sw}" fill="${f}" ${attr}/>`;
 const g=(x,y,body,attr='')=>`<g transform="translate(${x} ${y})" ${attr}>${body}</g>`;
 const rot=(deg,body)=>`<g transform="rotate(${deg})">${body}</g>`;
 const ray=(deg,r1,len,c=mid,w=1)=>rot(deg,path(`M0 -${r1}v-${len}`,c,w));
 const rivet=(x,y,r=3.2)=>g(x,y,circ(0,0,r+1.6,dim,.9,ink)+circ(0,0,r,ivory,1,dark)+path(`M-${r*.7} 0h${r*1.4}`,brass,1.1));

 function gearWheel(r,spokes,main){
  const hub=r*.22, rimIn=r-14;
  let out=circ(0,0,r,ivory,2,ink)+circ(0,0,r-5,brass,1.2,dark)+circ(0,0,rimIn,mid,1.5,ink);
  // Machined rim ticks
  out+=repeat(main?72:36,i=>ray(i*(main?5:10),r-4,4,i%3?dim:ivory,i%3?.65:1.1));
  // Architectural tapered spokes with web ribs
  out+=repeat(spokes,i=>rot(i*360/spokes,
   path(`M-${hub*.42} -${hub*.85}L-${main?7:5} -${rimIn-2}H${main?7:5}L${hub*.42} -${hub*.85}Z`,mid,1.3,'url(#iron)')+
   path(`M0 -${hub}V-${rimIn-4}`,ivory,.85)+
   (main?rivet(0,-rimIn+8,2.6):'')));
  // Center hub & brass collar
  out+=circ(0,0,hub+6,ivory,1.4,ink)+circ(0,0,hub,brass,1.8,'url(#iron)')+circ(0,0,hub*.52,mid,1.2,dark)+rivet(0,0,main?6:3.5);
  // Crank handle on large wheel, brass index arrow on both
  if(main){
   out+=rot(-42,g(0,-rimIn+12,
    circ(0,0,15,ivory,1.4,dark)+circ(0,0,10,brass,1.2,'url(#iron)')+
    path('M-5 -6L-28 2Q-36 12 -22 18L4 9Z',ivory,1.3,'url(#hatch)')+
    circ(-24,9,9,ivory,1.5,dark)+circ(-24,9,4.5,brass,1.1,ink)));
   out+=rot(20,path(`M-6 -${r-2}l6 12 6-12Z`,brass,1,brass));
  }else{
   out+=rot(20,path(`M-4 -${r-2}l4 9 4-9Z`,ivory,1,brass));
  }
  return out;
 }

 function wheelAssembly(x,y,r,spokes,main){
  return g(x,y,
   circ(6,4,r+2,dim,1.2,ink,'opacity=".6"')+
   `<g class="rotor ${main?'largeWheel':'smallWheel'}">${gearWheel(r,spokes,main)}</g>`+
   path(`M-${r} 0a${r} ${r} 0 0 1 ${r} -${r}`,ivory,1.8));
 }

 // Drafting reticle & border frame
 const blueprint=`<g stroke-linecap="round" opacity=".52">
  ${rect(18,-42,678,592,dim,1,'none','stroke-dasharray="2 6"')}
  ${path('M18 307H696 M239 -24V534 M518 -34V534 M56 462H664',dim,.85,'none','stroke-dasharray="10 6 2 6"')}
  ${circ(239,307,164,dim,.8,'none','stroke-dasharray="3 6"')}
  ${circ(239,307,186,dim,.6,'none','stroke-dasharray="1 7"')}
  ${circ(518,86,104,dim,.8,'none','stroke-dasharray="3 6"')}
  ${g(239,307,repeat(37,i=>ray(-90+i*5,164,i%3?6:12,i%3?dim:mid,i%3?.7:1.2)))}
  ${path('M34 -26h18m-18 0v18 M680 -26h-18m18 0v18 M34 534h18m-18 0v-18 M680 534h-18m18 0v-18',mid,1.1)}
 </g>`;

 // Cast-iron plinth & twin A-frame bearing standards
 const plinth=
  rect(58,462,598,14,ivory,1.4,'url(#iron)')+
  rect(68,476,578,24,mid,1.3,'url(#hatch)')+
  rect(50,500,614,12,ivory,1.4,dark)+
  [92,154,239,356,472,518,622].map(x=>rivet(x,488,3.2)).join('')+
  g(356,488,rect(-66,-9,132,18,brass,1.1,ink)+rivet(-58,0,1.8)+rivet(58,0,1.8)+
   `<text text-anchor="middle" y="3.5" fill="${ivory}" font-size="12" letter-spacing="1.1" font-family="Bodoni,serif">RECLUSE STUDIO</text>`);

 const standard=(x,span)=>g(x,307,
  path(`M-${span} 155L-22 0A22 22 0 0 1 22 0L${span} 155Z`,ivory,1.5,'url(#hatch)')+
  path(`M-${span-14} 155L-11 22H11L${span-14} 155Z`,mid,1.1,ink)+
  rect(-span-8,145,(span+8)*2,11,ivory,1.3,'url(#iron)'));

 // Dynamo housing & brass conduit to the lamp
 const dynamo=
  rect(488,220,60,90,mid,1.4,'url(#iron)')+
  rect(478,210,80,14,ivory,1.4,'url(#iron)')+
  rect(484,196,68,14,brass,1.3,dark)+
  repeat(4,i=>path(`M494 ${232+i*14}h48`,dim,1.2))+
  path('M300 412C340 400 364 432 414 432S462 406 492 424',mid,4.5)+
  path('M300 412C340 400 364 432 414 432S462 406 492 424',ink,1.6);

 // Glass lantern dome & warm filament
 const bulbPath='M-28 4C-26 -42 -84 -58 -82 -124C-80 -224 80 -224 82 -124C84 -58 26 -42 28 4Z';
 const lantern=g(518,196,
  `<g class="lightRays">${repeat(48,i=>g(0,-116,ray(i*7.5,96,i%4?10:28,i%4?dim:brass,i%4?.75:1.25)))}</g>`+
  path(bulbPath,ivory,2,'url(#glass)')+
  path('M-64 -116C-64 -162 -38 -182 -18 -186',ivory,1.6,'none','opacity=".85"')+
  path('M-18 4L-12 -52L-24 -116M18 4L12 -52L24 -116M0 4V-82',mid,1.8)+
  path('M-26 -44h52M-16 -78h32',dim,1)+
  `<g class="filament">${circ(0,-116,154,'none',0,'url(#radiance)')}${circ(0,-116,74,'none',0,'url(#heart)')}`+
  path('M-24 -116C-22 -140 -10 -140 -8 -110S4 -142 8 -110S22 -140 24 -116','#ffe4a3',3.4)+
  path('M-24 -116C-22 -140 -10 -140 -8 -110S4 -142 8 -110S22 -140 24 -116','#fff8df',1.4)+
  `</g>`+
  rect(-32,-4,64,12,brass,1.4,'url(#iron)'));

 // Taut belt vs dropped slack belt on bench
 const belt=path('M279 169L531 253A58 58 0 0 1 531 365L279 443A143 143 0 1 1 279 169',ink,9)+
  path('M279 169L531 253A58 58 0 0 1 531 365L279 443A143 143 0 1 1 279 169',brass,4.5)+
  path('M279 169L531 253M279 443L531 365',ivory,1.1,'none','stroke-dasharray="7 5"');
 const slack='M200 526C148 518 172 496 248 500C362 504 358 534 452 528C508 525 512 502 438 500C356 498 294 538 200 526Z';
 const loose=path(slack,ink,10)+path(slack,brass,5.5)+path(slack,dark,2.2)+path(slack,ivory,1,'none','stroke-dasharray="5 4"');

 const badge=(x,y,t,leader)=>path(leader,brass,1.1)+g(x,y,circ(0,0,14,brass,1.4,ink)+`<text y="4.5" font-family="Bodoni,serif" font-size="13.5" fill="${ivory}" text-anchor="middle" font-style="italic">${t}</text>`);

 return `<svg viewBox="0 -55 714 618" xmlns="${ns}" role="img" aria-label="Interactive belt-driven dynamo lamp: large handwheel a, removable drive belt b, and lantern c." stroke-linejoin="round" stroke-linecap="round">
 <defs>
 <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#1b1916"/><path d="M0 6L6 0" stroke="#7d6e57" stroke-width=".6"/></pattern>
 <linearGradient id="iron"><stop stop-color="#483f31"/><stop offset=".26" stop-color="#a8977a"/><stop offset=".42" stop-color="#554b3a"/><stop offset=".75" stop-color="#1d1b17"/><stop offset="1" stop-color="#3c3429"/></linearGradient>
 <radialGradient id="glass"><stop stop-color="#171614"/><stop offset=".74" stop-color="#23201b"/><stop offset=".95" stop-color="#362e23"/><stop offset="1" stop-color="#1a1815"/></radialGradient>
 <radialGradient id="radiance"><stop stop-color="#ffb155" stop-opacity=".68"/><stop offset=".45" stop-color="#f0892b" stop-opacity=".2"/><stop offset="1" stop-color="#f0892b" stop-opacity="0"/></radialGradient>
 <radialGradient id="heart"><stop stop-color="#ffe093" stop-opacity=".85"/><stop offset="1" stop-color="#f28417" stop-opacity="0"/></radialGradient>
 </defs>
 ${blueprint}${plinth}${standard(239,66)}${standard(509,46)}${dynamo}${lantern}
 <g class="taut">${belt}</g><g class="loose">${loose}</g>
 ${wheelAssembly(239,307,143,8,true)}${wheelAssembly(509,308,58,6,false)}
 ${badge(65,115,'a','M65 115H110L162 186')}
 <g class="taut">${badge(361,90,'b','M361 90V170L387 202')}${circ(387,202,2.6,crimson,1,crimson)}</g>
 <g class="loose">${badge(110,524,'b','M110 524H143L172 511')}${circ(172,511,2.6,crimson,1,crimson)}</g>
 ${badge(654,181,'c','M654 181H622L581 139')}
 ${circ(162,186,2.6,brass,1,brass)}${circ(581,139,2.6,brass,1,brass)}
 </svg>`;
}
function cover(){
 mechanism={connected:true,lit:true,large:0,small:0};
 $page.innerHTML=`<article class="frontCover">${frontispiece()}<div class="wrap cover"><div class="titleblock">
 <div class="eyebrow">A mechanical study</div>
 <h2>Follow the <em>belt</em></h2>
 <p>Lift the belt and turn the large wheel. The small one stays where you left it. When you fit the belt again, you can trace the motion all the way to the light.</p>
 <div class="coverActions"><a href="#work" class="primary">Application studies ${icon('forward',22)}</a>
 <a href="#climate">Calm environments</a><a href="#atlas">Icon atlas</a>
 <a href="#hand">Motor skills</a><a href="#boards">Game and app studies</a></div>
 </div>
 <figure class="engine">
 <div class="engraving" role="group" aria-label="Interactive diagram: large handwheel, removable belt, small pulley, and lamp" aria-describedby="driveState">
 ${engineSVG()}
 <button data-cmd="crank:large" class="shaft crank" aria-label="Turn the large wheel" title="Turn the large wheel"></button>
 <button data-cmd="crank:small" class="shaft pulley" aria-label="Turn the small pulley" title="Turn the small pulley"></button>
 <button data-cmd="belt" class="shaft strap" aria-label="Remove the belt" title="Remove the belt"></button></div>
 <figcaption><span class="fig">Interactive Demo</span><span>Cause and effect without text: turn wheel <i>a</i>, lift belt <i>b</i>, and watch lamp <i>c</i></span>
 <button class="bare" data-cmd="crank:large">${icon('turn',16)} Turn wheel</button>
 <button class="bare" data-cmd="belt" id="unhook">Remove belt</button></figcaption>
 <span id="driveState" class="sr">The belt connects both wheels. Turning the large wheel lights the lamp.</span>
 </figure></div></article>`;
}
let mechanism;
function showDrive(message){
 const el=$('.engraving'),m=mechanism;
 el.classList.toggle('unbelted',!m.connected);
 el.classList.toggle('dark',!m.lit);
 el.style.setProperty('--big',m.large+'deg');
 el.style.setProperty('--small',m.small+'deg');
 const strap=$('.strap'),label=m.connected?'Remove the belt':'Refit the belt';
 strap.title=label;strap.setAttribute('aria-label',label);
 $('#unhook').textContent=m.connected?'Remove belt':'Fit belt';
 $('#driveState').textContent=message;
 $('.engraving>svg').setAttribute('aria-label',message);
 say(message);
}
commands.belt=()=>{
 mechanism.connected=!mechanism.connected;
 mechanism.lit=false;
 showDrive(mechanism.connected?'Belt fitted. Turn either wheel to light the lamp.':'Belt removed. The wheels are disconnected and the lamp is dark.');
 tone('felt');
};
commands.crank=(b,which)=>{
 const m=mechanism,small=which==='small';
 if(small||m.connected)m.small+=small?90:90*143/58;
 if(!small||m.connected)m.large+=small?90*58/143:90;
 m.lit=m.connected||small;
 showDrive(m.connected?'Both wheels turned together and lit the lamp.':small?
  'The small pulley turned directly and lit the lamp while the large wheel stayed still.':
  'Only the large wheel turned. Because the belt is off, the lamp stays dark.');
 if(m.lit&&!still())$('.filament').animate?.([{opacity:.45},{opacity:1}],{duration:360,easing:'ease-out'});
 tone(m.lit?'light':'wood');
};

