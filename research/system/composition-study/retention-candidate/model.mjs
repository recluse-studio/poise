// Shared proposal fixture only. No storage, product state or native UI writes.
export function initial(snapshot) {
  return {working:{revision:0,snapshot},retained:{revision:0,snapshot},attempt:null,sequence:0,phase:'retained'};
}
export function edit(s,snapshot) {
  return {...s,working:{revision:s.working.revision+1,snapshot},phase:s.phase==='pending'?'pending':'unsaved'};
}
export function begin(s) {
  if(s.phase==='pending') return s; // one live attempt; held input cannot duplicate it
  if(s.working.revision===s.retained.revision) return s;
  return {...s,sequence:s.sequence+1,attempt:{id:s.sequence+1,...s.working},phase:'pending'};
}
export function settle(s,id,outcome) {
  if(s.phase!=='pending'||s.attempt?.id!==id) return s;
  if(outcome==='failed') return {...s,phase:'failed'};
  if(outcome!=='acknowledged') throw new Error('Unknown retention outcome');
  const retained={revision:s.attempt.revision,snapshot:s.attempt.snapshot};
  return {...s,retained,attempt:null,phase:retained.revision===s.working.revision?'retained':'unsaved'};
}
export function semantics(s,name) {
  const relation=`${name}. Working revision ${s.working.revision}; confirmed retained revision ${s.retained.revision}.`;
  if(s.phase==='pending')return `${relation} Saving revision ${s.attempt.revision}. No retry while that attempt is active.`;
  if(s.phase==='failed')return `${relation} Save attempt for revision ${s.attempt.revision} failed. Working result preserved. Retry save requests the current revision without repeating the action.`;
  if(s.phase==='retained')return `${relation} Current revision retained through the fixture's declared acknowledgement.`;
  return `${relation} Current changes are not yet retained. Save current revision.`;
}
