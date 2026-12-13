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
 await visit('world');
 const range=async(selector,v)=>page.locator(selector).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v);
 await click('weather');await page.waitForFunction(()=>inlet.pose>=2);
 await click('postal');assert.deepEqual(await read(()=>[inlet.state,!!inlet.playing]),[1,false]);
 await click('postGuide');await key('Escape');
 await click('mailbox');assert.equal(await read(()=>inlet.state),2);
 assert.equal(await cmd('postal').isVisible(),false);
 await click('undopost');await click('mailbox');assert.equal(await read(()=>inlet.state),0);
 for(const [k,size] of [[1,false],[2,true],[0,false]]){
   await click('layers:'+k);assert.equal(await cmd('weather').isDisabled(),size);
 }
 const worlds=new Set();
 for(let i=0;i<3;i++){
  await click('sky:'+i);
  assert.equal(await page.locator('#pigment button').count(),29);
  await click('dye:21');
  assert.equal(await page.locator('#sampleColor code').textContent(),await read(()=>palettes[inlet.light][21]));
  assert.equal(await cmd('lensSky:'+i).getAttribute('aria-pressed'),'true');
  worlds.add(await page.locator('#pixelworld').getAttribute('src'));
 }
 assert.equal(worlds.size,3);
 const glass=new Set();
 for(let k=0;k<5;k++){
  await click('detail:'+k);
  await range('#lensTime',k*21);
  assert.equal(await page.inputValue('#skyTime'),String(k*21));
  glass.add(await read(()=>$('#loupe').toDataURL()));
 }
 assert.equal(glass.size,5);
 await click('lensSky:0');
 assert.equal(await cmd('sky:0').getAttribute('aria-pressed'),'true');
 await range('#skyTime',120);assert.equal(await page.inputValue('#lensTime'),'120');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction(()=>document.documentElement.classList.contains('still'));
 assert.ok(await cmd('weather').isDisabled());
 await visit('cues');
 assert.ok(await cmd('startCue').isDisabled());
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.waitForFunction(()=>!document.documentElement.classList.contains('still'));
 const triggers=await read(()=>kit.triggers.map(t=>t.id));
 let duration=0;
 for(const [i,name] of triggers.entries()){
  await page.selectOption('#theTrigger',String(i));
  assert.equal(await read(()=>cue.index),i);
  const options=await read(()=>cueData(cue.index).ids);
  assert.equal(await page.locator('#cueIcon option').count(),options.length);
  await page.selectOption('#cueIcon',options.at(-1));
  assert.equal(await read(()=>cue.id),options.at(-1));
  if(!await cmd('startCue').isDisabled()){
   await click('startCue');duration++;
  }
  await click('fixCue');
  assert.ok(await cmd('startCue').isDisabled());assert.ok(await read(()=>!cue.moving));
  await click('fixCue');
 }
 assert.ok(await cmd('audition:light').isDisabled());
 await click('audioSwitch');
 for(const item of ['paper','wood','light'])await click('audition:'+item);
 assert.equal(await read(()=>!!activeAudio),true);await click('audioSwitch');
 assert.equal(await read(()=>!!activeAudio),false);
 await visit('marks');
 const marks=await read(()=>ordered);
 let off=0;
 for(const id of marks){
  await click('pickmark:'+id);
  assert.equal(await read(()=>drawing.id),id);
  assert.equal(await page.locator('#proof .markDesc h3').textContent(),await read(()=>cuts[drawing.id][0]));
  if(await cmd('slash').count()){await click('slash');off++;assert.ok(await read(()=>drawing.off))}
 }
 assert.equal(off,3);await click('names');assert.equal(await read(()=>drawing.names),false);
 for(const role of await read(()=>Object.keys(PACKET.roles))){
  await page.selectOption('#role',role);
  assert.equal(await page.locator('#trays .glyphs button').count(),8);
 }
 await page.selectOption('#role','');
 await click('wiregrid');
 for(let j=0;j<9;j++){
   await click('trouble:'+j);
   assert.ok(await read(()=>optical.a!==optical.b&&$('#sidea').value===optical.a&&$('#sideb').value===optical.b));
 }
 for(const [i,px] of [16,24,32,48].entries()){
  await click('pixelSize:'+i);
  await click('fines');await click('stock');await click('boxes');
  assert.ok(await read(()=>$$('.pairSide').every(el=>{const [a,b]=$$('canvas',el);return a.width===optical.px&&b.width%a.width===0})));
  assert.equal(await read(()=>optical.px),px);
 }
 const pairs=await read(()=>{
  let k=0;
  for(const a of ordered)for(const b of ordered)if(a!==b){
   pairSet(a,b);showPair(false);
   if($('#sidea').value!==a||$('#sideb').value!==b)throw Error('Invalid pair');
   k++;
  }
  return k;
 });
 assert.equal(pairs,812);
 await visit('access');
 const durationInput=page.locator('#duration');
 await durationInput.press('Home');assert.ok(await cmd('changeTime:-5').isDisabled());await cmd('changeTime:-5').press('Enter');assert.equal(await durationInput.inputValue(),'5');
 await durationInput.press('End');assert.ok(await cmd('changeTime:5').isDisabled());await cmd('changeTime:5').press('Enter');assert.equal(await durationInput.inputValue(),'60');
 await click('changeTime:-5');assert.equal(await durationInput.getAttribute('aria-valuetext'),'55 minutes');
 const dial=page.locator('#durationFace');
 await dial.scrollIntoViewIfNeeded();const box=await dial.boundingBox();
 const point=deg=>[box.x+box.width*(195+105*Math.sin(deg*Math.PI/180))/390,box.y+box.height*(153-105*Math.cos(deg*Math.PI/180))/260];
 for(let i=0;i<12;i++){
  await page.mouse.click(...point(i*22-121));
  assert.equal(await durationInput.inputValue(),String((i+1)*5));
 }
 await page.mouse.move(...point(120));await page.mouse.down();
 for(const deg of [135,150,169,181,195,215])await page.mouse.move(...point(deg));
 await page.mouse.up();assert.equal(await durationInput.inputValue(),'60');
 await click('revealNames:2');assert.equal(await page.locator('#nameOverlay').textContent(),'02');
 await click('bellRead:1');assert.match(await page.locator('#bellChart').innerText(),/twenty/);
 await click('bellRead:0');assert.match(await page.locator('#bellChart').innerText(),/departure/);
 await visit('review');
 for(let k=0;k<6;k++){
   await click('studyStory:'+k);
   await click('turnCard');assert.equal(await read(()=>turned),true);await click('turnCard');
   assert.equal(await page.locator('#sheet input').count(),11);
   await page.locator('#sheet input').nth(k).check();assert.equal(await read(()=>clipboards[drill].size),1);
   await click('resetSheet');assert.equal(await read(()=>clipboards[drill].size),0);
   await click('restoreSheet');
   assert.equal(await page.locator('#sheet input').nth(k).isChecked(),true);
 }
 const md=await save('writeSheet');
 assert.equal((fs.readFileSync(md,'utf-8').match(/- \[x\]/g)||[]).length,1);
 await visit('cover');await click('settings');
 for(const field of ['large','contrast','still','grayscale'])await page.locator('[data-pref="'+field+'"]').check();
 await key('Escape');await page.reload();await page.waitForSelector('main h1');
 const prefsState=await read(()=>({local:Object.keys(localStorage).filter(k=>k.startsWith(locationKey)).length,active:[...document.documentElement.classList]}));
 assert.equal(prefsState.active.length,4);
 return {worlds:worlds.size,glass:glass.size,cues:triggers.length,animated:duration,audio:'off, select, seat, light, off',marks:marks.length,off,orderedComparisons:pairs,dialPositions:12,worksheets:6,prefsState};
},{hasTouch:true});
report("controls",result);
