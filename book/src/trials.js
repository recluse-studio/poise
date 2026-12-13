/* Six interactive microapp rehearsals with live before/after preview cards. */
const trialBriefs=[
 ['Pegwell · Jump the middle peg','Select or drag the left peg across the middle peg into the empty right hole. Compare the before and after preview cards before committing.','A near miss keeps the peg selected. After a jump, Undo restores both pegs at once.','hand','Motor Control at Age Ten','The key rule is that the jumped peg disappears. Show the one-peg goal above the tray when requested.'],
 ['Dimloom · Toggle linked lenses','Tap an end lens to see two lenses flip, then undo and tap the center lens to darken all three at once.','An end press leaves one light on — a valid experiment that teaches the neighbor rule. Never auto-reset it.','minute','The First Sixty Seconds','Keep all three brass rims in the exact same positions so lit and dark read as states of the same lens.'],
 ['Wiretinker · Bridge the open circuit','Flip the red switch, then drag or tap the loose wire end to seat it on the right terminal and flip the switch again.','A working switch can move while the lamp stays dark if the wire is open. Give both parts clear feedback.','rooms','Teaching Through Level Design','Use the preview cards to show wire continuity and lamp state together without moving the switch.'],
 ['Reedpost · Deliver the sealed letter','Pick up the wax-sealed letter in the paper boat and deliver it to the matching leaf-seal postbox on Ada’s pier.','A missed drop keeps the letter with the boat. After delivery, the empty boat confirms the errand is done.','world','Two-Layer Pixel Worlds','Keep Ada’s lit window and roofline consistent across the main scene and miniature thought bubble.'],
 ['Wellroads · Wedge the fallen slab','Pick up the flat stone beside the traveler and test both edges of the slab to free the dragon’s pinned tail.','The wet far edge sheds the stone cleanly; the dry near corner holds the wedge and lifts the slab.','cues','Sound, Motion & Light','Let a wrong edge reject cleanly without a misleading half-lift that tricks the player into retrying it.'],
 ['Veilmote · Redact and save a copy','Cover the two sensitive bands on the left sample ticket, preview a separate copy on the right, then edit the left draft again.','This is a safe browser simulation that writes no real files. Only the sample ticket changes in memory.','retained','Files, Undo & Copies','Match the ticket notches and line lengths on both sheets so a draft mask is never confused with a saved copy.']
];
const initialModels=[{done:false},{lights:[true,true,true]},{join:false,on:true},{done:false},{done:false},{mask:0,copy:null}];
const trialInks=[
 ['#eadcb6','#17231f','#3c5242','#13201a','#ffbb6f','#7cad97','#788672','#c3ab78'],
 ['#f6dcbc','#231e2a','#574050','#17171e','#ffc067','#aa8aa5','#8b6d7e','#c0a48c'],
 ['#f2dfc8','#231c16','#594432','#281f16','#ffae51','#7da38c','#857568','#c4996d'],
 ['#f1e2bc','#10222d','#344d5d','#14242d','#ffb66d','#78acb3','#799091','#c6b18c'],
 ['#eddebc','#242419','#494a31','#1c2118','#ffb75a','#83a475','#8a8264','#c3af89'],
 ['#f7e4c4','#1b2021','#3a474a','#142328','#ffbc78','#72b7ac','#848980','#c2a677']
];
let trial=null, activeTrial=false;
const scenePath=i=>'boards/'+appStories[i].name.toLowerCase()+'/try';
const newTrial=i=>({i,state:initialModels[i],past:[],selection:null,proposal:null,miss:null,
  trace:null,show:false,words:false,caption:trialBriefs[i][1],origin:null});
