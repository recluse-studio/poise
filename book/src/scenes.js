/* Drawing desk. Frame numbers change the object positions, never the pen seed.
   Each call returns SVG path data so a plate can leave the book on its own. */
const penciled = new Map();
// The last few decimal places of a calculated curve vary by engine.
// Keep six places on the study plates. The 29 core marks use their own paths.
function plateCoordinates(path){
 return path.replace(/-?\d+\.\d+(?:e[+-]?\d+)?/gi,n=>String(Number(Number(n).toFixed(6))));
}
function desk(seed=31,tones){
  let id=seed;
  const gen=rough.generator(), r=seedRandom(seed);
  const [ink,paper,wash,chalk,red,sea,pale,lead]=tones||['#252622','#eaddc4','#c9b89d','#fbefd4','#a1401f','#32655f','#847860','#534d43'];
  function stroke(method,args,c=ink,w=1.6,fill='',style='solid',extra={}){
    const opts={seed:++id,stroke:c,strokeWidth:w,roughness:.44,bowing:.42,fill:fill||undefined,
      fillStyle:style,hachureAngle:-39,hachureGap:5,fillWeight:.72,disableMultiStroke:w<1.25,disableMultiStrokeFill:true,
      preserveVertices:true,fixedDecimalPlaceDigits:1,...extra};
    return gen.toPaths(gen[method](...args,opts)).map(obj=>`<path d="${plateCoordinates(obj.d)}" stroke="${obj.stroke||'none'}" stroke-width="${obj.strokeWidth||0}" fill="${obj.fill||'none'}"/>`).join('');
  }
  const line=(x,y,X,Y,c=ink,w=1.4)=>stroke('line',[x,y,X,Y],c,w);
  const d=(p,c=ink,w=1.6,f='',s='solid',o)=>stroke('path',[p],c,w,f,s,o);
  const box=(x,y,W,H,c=ink,w=1.5,f='',s='solid',o)=>stroke('rectangle',[x,y,W,H],c,w,f,s,o);
  const ellipse=(x,y,rx,ry,c=ink,w=1.5,f='',s='solid',o)=>stroke('ellipse',[x,y,2*rx,2*ry],c,w,f,s,o);
  const circle=(x,y,R,c,w,f,s,o)=>ellipse(x,y,R,R,c,w,f,s,o);
  const solid=(p,f=ink,c='none',w=0,extra='')=>`<path d="${p}" fill="${f}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
  const poly=(pts,c=ink,w=1.5,f='',s='solid',o)=>stroke('polygon',[pts],c,w,f,s,o);
  const g=(x,y,draw,scale=1,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">${draw}</g>`;
  const hatch=(p,c=lead,alpha=1,gap=5)=>`<g opacity="${alpha}">${d(p,'none',.1,c,'hachure',{hachureGap:gap})}</g>`;
  const paleLayer=(a,k=.5)=>`<g opacity="${k}">${a}</g>`;
  const halo=(x,y,R=25,c=red,n=11)=>repeat(n,i=>{
   const a=2*i*Math.PI/n;const cs=Math.cos(a),sn=Math.sin(a),to=R+4+(i%3?4:10);
   return line(x+R*cs,y+R*sn,x+to*cs,y+to*sn,c,i%3?1.35:2.3);
  });
  const dotted=(p,c=red,w=2.7)=>solid(p,'none',c,w,'stroke-dasharray="3 8"');
  const arrow=(x,y,a=0,c=red)=>g(x,y,d('M-14 -8L0 0 -14 8',c,3),1,a);
  const shade=(x,y,rx,ry)=>ellipse(x,y,rx,ry,'none',0,lead,'hachure',{hachureGap:3,fillWeight:.85});
  const pin=(x,y,c=ink)=>circle(x,y,4,c,1.3,paper)+line(x-2,y+2,x+2,y-2,c,1);
  const windowPane=(x,y,w,h)=>g(x,y,box(0,0,w,h,lead,1.2,wash)+box(5,5,w-10,h-10,lead,1.2,pale,'hachure')+
    line(w/2,4,w/2,h-4,lead,3)+line(4,h/2,w-4,h/2,lead,3)+line(-8,h+4,w+7,h+4,ink,3));
  const hand=(x,y,s=.81,angle=-20)=>g(x,y,
   d('M-3 84Q-18 68 -28 48T-19 33L-8 45V8Q-5 -5 3 0Q8 2 8 8L9 32Q11 22 21 27L26 32Q35 28 40 37Q50 34 54 44Q61 55 49 80L45 92L0 95Z',red,2.3,chalk)+
   d('M9 29v17M25 32l1 15M40 37l-1 12M-8 44q14 7 16 21M0 85l48 1M-4 92l53 2 1 18-55 0Z',red,1.65)+
   line(-6,107,49,107,red,2.6),s,angle);
  const lamp=(x,y,lit=true,s=1)=>g(x,y,
   (lit?halo(0,-18,33,red,18):'')+
   d('M-12 7C-13 -6 -27 -6 -27 -24C-27 -60 27 -60 27 -24C27 -6 13 -6 12 7Z',ink,2,lit&&tones?red:lit?chalk:paper)+
   d('M-7 5L-12 -26 -6 -20 0 -30 6 -20 12 -26 7 5',lit&&tones?paper:lit?red:ink,lit?2.9:1.25)+
   d('M-20 -24Q-20 -39 -6 -42M-12 6h24v13h-24ZM-12 10h24m-24 4h24',ink,1.8)+box(-19,20,38,9,ink,1.5,wash)+
   line(-25,31,25,31,ink,3),s);
  const bird=(x,y,s=1)=>g(x,y,d('M-18 -4Q-7 -6 0 1Q7 -6 15 -7',lead,1.2),s);
  const figure=(x,y,s=1,clr=ink)=>g(x,y,shade(1,1,24,5)+d('M-8 -16L-10 -3 -18 -1M7 -16L9 -3 16 0',ink,3.5)+
   d('M-9 -55Q-18 -43 -18 -26L-23 -12Q3 -7 19 -15L13 -43L7 -53Z',ink,2,wash)+
   hatch('M-10 -52L-22 -12 4 -12 -4 -36Z')+
   d('M-12 -54L-20 -61Q-16 -85 1 -84Q13 -84 17 -65L14 -51L3 -48Z',ink,2.1,lead)+
   d('M3 -73Q18 -76 15 -54L5 -55Z',ink,1.5,ink)+
   circle(10,-66,1.5,chalk,1,chalk)+d('M-16 -50L13 -49 17 -43 -9 -44 -25 -33 -23 -44Z',clr,1.6,clr)+
   d('M-9 -40Q-14 -35 -4 -30L11 -33M7 -39L16 -31 27 -33',ink,2.1),s);
  const seal=(x,y,s=1)=>g(x,y,d('M-10 -1Q-11 -7 -5 -9Q0 -12 6 -9Q11 -7 10 0Q12 6 6 9Q-1 12 -5 9Q-12 8 -10 -1Z',red,.95,red)+
   solid('M-1 7V4Q-8 3 -7 -4Q-3 -4 -1 0Q-3 -5 0 -8Q3 -5 1 0Q3 -4 7 -4Q8 3 1 4V7Z',chalk),s);
  const letter=(x,y,s=1,a=0)=>g(x,y,box(-37,-23,74,46,ink,2,chalk)+d('M-37 -23L0 4 37 -23M-37 23L-9 -2M37 23L9 -2',ink,1.6)+seal(0,2),s,a);
  const signal=(id,x,y,size=26)=>g(x,y,`<g color="${ink}">${cut(markFor(id))}</g>`,size/24);
  const bubble=(x,y,draw,rx=55,ry=39)=>g(x,y,
    ellipse(0,0,rx,ry,ink,1.45,chalk)+circle(-rx*.61,ry+3,4,ink,1.15,chalk)+circle(-rx*.78,ry+14,2.3,ink,1,chalk)+draw);
  const frame=(body,alt='',view='0 0 640 400')=>`<svg xmlns="${ns}" viewBox="${view}" role="img" aria-label="${esc(alt)}" stroke-linecap="round" stroke-linejoin="round" style="background:${paper}" class="drawing"><title>${esc(alt)}</title><rect x="${view.split(' ')[0]}" y="${view.split(' ')[1]}" width="${view.split(' ')[2]}" height="${view.split(' ')[3]}" fill="${paper}"/>${body}</svg>`;
  return {r,ink,paper,wash,chalk,red,sea,lead,pale,d,solid,g,hatch,line,box,ellipse,circle,poly,paleLayer,halo,hand,dotted,arrow,shade,pin,windowPane,lamp,bird,figure,seal,letter,signal,bubble,frame};
}
function workroom(t,beetle=false){
 const {ink,paper,lead,chalk,pale,red,wash,d,box,line,g,circle,ellipse,hatch,windowPane,shade,pin,paleLayer}=t;
 const wall=windowPane(55,16,134,104)+d('M0 146H210L347 102L640 137M227 0V145M268 149V17h128v96M267 44h130M267 84h130',lead,1.2)+
   repeat(10,i=>g(280+i%5*25,32+Math.floor(i/5)*40,box(-7,-7,14,14,pale,.94)+circle(0,0,4,lead,1)))+
   d('M423 0v138M436 0v137M467 120h150v13H467ZM495 131v15m99-15v15',ink,1.4)+
   hatch('M0 128L172 160H0ZM466 133H640V153L470 147Z');
 const owl=g(535,89,shade(3,26,40,6)+
   d('M-29 -50l16 10Q3 -48 15 -41L30 -50 25 -21Q40 14 12 30H-11Q-40 20 -26 -20Z',ink,2,wash)+
   hatch('M-28 -46Q-7 -28 -5 18L-16 27Q-36 2 -23 -23Z')+
   ellipse(-10,-20,12,13,ink,1.3,chalk)+ellipse(11,-20,12,13,ink,1.3,chalk)+
   circle(-13,-17,5,ink,2,ink)+circle(9,-17,5,ink,2,ink)+
   d('M-4 -9L0 1 5 -9ZM-12 32l3-6 3 6 2-6m8 6 3-6 3 6 2-6M-7 10l4 4 4-4 4 4 4-4',ink,1.4));
 const bug=g(585,77,ellipse(0,5,28,24,ink,1.8,wash)+circle(0,-18,15,ink,1.8,ink)+d('M-2 -6V27M-23 1L-35 -8 -45 4M-24 14L-44 16 -48 29M23 1L35 -8 45 4M24 14L44 16 48 29M-8 -30L-17 -47 -27 -49M8 -30L18 -47 29 -49',ink,2)+circle(-6,-19,2.5,chalk,1,chalk)+circle(6,-19,2.5,chalk,1,chalk),.72);
 return paleLayer(wall,.67)+(beetle?bug:owl)+d('M82 182L518 173 628 328 603 357 34 357 18 331Z',ink,2,wash)+
   d('M82 182L518 173 628 328 18 331Z',ink,2,paper)+
   hatch('M18 331L628 328 603 357 34 357Z')+d('M49 358v43h53v-43M540 357v43h48v-43M36 342H606',ink,1.55)+
   pin(56,345)+pin(586,344)+repeat(5,i=>line(80+i*83,182,36+i*115,326,pale,.78));
}
function pegScene(t,k){
 const {ink,paper,lead,chalk,pale,red,wash,d,line,g,circle,ellipse,hatch,shade,pin,hand,halo,dotted,arrow,paleLayer,bubble}=t;
 const fern=(x,y,s=1)=>g(x,y,d('M0 0Q-55 -89 -9 -153M-5 -12Q2 -91 38 -104M3 -12Q42 -74 70 -73',lead,1.5)+
   repeat(6,i=>g(-17-i*1.5,-117+i*17,d('M0 0Q-21 -1 -37 -25Q-4 -23 0 0M0 0Q5 -19 31 -30Q23 -6 0 0',lead,1.22,wash),.58+i*.05)),s);
 const bg=d('M0 168H640M0 157H640M59 153V24L102 -4M173 162V45L250 0M321 151V-8M474 157V40L407 -8M605 161V21L567 -3M0 58H640',lead,1.35)+
   fern(72,191,1.28)+fern(575,162)+fern(499,163,.67)+hatch('M0 155h640v36H0Z');
 const peg=(x,y,up,s=1,c=ink)=>g(x,y,shade(0,0,36,13)+ellipse(0,-2,33,12,c,1.9,lead)+ellipse(0,-2,24,8,c,1.1,ink)+
 (up?d('M-21 -5Q-14 -20 -12 -43Q-26 -52 -17 -70Q0 -82 17 -70Q26 -52 12 -43Q14 -20 21 -5Q0 5-21 -5Z',c,2.2,wash)+
 hatch('M0 0L0 -43Q22 -58 9 -70L19 -66L12 -41L20 -6Z',c,.85,3)+
 ellipse(0,-45,17,4,c,1.6,paper)+ellipse(0,-63,20,12,c,1.6)+d('M-13 -63Q-11 -68 -5 -69M-9 -31L-11 -17',chalk,3):''),s);
 const solved=k===4;
 const wood=d('M30 184L535 151 622 302 96 352 25 226Z',ink,2,wash)+hatch('M30 184L97 319 622 272 622 302 96 352 25 226Z')+
 d('M30 184L535 151 622 272 96 319Z',ink,2.3,paper)+
 d('M58 197L520 166 587 261 107 300ZM97 319v33M33 204L94 328 620 284',lead,1.3)+
 repeat(14,i=>line(106+30*i,317-2.73*i,114+30*i,318-2.7*i,pale,1.2))+pin(87,209)+pin(561,249);
 const scene=wood+peg(164,252,!solved)+peg(316,240,!solved)+peg(466,228,solved);
 let marks='';
 if(k===0)marks=halo(163,192,34);
 if(k===1)marks=bubble(305,86,peg(-31,9,false,.34)+peg(0,9,false,.34)+peg(31,9,true,.34),71,38);
 if(k===2||k===3)marks=dotted('M166 161Q300 35 466 190')+arrow(466,190,45)+ellipse(466,227,43,20,red,2.4)+
     (k===2?hand(172,203,.75,-33):hand(419,263,.82,-33)+d('M406 252l16 16m0-16-16 16',red,2.6));
 if(k===4)marks=halo(466,167,34)+dotted('M165 223Q317 66 441 158',lead,1.65);
 if(k===5)marks=dotted('M448 171Q315 44 172 162')+arrow(172,162,140)+ellipse(316,180,32,27,red,2);
 return paleLayer(bg,.65)+scene+marks;
}
function lensScene(t,k,live){
 const {ink,paper,lead,chalk,pale,red,wash,d,line,g,circle,ellipse,hatch,shade,pin,hand,halo,dotted,arrow,paleLayer,bubble}=t;
 const lens=(x,y,on,s=1)=>g(x,y,shade(0,6,42,17)+ellipse(0,1,38,18,ink,2.1,ink)+ellipse(0,-5,38,18,ink,1.6,wash)+ellipse(0,-8,31,15,ink,1.7,live?(on?red:paper):on?chalk:lead)+
  (on?ellipse(0,-8,21,10,live?paper:red,2)+d('M-15 -8Q-9 -17 4 -13',red,2.5):d('M-20 -7L-7 -15M-13 0L11 -15M0 1L20 -9',pale,1.3)),s);
 let body=workroom(t);
 const tray=d('M92 194L471 158 547 286 152 318Z',ink,1.8,wash)+hatch('M131 303L547 270 547 287 152 318Z')+
  d('M126 202L460 172 514 268 163 298Z',ink,2,paper)+pin(115,203)+pin(518,277);
 if(k<3)return body+tray+lens(313,238,k!==2,1.7)+(k===0?halo(312,225,70):k===1?bubble(407,90,lens(0,4,false,.84))+hand(312,218,1,-31):'');
 if(live)return body+tray+live.lights.map((on,i)=>lens(172+144*i,255-13*i,on,1.32)).join('')+bubble(407,90,lens(-33,4,false,.39)+lens(0,4,false,.39)+lens(33,4,false,.39),72,36);
 const states=[[1,1,1],[0,0,1],[0,0,0]][k-3];
 const row=states.map((on,i)=>lens(207+108*i,250-10*i,on,1.17)).join('');
 return body+tray+row+(k===3?d('M206 208V186L424 166V188M314 176v27',red,2.6)+hand(311,232,.86,-20):k===4?halo(424,214,48)+d('M159 198H336',red,2.1):bubble(407,90,lens(-24,4,false,.33)+lens(0,4,false,.33)+lens(24,4,false,.33)));
}
function wireScene(t,k,live){
 const {ink,paper,lead,chalk,pale,red,wash,d,line,g,circle,ellipse,hatch,shade,pin,hand,halo,dotted,arrow,paleLayer,bubble,lamp}=t;
 const closed=live?live.join:k<2||k===5, power=live?live.on:k>0, lit=closed&&power;
 const wire=(path,hot)=>d(path,ink,6)+d(path,hot?red:paper,2.5);
 const terminal=(x,y)=>g(x,y,ellipse(0,3,18,10,ink,2,lead)+ellipse(0,0,18,10,ink,1.85,chalk)+ellipse(0,-1,9,5,ink,1.4,ink));
 const lever=g(live?139:165,249,d('M-57 -15L34 -27 58 13 -39 29Z',ink,2.1,wash)+hatch('M-39 29L-39 42 58 25 58 13Z')+
  terminal(0,0)+line(0,0,power?27:-27,-50,ink,8)+circle(power?27:-27,-50,13,ink,2,red));
 if(live)return workroom(t,true)+wire('M114 235Q76 195 201 183L447 157Q535 151 500 199',lit)+
  wire('M165 255Q198 315 279 281',power)+wire('M431 274Q494 267 492 218',lit)+
  (closed?wire('M279 281Q363 250 431 274',lit):'')+
  lever+lamp(490,171,lit,1.94)+terminal(279,281)+terminal(431,274)+
  (power?line(109,222,122,210,red,4)+line(119,232,135,217,red,4):'')+
  (lit?'':bubble(379,95,lamp(0,7,true,.49)));
 return workroom(t,true)+wire('M146 239Q61 207 167 188L433 161Q517 150 487 207',lit)+
 wire('M189 259Q211 295 291 269',k>0)+wire('M367 260Q472 277 483 230',lit)+
 (closed?wire('M291 269Q332 246 367 260',lit):'')+
 lever+lamp(476,181,lit,1.77)+terminal(292,266)+terminal(367,258)+
 (k===0?halo(138,197,25):k===1?hand(191,203,.75,-18):k===2?halo(292,263,32)+bubble(385,92,lamp(0,6,true,.56)):k===3?dotted('M293 248Q301 160 367 241')+arrow(367,241,51)+hand(299,250,.78,-17):
 k===4?wire('M292 269Q301 214 346 212',true)+circle(346,212,6,red,2,ink)+ellipse(367,257,28,17,red,2.4):
 d('M279 248L374 238',red,1.4));
}

