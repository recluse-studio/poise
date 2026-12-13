/* Shared drawings for the field, its paper plates and the cover.
   Cues belong to the object. Every decision has a persistent end state. */
const stInk='#ecebe6', stMid='#b3b1aa', stSoft='#8e8d8c', stFaint='#52525b', stWell='#18181e';
const stBox=(x,y,w,h,r=10,fill=stWell,c='none',weight=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${c}" stroke-width="${weight}"/>`;
const stRing=(x,y,r,c=stInk,w=2,fill='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
const stTick=(x,y,s=1)=>place(x,y,stRing(0,0,21,stInk,2,stInk)+inkLine('M-10 -1l7 7L10 -7',nightInk,3.6),s);
const brackets=(x,y,d=24,c=stInk,w=3)=>place(x,y,repeat(4,i=>`<g transform="rotate(${90*i})">${inkLine(`M-${d} -${d*.5}V-${d-4}q0 -4 4 -4h${d*.5-4}`,c,w)}</g>`));
const stSpark=(x,y,r=32,c=stMid)=>place(x,y,repeat(8,i=>`<g transform="rotate(${45*i})">${inkLine(`M0 -${r}v-9`,c,2)}</g>`));
const curveArrow=(x,y,a,s,c=stInk)=>place(x,y,`<g transform="rotate(${a})">${inkLine('M-12 -12A17 17 0 1 1 -15 8M-7 -19l-7 9 10 3',c,2.8)}</g>`,s);
function ledgePlate(s){
 const rand=seedRandom(875),end=s.alt?159:192;
 const goalY=end-21,originY=171,lip=186;
 let art=stars(857,720,138,56)+ridges(708,720,166,97,78,'#32323b')+ridges(102,720,199,134,76,'#494950');
 art+=repeat(32,()=>fir(Math.round(rand()*720),Math.round(223+rand()*61),Math.round(23+rand()*49),'#45454d',1.3));
 art+=inkLine('M36 64h40q6 -13 19 -7q11 -18 24 0q12 -3 17 7h18M98 73h37M497 68h33m13 0h15',stFaint);
 const rock=(x,y,w)=>{
   let d=inkLine(`M0 114V5Q0 0 6 0H${w-5}Q${w} 0 ${w} 5v124`,stMid,2);
   return stBox(x,y,w,320-y,1,'#101014')+place(x,y,d+
   inkLine(`M1 8h${w-2}`,stFaint)+repeat(8,i=>inkLine(`M${Math.round(10+rand()*(w-26))} ${Math.round(13+rand()*95)}l-6 11m6 -4l-4 7`,'#47474e',1.2)));
 };
 art+=rock(-3,192,235)+rock(461,end,275)+rock(244,271,199);
 art+=fir(85,191,82,stSoft,2)+fir(34,191,53,stFaint)+fir(684,end-1,96,stMid,1.8);
 art+=haven(600,end-1,.86,s.done);
 if(!s.alt&&!s.done&&!s.miss)art+=softPath(`M${lip} ${originY}Q336 -75 498 ${goalY}`,stMid,3.8);
 if(!s.done)art+=brackets(498,goalY,21,stMid,2.1)+inkDot(498,goalY,3);
 let x=lip,y=originY;
 if(s.flying){
   const f=s.flying.p,low=s.flying.low;
   x+=((low?345:498)-x)*f;y+=((low?250:goalY)-y)*f-4*f*(1-f)*(low?77:123);
 }else if(s.done){x=498;y=goalY}
 if(s.miss&&!s.flying)art+=stRing(345,250,14,stSoft,2)+softPath('M317 249Q234 252 194 210',stMid,2.8)+inkLine('M196 226l-4 -17 16 3',stMid,2.7);
 const level=x<232?192:x<460?271:end;
 art+=`<ellipse cx="${num(x)}" cy="${level-3}" rx="${num(18-Math.min(10,(level-y)/19))}" ry="2.4" fill="${stSoft}"/>`;
 art+=inkDot(x,y,15,stInk)+inkLine(`M${num(x-6)} ${num(y+3)}l6 -7 6 7`,nightInk,2.8);
 if(s.done)art+=stSpark(498,goalY,22);
 return s.alt?`<g transform="translate(720) scale(-1 1)">${art}</g>`:art;
}
function jointPlate(s){
 let art=repeat(12,col=>repeat(5,row=>inkDot(31+60*col,34+62*row,1.45,stFaint)));
 function tube(d,wet=false){
   return inkLine(d,stSoft,26)+inkLine(d,'#101014',21)+(wet?inkLine(d,stInk,7):'');
 }
 const full=s.done;
 art+=plateIcon('pool',86,215,78,stMid,2.4)+plateIcon('sprout',626,86,69,full?stInk:stSoft,2.6);
 art+=tube('M132 215h56q28 0 28 -28v-1q0 -28 28 -28h50',true);
 art+=tube('M360 92v-3q0 -25 25 -25h64q24 0 24 25v14q0 24 24 24h81',full);
 const deg=90*s.turn;
 const bend=`M-51 0h23q28 0 28 -28v-23`;
 art+=stRing(360,158,60,stSoft,2,stWell)+place(360,158,`<g transform="rotate(${deg})">${tube(bend,full||s.turn===3)}</g>`);
 if(!full){
  art+=brackets(360,158,71,stInk,3);
  if(!s.alt)art+=curveArrow(452,218,120,1.04);
 }else art+=stSpark(626,86,46)+stTick(360,262,.88);
 if(s.miss&&s.turn!==3)art+=inkLine('M282 135v-9m-13 13l-6 -7m20 48v9',stInk,2.5);
 return s.alt?`<g transform="translate(0 316) scale(1 -1)">${art.replace(plateIcon('sprout',626,86,69,full?stInk:stSoft,2.6),plateIcon('pool',626,86,65,full?stInk:stSoft,2.6))}</g>`:art;
}
function bearingPlate(s){
 const u=s.bearing*136;
 let art=stars(718,720,156,110)+ridges(902,720,156,130,64,'#46464d');
 art+=inkLine('M0 180H720M0 201H720M0 241H720M0 303H720','#55555f');
 art+=repeat(11,i=>inkLine(`M${308+i*10} 180L${-316+i*135-u*.41} 316`,'#414149'));
 for(let i=-4;i<=4;i++){
  const x=360+u+i*136;
  art+=stBox(x-44,60,88,186,44,'#131318',i?stFaint:stMid,i?1.5:2.2);
  art+=stBox(x-47,132,94,67,0,'#131318')+inkLine(`M${x-44} 130v62h88v-62M${x-36} 191v-70a36 46 0 0 1 72 0v70`,i?stFaint:stMid,1.75);
  if(i===0){
   art+=inkLine(`M${x} 86v20`,stMid,2)+plateIcon('lantern',x,130,48,stInk,2.7);
   art+=s.done?stSpark(x,130,29)+inkDot(x,136,6):inkLine(`M${x-6} 132h12`,stMid,2.2);
  }else art+=inkLine(`M${x-15} 132h30m-15 -15v30`,'#505058');
 }
 art+=stBox(-21,0,55,228,3,nightInk)+stBox(688,0,52,228,3,nightInk);
 art+=inkLine('M20 5v202l-26 17m38 -48h12m656 -171v202l26 17m-38 -48h-12',stSoft,2);
 art+=brackets(360,130,31,stInk,3)+inkDot(360,130,3);
 if(s.bearing&&!s.alt&&!s.miss)art+=place(360,231,inkLine(s.bearing>0?'M-28 0h56l-12 -12m12 12l-12 12':'M28 0h-56l12 -12m-12 12l12 12',stMid,3));
 if(s.miss)art+=plateIcon('x',360,231,32,stInk,3);
 if(s.done)art+=stTick(360,234,.86);
 return art;
}
function routePlate(s){
 const town=s.alt?2:0,pts=[[394,74],[394,159],[394,246]];
 let art=repeat(9,i=>repeat(5,j=>inkDot(40+78*i+39*(j%2),42+59*j,2.1,stFaint)));
 art+=repeat(7,i=>fir(52+i*28,112+(i%2)*43,40+i*3,stFaint));
 art+=ridges(66,202,262,58,47,stFaint)+inkLine('M470 -7Q440 54 507 99T499 216Q464 260 498 321M496 -7Q471 52 538 89T522 222Q500 250 525 321',stSoft,2,'stroke-dasharray="9 8"');
 art+=haven(594,pts[town][1]+28,.76,s.done)+plateIcon('oldtree',663,173,62,stSoft,1.8);
 art+=place(486,pts[town][1],repeat(8,i=>inkLine(`M${-24+i*6} -10v20`,stMid,3.6)));
 art+=softPath(`M123 167H241M394 ${pts[town][1]}h145`,stMid,2.8);
 pts.forEach(([x,y],i)=>{
   const chosen=s.pick===i;
   art+=softPath(`M241 159L${x} ${y}`,chosen?stInk:stSoft,chosen?4:2);
   art+=stRing(x,y,22,chosen?stInk:stSoft,2,stWell);
   if(i===1)art+=plateIcon('stone',x,y,32,stMid,2);
   if(chosen&&!s.done)art+=brackets(x,y,32);
   if(chosen&&s.miss)art+=plateIcon('x',x,y,34,stInk,3);
 });
 const [x,y]=s.done?pts[town]:[241,159];
 art+=inkDot(x,y,16)+inkLine(`M${x-6} ${y-5}l9 5 -9 5`,nightInk,3);
 if(s.done)art+=stSpark(x,y,30);
 return art;
}
function beatPlate(s){
 const x=94+532*s.position/8;
 const goal=94+532*(s.alt?3:5)/8;
 let art=inkLine('M50 153H670M50 166H670',stFaint,2);
 art+=repeat(9,i=>{
   const nx=94+i*66.5;
   return stRing(nx,160,6,stSoft,2,stWell)+inkLine(`M${nx} 110v17M${nx} 196v17`,stFaint,2.6);
 });
 art+=stRing(goal,160,31,stMid,3)+stRing(goal,160,24,stMid,2);
 art+=inkLine(`M${goal-10} 81l10 11 10 -11M${goal-10} 238l10 -11 10 11`,stInk,3);
 if(!s.started&&!s.done&&!s.miss&&!s.alt)art+=softPath(`M${x+22} 99H${goal-27}`,stMid,2.8);
 art+=inkDot(x,160,16)+inkLine(`M${num(x-3)} 154l7 6 -7 6`,nightInk,2.8);
 if(s.done)art+=stSpark(goal,160,45)+stTick(goal,55,.75);
 if(s.miss)art+=plateIcon('x',x,58,30,stInk,3);
 return art;
}
function pipRow(x,y,n,c,step=14,r=4.7){
 return repeat(n,i=>inkDot(x+(i-(n-1)/2)*step,y,r,c));
}
function ledgerPlate(s){
 const vals=s.alt?[3,2,2]:[1,3,2];
 const total=vals.slice(0,s.n).reduce((a,b)=>a+b,0);
 let art=stBox(92,21,334,274,14,'#121217');
 for(let j=0;j<3;j++){
  const y=76+j*82;
  art+=stBox(111,y-34,144,67,8,j<s.n?'#26262d':'#19191f');
  art+=stBox(264,y-34,144,67,8,'#19191f');
  art+=pipRow(183,y,vals[j],j<s.n?stInk:stMid,21,7.4);
  art+=inkLine(`M292 ${y-6}h${72-j*10}M292 ${y+6}h${48+j*12}`,stFaint,4.2);
 }
 art+=stBox(109,40,148,71+82*(s.n-1),9,'none',stInk,2.8);
 art+=stBox(249,102+82*(s.n-1),16,16,3,stInk);
 art+=softPath('M432 158h81',stMid,3)+inkLine('M498 146l15 12 -15 12',stMid,2.6);
 art+=stBox(528,103,144,111,14,s.done?stInk:'#232328');
 art+=pipRow(600,158,total,s.done?nightInk:stInk,16,5.8);
 if(!s.done&&!s.alt){
   art+=inkLine('M59 124v68m-12 -56l12 -12 12 12m-24 43l12 12 12 -12',stMid,2.8);
   art+=plateIcon('plus',600,72,32,stMid,2.5);
 }
 if(s.done)art+=stTick(600,253,.82);
 if(s.miss)art+=inkLine(`M109 ${68+82*s.n}h-20v23h20`,stInk,3)+plateIcon('x',600,253,34,stInk,3);
 return art;
}
function cutPlate(s){
 const random=seedRandom(s.alt?5:17);
 const from=80+70*s.left,to=640-70*s.right;
 let art=inkLine('M80 136h560M80 238H640',stFaint,2);
 art+=repeat(33,i=>inkLine(`M${80+17.5*i} 238v${i%4?6:13}`,i%4?stFaint:stMid,2));
 art+=repeat(113,i=>{
   const x=80+5*i;
   const h=4+Math.pow(Math.sin(.089*i),2)*16+random()*52*(Math.sin(.21*i)+1.28)*.44;
   const live=x>=from&&x<=to;
   return inkLine(`M${x} ${136-h}v${h*2}`,live?stInk:s.done?'#383840':stSoft,3);
 });
 art+=inkLine(`M${from+11} 48H${to-11}M${from+11} 222H${to-11}`,stSoft,2);
 for(const x of [from,to]){
   art+=stBox(x-6,43,12,184,6,stInk)+stBox(x-17,103,34,61,8,stInk);
   art+=inkLine(`M${x-4} 122v23m8 -23v23`,nightInk,2.5);
 }
 if(s.done)art+=stTick(360,278,.83);
 else if(s.miss)art+=plateIcon('x',360,278,33,stInk,3);
 else art+=softPath(`M${from} 278H${to}`,stMid,3)+inkLine(`M${from} 268v20m${to-from} -20v20`,stMid,2);
 return art;
}
function filePlate(s){
 let art='';
 const file=(x,y,picked=false,ghost=false)=>{
  const c=ghost?stSoft:picked?stInk:stMid;
  return place(x,y,inkLine('M-20 -28H6L20 -14V28H-20ZM6 -28v15h14',c,2.5,ghost?'stroke-dasharray="4 5"':'')+
   (picked?pipRow(0,5,3,c,8,2.6):inkLine('M-11 -4h22M-11 5h13M-11 14h20',stSoft,2)));
 };
 for(const x of [74,438]){
  art+=place(x,81,`<path d="M0 9Q0 0 10 0H62l20 18H196q12 0 12 12V149q0 10 -10 10H10q-10 0 -10 -10Z" fill="#1d1d23" stroke="#84848a" stroke-width="2"/>`);
 }
 art+=file(121,169)+file(486,169);
 if(!s.done||s.copy)art+=file(196,169,true)+brackets(196,169,38,stInk,2.7);
 art+=file(562,169,true,!s.done);
 if(!s.done){
  art+=inkLine('M304 165h110m-17 -17l17 17 -17 17',stInk,3);
  art+=s.copy?plateIcon('copy',360,113,46,stInk,2.5):plateIcon('forward',360,113,43,stInk,2.5);
 }else art+=stTick(360,166);
 return s.alt?`<g transform="translate(720) scale(-1 1)">${art}</g>`:art;
}
const livePlates={leap:ledgePlate,circuit:jointPlate,look:bearingPlate,route:routePlate,beat:beatPlate,sheet:ledgerPlate,trim:cutPlate,move:filePlate};
function studyDrawing(key,s,mini=false){
 const art=livePlates[key](s);
 return contourSVG(art,720,316,mini?'class="studyMini"':'class="studyFull"');
}
