/* Open a renamed copy with no sibling resources. Only the cover capture
   comes out of this check. Never open publisher sites from a fixture. */
import {openBook,report,work,root,digest} from './harness.mjs';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {localDocument} from './offline.mjs';
const dir=fs.mkdtempSync(path.join(work,'portable-'));
const name=path.join(dir,'Poise · Recluse.html');
fs.copyFileSync(path.join(root,'index.html'),name,fs.constants.COPYFILE_EXCL);
assert.equal(createHash('sha256').update(fs.readFileSync(name)).digest('hex'),digest);
const result=await openBook(async({page})=>{
 const moved=pathToFileURL(name).href,requests=[];
 await localDocument(page,name,process.env.BOOK_BROWSER);
 page.on('request',r=>requests.push(r.url().split('#')[0]));
 const launch=async section=>{
  await page.goto('about:blank');
  await page.goto(moved+(section?'#'+section:''));
  if(!section)await page.locator('[data-poise-index]').click();
  await page.waitForSelector('main h1',{state:'attached'});
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.evaluate(()=>pageId()),section?.split('/')[0]||'cover');
 };
 await launch('');
 const img=await page.screenshot({path:path.join(work,'cover.jpg'),type:'jpeg',quality:93,animations:'disabled'});
 await page.locator('#unhook').click();
 assert.equal(await page.locator('#unhook').textContent(),'Fit belt');
 await page.locator('main a[href="#boards"]').click();
 await page.waitForSelector('#storyframe');
 const routes=['system','first/look/blind','guide/spreadsheets-and-budgets','attention','parts','boards/reedpost/first','archive/ways/03','archive/read/child','marks/sys.undo/sys.restart','world/studio','retained'];
 for(const hash of routes){
  await launch(hash);
  assert.equal(await page.evaluate(()=>here.join('/')),hash);
 }
 const outliers=requests.filter(r=>!r.startsWith('data:')&&!r.startsWith('blob:')&&r!==moved&&r!=='about:blank');
 assert.deepEqual(outliers,[]);
 assert.equal(fs.readdirSync(dir).length,1);
 return {independentLaunches:routes.length+1,otherResources:outliers.length,coverDigest:createHash('sha256').update(img).digest('hex')};
},{viewport:{width:1440,height:900}});
report('portable',result);
