import {openBook,report,work,phone,desktop} from './harness.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
const result=await openBook(async({page,visit})=>{
 const click=key=>page.locator('[data-cmd="'+key+'"]').click();
 const inspect=async route=>{
  const issues=await page.evaluate(()=>{
   const faults=[];
   for(const el of document.querySelectorAll('body *')){
    if(!el.getClientRects().length||!Array.from(el.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))continue;
    const s=getComputedStyle(el);
    if(parseFloat(s.fontSize)<12||!/(Helvetica Neue|Bodoni|IBM Plex|Arial|Iowan Old Style|Palatino|Georgia|monospace|Menlo)/.test(s.fontFamily))faults.push([el.tagName,s.fontFamily,s.fontSize,el.textContent.slice(0,24)]);
   }
   if(document.documentElement.scrollWidth>innerWidth+1)faults.push('overflow');
   return faults;
  });
  assert.deepEqual(issues,[],route+JSON.stringify(issues.slice(0,6)));
 };
 for(const viewport of [desktop,phone,{width:320,height:650}]){
  await page.setViewportSize(viewport);
  for(const route of ['cover','work','climate','atlas']){
   await visit(route);
   await inspect(route);
   if(viewport===desktop)await page.screenshot({path:path.join(work,route+'-proof.jpg'),quality:73});
  }
 }
 await page.setViewportSize(desktop);
 for(const [family,count] of [['woodland',56],['understory',89],['core',29]]){
  await page.selectOption('#kFamily',family);
  await page.selectOption('#kSize','48');
  assert.equal(await page.locator('#kTiles svg').count(),count);
  assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#kTiles svg')].every(s=>s.getBBox().width>0)));
  await page.locator('#kTiles button').last().click();
  const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('#kDetail button').click()]);
  assert.equal(await dl.failure(),null);
 }
 await page.selectOption('#kFamily','understory');
 await page.fill('#kFilter','smoke');
 assert.equal(await page.locator('#kTiles button').count(),1);
 await visit('climate');
 for(const view of ['wood','shore','plain','none']){
  await click('land:'+view);
  for(const state of ['empty','working','waiting','failed','away','saved']){
   await click('weather:'+state);
   assert.equal(await page.locator('#kScape svg').count(),view==='none'?0:1);
   assert.ok(await page.locator('#kStatus p').innerText());
  }
 }
 await visit('work');
 for(let i=0;i<8;i++){
  await click('job:'+i);
  assert.equal(await page.locator('#jobScene svg').count(),0);
  for(const [step,retry] of [[1,0],[3,0],[1,1],[2,1]]){
   await click('outcome:'+i+':'+step+':'+retry);
   assert.equal(await page.locator('.kOutcome').innerText(),await page.evaluate(([i,n])=>n===3?jobs[i].fail:n===2?jobs[i].done:document.querySelector('.kOutcome').innerText,[i,step]));
  }
  await click('job:'+i);
  await click('outcome:'+i+':1:0');
  await click('outcome:'+i+':0:0');
  await click('outcome:'+i+':1:0');
  await click('outcome:'+i+':2:0');
 }
 await visit('climate');
 await click('land:wood');await click('weather:waiting');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction(()=>!document.querySelector('.poise-wait'));
 await visit('work');assert.equal(await page.locator('#jobScene svg').count(),1);
 return {applications:7,games:1,states:6,views:4,drawings:174};
});
report('poise',result);
