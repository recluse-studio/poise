const PEGWELL_START = 1035332760n;
const PEGWELL_REFERENCE_ID = "PW16";

const PEG_HOLES = (() => {
  const holes = [];
  for (let row = 0; row < 7; row += 1) {
    for (let column = 0; column < 7; column += 1) {
      if ((row >= 2 && row <= 4) || (column >= 2 && column <= 4)) {
        holes.push({ column, row });
      }
    }
  }
  return holes;
})();

const holeIndex = new Map(PEG_HOLES.map((hole, index) => [`${hole.column},${hole.row}`, index]));

const PEG_JUMPS = (() => {
  const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const moves = [];
  PEG_HOLES.forEach((hole, from) => {
    directions.forEach(([dx, dy]) => {
      const over = holeIndex.get(`${hole.column + dx},${hole.row + dy}`);
      const to = holeIndex.get(`${hole.column + 2 * dx},${hole.row + 2 * dy}`);
      if (over !== undefined && to !== undefined) moves.push({ from, over, to });
    });
  });
  return moves;
})();

function pegOccupied(mask, index) {
  return (mask & (1n << BigInt(index))) !== 0n;
}

function countPegs(mask) {
  let count = 0;
  for (let index = 0; index < PEG_HOLES.length; index += 1) {
    if (pegOccupied(mask, index)) count += 1;
  }
  return count;
}

function legalPegMoves(mask, from = null) {
  return PEG_JUMPS.filter((move) => (
    (from === null || move.from === from)
    && pegOccupied(mask, move.from)
    && pegOccupied(mask, move.over)
    && !pegOccupied(mask, move.to)
  ));
}

function applyPegMove(mask, move) {
  const legal = legalPegMoves(mask, move.from).some((candidate) => (
    candidate.over === move.over && candidate.to === move.to
  ));
  if (!legal) throw new Error("Illegal Pegwell reference move");
  return mask ^ (1n << BigInt(move.from)) ^ (1n << BigInt(move.over)) ^ (1n << BigInt(move.to));
}

function reversePegMove(mask, move) {
  if (pegOccupied(mask, move.from) || pegOccupied(mask, move.over) || !pegOccupied(mask, move.to)) {
    throw new Error("Pegwell reference move is not reversible from this state");
  }
  return mask ^ (1n << BigInt(move.from)) ^ (1n << BigInt(move.over)) ^ (1n << BigInt(move.to));
}

function dimloomFootprint(index) {
  if (!Number.isInteger(index) || index < 0 || index >= 25) return [];
  const row = Math.floor(index / 5);
  const column = index % 5;
  return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([dx, dy]) => ({ column: column + dx, row: row + dy }))
    .filter((cell) => cell.column >= 0 && cell.column < 5 && cell.row >= 0 && cell.row < 5)
    .map((cell) => cell.row * 5 + cell.column);
}

function dimloomToggleMask(index) {
  return dimloomFootprint(index).reduce((mask, cell) => mask | (1 << cell), 0);
}

const DIMLOOM_START = dimloomToggleMask(12);

function dimloomLit(mask, index) {
  return (mask & (1 << index)) !== 0;
}

function pressDimloom(mask, index) {
  if (!Number.isInteger(index) || index < 0 || index >= 25) {
    throw new Error("Invalid Dimloom reference lens");
  }
  return mask ^ dimloomToggleMask(index);
}

function spatialNeighbor(cells, index, key) {
  const current = cells[index];
  if (!current) return null;
  const delta = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }[key];
  if (!delta) return null;
  const [dx, dy] = delta;
  const target = cells.findIndex((cell) => cell.column === current.column + dx && cell.row === current.row + dy);
  return target >= 0 ? target : null;
}

function recoverySnapshot(snapshot) {
  if (!snapshot || snapshot.beforeMask === undefined || snapshot.afterMask === undefined) {
    throw new Error("A reversible relation snapshot is required");
  }
  return {
    ...snapshot,
    beforeMask: snapshot.afterMask,
    afterMask: snapshot.beforeMask,
    recovery: true,
  };
}

function cloneState(state) {
  return {
    ...state,
    history: state.history.map((entry) => ({ ...entry })),
    pending: state.pending ? { ...state.pending } : null,
    selected: state.selected,
    lastRelation: state.lastRelation ? { ...state.lastRelation } : null,
  };
}

