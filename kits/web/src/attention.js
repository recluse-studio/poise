/* Portable policy. Feed monotonic milliseconds. The host owns focus, storage,
   device permissions, and the action itself. This module never sends a notice. */
export const PoiseAttention = (() => {
  function create(spec, mode = 'local') {
    const t = spec.time;
    if (typeof mode!=='string' || !Object.hasOwn(spec.modes, mode)) throw new RangeError('Unknown activity');
    const items = new Map(), bells = new Set();
    const flags = {hidden:false, busy:false, still:false, notify:false, sound:false, haptics:false, recording:false};
    let now = 0, quietAt = 0, notified = false, order = 0;
    const clock = time => {
      if (!Number.isFinite(time) || time < now) throw new RangeError('Use monotonic milliseconds');
      now = time;
    };
    const pending = () => [...items.values()].filter(v => v.event === 'question').sort((a,b)=>a.order-b.order);
    const working = () => mode === 'connected' || mode === 'local';
    const occupied = () => flags.busy || flags.recording;
    function activity(next,time = now) {
      if (typeof next!=='string' || !Object.hasOwn(spec.modes,next)) throw new RangeError('Unknown activity');
      clock(time);
      if (mode!==next) {
        mode=next;
        quietAt=now+t.pause;
      }
      return see();
    }
    function see(time = now) {
      clock(time);
      const waiting = pending();
      const idle = mode !== 'live' && !flags.hidden && !occupied() && !flags.still && now >= quietAt && now >= (waiting[0]?.since ?? 0)+t.pause;
      const breath = idle && waiting.length ? waiting[0].key : null;
      const rows = [...items.values()].map(entry=>{
        const age = now-entry.since;
        const event = ['loading','working'].includes(entry.event) && age>=t.slow ? 'slow' : entry.event;
        const [level,mark] = spec.events[event];
        const move = breath === entry.key;
        return {...entry,event,level,mark,move,
          show:event!=='loading' || age>=t.placeholder,
          check:event==='input' && age<t.check,
          undo:event==='archive' && age<t.undo,
          fade:flags.still || flags.hidden ? 0 : event==='input' ? t.answer : t.settle,
          cycle:move ? t.breath : 0};
      });
      return {mode, rows, breath, waiting:waiting.length, count:flags.hidden && flags.notify && working() ? waiting.length : 0};
    }
    function context(change,time = now) {
      clock(time);
      for (const [key,value] of Object.entries(change)) {
        if (!Object.hasOwn(flags,key) || typeof value!=='boolean') throw new TypeError('Invalid context');
      }
      if (change.hidden===false && flags.hidden) notified=false;
      if (change.busy===true || (flags.busy && change.busy===false) ||
          (flags.recording && change.recording===false) || (flags.hidden && change.hidden===false) || (flags.still && change.still===false)) quietAt=now+t.pause;
      Object.assign(flags,change);
      return see();
    }
    function send(key,event,time = now, details = {}) {
      clock(time);
      if (typeof key!=='string' || !key.trim() || !Object.hasOwn(spec.events,event)) throw new TypeError('Name an owner and a known event');
      if (event==='loss' && (details.requested!==true || typeof details.consequence!=='string' || !details.consequence.trim() || flags.hidden || occupied()))
        throw new Error('A loss needs an explicit, interruptible action and a named consequence');
      if (event==='input' || details.resolved) quietAt=now+t.pause;
      const prior = items.get(key);
      // An unrelated update cannot dismiss a decision or clear an unseen error.
      const guarded = prior && ['question','failed','offline','loss','blocked'].includes(prior.event);
      const same = prior?.event===event && prior?.revision===details.revision &&
        (event!=='loss' || prior.consequence===details.consequence);
      const ignored = !!(guarded && details.resolved!==true && prior.event!==event);
      if (!ignored && (!same || event==='input')) {
        items.set(key,{key,event,revision:details.revision,since:now,order:++order,
          ...(event==='loss'?{consequence:details.consequence}:{} )});
      }
      const asked = !ignored && !same && (event==='question' || (event==='success' && bells.has(key)));
      if (!ignored && event==='success') bells.delete(key);
      const notice = !!(working() && asked && flags.hidden && !occupied() && flags.notify && !notified);
      if (notice) notified=true;
      const result=see();
      return {...result,ignored,notice,rung:notice?4:result.rows.find(v=>v.key===key).level,
        tone:notice && flags.sound && !flags.recording, tap:!ignored && event==='input' && !flags.hidden && !flags.recording && flags.haptics};
    }
    return {activity,context,send,see,
      ring(key,on=true){
        if (typeof key!=='string' || !key.trim())throw new TypeError('Name the requested job');
        if(on)bells.add(key);else bells.delete(key);
      },
      clear(key,time = now){
        clock(time);
        if(items.get(key)?.event==='question')quietAt=now+t.pause;
        items.delete(key);bells.delete(key);return see();
      }};
  }

  // Acknowledgements are scoped to an attempt. An unknown outcome is
  // reconciled by checking the same attempt before the host retries it.
  function revisions(start=0) {
    let working=start, retained=start, last=0, pending=null, state='saved';
    const read=()=>({working,retained,pending:pending && {...pending},state,
      saved:working===retained && !pending && state==='saved'});
    return {
      read,
      edit(){working++; if(!pending && state!=='failed')state='dirty';return read()},
      begin(){
        if(pending || working===retained)return null;
        pending={id:++last,revision:working};state='working';return {...pending};
      },
      answer(id,outcome){
        if(!pending || pending.id!==id || !['success','failed','unknown'].includes(outcome))return false;
        if(outcome==='unknown'){state='unknown';return true}
        if(outcome==='success')retained=pending.revision;
        pending=null;
        state=outcome==='failed'?'failed':working===retained?'saved':'dirty';
        return true;
      }
    };
  }
  return {create,revisions};
})();

