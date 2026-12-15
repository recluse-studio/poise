import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {poise, mark, lessonHint, brightness, waiting, attention, revisions, environment} from '../kits/web/src/index.js';

const spec=JSON.parse(readFileSync('spec/poise.json'));
test('all 29 standalone SVGs and names agree with the module',()=>{
  const names=Object.entries(spec.marks);
  assert.equal(names.length,29);
  for (const [id,source] of names) {
    const data=readFileSync('kits/web/marks/'+id.replace('.','_')+'.svg','utf8');
    assert.ok(data.includes(poise.art[id]));
    assert.equal(poise.labels[id],source.voiceover_label);
    assert.ok(mark(id).includes('aria-label="'+source.voiceover_label+'"'));
    assert.ok(mark(id,{decorative:true}).includes('aria-hidden="true"'));
    if(source.toggleable)assert.match(mark(id,{off:true}),/, Off"/);
  }
  assert.throws(()=>mark('missing'),RangeError);
});

test('the opening and working controls use one waiting curve and an independent hint',()=>{
  const styles = ['tokens','surfaces','environment','orientation']
      .map(name=>readFileSync('kits/web/src/'+name+'.css','utf8')).join('\n');
  assert.equal(styles.match(/@keyframes poise-wait\b/g).length,1);
  assert.match(styles,/@keyframes poise-wait\s*\{\s*0%, 100% \{ opacity: var\(--poise-breathLow\)/);
  assert.ok(spec.luminance.hintWash > Math.max(spec.luminance.liftedWash,spec.luminance.contrastWash));
  assert.ok(spec.luminance.pressWash > spec.luminance.hintWash);
  const briefs = JSON.parse(readFileSync('kits/web/src/contexts.json'));
  assert.ok(briefs.length === 48 && briefs.every(item=>item.version === poise.version));
});

test('lesson timing cannot start from ordinary inactivity',()=>{
  assert.equal(lessonHint(1e6,3,false),0);
  for(const [ms,level] of [[9999,0],[10000,1],[17999,1],[18000,2],[25999,2],[26000,3]]){
    assert.equal(lessonHint(ms,0,true),level);
  }
  assert.equal(lessonHint(0,3,true),1);
});

test('older questions stay in place while someone plays, types or records',()=>{
  const policy=attention('connected');
  const a={dataset:{}},b={dataset:{}};
  policy.send('a','question',0);policy.send('b','question',20);
  assert.equal(policy.see(1999).breath,null);
  waiting(new Map([['a',a],['b',b]]),policy.see(2000));
  assert.equal(a.dataset.breathe,'true');assert.equal(b.dataset.breathe,'false');
  assert.equal(policy.context({busy:true},2100).breath,null);
  assert.equal(policy.context({busy:false},2200).breath,null);
  assert.equal(policy.see(4200).breath,'a');
  assert.equal(policy.context({recording:true},4300).breath,null);
  policy.context({recording:false},5000);
  assert.equal(policy.context({still:true},9000).breath,null);
  assert.equal(policy.activity('live',10000).waiting,2);
});

test('one opt-in notice per absence, none during a game',()=>{
  for(const mode of ['connected','practice','live','local']){
    const host=attention(mode);
    host.context({hidden:true,notify:true},0);
    assert.equal(host.send('page','question',1).notice,['local','connected'].includes(mode));
    assert.equal(host.send('clip','question',2).notice,false);
    assert.equal(host.see(3000).breath,null);
  }
});

test('a missing reply stays attached to the submitted revision',()=>{
  const state=revisions();
  state.edit();
  const attempt=state.begin();
  state.edit();
  assert.equal(state.answer(attempt.id,'unknown'),true);
  assert.equal(state.begin(),null);
  assert.equal(state.answer(attempt.id+1,'success'),false);
  assert.equal(state.answer(attempt.id,'success'),true);
  assert.equal(state.read().working,2);assert.equal(state.read().retained,1);
  assert.equal(state.read().saved,false);
});

test('motion and brightness read shared values with a still route',()=>{
  const el={style:{},dataset:{},ownerDocument:{defaultView:{matchMedia:()=>({matches:false})}}};
  assert.equal(brightness(el,'active'),'Selected');
  assert.match(el.style.transition,/poise-answer/);
  brightness(el,'rest',{phase:'settle',still:true});
  assert.equal(el.style.transition,'none');
  assert.equal(el.style.opacity,String(spec.luminance.rest));
  assert.throws(()=>brightness(el,'red'),RangeError);
});

test('reader packet, module, downloadable kit and scene all share one edition',()=>{
  assert.deepEqual(JSON.parse(readFileSync('kits/web/src/system.json')),poise);
  const source=readFileSync('book/index.html','utf8');
  const packet=JSON.parse(source.split('const PACKET = ')[1].split(';\n')[0]);
  assert.deepEqual(packet.system,poise);
  assert.deepEqual(packet.chapters, JSON.parse(readFileSync('spec/chapters.json')));
  assert.equal(packet.chapters.length,21);
  assert.equal(packet.contexts.length,48);
  assert.equal(Object.keys(packet.readings).length,58);
  assert.equal(Object.keys(packet.shelf).length,283);
  assert.equal(Object.keys(packet.poise).length,145);
  assert.equal(environment.tokens.waitMs,poise.time.breath);
  assert.equal(environment.landscape(packet.poise,{view:'none'}),'');
  for(const state of Object.keys(environment.states)){
    const scene=environment.landscape(packet.poise,{state,still:false});
    assert.equal(scene.includes('class="poise-wait"'),state==='waiting');
  }
});

for (const [name, events, expected] of JSON.parse(readFileSync('spec/traces.json'))) {
  test(name, () => {
    const policy = attention('local'), doc = revisions();
    let time=0, start=0, first=null, misses=0, wins=0, lesson=false, pending, snapshot;
    const state={moves:0,paused:false,context:'',proposals:[],stale:false};
    for (const event of events) {
      const [op,arg]=event.split(' ');
      switch(op) {
        case 'live': policy.activity('live',time); break;
        case 'ask': for(let i=0;i<+arg;i++) policy.send('q'+i,'question',time); break;
        case 'finish': policy.send('q0','success',time); break;
        case 'reduce': policy.context({still:true},time); break;
        case 'wait': time+=+arg; break;
        case 'lesson': lesson=true; start=time; break;
        case 'near': break;
        case 'miss': if (++misses===poise.lesson.misses) first=time-start; break;
        case 'win': wins++; start=time; misses=0; first=null; break;
        case 'act': if(!state.paused) state.moves++; start=time; misses=0; first=null; break;
        case 'disconnect': state.paused=true; break;
        case 'resume': state.player=arg; state.paused=false; break;
        case 'work': state.context=arg; policy.context({busy:true},time); break;
        case 'edit': doc.edit(); break;
        case 'save': pending=doc.begin(); break;
        case 'ack': doc.answer(pending.id,'success'); break;
        case 'lost': doc.answer(pending.id,'unknown'); break;
        case 'cite': state.source=arg; break;
        case 'change': state.stale=state.source!==arg; break;
        case 'propose': state.proposals.push(arg); break;
        case 'close': snapshot=JSON.stringify(state); state.context=''; break;
        case 'open': Object.assign(state,JSON.parse(snapshot)); break;
        default: assert.fail(op);
      }
    }
    const view=policy.see(time), revision=doc.read(), retired=wins>=poise.lesson.mastery;
    Object.assign(state,{owner:view.breath??'',waiting:view.waiting,retired,
      hint:lessonHint(time-start,misses,lesson&&!retired,first),revision:revision.working,
      retained:revision.retained,unknown:revision.state==='unknown'?revision.pending.revision:null});
    for(const [key,value] of Object.entries(expected)) assert.equal(String(state[key]),value,key);
  });
}
