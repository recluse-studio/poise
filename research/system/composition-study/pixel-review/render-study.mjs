import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const original=fs.readFileSync(path.join(dir,'../FORM_STUDY.svg'),'utf8');
const main=original.split('<g fill="none" stroke="#242723"')[1].split('</g>')[0];
const forms=[...main.matchAll(/<!-- CF(\d\d):[^]*?-->([^]*?)(?=<!-- CF|$)/g)].map(m=>({id:`CF${m[1]}`,body:m[2]}));
const bounds=['80 160 145 120','334 186 164 64','594 171 165 110','877 140 115 116','87 444 145 72','328 427 180 112','592 439 180 85'];
const start=(w,h,title)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${title}</title><rect width="100%" height="100%" fill="#f3f0e7"/>`;
const text=(x,y,t,size=15)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" fill="#242723">${t}</text>`;
function mark(i,x,y,size,gray=false){return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${bounds[i]}"><g fill="none" stroke="${gray?'#272727':'#242723'}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${forms[i].body.replaceAll('#f3f0e7',gray?'#f0f0f0':'#f3f0e7')}</g></svg>`;}
let out=start(1000,740,'Original seven families at measured raster sizes');
out+=text(30,35,'Original forms · true-size raster specimens',24)+text(30,62,'Study labels are outside each mark. Sizes are mark boxes, not interactive target sizes.');
const cols=[24,32,48,24,32,48];
cols.forEach((s,j)=>{out+=text(225+j*123,95,`${s}px${j>2?' gray':''}`,14)});
forms.forEach((f,i)=>{const y=122+i*79;out+=text(30,y+28,f.id);cols.forEach((s,j)=>{let x=225+j*123;out+=`<rect x="${x-8}" y="${y-8}" width="64" height="64" fill="${j>2?'#f0f0f0':'#f3f0e7'}" stroke="#babcb3"/>`+mark(i,x,y,s,j>2);});});
out+=text(30,713,'No form alone identifies the action, affected objects, phase or retained state.');
fs.writeFileSync(path.join(dir,'original-size-atlas.svg'),out+'</svg>');
// Revision 1: normalized 24-unit construction, 1.7-unit stroke, explicit gaps.
const revised=[
 '<path d="M10 5 H21 V21 H10 V15 M3 10 H13"/>',
 '<rect x="2" y="9" width="6" height="6"/><path d="M8 12 H16 M16 7 H22 V17 H16"/>',
 '<rect x="2" y="3" width="8" height="10"/><rect x="14" y="11" width="8" height="10"/><path d="M10 8 H12 V16 H14"/>',
 '<circle cx="14" cy="16" r="2"/><path d="M14 14 V6 H20 M5 19 C2 10 6 3 12 2 M3 20 L7 19"/>',
 '<path d="M2 6 H7 V10 H10 V14 H7 V18 H2 M22 6 H17 V10 H14 V14 H17 V18 H22"/>',
 '<rect x="1.5" y="5" width="21" height="15"/><rect x="5" y="9" width="4" height="4"/><rect x="15" y="12" width="4" height="4"/>',
 '<circle cx="4" cy="12" r="2.5"/><path d="M7 12 H13 M16 5 V19 M20 12 H23"/>'
];
function revisedMark(i,x,y,size){return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24"><g stroke="#242424" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round">${revised[i]}</g></svg>`;}
let rev=start(1000,740,'Original and revised construction at actual raster sizes');
rev+=text(30,35,'Revision 1 · construction, not acceptance',24)+text(30,62,'Gap/stroke changes preserve seven families. The meanings remain unvalidated.');
const labels=['original 24','revised 24','revised 32','revised 48','24 gray','48 gray'];
labels.forEach((s,j)=>rev+=text(225+j*123,95,s,13));
forms.forEach((f,i)=>{let y=122+i*79;rev+=text(30,y+28,f.id);[24,24,32,48,24,48].forEach((sz,j)=>{let x=225+j*123;rev+=`<rect x="${x-8}" y="${y-8}" width="64" height="64" fill="${j>3?'#f0f0f0':'#f3f0e7'}" stroke="#babcb3"/>`+(j===0?mark(i,x,y,sz):revisedMark(i,x,y,sz));});});
rev+=text(30,713,'CF06 uses two object placeholders; the affected set is always supplied by actual content.');
fs.writeFileSync(path.join(dir,'revised-size-atlas.svg'),rev+'</svg>');
const {PEGWELL_START,applyPegMove,pegOccupied,PEG_HOLES,DIMLOOM_START,pressDimloom,dimloomLit}=await import('../../reference/reference-core.mjs');
const move={from:11,over:10,to:9};const pegAfter=applyPegMove(PEGWELL_START,move);const dimAfter=pressDimloom(DIMLOOM_START,12);
const fixtures={pegwell:{id:'PW16',move,visible_indices:[9,10,11],coordinates:[9,10,11].map(i=>PEG_HOLES[i]),before:[9,10,11].map(i=>pegOccupied(PEGWELL_START,i)),after:[9,10,11].map(i=>pegOccupied(pegAfter,i)),full_before:String(PEGWELL_START),full_after:String(pegAfter)},dimloom:{before:DIMLOOM_START,after:dimAfter,press:12},productivity:{status:'concept fixture, no production app claim',move:{before:[true,false],after:[false,true]},copy:{before:[true,false],after:[true,true]}}};
fs.writeFileSync(path.join(dir,'FIXTURES.json'),JSON.stringify(fixtures,null,2)+'\n');
function peg(x,y,states,size=96){let b=`<svg x="${x}" y="${y}" width="${size}" height="${size/2}" viewBox="0 0 96 48"><rect x="1" y="1" width="94" height="46" rx="9" fill="#ded8c9" stroke="#242424" stroke-width="2"/>`;states.forEach((v,i)=>{let cx=17+31*i;b+=`<circle cx="${cx}" cy="24" r="10" fill="${v?'#35342f':'#f3f0e7'}" stroke="#242424" stroke-width="2"/>`;if(v)b+=`<path d="M${cx-4} 19 H${cx+3}" stroke="#f3f0e7" stroke-width="2"/>`;});return b+'</svg>';}
function lenses(x,y,mask,size=96){let b=`<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100"><rect x="1" y="1" width="98" height="98" rx="5" fill="#ded8c9" stroke="#242424"/>`;for(let i=0;i<25;i++){let cx=10+20*(i%5),cy=10+20*Math.floor(i/5),lit=dimloomLit(mask,i);b+=`<circle cx="${cx}" cy="${cy}" r="6" fill="${lit?'#f3f0e7':'#45453e'}" stroke="#242424"/>`;if(lit)b+=`<circle cx="${cx}" cy="${cy}" r="2" fill="#242424"/>`;}return b+'</svg>';}
function cards(x,y,states,size=96){let b=`<svg x="${x}" y="${y}" width="${size}" height="${size/1.5}" viewBox="0 0 96 64">`;states.forEach((v,i)=>{let xx=2+49*i;b+=`<path d="M${xx} 4 V61 H${xx+41} V4" fill="none" stroke="#242424" stroke-width="2"/>`;if(v)b+=`<path d="M${xx+7} 12 H${xx+27} L${xx+34} 19 V50 H${xx+7} Z M${xx+27} 12 V20 H${xx+34}" fill="#ded8c9" stroke="#242424" stroke-width="2"/><path d="M${xx+13} 30 L${xx+19} 25 L${xx+27} 36 L${xx+13} 36 Z" fill="#45453e"/>`;});return b+'</svg>';}
const rows=[{name:'Pegwell jump fragment',sub:'PW16 · holes 9 / 10 / 11',i:1,draw:peg,b:fixtures.pegwell.before,a:fixtures.pegwell.after,note:['Transfer alone omits the jumped peg.','All three holes must remain inspectable.']},{name:'Dimloom center press',sub:'Actual five-lens toggle footprint',i:2,draw:lenses,b:DIMLOOM_START,a:dimAfter,note:['A paired form does not identify scope.','Keep all five changed lenses visible.']},{name:'Task-card move',sub:'Concept fixture · source becomes empty',i:1,draw:cards,b:[true,false],a:[false,true],note:['Same relation as copy in column B.','The vacated source is the difference.']},{name:'Task-card copy',sub:'Concept fixture · source remains',i:1,draw:cards,b:[true,false],a:[true,true],note:['Do not encode copy with a tiny suffix.','Keep both resulting objects visible.']}];
function combinations(width,compact){let h=compact?1470:950,b=start(width,h,'Action combinations compared with actual before and after states');b+=text(24,36,'Object · relation · consequence',compact?21:27);b+=text(24,63,'Static reviewer sheet; labels do not prove wordless understanding.',compact?11:15);
 if(!compact){b+=text(24,101,'Action / source')+text(248,101,'A · actual before / after')+text(527,101,'B · isolated 32px')+text(710,101,'C · object + paired consequence');}
 rows.forEach((r,i)=>{let y=compact?95+i*335:124+i*190;
 b+=text(24,y+19,r.name,compact?16:17)+text(24,y+43,r.sub,compact?11:12);
 if(compact){b+=text(24,y+72,'A · before / after',12)+r.draw(24,y+88,r.b,86)+r.draw(130,y+88,r.a,86);b+=text(256,y+72,'B · 32px',12)+revisedMark(r.i,270,y+104,32);b+=`<rect x="18" y="${y+190}" width="354" height="110" rx="9" fill="none" stroke="#242424" stroke-width="2"/>`;b+=r.draw(35,y+201,r.b,86)+revisedMark(2,154,y+227,24)+r.draw(211,y+201,r.a,86)+text(313,y+218,'C',12);}
 else {b+=r.draw(248,y+48,r.b,96)+r.draw(373,y+48,r.a,96)+revisedMark(r.i,569,y+75,32);b+=`<rect x="704" y="${y+41}" width="244" height="116" rx="12" fill="none" stroke="#242424" stroke-width="2"/>`+r.draw(717,y+55,r.b,80)+revisedMark(2,812,y+82,24)+r.draw(852,y+55,r.a,80);r.note.forEach((t,n)=>b+=text(960,y+73+n*23,t,12));}
 b+=`<path d="M24 ${y+(compact?318:179)} H${width-24}" stroke="#babcb3"/>`;
 });b+=text(24,h-35,compact?'390px raster · static arrangement, no live target test':'A re-expresses the existing reference fixtures; it is not a screenshot of the running reference.',compact?11:14);return b+'</svg>';}
