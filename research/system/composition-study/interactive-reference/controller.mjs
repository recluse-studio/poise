import {initial,edit,begin,settle,semantics} from '../retention-candidate/model.mjs';
import {PEGWELL_START,applyPegMove,DIMLOOM_START,pressDimloom} from '../../reference/reference-core.mjs';
export const FIXTURES=[
 {id:'pegwell',name:'Pegwell',before:String(PEGWELL_START),after:String(applyPegMove(PEGWELL_START,{from:11,over:10,to:9}))},
 {id:'dimloom',name:'Dimloom',before:DIMLOOM_START,after:pressDimloom(DIMLOOM_START,12)},
 {id:'move',name:'Task move',before:[true,false],after:[false,true]},
 {id:'copy',name:'Task copy',before:[true,false],after:[true,true]}
];
export function start(id='pegwell') {
 const f=FIXTURES.find(f=>f.id===id); if(!f)throw new Error('Unknown fixture');
 return {fixture:f,save:initial(f.before),actions:0,preview:null,modal:null,returnFocus:null,helpReturnFocus:null,screen:'detail',attemptIds:[],notice:'Initial fixture. No real storage is used.'};
}
export function describe(f,snapshot){
 if(f.id==='pegwell')return [9,10,11].map(i=>`hole ${i}: ${(BigInt(snapshot)&(1n<<BigInt(i)))!==0n?'occupied':'empty'}`).join('; ');
 if(f.id==='dimloom'){const lit=Array.from({length:25},(_,i)=>i).filter(i=>(snapshot&(1<<i))!==0);return lit.length?`lit lenses: ${lit.map(i=>`row ${Math.floor(i/5)+1}, column ${i%5+1}`).join('; ')}`:'all lenses dark';}
 return `left location ${snapshot[0]?'contains card':'empty'}; right location ${snapshot[1]?'contains card':'empty'}`;
}
export function status(s){return `${semantics(s.save,s.fixture.name)} Working arrangement: ${describe(s.fixture,s.save.working.snapshot)}. Retained arrangement: ${describe(s.fixture,s.save.retained.snapshot)}. Fixture edits committed: ${s.actions}. ${s.notice}`;}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function transition(s,event){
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