const lensText=m=>m.lights.map(x=>x?'lit':'dark').join(', ');
const maskText=n=>['no covers','the upper band covered','the lower band covered','both bands covered'][n];
function describeTrial(i,m){
 switch(i){
 case 0:return m.done?'Only the right peg remains.':'Left and middle seats filled. Right seat empty.';
 case 1:return 'Lenses from left to right, '+lensText(m)+'.';
 case 2:return `Switch ${m.on?'on':'off'}. Lead ${m.join?'seated':'loose'}. Lamp ${m.on&&m.join?'lit':'dark'}.`;
 case 3:return m.done?'Letter at Ada’s. The boat is empty.':'Sealed letter in the boat. Empty slot on the far pier.';
 case 4:return m.done?'The stone holds. The tail is free.':'Stone by the path. A slab weighs on the tail.';
 case 5:return 'Working ticket, '+maskText(m.mask)+'. '+(m.copy===null?'No copy.':'Copy, '+maskText(m.copy)+'.');
 }
}
function trialSpots(i,m){
 // Center in the 640 by 400 drawing, accessible action and optional drag source.
 switch(i){
 case 0:return m.done?[]:[
  [164,209,'Pick up the left peg',1],[316,201,'Inspect the middle peg'],[466,225,'Land in the right hole']];
 case 1:return ['Left','Center','Right'].map((n,j)=>[172+144*j,247-13*j,n+' lens, '+(m.lights[j]?'lit':'dark')+'. Preview a press']);
 case 2:return [[139,212,'Turn the switch '+(m.on?'off':'on')],[279,274,m.join?'Lift the seated lead':'Pick up the loose lead',!m.join],[431,274,m.join?'Inspect the joined terminals':'Seat at the right terminal']];
 case 3:return m.done?[]:[[312,229,'Pick up the sealed letter',1],[550,147,'Pier at Ada’s house. Deliver to its box']];
 case 4:return m.done?[]:[[128,321,'Stone. Pick up the wedge',1],[309,315,'Near corner. Try the stone here'],[451,277,'Wet edge. Try the stone here']];
 case 5:return [[159,138,(m.mask&1?'Uncover':'Cover')+' the upper band'],[159,284,(m.mask&2?'Uncover':'Cover')+' the lower band'],
  [480,205,m.copy===m.mask?'Inspect this copy':'Preview a separate sample copy']];
 }
}
function trialTicket(t,m){
 const {box,ink,d,line,circle,paper,red,lead,sea,signal,hatch,halo,dotted}=t;
 const slip=(x,mask,edge)=>{
  let b=d(`M${x-125} 37h250v62q-24 13 0 26v150q-24 13 0 26v62h-250v-62q24-13 0-26V125q24-13 0-26Z`,edge,2.4,'#eee0c2');
  b+=line(x-92,78,x-24,78,paper,5)+circle(x+81,75,14,paper,2.5)+d(`M${x+73} 75h16m-8-8v16`,paper,2);
  for(let j=0;j<2;j++){
   const y=138+j*146;
   b+=repeat(4,k=>line(x-84,y-15+k*11,x+32+(j*54+k*11)%57,y-15+k*11,paper,3.2));
   if(mask&(1<<j))b+=box(x-93,y-25,183,55,paper,2,paper);
   if(x===159)b+=dotted(`M${x-99} ${y-31}h196v67h-196Z`,mask&(1<<j)?paper:'#804827',2.8);
  }
  return b+line(x-92,204,x+94,204,paper,1.5)+line(x-92,218,x+22,218,paper,1.5);
 };
 return slip(159,m.mask,ink)+
  (m.copy===null?dotted('M355 37h250v326H355Z',lead,3)+signal('save',443,166,75):slip(480,m.copy,sea))+
  (m.copy!==null&&m.mask!==m.copy?circle(480,201,42,red,3,paper)+signal('save',454,177,52):'');
}
function trialDrawing(t,i,m){
 switch(i){
 case 0:return pegScene(t,m.done?4:1);
 case 1:return lensScene(t,3,m);
 case 2:return wireScene(t,2,m);
 case 3:return postScene(t,m.done?5:2,m);
 case 4:return wellScene(t,m.done?5:2,m);
 case 5:return trialTicket(t,m);
 }
}
function trialTrace(t,a){
 const {i,state:m,selection:j,proposal:p,trace}=a,{circle,ellipse,dotted,arrow,d,line,ink,red,sea,halo}=t;
 const spots=trialSpots(i,m);
 const route=(path,x,y,angle)=>dotted(path,red,3.8)+arrow(x,y,angle)+ellipse(x,y,47,31,red,3);
 const picked=(index,rs=46)=>circle(...spots[index].slice(0,2),rs,red,3.5);
 let body='';
 if(j!==null&&spots[j]){
   body+=picked(j,53);
   if(i===0)body+=route('M191 165Q340 88 466 218',466,218,56);
   if(i===1){
    const start=Math.max(0,j-1),end=Math.min(2,j+1);
    for(let p=start;p<=end;p++)body+=ellipse(spots[p][0],spots[p][1],62,42,red,3);
    body+=d(`M${spots[start][0]} ${181-13*start}v-18l${144*(end-start)} ${-13*(end-start)}v18`,red,3.5);
   }
   if(i===2)body+=route('M306 247Q370 182 431 274',431,274,54);
   if(i===3)body+=route('M357 213Q455 173 550 147',550,147,-16);
   if(i===4){
     body+=ellipse(309,315,42,29,red,3)+ellipse(451,277,42,29,red,3);
     if(p)body+=route('M173 334Q228 366 309 315',309,315,-30);
   }
 }
 if(i===1&&j===null&&trace!=null){
  for(let k=0;k<3;k++)if(Math.abs(k-trace)<=1)body+=line(spots[k][0]-34,spots[k][1]+43,spots[k][0]+34,spots[k][1]+37,sea,5);
 }
 if(a.miss){
   const [x,y]=a.miss;
   body+=d(`M${x-13} ${y-13}l26 26m0-26-26 26`,red,5);
   if(i===4&&x>400)body+=dotted('M460 295q15 45 67 42',red,4)+arrow(527,337,-4);
 }
 return body;
}
function trialArt(a){
 const {i,state}=a, t=desk(124+i*82,trialInks[i]);
 const drawing=t.frame(trialDrawing(t,i,state)+trialTrace(t,a),describeTrial(i,state));
 const spots=trialSpots(i,state).map(([x,y,label,drag],j)=>
  button('touchplate:'+j,`<span class="${a.words?'trialName':'sr'}">${[['Left peg','Middle','Hole'],['Left lens','Center','Right lens'],['Switch','Lead','Terminal'],['Letter','Pier'],['Stone','Near','Wet'],['Upper','Lower','Copy']][i][j]}</span>`,'','hotspot',`aria-label="${esc(label)}" aria-pressed="${a.selection===j}" style="left:${x/6.4}%;top:${y/4}%" ${drag?'data-lift':''}`)).join('');
 return `<div class="copperEtch ${a.show?'exposed':''}" data-trial="${i}">${drawing}${spots}<span class="traveller" hidden></span></div>`;
}