// Shared proposal fixture only. No storage, product state or native UI writes.
function initial(snapshot) {
  return {working:{revision:0,snapshot},retained:{revision:0,snapshot},attempt:null,sequence:0,phase:'retained'};
}
function edit(s,snapshot) {
  return {...s,working:{revision:s.working.revision+1,snapshot},phase:s.phase==='pending'?'pending':'unsaved'};
}
function begin(s) {
  if(s.phase==='pending') return s; // one live attempt; held input cannot duplicate it
  if(s.working.revision===s.retained.revision) return s;
  return {...s,sequence:s.sequence+1,attempt:{id:s.sequence+1,...s.working},phase:'pending'};
}
function settle(s,id,outcome) {
  if(s.phase!=='pending'||s.attempt?.id!==id) return s;
  if(outcome==='failed') return {...s,phase:'failed'};
  if(outcome!=='acknowledged') throw new Error('Unknown retention outcome');
  const retained={revision:s.attempt.revision,snapshot:s.attempt.snapshot};
  return {...s,retained,attempt:null,phase:retained.revision===s.working.revision?'retained':'unsaved'};
}
function semantics(s,name) {
  const relation=`${name}. Working revision ${s.working.revision}; confirmed retained revision ${s.retained.revision}.`;
  if(s.phase==='pending')return `${relation} Saving revision ${s.attempt.revision}. No retry while that attempt is active.`;
  if(s.phase==='failed')return `${relation} Save attempt for revision ${s.attempt.revision} failed. Working result preserved. Retry save requests the current revision without repeating the action.`;
  if(s.phase==='retained')return `${relation} Current revision retained through the fixture's declared acknowledgement.`;
  return `${relation} Current changes are not yet retained. Save current revision.`;
}

const FIXTURES=[
 {id:'pegwell',name:'Pegwell',before:String(PEGWELL_START),after:String(applyPegMove(PEGWELL_START,{from:11,over:10,to:9}))},
 {id:'dimloom',name:'Dimloom',before:DIMLOOM_START,after:pressDimloom(DIMLOOM_START,12)},
 {id:'move',name:'Task move',before:[true,false],after:[false,true]},
 {id:'copy',name:'Task copy',before:[true,false],after:[true,true]}
];
function start(id='pegwell') {
 const f=FIXTURES.find(f=>f.id===id); if(!f)throw new Error('Unknown fixture');
 return {fixture:f,save:initial(f.before),actions:0,preview:null,modal:null,returnFocus:null,helpReturnFocus:null,screen:'detail',attemptIds:[],notice:'Initial fixture. No real storage is used.'};
}
function describe(f,snapshot){
 if(f.id==='pegwell')return [9,10,11].map(i=>`hole ${i}: ${(BigInt(snapshot)&(1n<<BigInt(i)))!==0n?'occupied':'empty'}`).join('; ');
 if(f.id==='dimloom'){const lit=Array.from({length:25},(_,i)=>i).filter(i=>(snapshot&(1<<i))!==0);return lit.length?`lit lenses: ${lit.map(i=>`row ${Math.floor(i/5)+1}, column ${i%5+1}`).join('; ')}`:'all lenses dark';}
 return `left location ${snapshot[0]?'contains card':'empty'}; right location ${snapshot[1]?'contains card':'empty'}`;
}
function status(s){return `${semantics(s.save,s.fixture.name)} Working arrangement: ${describe(s.fixture,s.save.working.snapshot)}. Retained arrangement: ${describe(s.fixture,s.save.retained.snapshot)}. Fixture edits committed: ${s.actions}. ${s.notice}`;}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function transition(s,event){
 let n=s,focus=null;
 const background=['ACK','FAIL','STALE_ACK'].includes(event.type);
 if(s.modal==='help'&&!background&&!['CLOSE_HELP','BACK'].includes(event.type))return {state:s,focus:null};
 if(s.screen==='overview'&&!background&&!['RETURN','SWITCH'].includes(event.type))return {state:s,focus:null};
 const launch=base=>{const save=begin(base.save);return {...base,save,attemptIds:save===base.save?base.attemptIds:[...base.attemptIds,save.attempt.id]};};
 switch(event.type){
 case 'PREVIEW':
  if(s.preview!==null)return {state:s,focus:null};
  n={...s,preview:same(s.save.working.snapshot,s.fixture.before)?s.fixture.after:s.fixture.before,returnFocus:event.opener||'preview'};focus='commit';break;
 case 'COMMIT':
  if(s.preview===null)break;
  n=launch({...s,save:edit(s.save,s.preview),actions:s.actions+1,preview:null,notice:'Fixture edit applied once. Save outcome is controlled below.'});focus='state';break;
 case 'CANCEL':
  if(s.preview===null)break;
  n={...s,preview:null,notice:'Preview cancelled. Working and retained states unchanged.'};focus=s.returnFocus||'preview';break;
 case 'RETRY':
  if(s.preview!==null||!['failed','unsaved'].includes(s.save.phase))break;
  n=launch({...s,notice:'Persistence requested once; the fixture action was not repeated.'});focus='state';break;
 case 'ACK':case 'FAIL':case 'STALE_ACK':{
  const id=event.id??(event.type==='STALE_ACK'?s.attemptIds.find(i=>i!==s.save.attempt?.id):s.save.attempt?.id);
  const save=settle(s.save,id,event.type==='FAIL'?'failed':'acknowledged');
  n={...s,save,notice:save===s.save?`Ignored response for inactive attempt ${id??'none'}.`:event.type==='FAIL'?`Attempt ${id} failed; work preserved.`:`Acknowledged only attempt ${id}'s captured revision.`};
  if(save!==s.save&&event.type==='FAIL'&&event.activeFocus==='state'&&!s.modal&&s.screen==='detail'&&s.preview===null)focus='recovery';
  break;}
 case 'HELP':n={...s,modal:'help',helpReturnFocus:event.opener||'help'};focus='close-help';break;
 case 'CLOSE_HELP':if(!s.modal)break;n={...s,modal:null};focus=s.helpReturnFocus||'help';break;
 case 'BACK':
  if(s.modal){n={...s,modal:null};focus=s.helpReturnFocus||'help';}
  else if(s.preview!==null){n={...s,preview:null,notice:'Back cancelled the preview only.'};focus=s.returnFocus||'preview';}
  else {n={...s,screen:'overview',notice:'View closed. Save attempts and working changes remain live in this page.'};focus='return';}break;
 case 'RETURN':n={...s,screen:'detail'};focus='state';break;
 case 'SWITCH':n=start(event.id);focus='preview';break;
 default:throw new Error(`Unknown event ${event.type}`);
 }
 return {state:n,focus};
}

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

