import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {dimloomLit} from '../../reference/reference-core.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url));
const results=JSON.parse(fs.readFileSync(path.join(dir,'MODEL_CHECKS.json'),'utf8'));
const text=(x,y,s,size=14)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" fill="#242424">${s}</text>`;
const palette=gray=>({bg:gray?'#f0f0f0':'#f3f0e7',board:gray?'#d8d8d8':'#ded8c9',ink:'#242424',peg:gray?'#343434':'#35342f'});
function object(kind,value,x,y,size=86,gray=false){let c=palette(gray),b=`<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100">`;
 if(kind==='Pegwell'){b+=`<rect x="1" y="24" width="98" height="52" rx="10" fill="${c.board}" stroke="${c.ink}" stroke-width="2"/>`;[9,10,11].forEach((idx,i)=>{let yes=(BigInt(value)&(1n<<BigInt(idx)))!==0n;b+=`<circle cx="${18+i*32}" cy="50" r="11" fill="${yes?c.peg:c.bg}" stroke="${c.ink}" stroke-width="2"/>`;if(yes)b+=`<path d="M${14+i*32} 46 H${21+i*32}" stroke="${c.bg}" stroke-width="2"/>`;});}
 else if(kind==='Dimloom'){b+=`<rect x="1" y="1" width="98" height="98" rx="7" fill="${c.board}" stroke="${c.ink}" stroke-width="2"/>`;for(let i=0;i<25;i++){let lit=dimloomLit(value,i),cx=10+20*(i%5),cy=10+20*Math.floor(i/5);b+=`<circle cx="${cx}" cy="${cy}" r="6" fill="${lit?c.bg:c.peg}" stroke="${c.ink}"/>`;if(lit)b+=`<circle cx="${cx}" cy="${cy}" r="2" fill="${c.ink}"/>`;}}
 else {value.forEach((v,i)=>{let xx=3+49*i;b+=`<path d="M${xx} 16 V84 H${xx+42} V16" stroke="${c.ink}" stroke-width="2" fill="none"/>`;if(v)b+=`<path d="M${xx+7} 25 H${xx+28} L${xx+35} 32 V72 H${xx+7} Z M${xx+28} 25 V33 H${xx+35}" fill="${c.board}" stroke="${c.ink}" stroke-width="2"/><path d="M${xx+13} 49 L${xx+20} 41 L${xx+28} 56 H${xx+13} Z" fill="${c.ink}"/>`;});}
 return b+'</svg>';}
function card(kind,state,x,y,gray=false,showLabels=true){let c=palette(gray),failed=state.phase==='failed',b=`<g transform="translate(${x} ${y})"><rect x="1" y="1" width="358" height="319" rx="16" fill="${c.bg}" stroke="${c.ink}" stroke-width="2"/>`;
 if(showLabels)b+=text(24,31,'working',12)+text(238,31,'last retained',12);
 b+=object(kind,state.working.snapshot,24,48,86,gray)+object(kind,state.retained.snapshot,244,48,86,gray);
 b+=`<g stroke="${c.ink}" fill="none" stroke-width="3" stroke-linecap="round"><path d="M67 147 V200 M287 147 V200"/>`;
 if(failed)b+=`<path d="M67 200 V198 M247 200 H287 M247 187 V213"/>`;
 else b+=`<path d="M67 200 H287"/>`;
 b+='</g>';
 const cx=failed?20:132,cy=failed?198:153;
 b+=`<rect x="${cx}" y="${cy}" width="96" height="100" rx="9" fill="${c.bg}" stroke="${c.ink}" stroke-width="3"/>`+object(kind,failed?state.working.snapshot:state.attempt.snapshot,cx+5,cy+7,86,gray);
 if(failed){b+=`<path d="M16 306 H120 M14 190 V306 M122 190 V306" stroke="${c.ink}" stroke-width="3" fill="none"/>`;}
 else {b+=`<path d="M67 200 H127 M233 200 H287" stroke="${c.ink}" stroke-width="3" fill="none"/>`;}
 // The parked current snapshot itself is the retry target; no fourth copy or overlapping caption.
 return b+'</g>';}