// At small sizes, leave out the room. Keep the relation, the member count and
// the two ends of the action. The cards double as cancel and commit controls.
function trialProof(i,m){
 const t=desk(144+6*i),{ink,paper,chalk,red,lead,box,d,line,ellipse,circle,seal,lamp,halo,letter}=t;
 let b='';
 const x=j=>40+j*75;
 if(i<=1)b=repeat(3,j=>{
  if(i===0)return ellipse(x(j),63,21,8,ink,3,lead)+((j===2)===m.done?t.g(x(j),63,d('M-13 0l7-27Q-23-51 0-53Q23-51 6-27L13 0Z',ink,3,ink)+line(-8,-26,8,-26,chalk,3)):``);
  const on=m.lights[j];
  return circle(x(j),45,21,ink,3.2,on?chalk:ink)+(on?halo(x(j),45,25,red,10)+circle(x(j),45,13,red,3):'');
 });
 if(i===2)b=d(`M21 60h31M21 60l${m.on?20:-15}-32`,ink,3.5)+circle(m.on?41:6,28,5,ink,2,red)+
   box(21,60,18,8,ink,2,ink)+d(`M52 60L96 ${m.join?60:29}`,ink,8)+box(88,m.join?52:21,16,16,ink,1,ink)+
   box(118,50,23,20,ink,1.6,ink)+line(109,60,116,60,m.join?ink:paper,m.join?9:10)+
   (m.join?line(96,60,131,60,ink,8):'')+line(131,60,182,60,ink,5)+lamp(179,42,m.join&&m.on,.81);
 if(i===3)b=d('M7 54H100L79 74H25ZM18 54L54 31L78 54',ink,3)+box(141,24,67,53,ink,3)+seal(175,50,1.5)+
   (m.done?letter(174,27,.87,-5):letter(52,33,.87,-5));
 if(i===4)b=d(m.done?'M119 23Q178 45 203 7Q194 78 119 38Z':'M83 64Q158 49 203 20Q165 79 83 74Z',ink,3,lead)+
   t.g(122,m.done?46:53,box(-52,-28,105,33,ink,3,paper)+line(-49,-6,52,-6,ink,2),1,m.done?14:0)+
   t.g(m.done?85:29,m.done?54:70,d('M-20 5l34-15 9 15Z',red,3,red));
 if(i===5)b=[m.mask,m.copy].map((n,j)=>t.g(29+102*j,7,n===null?t.dotted('M0 0h70v76H0Z',lead,3):box(0,0,70,76,ink,3,chalk)+
    [1,2].map((bit,k)=>n&bit?box(8,17+k*29,54,15,ink,1,ink):line(9,24+k*29,59,24+k*29,lead,2.4)).join(''))).join('');
 return t.frame(b,describeTrial(i,m),'0 0 230 90').replace('role="img"','aria-hidden="true"');
}
function trialDock(a){
 const {i,state,proposal,selection}=a,p=proposal??state;
 const names=['Jump','Change','Seat','Deliver','Place','Copy'];
 const card=(cmd,draw,label,caption)=>button(cmd,trialProof(i,draw)+(a.words?`<span>${caption}</span>`:''),'','modelCard',`aria-label="${esc((label.startsWith(caption)?'':caption+'. ')+label+'. '+describeTrial(i,draw))}"`);
 return `<div class="decisionRail${proposal?' choosing':''}">${proposal?
    card('trialcancel',state,'Cancel and keep the current arrangement','Keep')+icon('forward')+card('trialapply',p,names[i]+' in this study',names[i]):
    `${selection!==null?button('trialcancel',mark('close',21)+' Cancel','','bare'):''}<span class="liveStatus">${esc(describeTrial(i,state))}</span>`}</div>`;
}
function trialControls(a){
 const {i,past,selection,proposal,words,show}=a;
 if(firstOpen())return silentControls(a);
 const row=`<div class="trialBar">
 ${button('trialundo',mark('undo',20)+' Undo','','bare',past.length&&!proposal&&selection===null?'':'disabled')}
 ${button('trialkey',mark('target',20)+' Targets','','bare',`aria-pressed="${show}"`)}
 ${button('trialwords','Labels','','bare',`aria-pressed="${words}"`)}
 ${tool('trialreset','turn','Reset this scene')}</div>`;
 return `${row}${trialArt(a)}${trialDock(a)}`;
}
function trialReading(a){
 const [title,open,note,link,chapter]=trialBriefs[a.i];
 return `<div class="eyebrow">${appStories[a.i].name} &nbsp; / &nbsp; Working study</div>
 <h2>${title}</h2><p>${a.caption}</p>
 <div class="annotation"><span class="tiny">Watch the consequence</span><p>${note}</p></div>
 <a class="trialConnection" href="#${link}">${chapter} ${icon('out',16)}</a>`;
}
function trialPage(a){
 return `<div id="trialArea" class="stage" data-arrows><div id="experiment" class="boardArt">${trialControls(a)}</div>
 <div id="experimentText" class="direction">${trialReading(a)}</div></div>
 <p class="fine trialGuide">Tap an object, then its destination. You can also drag a loose piece. Where two pictures appear, choose the arrangement to keep. Use the arrows to move between parts or between the two pictures. Escape cancels a proposal. Reset clears this study.</p>`;
}
function trialUpdate(caption,focus=''){
 if(caption)trial.caption=caption;
 const previous=document.activeElement?.dataset.cmd;
 $('#experiment').innerHTML=trialControls(trial);
 $('#experimentText').innerHTML=trialReading(trial);
 const sel=key=>key&&$(`#experiment button[data-cmd="${key}"]:not(:disabled)`);
 const next=sel(focus)||sel(previous)||$('.hotspot')||sel('trialundo')||sel('trialreset')||sel('firstDoor');
 if(next)next.focus({preventScroll:true});
 frameTrial();
 say([caption,describeTrial(trial.i,trial.state),trial.proposal?'Preview. '+describeTrial(trial.i,trial.proposal)+' Choose either picture.':''].join(' '));
}
function forgetProposal(a){
 a.miss=a.origin=a.selection=a.proposal=null;
}
function acceptTrial(a,m,caption,focus){
 const was=a.state;
 if(a.i!==5||was.mask!==m.mask)a.past.push({state:was,trace:a.trace});
 a.trace=a.selection;
 a.state=m;forgetProposal(a);
 trialUpdate(caption,focus);
 tone('wood');
}
function pickTrial(a,j){
 a.selection=j;a.origin=j;
 a.miss=a.proposal=null;
}
function proposeTrial(a,m,caption){
 a.proposal=m;
 trialUpdate(caption+' The first picture keeps what you have. The second makes the change.','trialcancel');
}
function rejectTrial(a,x,y,caption){
 a.miss=[x,y];a.proposal=null;
 trialUpdate(caption,'touchplate:'+a.selection);
}
function touchPlate(j){
 const a=trial,{i,state:m}=a;
 a.miss=null;
 if(a.proposal&&a.selection===j&&i!==1)return commands.trialcancel();
 if(a.proposal?.done||a.proposal?.join)a.proposal=null;
 switch(i){
 case 0:
   if(j===0){pickTrial(a,j);return trialUpdate('The left peg is in hand. It still owns its seat.');}
   if(j===1)return rejectTrial(a,316,201,'There is no seat for a second peg here. Both pieces stay on the tray.');
   if(a.selection!==0)return trialUpdate('A landing needs a jumper. The far socket is empty.');
   return proposeTrial(a,{done:true},'Count the seats that would empty.');
 case 1:
   pickTrial(a,j);
   return proposeTrial(a,{lights:m.lights.map((v,k)=>Math.abs(j-k)<=1?!v:v)},j===1?'A center press reaches both neighbors.':'At the end the other edge is beyond reach.');
 case 2:
   if(j===0)return acceptTrial(a,{...m,on:!m.on},m.join?(m.on?'The light goes out. The lead stays put.':'The whole length of wire now reaches the lamp.'):'The knob moved. The break in the wire is still there.','touchplate:0');
   if(j===1&&m.join)return acceptTrial(a,{...m,join:false},'The contact is open. The lever stays where it was.','touchplate:1');
   if(j===1){pickTrial(a,j);return trialUpdate('The loose end can reach across the gap.');}
   if(m.join)return trialUpdate('Both ends are seated. Try the switch.');
   if(a.selection!==1)return trialUpdate('The right terminal is empty. The loose end is on the left.');
   return proposeTrial(a,{...m,join:true},m.on?'A bridge would light the filament.':'The switch is off. Closing the gap alone will leave the lamp dark.');
 case 3:
   if(j===0){pickTrial(a,j);return trialUpdate('The leaf in the wax has a twin on the far bank.');}
   if(a.selection!==0)return trialUpdate('The box on the pier is empty. What does its seal match?');
   return proposeTrial(a,{done:true},'Look at the boat in the second picture.');
 case 4:
   if(j===0){pickTrial(a,j);return trialUpdate('The stone is in hand. Compare the two edges of the slab.');}
   if(a.selection!==0)return trialUpdate('The slab is heavy. Look for something that might fit beneath an edge.');
   if(j===2)return rejectTrial(a,466,308,'The wet edge shed the stone. It is still in hand. The tail has stayed where it was.');
   return proposeTrial(a,{done:true},'The near corner would hold the wedge.');
 case 5:
   if(j!==2)return acceptTrial(a,{...m,mask:m.mask^(1<<j)},'Look at the same band on the other side. Only the working ticket changed.','touchplate:'+j);
   if(m.copy===m.mask)return trialUpdate('The two tickets match. Change either band on the working sheet.');
   pickTrial(a,j);
   return proposeTrial(a,{...m,copy:m.mask},'The left ticket stays. The right would show a separate sample copy.');
 }
}

