import {openLocal} from './offline.mjs';
import {openBook,report,work,root,phone} from './harness.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const file=path.resolve(root,'workbench.html');
const results=await openBook(async({page})=>{
 const browserFile=pathToFileURL(file).href;
 await openLocal(page,browserFile);
 await page.waitForSelector('[data-workbench-ready="true"]');
 await page.locator('#backdrop').evaluate(img=>img.decode());
 assert.equal(await page.locator('.icon-cell').count(),29);
 assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length),0);
 await page.setViewportSize({width:1400,height:860});
 await page.screenshot({path:path.join(work,'bench.png')});
 const apps=await page.locator('[data-app-id]').all();
 assert.equal(apps.length,5);
 for(const b of apps){
  await b.click();
  const ok=await page.locator('#backdrop').evaluate(async img=>{await img.decode();return img.naturalWidth>0&&img.src.startsWith('data:image/png;')});
  assert.ok(ok);
 }
 await page.locator('[data-move-id="move.breathe"]').click();
 assert.equal(await page.locator('.move-breathe').count(),1);
 assert.equal(await page.locator('#focus-action').evaluate(e=>getComputedStyle(e).animationDuration),'4s');
 await page.locator('#btn-still').click();
 assert.equal(await page.locator('#focus-action').evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.locator('#btn-still').click();await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction(()=>document.getElementById('btn-still').disabled);
 assert.equal(await page.locator('#focus-action').evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.setViewportSize(phone);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.locator('[data-icon-id="act.place"]').press('Enter');
 assert.equal(await page.locator('[data-icon-id="act.place"]').getAttribute('aria-pressed'),'true');
 return {icons:29,backgrounds:apps.length,initialAnimations:0,workbench:createHash('sha256').update(fs.readFileSync(file)).digest('hex')};
});
report('bench',results);
