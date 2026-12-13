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
 const paths=await read(()=>appStories.map((a,i)=>[scenePath(i),firstPath(i),a.name]));
 const tasks=[[0,2],[1],[1,2],[0,1],[0,1],[0,1,2]];
 const expected=[{done:true},{lights:[false,false,false]},{join:true,on:true},{done:true},{done:true},{mask:3,copy:3}];
 const tap=(n,action='tap')=>click('touchplate:'+n,action);
 const current=()=>read(()=>trial);
 let placements=0,drags=0,misses=0,hotspots=0;
 const checkTargets=async()=>{
   const sizes=await read(()=>[...document.querySelectorAll('.hotspot')].map(el=>{
    const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    return [r.width,r.height,document.elementFromPoint(x,y)?.closest('.hotspot')===el];
   }));
   assert.ok(sizes.every(([w,h,works])=>w>=59.9&&h>=59.9&&works),JSON.stringify(sizes));
   hotspots+=sizes.length;
 };
 for(const [index,[study,first,name]] of paths.entries()){
   const steps=tasks[index];
   for(const [mode,viewport,where] of [['tap',phone,first],['click',desktop,study]]){
    await page.setViewportSize(viewport);
    await visit(where);
    await checkTargets();
    const start=(await current()).state;
    assert.equal(await read(()=>firstOpen()),where===first);
    if(index===0||index===4){
      await tap(0,mode);await tap(index===0?1:2,mode);
      const t=await current();assert.ok(t.miss);assert.equal(t.selection,0);assert.deepEqual(t.state,start);
      await key('Escape');assert.equal((await current()).selection,null);assert.equal(await read(()=>panel.open),false);
      misses++;
    }
    if(index===1){
      await tap(0,mode);await click('trialapply',mode);assert.deepEqual((await current()).state.lights,[false,false,true]);
      await click('trialundo',mode);assert.deepEqual((await current()).state,start);
    }
    if(index===2){
      await tap(0,mode);assert.deepEqual((await current()).state,{join:false,on:false});await tap(0,mode);
    }
    for(const s of steps)await tap(s,mode);
    let t=await current();
    assert.deepEqual(t.proposal,expected[index],name+' preview');
    const before=t.state;
    await click('trialcancel',mode);
    assert.deepEqual((await current()).state,before);
    for(const s of (index===5?[2]:steps))await tap(s,mode);
    await click('trialapply',mode);
    t=await current();
    assert.deepEqual(t.state,expected[index],name+' committed');
    assert.ok(await read(()=>finishedStudy(trial)));
    assert.equal(t.proposal,null);placements++;
    if(index===5){
      await tap(1,mode);
      assert.deepEqual((await current()).state,{mask:1,copy:3});
      await click('trialundo',mode);
      assert.deepEqual((await current()).state,expected[index]);
    }
    await click('trialundo',mode);
    assert.deepEqual((await current()).state,index===5?{mask:1,copy:3}:start,name+' undo');
    if(where===first){
     await key('Escape');assert.equal(await read(()=>panel.open),true);
     await click('firstHelp:words',mode);assert.ok((await current()).words);
     await click('firstDoor',mode);await click('firstHelp',mode);
     assert.ok((await current()).show);
     await click('firstDoor',mode);await click('firstReset',mode);
     assert.deepEqual((await current()).state,start);
     await tap(steps[0],mode);
     const working=await current();
     await click('firstDoor',mode);await click('explainScene',mode);
     assert.equal(await read(()=>here.join('/')),study);
     assert.deepEqual(await current(),working,name+' position kept through door');
     assert.equal(await read(()=>firstOpen()),false);
     await click('trialreset','tap');assert.deepEqual((await current()).state,start);
    }else if(steps.length===2){
     const lift=cmd('touchplate:'+steps[0]),land=cmd('touchplate:'+steps[1]);
     const box=await page.locator('.copperEtch').boundingBox();
     await drag(lift,[box.x+box.width/2,box.y+box.height*.12]);
     t=await current();assert.equal(t.selection,steps[0]);assert.ok(t.miss);assert.deepEqual(t.state,start);misses++;
     await click('touchplate:'+steps[1]);
     assert.deepEqual((await current()).proposal,expected[index]);
     await key('Escape');assert.equal((await current()).proposal,null);
     await drag(lift,land);
     assert.deepEqual((await current()).proposal,expected[index],name+' drag');drags++;
     await key(process.env.BOOK_BROWSER==='webkit'?'Alt+Tab':'Tab');assert.equal(await read(()=>document.activeElement.dataset.cmd),'trialapply');await key('Enter');assert.deepEqual((await current()).state,expected[index]);
    }
   }
 }
 for(const [i,[study,first]] of paths.entries()){
  await page.setViewportSize({width:320,height:640});
  await visit(first);await checkTargets();
  await page.setViewportSize({width:640,height:320});
  await checkTargets();
  for(const j of tasks[i]){
    await cmd('touchplate:'+j).focus();await key('Enter');
  }
  assert.equal(await read(()=>document.activeElement.dataset.cmd),'trialcancel');
  await key('ArrowDown');assert.equal(await read(()=>document.activeElement.dataset.cmd),'trialapply');await key('Space');
  assert.deepEqual((await current()).state,expected[i]);
  placements++;
  await key('Escape');await click('explainScene');
  assert.deepEqual((await current()).state,expected[i]);
 }
 await page.setViewportSize(desktop);
 await visit('boards/pegwell/first');
 await cmd('touchplate:0').focus();await key('Enter');await key('ArrowRight');await key('ArrowRight');
 assert.equal(await read(()=>document.activeElement.dataset.cmd),'touchplate:2');
 await key('Enter');await key('Escape');
 assert.equal(await read(()=>document.activeElement.dataset.cmd),'touchplate:0');
 await visit('boards');
 const plates=new Set();
 for(let i=0;i<6;i++){
  await click('changeapp:'+i);
  for(let j=0;j<6;j++){
   await click('panelstep:'+j);
   const snap=await read(()=>[story,frameNo,$('#storyframe svg.drawing').querySelector('title').textContent]);
   assert.deepEqual(snap.slice(0,2),[i,j]);assert.ok(snap[2].length>16);
   plates.add(snap[2]);
  }
  await click('zoom');
  await key('ArrowLeft');assert.equal(await read(()=>frameNo),4);assert.equal(await read(()=>panel.open),true);
  await key('Escape');assert.equal(await read(()=>panel.open),false);
 }
 assert.equal(plates.size,36);
 await click('editStrip:1');await click('changeapp:2');assert.equal((await current()).i,2);
 await click('editStrip:0');assert.equal(await read(()=>activeTrial),false);
 await click('editStrip:2');await page.waitForSelector('#firstPage');
 return {names:paths.map(o=>o[2]),placements,drags,misses,hotspots,plates:plates.size,zoom:6,doorTransfers:12};
},{hasTouch:true});
report("stories",result);
