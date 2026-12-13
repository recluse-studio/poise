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
