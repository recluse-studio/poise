/* A clearing, drawn from the same line forms used in the controls. */
const poiseSystem=PACKET.system;
const glyph=(id,size=22)=>kArt('understory/'+id,size);
const studioInk=poiseSystem.inks.bone, nightInk=poiseSystem.surfaces.ground;
function plateIcon(key,x,y,size,color=studioInk,weight=1.4){
 const art=kIcons[key.includes('/')?key:'understory/'+key];
 const [,,w,h]=art.box.split(' ').map(Number);
 return `<g transform="translate(${num(x-size*w/h/2)} ${num(y-size/2)}) scale(${size/h})" color="${color}" stroke="${color}" stroke-width="${num(weight*h/size)}" fill="none">${art.ink}</g>`;
}
const inkLine=(d,c='#97958f',w=1.5,attrs='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${attrs}/>`;
const inkDot=(x,y,r=2,c=studioInk)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const softPath=(d,c='#969591',w=1.8)=>inkLine(d,c,w,'stroke-dasharray=".25 7"');
const place=(x,y,art,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
const contourSVG=(art,w=720,h=316,attrs='')=>`<svg xmlns="${ns}" viewBox="0 0 ${w} ${h}" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true" ${attrs}>${art}</svg>`;
function stars(seed,w,h,n){
 const random=seedRandom(seed);
 return repeat(n,i=>{
   const x=num(random()*w),y=num(random()*h),r=random();
   return r>.942?inkLine(`M${x-2} ${y}h4m-2 -2v4`,'#898885',1):inkDot(x,y,num(.34+r*.8),r>.8?'#a7a59f':'#535358');
 });
}
function fir(x,y,h,c='#65656a',w=1.35){
 const r=h*.25;
 return place(x,y,inkLine(`M0 0V${-h*.22}M0 ${-h}L${-r*.66} ${-h*.63}h${r*.33}L${-r*.86} ${-h*.4}h${r*.36}L${-r} ${-h*.16}H${r}L${r*.5} ${-h*.4}h${r*.36}L${r*.33} ${-h*.63}h${r*.33}Z`,c,w));
}
function ridges(seed,w,y,span,depth,color){
 const rand=seedRandom(seed);
 let paths='',x=0,level=y;
 while(x<w){
  const width=Math.round(span*(.8+rand()*.7)),next=Math.round(y+rand()*depth*.32);
  const mid=Math.round(x+(.25+rand()*.5)*width),high=Math.round(y-(.28+rand()*.72)*depth);
  const a=Math.round((mid-x)*.38),b=Math.round((x+width-mid)*.45);
  paths+=inkLine(`M${x} ${level}l${a} ${Math.round((high-level)*.4)} 8 2L${mid} ${high}l${b} ${Math.round((next-high)*.6)} 10 -2L${x+width} ${next}`,color,1.05);
  paths+=inkLine(`M${mid} ${high}l-5 14 4 4 -12 16 2 4 -7 10`,color,.9);
  x+=width;level=next;
 }
 return paths;
}
function haven(x,y,scale=1,warm=false){
 return place(x,y,`<path d="M-34 0V-39L-7 -67H32L53 -38V0Z" fill="#0b0b0e"/>
  ${inkLine('M-44 -35L-10 -70 22 -35M-10 -70H30L60 -35H22M-36 -42V0H52V-35M14 -42V0M-19 0V-23H-4V0M-27 -42l16 -16 15 16M-45 0H63',studioInk,2)}
  ${inkLine('M-36 -31H14M-36 -27H14M31 -70V-83H40V-60M27 -83H43M-28 -17V-8M5 -17V-8','#aaa9a3')}
  ${repeat(6,i=>inkLine(`M${i*6-4} -66l24 27`,'#888884',1))}
  <rect x="26" y="-24" width="15" height="13" rx="1" fill="${warm?'#e0a242':'#77777e'}"/>
  ${inkLine('M33.5 -24v13M26 -17.5h15',nightInk,1.7)}
  ${inkLine('M34 -93q-8 -8 0 -16t0 -15M44 -93q-7 -7 0 -14','#75757a',1.4)}`,scale);
}
function clearing(view='wood'){
 const rand=seedRandom(316);
 if(view==='none')return '';
 const space=view==='plain';
 const shore=view==='shore';
 let art=stars(403,1440,255,200);
 if(!space){
  art+=ridges(13,1440,217,170,104,'#28282e')+ridges(21,1440,253,144,78,'#343439');
  art+=inkLine('M-48 238Q80 200 198 248T405 275Q485 259 534 286M875 256Q1082 305 1162 231T1502 251','#444449',1);
  for(let i=0;i<68;i++){
    const x=Math.round(rand()*1460);
    if(Math.abs(x-720)<280)continue;
    const y=Math.round(268+rand()*136);
    const h=Math.round(13+rand()*44);
    if(x>164&&x<319&&y<335||x>1100&&x<1307&&y<330)continue;
    art+=i%6===0?plateIcon(i%12?'oldtree':'sycamore',x,y-15,34,'#75757a',1.2):fir(x,y,h,i%4?'#4a494b':'#92908e',1.12);
  }
  art+=softPath('M-25 342C102 345 127 255 222 290S314 378 450 352S602 384 713 377S848 316 968 340S1059 426 1164 334S1369 346 1490 275','#989893',2.25);
  art+=inkLine('M573 496Q441 423 556 404T689 351Q691 310 605 291M667 508Q469 428 584 413T706 345Q699 307 611 289','#52525c',1.45,'stroke-dasharray="8 6"');
  art+=place(640,388,`<g transform="rotate(-19)">${repeat(8,i=>inkLine(`M${i*5-18} -11v22`,'#999891',3))}${inkLine('M-20 -7h41M-20 7h41',studioInk,1)}</g>`);
  art+=plateIcon(shore?'boathouse':'stave-church',242,233,103,'#d0cec8',1.8);
  art+=plateIcon('oldtree',330,270,67,'#88888d',1.3)+plateIcon('windmill',1008,308,58,'#8e8d8b',1.5);
  art+=plateIcon('mound',806,399,31,'#747478')+plateIcon('pool',1321,382,49,'#999892')+plateIcon('sycamore',1399,302,82,'#bcbab4');
  art+=plateIcon('sycamore',77,311,91,'#a19f9d')+plateIcon('mushroom',133,396,27,'#aaa9a9');
  art+=repeat(4,i=>inkLine(`M${300+i*13} ${365+i*9}q8 -4 16 0t16 0t16 0`,'#56565c',1));
 }
 art+=haven(1191,294,.99,true);
 art+=inkLine('M1243 71a28 28 0 1 0 30 40a32 32 0 0 1 -30 -40Z','#d7d5ce',1.3);
 return contourSVG(art,1440,460,'preserveAspectRatio="xMidYMid slice"');
}
function frontispiece(){
 const view=kWorld();
 return `<div class="nightSky" data-land="${view}">
  <div class="distant">${clearing(view)}</div>
  <div class="crest"><div class="smallType">Recluse Studio</div>
   <h1>Poise</h1><p>One design system for games and tools.</p>
   <div class="begin"><a class="primary" href="#first/leap/blind">Try without words ${icon('forward',18)}</a>
   <a href="#system">Read the standard</a></div>
  </div>
 </div>
 <nav class="wrap poise-library" aria-label="Book and downloads">
  <a href="#orientation">${mark('replay',20)} Replay opening</a>
  <a href="#archive/read/unified">Technical specification</a>
  <a href="#marks">Specimen sheets</a>
  ${button('atelier','Asset pack','download','bare')}
 </nav>
 <nav class="wrap entrances" aria-label="Try a first action">
  ${['leap','circuit','look','sheet'].map((key,i)=>`<a href="#first/${key}"><div class="mini">${studyDrawing(key,newStudy(key),true)}</div><span>${['Platformer','Puzzle','First person','Spreadsheet'][i]} ${icon('forward',17)}</span></a>`).join('')}
 </nav>
 <nav class="wrap bookKeys" aria-label="Explore the standard">
  ${[['guide','sift','48 ways to apply it'],['attention','eyes','Calm computing'],['parts','sidebar','Surfaces & controls'],['atlas','frame','Icon atlas']].map(([id,g,label])=>`<a href="#${id}">${glyph(g,19)}${label}</a>`).join('')}
 </nav>`;
}