commands.touchplate=(b,j)=>touchPlate(+j);
commands.trialapply=()=>{
 const a=trial;
 if(!a.proposal)return;
 const m=a.proposal;
 const caption=['The jumper changed places. The peg it crossed came out too.',
   m.lights?.some(Boolean)?'The remaining light belongs to the last press. Try another lens or put the old pattern back.':'All three are dark. Undo and see which lenses that press affected.',
   m.on?'The filament has caught. Throw the switch once more.':'A closed path with a dark lamp. Now try the switch.',
   'Ada is at the pier. Where would you look for the letter now?',
   'The slab tilts. See how high the tip of the tail can go.',
   'A copy of this sample appears on the right. Try changing the working ticket on the left.'][a.i];
 acceptTrial(a,m,caption,'touchplate:'+a.selection);
};
commands.trialcancel=()=>{
 const a=trial;
 const j=a.origin;
 forgetProposal(a);
 trialUpdate('The old arrangement stays. Nothing has been spent.','touchplate:'+j);
};
commands.trialundo=()=>{
 const a=trial;
 if(!a.past.length||a.proposal||a.selection!==null)return;
 const previous=a.past.pop();
 a.state=a.i===5?{...previous.state,copy:a.state.copy}:previous.state;
 a.trace=previous.trace;forgetProposal(a);
 trialUpdate(a.i===5?'Undo restores the working bands. The copy stays exactly where it was.':'The preceding arrangement has returned. Look for everything that came back.');
 tone('felt');
};
commands.trialreset=()=>{
 const a=trial;
 trial={...newTrial(a.i),show:a.show,words:a.words};
 trialUpdate(trial.caption);
};
commands.trialkey=()=>{
 trial.show=!trial.show;
 trialUpdate();
};
commands.trialwords=()=>{
 trial.words=!trial.words;
 trialUpdate();
};
// Follow only a loose object, never a swipe across the surface or over prose.
// A release outside a receiver keeps the selection. A cancelled pointer is inert.
function bindTrials(){
 const host=$('#storyframe');
 let carry=null,suppress=null;
 host.onclick=e=>{
  if(!activeTrial)return;
  // Suppress only the click synthesized from the same completed drag.
  if(suppress&&e.detail>0&&e.timeStamp-suppress.t<480&&Math.hypot(e.clientX-suppress.x,e.clientY-suppress.y)<5){
   suppress=null;e.stopPropagation();e.preventDefault();return;
  }
  if(e.target.closest('button'))return;
  const cell=e.target.closest('.copperEtch');
  if(!cell||trial.selection===null)return;
  if(trial.proposal||trial.i===4){commands.trialcancel();return}
  const box=cell.getBoundingClientRect();
  rejectTrial(trial,clamp((e.clientX-box.left)/box.width*640,18,622),clamp((e.clientY-box.top)/box.height*400,18,382),'The piece is still in hand. Choose its seat or cancel.');
 };
 const clear=()=>{
  if(carry){
   const ghost=$('.traveller',host);
   if(ghost)ghost.hidden=true;
   if(carry.b.hasPointerCapture(carry.id))carry.b.releasePointerCapture(carry.id);
   carry=null;
  }
 };
 host.onpointerdown=e=>{
  if(!activeTrial||!e.isPrimary||e.button!==0||panel.open)return;
  suppress=null;
  const b=e.target.closest('[data-lift]');
  if(!b)return;
  const el=b.closest('.copperEtch');
  b.setPointerCapture(e.pointerId);
  carry={el,b,id:e.pointerId,x:e.clientX,y:e.clientY,j:+b.dataset.cmd.split(':')[1],moved:false};
 };
 host.onpointermove=e=>{
   if(!carry||carry.id!==e.pointerId)return;
   const {el,x,y}=carry,dx=e.clientX-x,dy=e.clientY-y;
   if(!carry.moved&&Math.hypot(dx,dy)<7)return;
   const r=el.getBoundingClientRect(),g=$('.traveller',el);
   if(!carry.moved){
    const t=desk(78),parts=['M-9 21l4-24a11 11 0 1 1 10 0l4 24Z','','M-25 0q20 12 31-3M6-8h17V2H6Z','M-22-13h44v26h-44ZM-22-13L0 4l22-17','M-19 4l30-15 9 14-32 8Z'];
    g.innerHTML=t.frame(t.d(parts[trial.i],t.ink,2.7,t.chalk),'Carried piece','-30 -30 60 60').replace('role="img"','aria-hidden="true"');
    g.hidden=false;
   }
   carry.moved=true;
   g.style.left=clamp(e.clientX-r.left,0,r.width)+'px';
   g.style.top=clamp(e.clientY-r.top,0,r.height)+'px';
 };
 host.onpointercancel=host.onlostpointercapture=e=>{if(carry?.id===e.pointerId)clear()};
 host.onpointerup=e=>{
  if(!carry||carry.id!==e.pointerId)return;
  const {el,b,j,moved}=carry,r=el.getBoundingClientRect();
  clear();
  if(!moved)return;
  suppress={t:e.timeStamp,x:e.clientX,y:e.clientY};
  const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.hotspot');
  pickTrial(trial,j);
  if(hit&&el.contains(hit)&&hit!==b){touchPlate(+hit.dataset.cmd.split(':')[1]);return}
  const x=clamp((e.clientX-r.left)/r.width*640,18,622),y=clamp((e.clientY-r.top)/r.height*400,18,382);
  rejectTrial(trial,x,y,'That release missed a seat. The piece stays selected. You can reach the destination with one tap.');
 };
 host.onkeydown=e=>{
  if(!activeTrial||panel.open)return;
  if(e.key==='Escape'&&(carry||trial.selection!==null||trial.proposal)){
   e.preventDefault();
   if(carry)clear();
   else commands.trialcancel();
  }
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  const group=e.target.matches('.hotspot')?'.hotspot':e.target.matches('.choosing .modelCard')?'.choosing .modelCard':null;
  if(!group)return;
  e.preventDefault();
  const all=$$(group,host),delta=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
  all[clamp(all.indexOf(e.target)+delta,0,all.length-1)].focus();
 };
}
function frameTrial(){
 const a=$('#experiment');
 if(!a||!activeTrial||firstOpen())return;
 const upper=Math.max(0,$('#head').getBoundingClientRect().bottom)+7, lower=Math.min(innerHeight,$('#foot').getBoundingClientRect().top)-8;
 const box=a.getBoundingClientRect(),space=lower-upper;
 if(box.height>space&&getComputedStyle($('#head')).position==='static'){a.scrollIntoView({block:'center'});return}
 if(box.bottom>lower||box.top<upper)window.scrollBy({top:Math.ceil(box.top-upper-Math.max(0,Math.min(space-box.height,79))),behavior:'instant'});
}
function refreshTrial(){
 trial=newTrial(story);
 $('#storyframe').innerHTML=trialPage(trial);
 bindTrials();frameTrial();
 setPath(scenePath(story));
 say(appStories[story].name+'. '+describeTrial(story,trial.state));
}
commands.editStrip=(b,n)=>{
 if(n==='2'){go(firstPath(story));return}
 if(activeTrial===Boolean(+n))return;
 selectChoice(b.parentElement,+n);
 activeTrial=Boolean(+n);
 $('.strips').hidden=activeTrial;
 if(activeTrial)refreshTrial();
 else stepTo(frameNo);
};