fs.writeFileSync(path.join(dir,'combinations-desktop.svg'),combinations(1230,false));
fs.writeFileSync(path.join(dir,'combinations-compact.svg'),combinations(390,true));
// Neutral-palette source variant: no raster resampling and no color-only status.
let gray=combinations(1230,false);
for(const [a,b] of Object.entries({'#f3f0e7':'#f0f0f0','#ded8c9':'#d8d8d8','#35342f':'#343434','#45453e':'#454545','#babcb3':'#bcbcbc'}))gray=gray.replaceAll(a,b);
fs.writeFileSync(path.join(dir,'combinations-grayscale.svg'),gray);
let phases=start(1160,650,'Action and retention state study: identical mark versus actual state');
phases+=text(26,38,'An action form cannot also certify its state',25)+text(26,65,'Concept task-card fixture. No persistence runtime, interaction or comprehension test.');
const states=[{name:'Preview / no mutation',current:[true,false],retained:[true,false],future:[false,true],status:'preview'}, {name:'Accepted / not retained',current:[false,true],retained:[true,false],status:'pending'}, {name:'Retained current revision',current:[false,true],retained:[false,true],status:'saved'}, {name:'Retention failed',current:[false,true],retained:[true,false],status:'failed'}];
states.forEach((s,i)=>{let x=26+i*284;phases+=text(x,110,s.name,15)+revisedMark(1,x+110,130,32)+text(x,190,'Same isolated action form',13);
 phases+=`<rect x="${x}" y="216" width="258" height="327" rx="12" fill="none" stroke="#242424" stroke-width="2"/>`;
 phases+=cards(x+16,234,s.current,96);
 if(s.future){phases+=`<rect x="${x+135}" y="230" width="111" height="88" fill="none" stroke="#242424" stroke-width="2" stroke-dasharray="5 5"/>`+cards(x+142,242,s.future,96);}
 phases+=text(x+16,346,'Working arrangement',13)+`<path d="M${x+12} 368 H${x+246}" stroke="#777"/>`+cards(x+16,390,s.retained,96)+text(x+16,481,'Last retained arrangement',13);
 if(s.status==='pending'){phases+=`<path d="M${x+159} 418 H${x+190} M${x+203} 399 V440" stroke="#242424" stroke-width="3" fill="none" stroke-dasharray="5 5"/>`;}
 if(s.status==='failed'){phases+=`<path d="M${x+159} 418 H${x+190} M${x+204} 396 V440 M${x+198} 396 L${x+210} 408 M${x+198} 408 L${x+210} 420 M${x+198} 420 L${x+210} 432" stroke="#242424" stroke-width="3" fill="none"/>`;}
 phases+=text(x+10,521,s.status==='saved'?'Agreement, not a generic success badge':s.status==='preview'?'Proposed state stays separate':s.status==='failed'?'Failure still needs explicit access/help':'Pending is not retained',12);
});
phases+=text(26,588,'Dashed proposal / stop constructions are hypotheses. Pending versus failed remains a semantic collision.',14)+text(26,615,'The real working and retained arrangements carry the difference; labels here explain the study, not an accepted UI.',14);
fs.writeFileSync(path.join(dir,'phase-study.svg'),phases+'</svg>');