function postScene(t,k,live){
 const {ink,paper,lead,chalk,pale,red,wash,sea,r,d,line,g,circle,ellipse,hatch,shade,pin,hand,halo,dotted,arrow,paleLayer,bubble,figure,bird,letter,seal,box}=t;
 const cottage=(x,y,s)=>g(x,y,
   d('M-70 -46L-25 -86H35L70 -46H-70Z',ink,1.8,wash)+hatch('M-19 -86H35L70 -46H20Z')+
   d('M-55 -48l34-39L16 -46V-1H-55ZM16 -46H62V-1H16Z',ink,2,chalk)+
   d('M-29 -1V-32q11-9 21 0V-1M-7 -85v-15H8v20M-44 -15h6v-10h-6Z',ink,1.8,wash)+
   box(27,-38,23,22,ink,1.6,red)+line(38,-38,38,-16,chalk,2)+line(27,-26,50,-26,chalk,2)+line(-73,0,78,0,ink,3),s);
 const reed=(x,y,s)=>g(x,y,d('M-8 0Q-30 -39 -21 -71Q-19 -48 0 -6Q-5 -53 9 -89Q5 -39 7 -8Q21 -49 42 -59Q23 -37 13 0Z',lead,1.3,wash)+
   d('M-4 0Q3 -42 -14 -85M8 0Q15 -37 25 -72',ink,1.7)+line(-14,-85,-17,-99,lead,5)+line(25,-72,28,-84,lead,5),s);
 let water=repeat(92,i=>{let x=r()*651,y=119+r()*275;return d(`M${x} ${y}q8 3 ${13+42*r()} -1`,sea,.65+r()*.68)})+
   d('M0 120Q40 99 115 112T231 118Q340 100 389 116L436 106 522 129 640 98V0H0Z',pale,1.2,paper)+
   d('M1 67q32 13 61 -16q29 30 59 9q66 59 132 13q35 -18 76 -5Q407 95 466 88',pale,1.25)+
   bird(301,32,.74)+bird(264,49)+bird(232,33,.7)+circle(118,45,26,lead,1,chalk);
 let far=d('M380 99Q462 83 570 91T673 74V130Q568 121 522 160L402 138Z',ink,1.7,wash)+
   hatch('M387 103L437 136 596 129 548 159 471 155Z')+cottage(514,105,.88)+
   d('M512 134l58-3 17 45-78 6Z',ink,1.5,paper)+
   repeat(5,i=>line(512,143+i*8,574+i*3,139+i*8,lead))+
   d('M565 165v-41h31v41Z',ink,2,chalk)+seal(581,144,.82);
 const pier=d('M0 201L252 248 216 311 0 286Z',ink,1.9,wash)+repeat(9,i=>line(15+i*26,206+i*5,-4+i*26,286+i*3,lead,1.25))+
    d('M0 285l216 26 36-63v18l-34 61L0 299Z',ink,1.75,lead)+
    figure(105,242,1.22)+figure(175,262,.86,sea);
 const [x,y]=live?(live.done?[457,224]:[312,290]):[[294,301],[295,301],[363,258],[433,217],[437,224],[485,198]][k];
 const boat=g(x,y,d('M-63 -28L-11 -23 5 -61 65 -23 31 5 -35 4Z',ink,2,chalk)+d('M-63 -28L-7 -5 65 -23M-12 -22L23 -31 5 -61M-8 -6L23 -31',lead,1.4)+
  hatch('M-63 -27L-7 -4 64 -23 31 3 -33 4Z')+d('M-75 6Q-43 14 -17 8T74 7M-39 18L45 18',sea,1.5),live&&!live.done?1.28:k<2?1.14:.82);
 return paleLayer(water,.85)+far+pier+boat+reed(10,348,1.1)+reed(52,420,1.34)+reed(592,402,1.4)+reed(552,415,.93)+
 (live?(live.done?letter(558,132,.92)+figure(421,127,.73,red):letter(x,y-61,1.1,-8)+box(510,118,79,62,ink,2.6,paper)+seal(550,147,2.4)+bubble(186,118,cottage(0,15,.47))):k===0?bubble(189,114,cottage(0,15,.43),53,34)+halo(291,278,69):k===1?letter(195,214,.39,-12)+dotted('M223 205Q278 183 302 228')+arrow(302,228,53):
 k===2?letter(x,y-41,.5,-14)+dotted('M373 192Q393 142 486 153',sea)+arrow(486,153,10,sea):
 k===3?letter(x+34,y-45,.62,8)+dotted('M505 186L558 146')+arrow(558,146,-35):k===4?letter(x+7,y+48,.68,-4)+halo(579,145,25)+dotted('M477 265Q574 253 582 169'):
 halo(581,145,25)+letter(582,125,.38)+figure(421,127,.67,red));
}
function wellScene(t,k,live){
 const {ink,paper,lead,chalk,pale,red,wash,sea,d,line,g,circle,ellipse,hatch,shade,pin,hand,halo,dotted,arrow,paleLayer,bubble,figure,box}=t;
 const stone=(x,y,s=1,c=lead)=>g(x,y,d('M-27 0L13 -12 29 -5 -9 9Z',c,1.65,chalk)+d('M-27 0v7L-9 16 29 2v-7L-9 9Z',c,1.4,wash),s);
 const well=g(133,157,d('M-63 -16V-79L0 -119 62 -79V-14Z',ink,1.6)+
   d('M-78 -76L0 -132 83 -76Z',ink,2,wash)+hatch('M-68 -79L0 -122 78 -79Z')+
   ellipse(0,7,75,26,lead,1.35,wash)+box(-71,-18,142,29,ink,1.25,paper)+
   ellipse(0,-18,72,20,ink,1.8,wash)+ellipse(0,-18,51,11,ink,1.5,lead)+d('M0 -73V-34M-11 -35H11L7 -18H-7Z',ink,2,wash)+
   repeat(6,i=>line(-65+23*i,-5,-66+23*i,16,ink,1.5)));
 const trees=repeat(12,i=>g(285+i*31,128-(i%3)*13,d('M0 0L-32 14 -14 -22 -25 -12 -4 -81 23 -18 10 -24 35 21Z',pale,1.12,wash),i%2?.75:1.4));
 const bg=trees+well+d('M0 224L179 193 259 220 384 156 640 183M69 400L334 242 262 213 0 307M467 399L374 313 640 247',lead,1.6)+
  hatch('M0 312L0 366 137 291 237 242 211 230Z',lead,.9)+repeat(7,i=>line(12+i*29,301-i*9,78+i*30,346-i*13,pale,1.1));
 const dragon=(x,y,s=1,released=false)=>g(x,y,
   d(released?'M12 6Q-112 56 -118 -54Q-135 69 22 20':'M30 6Q-3 53 -61 43T-163 66Q-97 49 -54 64T44 22',ink,2,wash)+
   d('M8 4Q-13 -12 -7 -40L-34 -79 -4 -70 -9 -103 24 -78Q46 -90 78 -50Q122 -30 116 8Q93 42 37 26Z',ink,2.5,wash)+
   hatch('M6 -5Q26 14 52 3Q78 -9 114 -3Q110 31 56 31L24 23Z')+
   d('M50 -35Q61 -107 123 -100Q103 -79 120 -57Q90 -69 95 -35Q69 -54 50 -35Z',ink,2,paper)+
   d('M54 -38Q83 -76 119 -97M55 -36L112 -57M48 -33L88 -38',lead,1.2)+
   d('M10 -68Q-22 -74 -40 -48L-70 -39 -73 -24Q-54 -10 -32 -19Q-7 -8 17 -29',ink,2.3,chalk)+
   d('M-66 -29Q-50 -22 -31 -30M-35 -47L-17 -51M31 -58L8 -54 17 -40M31 2L13 17 19 29H40M86 5L65 21 75 32H98',ink,1.9)+
   circle(-25,-45,3.5,ink,1.2,ink)+circle(-60,-35,2.1,ink,1,ink)+repeat(6,i=>g(9+i*8,-19+i*2,d('M0 0q2 7 7 0',lead,1.15))),s);
 const ok=k===5;
 const slab=g(353,ok?272:294,d('M-78 -19L29 -47 92 -19 89 14 -16 46 -79 13Z',ink,2,wash)+
  hatch('M-78 -19L-15 12 -16 46 -79 13ZM-16 46L-15 12 92 -19 89 14Z',lead,.8)+
  d('M-78 -19L-15 12 92 -19M-15 12V46M-22 -26L-3 -20 -16 -11 2 -9',ink,1.7),1,ok?14:0);
 const [x,y]=k===0?[102,356]:k===1?[176,314]:[221,283];
 return paleLayer(bg,.66)+shade(435,291,139,27)+dragon(466,227,1.1,ok)+slab+figure(x,y,1.2)+
  (live?(ok?stone(310,311,1.48,red)+halo(332,176,34):stone(128,321,1.54,red)+bubble(325,81,dragon(-14,16,.39,true),66,46)):
  k===0?halo(110,280,39):k===1?bubble(318,79,dragon(-14,16,.36,true),66,46):k===2?stone(215,341,1,red)+halo(215,340,34):
   k===3?stone(264,326,1,red)+dotted('M264 305Q292 267 324 320')+arrow(324,320,37):
   k===4?stone(429,314,1,red)+d('M416 342l18 16m-16 0 16-16',red,2.8):
   stone(302,312,1.2,red)+halo(332,176,33));
}
function veilScene(t,k){
 const {ink,paper,lead,chalk,pale,red,wash,sea,d,line,g,circle,ellipse,hatch,shade,pin,hand,halo,dotted,arrow,paleLayer,box,signal}=t;
 const page=(x,y,s,mask=0)=>g(x,y,box(-102,-119,204,238,ink,2,chalk)+d('M-81 -91H-45M-79 -85H-63M-81 -69H81M-81 90H80',lead,1.4)+
   circle(58,-90,8,lead,1.3)+d('M43 -77q15 -13 29 0',lead,1.5)+
   repeat(6,i=>line(-74,-48+i*20,50+(i%3)*12,-48+i*20,lead,i%3?1.55:3))+
   (mask?box(-15,-57,84,17,ink,1,ink):'')+(mask>1?box(-78,3,125,17,ink,1,ink):''),s);
 const window=box(32,30,576,338,ink,1.55,paper)+line(33,67,606,67,ink)+repeat(3,i=>circle(52+17*i,49,4,lead,1.25,wash));
 const parked=k===4,confirmed=k===5;
 let body;
 if(!k) body=page(184,146,.45)+page(319,146,.45,2)+page(450,146,.45,2)+dotted('M235 145h32')+arrow(267,145)+dotted('M373 145h29')+arrow(402,145)+
  d('M161 255v42h210v-42M267 222v53l-13-13m13 13 13-13',lead,2.25)+page(460,271,.35)+halo(460,271,53);
 else if(k<3)body=page(320,212,1.05,k-1)+
  (k===1?dotted('M301 149H395V172H301Z')+hand(392,173,.74,-23):dotted('M235 211H371V237H235Z')+hand(370,237,.77,-32));
 else body=page(180,170,.68,2)+page(475,170,.68,confirmed?2:0)+
  (k===3?line(257,166,404,166,sea,3.5)+page(327,166,.35,2):
   parked?d('M257 169H314M341 140v56',red,3)+page(181,301,.27,2)+d('M142 294v47h78v-47',red,2.5)+halo(180,302,47):
   d('M258 172H386M270 180H377',sea,2)+signal('valid',456,277,40));
 return window+body+(k>1?signal('undo',506,38,23)+signal('save',550,38,23):k===1?signal('open',546,38,24):'');
}
const illustrators=[pegScene,lensScene,wireScene,postScene,wellScene,veilScene];
function sketch(app,step){
 const key=app+'/'+step;
 if(!penciled.has(key)){
  const t=desk(124+app*82);
  const body=illustrators[app](t,step);
  const alt=appStories[app].name+'. '+appStories[app].frames[step][1];
  penciled.set(key,t.frame(body,alt));
 }
 return penciled.get(key);
}
