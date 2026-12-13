import {openBook,report,work} from './harness.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import {createHash} from 'node:crypto';
const proof=await openBook(async({page,visit})=>{
 await visit('cover');
 await page.locator('[data-cmd="belt"]').first().click();
 const paused=await page.evaluate(()=>mechanism);
 assert.equal(paused.connected,false);
 await page.emulateMedia({media:'print'});
 const proof=await page.evaluate(async()=>{
  pressRun();
  await Promise.all(Array.from(document.querySelectorAll('#print img'),img=>img.decode()));
  await document.fonts.ready;
  // The exercise scrolls the screen. Chrome carries that offset into the PDF
  // chapter destinations unless the print view starts at the page origin.
  window.scrollTo({left:0, top:0, behavior:'instant'});
  // Reading the offsets updates layout synchronously, even if print pauses animation frames.
  if (window.scrollX || window.scrollY) throw new Error('Print origin moved');
  const pages=Array.from(document.querySelectorAll('.leaf')),overflow=[],ids=new Set(),dupes=[];
  for(const el of document.querySelectorAll('[id]')){if(ids.has(el.id))dupes.push(el.id);ids.add(el.id)}
  for(const [n,p] of pages.entries()){
   const b=p.querySelector('.leafBody'),f=p.querySelector('.folioFoot').getBoundingClientRect();
   for(const c of b.querySelectorAll(':scope > *,p,b,small,svg,figure,img')){
    const delta=Math.ceil(c.getBoundingClientRect().bottom-f.top);
    if(delta>-4&&!overflow.some(o=>o[0]===n+1))overflow.push([n+1,c.getAttribute('class')||c.tagName,delta]);
   }
   if(p.scrollWidth>p.clientWidth+2)overflow.push([n+1,'wide',p.scrollWidth-p.clientWidth]);
  }
  const links=[...document.querySelectorAll('#print a[href]')];
  if([...document.querySelectorAll('.pSequence a')].some((a,i)=>a.textContent.split(appStories[i].name).length!==2))
    throw new Error('Each storyboard link must name its app once.');
  const sources=links.filter(a=>/^https?:/.test(a.href));
  const wrong=links.filter(a=>!sources.includes(a)&&!document.getElementById(a.hash.slice(1))).map(a=>a.getAttribute('href'));
  const contents=[...document.querySelectorAll('.pIndex a')].map(a=>Number(a.hash.slice(-2)));
  return {sheets:pages.length,overflow,dupes,figures:document.querySelectorAll('#print svg').length,
    contents,targets:document.querySelectorAll('.pContext').length,
    alternateInputs:[...document.querySelectorAll('.pContext')].filter((row,i)=>row.innerText.includes(PACKET.contexts[i].input)).length,
    secondAttempts:[...document.querySelectorAll('.pTransfer')].filter((row,i)=>row.textContent.includes(PACKET.contexts[i].transfer)).length,
    stories:Array.from(document.querySelectorAll('.pSequence a'),a=>[a.hash.slice(1),document.querySelector(a.hash+' .leafTitle h2').textContent]),
    wrong,sources:sources.length,crosslinks:links.length-sources.length};
 });
 const data=await page.pdf({path:path.join(work,'Poise.pdf'),printBackground:true,preferCSSPageSize:true,outline:true,tagged:true});
 const destinations=[...data.toString('latin1').matchAll(/\/folio-(\d+) \[\d+ 0 R \/XYZ [\d.]+ ([\d.]+) 0\]/g)];
 const pages=[2,...proof.contents,...proof.stories.map(s=>Number(s[0].slice(-2)))].sort((a,b)=>a-b);
 assert.deepEqual(destinations.map(m=>Number(m[1])),pages);
 assert.ok(destinations.every(m=>Number(m[2])===792),'Every chapter must open at the top of its letter page');
 proof.destinations=destinations.length;
 await page.emulateMedia({media:'screen'});
 await page.waitForFunction(()=>!document.querySelector('#print .leaf'));
 assert.equal(await page.locator('main h1').isVisible(),true);
 assert.deepEqual(await page.evaluate(()=>mechanism),paused);
 return {...proof,exerciseKept:true,pdfBytes:data.length,pdfDigest:createHash('sha256').update(data).digest('hex')};
});
report('press',proof);
assert.equal(proof.sheets,76);
assert.deepEqual(proof.contents,[3,7,11,36,38,41,45,46,47,49,53,54,61,62,65,68,69,70,71,73]);
assert.equal(proof.targets,48);
assert.equal(proof.alternateInputs,48);
assert.equal(proof.secondAttempts,48);
assert.equal(proof.stories.length,6);
assert.deepEqual(proof.stories.map(s=>s[0]),Array.from({length:6},(_,i)=>'folio-'+(55+i)));
assert.ok(proof.sources>110&&proof.crosslinks>=50);
assert.deepEqual(proof.wrong,[]);
assert.deepEqual(proof.overflow,[]);
assert.deepEqual(proof.dupes,[]);