/* Give the pictures a turn alone. No timer teaches a solution during a first
   reading. The threshold opens ordinary language and the other book controls. */
const firstPath=i=>'boards/'+appStories[i].name.toLowerCase()+'/first';
const firstOpen=()=>document.body.hasAttribute('data-first');
const finishedStudy=a=>a.state.done||[false,a.state.lights?.every(v=>!v),a.state.join&&a.state.on,false,false,a.state.copy===3&&a.state.mask===3][a.i];
function silentControls(a){
 const symbols=PACKET.roles[appStories[a.i].name].symbols.map(r=>r.icon_id);
 const key=(cmd,label,art)=>button(cmd,art,'','firstKey',`aria-label="${esc(label)}"`);
 const back=a.past.length&&!a.proposal&&a.selection===null;
 const old=a.past.at(-1);
 const reverse=back?(symbols.includes('sys.undo')?mark('undo',30):trialProof(a.i,old.state)):'';
 const confirm=a.proposal?trialDock(a):
  `<div class="decisionRail">${a.selection!==null?
    button('trialcancel',trialProof(a.i,a.state),'','modelCard',`aria-label="Cancel selection. ${esc(describeTrial(a.i,a.state))}"`):
    finishedStudy(a)&&symbols.includes('state.valid')?mark('valid',32):''}
   <span class="sr">${esc(describeTrial(a.i,a.state))}</span></div>`;
 const [head,foot]=upright(a.i);
 return `<div class="firstRail">${key('firstDoor','Studio door. Help and return to the book',mark('door',32))}
 ${back?key('trialundo','Undo. Restore the previous arrangement',reverse):''}</div><div class="longFrame">${head}${trialArt(a)}${foot}</div>${confirm}`;
}
function firstScene(){
 document.body.dataset.first=appStories[story].name;
 document.title=appStories[story].name+' · First look · Recluse Studio';
 $page.innerHTML=`<article id="firstPage"><h1 class="sr">${appStories[story].name} · First look</h1>
 <div id="storyframe" data-arrows><div id="experiment">${trialControls(trial)}</div>
 <div id="experimentText" hidden></div></div></article>`;
 bindTrials();
 const exit=e=>{
  if(e.key!=='Escape'||panel.open||e.defaultPrevented)return;
  e.preventDefault();
  if(trial.selection!==null||trial.proposal)commands.trialcancel();
  else commands.firstDoor();
 };
 document.addEventListener('keydown',exit);
 cleanup=()=>document.removeEventListener('keydown',exit);
}
commands.firstDoor=()=>{
 const a=appStories[story],n=trial;
 modal('The studio door',`<div class="reading firstGuide">
 <div class="eyebrow">${a.name} &nbsp; / &nbsp; First look</div>
 <h3>${trialBriefs[story][0]}</h3>
 <p>${esc(n.caption)}</p><p>${esc(describeTrial(story,n.state))} ${n.proposal?'The first picture keeps this arrangement. The second applies the change.':''}</p>
 <p class="fine">This rehearsal waits for you. The small picture under a selection puts it back. Escape cancels. Opening this door keeps the position.</p>
 <div class="actions">${button('close','Back to the scene','back','primary')}${button('firstHelp',n.show?'Hide targets':'Show targets','','bare')}</div>
 ${button('firstHelp:words',n.words?'Hide names':'Show names on the drawing','','bare')}
 <details><summary>The task and other ways in</summary>
 <p>${a.task}</p><p>${a.access}</p>
 <p>Use Tab to reach a part, then Enter. On a Mac, try Option and Tab together. The arrows move between parts or between pictures. You can tap instead of dragging. These six scenes use made-up objects. Each scene begins again on a fresh visit.</p></details>
 <div class="actions">${button('explainScene','Read this position','book')}${button('firstReset','Clear this rehearsal','turn','bare')}</div>
 <div class="firstPaths"><a class="bare" href="#${platePath(story,0)}">${icon('grid',17)} Storyboard</a>
 <a class="bare" href="#${firstPath((story+1)%6)}">${appStories[(story+1)%6].name} ${icon('forward',17)}</a></div>
 ${button('contents','Book contents','menu','bare')}</div>`,'drawer');
};
commands.firstHelp=(b,names)=>{
 closePanel();
 if(names)commands.trialwords();else commands.trialkey();
 say(names?(trial.words?'Names shown.':'Names hidden.'):(trial.show?'Targets shown.':'Targets hidden.'));
};
commands.firstReset=()=>{closePanel();commands.trialreset()};
commands.explainScene=()=>{
 const a=trial;
 closePanel();setPath(scenePath(story));
 route();trial=a;
 trialUpdate(null,a.proposal?'trialcancel':'touchplate:'+(a.selection??0));
};