let current=start();
const $=id=>document.getElementById(id);
function frame(s){
 const name=s.fixture.name,save=s.save;
 let body;
 if(['pending','failed'].includes(save.phase))body=card(name,save,0,0,false,false);
 else body=`<rect x="1" y="1" width="358" height="319" rx="16" fill="#f3f0e7" stroke="#242424" stroke-width="2"/>${object(name,save.working.snapshot,24,48,86)}${object(name,save.retained.snapshot,244,48,86)}<path d="M67 147 V200 H${save.phase==='retained'?287:115} M287 147 V200" stroke="#242424" stroke-width="3" fill="none"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 322" width="360" height="322">${body}</svg>`;
}
function render(){
 const s=current,phase=s.save.phase;
 $('drawing').innerHTML=frame(s);
 $('status').textContent=status(s);
 $('record').textContent=`Phase: ${phase}\nWorking: ${s.save.working.revision} · retained: ${s.save.retained.revision}\nActive attempt: ${s.save.attempt?.id??'none'} · captured revision: ${s.save.attempt?.revision??'none'}\nCommitted fixture edits: ${s.actions}`;
 $('detail').hidden=s.screen!=='detail';$('overview').hidden=s.screen!=='overview';
 $('preview-panel').hidden=s.preview===null;
 if(s.preview!==null)$('preview-description').textContent=`Proposed result: ${describe(s.fixture,s.preview)}.`;
 if(s.preview!==null)$('preview-drawing').innerHTML=object(s.fixture.name,s.save.working.snapshot,0,0,100)+object(s.fixture.name,s.preview,0,0,100);
 $('preview').disabled=s.preview!==null;
 $('save').disabled=s.preview!==null||phase!=='unsaved';
 $('recovery').hidden=phase!=='failed'||s.preview!==null;
 $('recovery').setAttribute('aria-label',`Retry save: ${s.fixture.name}, current working revision ${s.save.working.revision}`);
 $('fail').disabled=phase!=='pending';$('ack').disabled=phase!=='pending';
 $('stale').disabled=!s.attemptIds.some(i=>i!==s.save.attempt?.id);
 const dialog=$('help-dialog');
 if(s.modal&&!dialog.open)dialog.showModal();
 if(!s.modal&&dialog.open)dialog.close();
}
function focusTarget(id){const el=$(id);if(el&&!el.hidden&&!el.disabled)el.focus();}
function dispatch(event){
 const prior=document.activeElement?.id;const previousSequence=current.save.sequence;
 const result=transition(current,{activeFocus:prior,...event});current=result.state;render();
 if(result.focus)focusTarget(result.focus);
 else if(document.activeElement===document.body||document.activeElement?.disabled)focusTarget(current.modal?'close-help':current.screen==='detail'?'state':'return');
 $('focus-report').textContent=`Focused control: ${document.activeElement?.id||'none'}.`;
 if(['COMMIT','RETRY'].includes(event.type)&&current.save.phase==='pending'&&current.save.sequence>previousSequence&&$('fail-next').checked){$('fail-next').checked=false;dispatch({type:'FAIL'});}
}
for(const [id,type] of Object.entries({preview:'PREVIEW',commit:'COMMIT',cancel:'CANCEL',recovery:'RETRY',save:'RETRY',back:'BACK',return:'RETURN',fail:'FAIL',ack:'ACK',stale:'STALE_ACK',help:'HELP','preview-help':'HELP','close-help':'CLOSE_HELP'}))$(id).addEventListener('click',()=>dispatch({type,opener:id}));
$('fixture').addEventListener('change',()=>dispatch({type:'SWITCH',id:$('fixture').value}));
$('reset').addEventListener('click',()=>dispatch({type:'SWITCH',id:$('fixture').value}));
$('gray').addEventListener('change',()=>document.body.classList.toggle('gray',$('gray').checked));
$('help-dialog').addEventListener('cancel',event=>{event.preventDefault();dispatch({type:'CLOSE_HELP'});});
document.addEventListener('keydown',event=>{
 if(event.repeat&&['Enter',' '].includes(event.key)){event.preventDefault();return;}
 if(event.key==='Escape'&&!current.modal){event.preventDefault();dispatch({type:'BACK'});}
});
document.addEventListener('focusin',()=>$('focus-report').textContent=`Focused control: ${document.activeElement?.id||'none'}.`);
render();
