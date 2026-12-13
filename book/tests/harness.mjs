import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {localDocument} from './offline.mjs';
export const root=fileURLToPath(new URL('../',import.meta.url));
export const work=path.resolve(process.env.BOOK_QA||path.join(root,'.qa'));
export const requireQA=createRequire(import.meta.url);
const {chromium,webkit,firefox}=requireQA('playwright-core');
export const url=pathToFileURL(path.join(root,'index.html')).href;
export const digest=createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
export const phone={width:390,height:844};
export const desktop={width:1366,height:900};

export async function openBook(run,options={}){
 const errors=[],network=[],warnings=[];
 const progress=message=>{if(process.env.BOOK_TRACE)console.error(message)};
 const engine=process.env.BOOK_BROWSER||'chrome';
 const browser=await ({chrome:chromium,chromium,webkit,firefox})[engine].launch({
  headless:true,...(engine==='chrome'?{channel:'chrome',args:['--disable-background-networking']}:{}),
 });
 try{
  // Playwright WebKit blocks file: itself in emulated offline mode. Always
  // block network requests explicitly and audit attempts on both engines.
  const page=await browser.newPage({offline:engine!=='webkit',viewport:desktop,...options});
  await page.route(/^https?:/,r=>r.abort());
  // The offline edition, embedded fonts and browser can be on an external drive.
  // Give navigation, frame stability, downloads and captures the same allowance.
  page.setDefaultTimeout(45000);
  page.setDefaultNavigationTimeout(45000);
  page.on('pageerror',err=>errors.push(err.stack||err.message));
  page.on('console',m=>{
   if(m.type()==='error')errors.push(m.text().slice(0,320));
   if(m.type()==='warning')warnings.push(m.text().slice(0,140));
  });
  page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
  const loader=await localDocument(page,path.join(root,'index.html'),engine);
  await localDocument(page,path.join(root,'workbench.html'),engine);
  await page.goto(url+'#cover');
  await page.waitForFunction(()=>!!document.querySelector('main h1'));
  await page.evaluate(()=>document.fonts.ready);
  const visit=async hash=>{
   await page.evaluate(h=>go(h),hash);
   await page.waitForFunction(h=>here.join('/')===h&&document.body.dataset.page===h.split('/')[0]&&document.querySelector('main h1'),hash);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   if(errors.length)throw new Error(errors.slice(0,3).join('\n'));
  };
  const disconnected=new Promise((_,reject)=>browser.once('disconnected',()=>reject(new Error('Browser disconnected during checks.'))));
  progress('Open. Running checks.');
  const data=await Promise.race([run({page,browser,visit,network,errors,warnings}), disconnected]);
  progress('Checks finished.');
  assert.deepEqual(network,[],'Unexpected network requests');
  assert.deepEqual(errors,[],'Script, resource or SVG errors');
  return {sha256:digest,loader,browser:engine+' '+browser.version(),externalRequests:network.length,errors:errors.length,warnings:[...new Set(warnings)],...data};
 }finally{
  progress('Closing browser.');
  await browser.close();
  progress('Closed.');
 }
}
export function report(id,result){
 fs.writeFileSync(path.join(work,id+'.json'),JSON.stringify(result,null,2)+'\n');
 console.log(id,JSON.stringify(result).slice(0,920));
}