/* The portrait compositions extend the world above and below the hand.
   The action and its receivers keep the same positions on the middle plate. */
const surrounds=[];
function upright(i){
 if(surrounds[i])return surrounds[i];
 const t=desk(881+i*196,trialInks[i]);
 const {ink,paper,lead,red,wash,pale,sea,g,d,r,paleLayer,box,circle,ellipse,line,hatch,windowPane,pin}=t;
 const field=()=>repeat(55,k=>{
  const x=r()*642,y=r()*189,s=r()*3;
  return k%8?circle(x,y,s*.28,pale,.8,lead):d(`M${x-s} ${y}h${s*2}m-${s} -${s}v${s*2}`,lead,1);
 });
 const rails=()=>repeat(9,j=>line(75*j,10,75*j-6,182,pale,.9));
 const tree=(x,y,s)=>g(x,y,d('M0 0L-34 8 -21 -14 -27 -10 -15 -39 -19 -27 -5 -104 11 -36 7 -39 25 -14 15 -17 31 6Z',pale,.91,wash)+line(0,-75,0,13,lead),s);
 const vine=(x,y,s,rot)=>g(x,y,d('M0 0q16 74 1 171M-3 20Q-2 82 -32 97',lead,2)+repeat(7,k=>g(6,55+k*16,d('M0 0Q-11 -23 -35 -17Q-27 0 0 0Q13 -14 36 -8Q17 9 0 0',lead,1.4,wash),1-k*.095,10)),s,rot);
 const sweep=(c,v,h)=>repeat(c,k=>{const x=r()*660-10,y=v+r()*h;return line(x,y,x+6+r()*46,y+1,sea,.7+r())});
 let above='',below='';
 if(i===0){
  above=field()+d('M-20 150L320 -10 663 150M-8 159L320 3 651 163M0 163H640V172H0M321 0V193M100 193L240 42M568 193L403 41M250 193L286 21M408 193L361 23',lead,2)+
   repeat(7,k=>line(60+k*82,163,60+k*82+22,134,lead,1.2))+vine(65,-24,1.06,-6)+vine(517,-41,1.18,-12);
  below=d('M0 9H640M0 24H640M0 73H640M0 119H640M0 167H640M74 24V73M462 73v46m-287 0v48M603 119v48',lead,1.5)+sweep(34,30,149)+vine(12,231,1.35,202)+vine(557,245,1.06,174);
 }else if(i===1||i===2){
  above=rails()+d('M0 154H640V173H0ZM0 16H640M0 22H640M225 22V190M235 22V190M424 23V190M434 23V190',lead,2)+
   repeat(8,j=>g(36+j*79,153,
    i===1?d('M-20 -4v-52h5v-10h30v10h5v52Z',lead,1.3,wash)+ellipse(0,-48,20,6,lead)+ellipse(0,-5,20,5,lead)+circle(-1,-28,12,pale,1):
    d('M-22 0V-28h44v28ZM-14 -28v-20h28v20M-9 -50V-74M10 -48v-19M-22 -8h44M-22 -14h44',lead,1.3,wash),.6+r()*.79));
  below=d('M49 0v97h53V0M540 0v97h48V0M0 97H640M0 112H640M0 178H640M85 37h476v26H85Z',lead,1.7)+
   hatch('M51 1H91V95H51ZM551 2H588V96H551ZM85 40H558V61H85Z',lead,.55)+pin(92,51)+pin(547,51)+sweep(48,104,74);
 }else if(i===3||i===4){
  above=i===3?field()+d('M-6 134Q16 124 35 127Q91 91 148 127Q177 119 212 134H-6M430 67h167M411 76h212M260 165h96m11 0h51',pale,1.4)+
   d('M52 45l7 9 39 6-41 1M483 127l4 5 14 2-15 2',lead,1.4):
   field()+d('M0 175Q57 114 109 154T302 155Q393 133 448 155Q527 125 640 124',pale,1.2)+
   repeat(9,j=>tree(466+j*23,185+j%3*4,.4+r()*.55))+
   vine(68,-28,1.14,4)+vine(522,-51,1.1,11);
  below=i===3?sweep(90,1,178)+d('M29 -2Q32 20 53 22L80 0M48 -2L54 22 64 -3M525 0Q552 42 578 -1M588 -2Q590 7 611 0M12 24H89M521 23H623M566 11H634M29 30H65M531 32H560',lead,2)+
   repeat(8,k=>g(k%2?k*17:641-k*11,188,d('M0 0Q8 -86 -50 -130Q-7 -71 0 0Q4 -85 43 -111Q27 -77 0 0M3 -9Q49 -93 56 -80',lead,1.7,wash),.65+r()*.65)):
   d('M69 0L-4 75M467 0Q518 51 686 52M40 162h169m86 -12h55m54 12l123 -19',lead,1.5)+
    repeat(25,k=>{const x=r()*643,y=12+r()*170;return g(x,y,d('M-8 0L22 -4l24 5-20 6-48 1Z',pale,1.2,wash),.5+r()*.84)});
 }else{
  above=d('M0 181H640M0 15H640M0 151H640M318 17v133',pale,2)+repeat(2,j=>g(160+320*j,74,box(-105,-38,210,84,lead,1.7)+box(-47,-10,94,37,lead,1.3,wash)+pin(-79,2)+pin(79,2)));
  below=d('M0 25H640M0 41H640M37 42v105h564V42M316 46v102',lead,1.4)+sweep(37,54,88)+pin(175,92)+pin(460,92);
 }
 const pane=b=>t.frame(paleLayer(b,.5),'','0 0 640 190').replace('role="img"','aria-hidden="true"');
 return surrounds[i]=[pane(above),pane(below)];
}