const begin=(w,h,title,gray=false)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${title}</title><rect width="100%" height="100%" fill="${palette(gray).bg}"/>`;
function sheet(indices,gray){let b=begin(800,850,'Connected pending versus parked failed attempt',gray)+text(24,36,'Retention candidate · connected / parked',25)+text(24,64,'Same actual state, different attempt topology. Reviewer labels remain outside meanings.',13)+text(24,96,'Pending · attempt active',15)+text(420,96,'Failed · attempt ended, retry available',15);
 indices.forEach((idx,row)=>{let f=results.fixtures[idx],yy=112+row*361;b+=text(24,yy+19,f.fixture,17)+text(420,yy+19,f.fixture,17)+card(f.fixture,f.states.pending,24,yy+29,gray)+card(f.fixture,f.states.failed,420,yy+29,gray);});return b+'</svg>';}
fs.writeFileSync(path.join(dir,'games.svg'),sheet([0,1],false));
fs.writeFileSync(path.join(dir,'productivity.svg'),sheet([2,3],false));
fs.writeFileSync(path.join(dir,'games-grayscale.svg'),sheet([0,1],true));
fs.writeFileSync(path.join(dir,'productivity-grayscale.svg'),sheet([2,3],true));
let compact=begin(390,755,'390 pixel retention candidate for Dimloom',true)+text(16,28,'Dimloom · candidate at 390px',20)+text(16,54,'Pending',14)+card('Dimloom',results.fixtures[1].states.pending,15,66,true,false)+text(16,416,'Failed / retry current snapshot',14)+card('Dimloom',results.fixtures[1].states.failed,15,430,true,false);
fs.writeFileSync(path.join(dir,'compact.svg'),compact+'</svg>');
// Geometric relation samples only, explicitly not independent status controls.
function topology(failed,x,y,size){let b=`<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 32 32"><g stroke="#242424" stroke-width="2" fill="none" stroke-linecap="round">`;
 b+='<path d="M3 5 V14 M29 5 V14"/>';
 if(failed)b+='<path d="M3 14 V20 M25 14 H29 M25 10 V17 M1 30 H13 M1 19 V30 M13 19 V30"/><rect x="1" y="20" width="10" height="7" rx="1"/>';
 else b+='<path d="M3 14 H10 M22 14 H29"/><rect x="10" y="9" width="12" height="10" rx="1"/>';
 return b+'</g></svg>';}
let sizes=begin(960,470,'Relation topology at small sizes',true)+text(24,36,'Small-size geometry · not standalone meanings',24)+text(24,63,'24 / 32 / 48px fragments; full object snapshots remain required at a readable size.',14);
[24,32,48].forEach((sz,i)=>{let x=245+i*220;sizes+=text(x,103,`${sz}px`,16)+topology(false,x,138,sz)+topology(true,x,250,sz);});sizes+=text(24,155,'Connected pending')+text(24,267,'Parked failure / retry')+text(24,364,'At 24px the parked carrier is still tiny; 48px is the provisional minimum for this relation fragment.',13)+text(24,393,'This is a measured drawing constraint, not tested comprehension, a touch target or a universal threshold.',13)+text(24,425,'The full 86px snapshots remain required. The parked current snapshot is the recovery target.',13);
fs.writeFileSync(path.join(dir,'sizes.svg'),sizes+'</svg>');
// Save individual no-label specimens for an eventual interactive adapter without altering product files.
for(const f of results.fixtures)for(const phase of ['pending','failed'])fs.writeFileSync(path.join(dir,`${f.fixture.toLowerCase().replaceAll(' ','-')}-${phase}.svg`),begin(360,322,`${f.fixture}: ${phase}`,true)+card(f.fixture,f.states[phase],0,0,true,false)+'</svg>');
