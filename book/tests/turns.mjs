import {openBook,report,work,phone,desktop} from './harness.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
const result=await openBook(async({page,visit,browser,network,errors})=>{
 const coord=async el=>{const {x,y,width,height}=await el.boundingBox();return [x+width/2,y+height/2]};
 const cmd=id=>page.locator('[data-cmd="'+id+'"]').first();
 const click=(id,mode='click')=>cmd(id)[mode]();
 const read=exp=>page.evaluate(exp);
 const key=s=>page.keyboard.press(s);
 const save=async id=>{
  const [dl]=await Promise.all([page.waitForEvent('download'),click(id)]);
  const f=path.join(work,dl.suggestedFilename());
  await dl.saveAs(f);return f;
 };
 const drag=async(a,b)=>{
   await a.scrollIntoViewIfNeeded();
   const [x,y]=await coord(a),[tx,ty]=Array.isArray(b)?b:await coord(b);
   await page.mouse.move(x,y);await page.mouse.down();
   await page.mouse.move(tx,ty,{steps:12});
   await page.mouse.up();
 };
 await visit('cover');
 await click('belt');await click('crank:large');
 assert.deepEqual(await read(()=>mechanism),{connected:false,large:90,small:0,lit:false});
 await click('crank:small');
 assert.deepEqual(await read(()=>mechanism),{connected:false,large:90,small:90,lit:true});
 await click('belt');await click('crank:large');
 assert.equal(await read(()=>mechanism.small),90+90*143/58);
 await page.click('.coverActions a[href="#hand"]');
 await page.waitForSelector('#brassPin');
 assert.equal(await page.locator('#bits').textContent(),'2.00');
 await page.locator('#destination').press('End');
 assert.equal(await page.locator('#bits').textContent(),'1.58');
 await click('miss');
 assert.equal(await read(()=>fit.selected),true);
 await click('socket');assert.ok(await read(()=>fit.seated));
 await key('Enter');assert.equal(await read(()=>fit.seated),false);
 await click('keep:1');await click('miss');assert.equal(await read(()=>fit.selected),false);
 await click('socket');assert.equal(await read(()=>fit.seated),false);
 await click('keep:0');await drag(cmd('pin'),cmd('socket'));assert.equal(await read(()=>fit.seated),true);
 await click('pin');assert.equal(await read(()=>fit.seated),false);
 await click('pin');await key('Escape');assert.equal(await read(()=>fit.selected),false);
 await page.setViewportSize(phone);
 await click('pin','tap');await click('socket','tap');assert.ok(await read(()=>fit.seated));
 await click('pin','tap');
 await page.setViewportSize(desktop);
 await visit('rooms');
 const pairs=new Set();
 for(let n=0;n<13;n++){
   await page.selectOption('#games',String(n));
   assert.equal(await read(()=>thisRoom),n);
   for(const tag of [1,0]){
    await click('turnLock:'+tag);
    assert.equal(await read(()=>changeRoom),!!tag);
    const t=await read(()=>[$('#lockNote').textContent,$('#lock title').textContent]);
    assert.equal(t[0],t[1]);pairs.add(t[0]);
   }
 }
 assert.equal(pairs.size,26);
 await click('roomnext');assert.equal(await read(()=>thisRoom),0);
 await visit('minute');
 const times=[0,1.8,10,18,26,29];
 for(const [i,time] of times.entries()){
  await click('seek:'+i);
  assert.equal(await read(()=>clockwork.t),time);
  assert.equal(await page.locator('#lessonGhost').count(),+(i===4));
 }
 await click('cleanClock');await click('watch');
 await page.waitForFunction(()=>clockwork.playing&&clockwork.t>.1);
 await click('intervene');assert.equal(await read(()=>clockwork.t),0);
 for(let i=1;i<4;i++){
  await click('mistake');
  assert.equal(await read(()=>clockwork.t),i===3?10:0);
 }
 await click('win');await click('win');await click('intervene');
 assert.ok(await cmd('watch').isDisabled());
 await click('seek:4');assert.equal(await read(()=>clockwork.t),26);
 await click('watch');await page.waitForFunction(()=>clockwork.t>=29&&!clockwork.playing,null,{timeout:6500});
 await click('cleanClock');assert.ok(await cmd('watch').isEnabled());
 await visit('grammar');
 for(const mode of [0,1])for(const view of [0,1,2]){
   if(await read(()=>plan.pick.length===1))await click('scope:1');
   await click('divide:'+mode);
   await click('makeform:'+view);
   await click('preview');
   if(view){
     assert.ok(await cmd('approve').isDisabled());
     assert.equal(await page.locator('#workcards .bays').count(),0);
     await click('expandPlan');
   }
   assert.ok(await cmd('approve').isEnabled());
   await click('approve');
   const counts=await page.locator('#workcards .slots').evaluateAll(els=>els.map(el=>[...el.querySelectorAll('.ticketnum')].map(e=>e.textContent)));
   assert.deepEqual(counts,mode?[['A·01','A·02','A·03'],['B·01','B·02']]:[['A·03'],['A·01','A·02']]);
   await click('undoapply');
   assert.equal(await read(()=>plan.phase),0);
 }
 await click('selectall');await click('selectall');assert.ok(await cmd('preview').isDisabled());
 for(let j=0;j<7;j++)await click('wire:'+j);
 const cards=new Set();
 for(let j=0;j<24;j++){await page.selectOption('#collision',String(j));cards.add(await page.locator('#caseReading').innerText())}
 assert.equal(cards.size,24);
 await visit('retained');
 await click('ticketSave');await click('editTicket');await click('confirmSave');
 assert.deepEqual(await read(()=>[locker.retained.rev,locker.working.rev]),[1,2]);
 await click('ticketSave');await click('oldSave');assert.equal(await read(()=>locker.pending.id),2);
 await click('timeOut');assert.equal(await read(()=>locker.unknown),true);
 await click('inspectCopy');assert.ok(await cmd('restoreCopy').isDisabled());await key('Escape');
 await click('failSave');assert.equal(await read(()=>locker.retained.rev),1);
 await click('editTicket');const rev=await read(()=>locker.working.rev);
 await click('resubmit');assert.equal(await read(()=>locker.pending.snapshot.rev),rev);
 await click('oldSave');assert.equal(await read(()=>locker.retained.rev),1);
 await click('confirmSave');assert.equal(await read(()=>locker.retained.rev),rev);
 await click('editTicket');await click('inspectCopy');await click('restoreCopy');
 assert.deepEqual(await read(()=>[locker.working.masks,locker.retained.masks]),[3,3]);
 await click('undoTicket');assert.deepEqual(await read(()=>[locker.working.masks,locker.retained.masks]),[0,3]);
 return {shaftStates:3,hand:'tap, drag, near miss, undo, input change',lockDrawings:pairs.size,lesson:times,help:'advance, cancel, retire, replay',transfers:6,forms:7,collisions:cards.size,storage:'Snapshot, newer edit, late reply, no reply, failure, retry, confirm, restore, undo'};
},{hasTouch:true});
report("turns",result);
