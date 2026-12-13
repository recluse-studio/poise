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
 await page.locator('main a[href="#orientation"]').click();
 await page.waitForSelector('[data-step=waiting]:visible');
 assert.equal(await page.locator('main').isHidden(),true);
 await page.locator('[data-poise-index]').click();
 await page.waitForSelector('[data-page=cover] main h1');
 await visit('archive');
 const snapshot=await read(()=>{
  const invalid=[],edges=new Set(),walks=new Set(),cites=new Set(),externalLinks=new Set(),texts=new Set();
  const mention=(node,id)=>{
   for(const el of node.querySelectorAll('[data-ref]')){
    if(!PACKET.shelf[el.dataset.ref])invalid.push([id,'ref',el.dataset.ref]);
    cites.add(el.dataset.ref);
   }
   for(const b of node.querySelectorAll('[data-cmd]')){
    if(!commands[b.dataset.cmd.split(':')[0]])invalid.push([id,'cmd',b.dataset.cmd]);
   }
   for(const a of node.querySelectorAll('a[href]')){
    const h=a.getAttribute('href');
    if(h.startsWith('http')){
     if(!validUrl(h)||!a.rel.includes('noopener')||a.target!=='_blank')invalid.push([id,'external',h]);
     externalLinks.add(h);continue;
    }
    const [page,k,n]=h.slice(1).split('/');
    if(h[0]!=='#'||(!pages.some(x=>x[0]===page)&&page!=='page'&&h!=='#orientation')||
     k==='read'&&!PACKET.readings[n]||k==='ways'&&n&&!readingWays[+n-1]||
     page==='marks'&&k&&!cuts[k]||page==='boards'&&k&&!appStories.some(story=>story.name.toLowerCase()===k)||
     page==='archive'&&k&&k!=='read'&&k!=='ways'&&!shelfKinds[k]&&!PACKET.shelf[k])invalid.push([id,'local',h]);
    edges.add(h);
   }
   if(node.querySelector('script,style,iframe,[onload]'))invalid.push([id,'raw markup']);
  };
  const node=document.createElement('section');
  let sections=0,tables=0;
  for(const [k,doc] of books){
   const {heads,markup}=layoutPaper(doc);
   node.innerHTML=markup;
   if(markup.length<doc.text.length*.68||heads.length!==node.querySelectorAll('[id^=sec]').length)invalid.push([k,'truncated']);
   if(!readingWays.some(w=>w[6].includes(k)))invalid.push([k,'no reading path']);
   mention(node,k);texts.add(k);sections+=heads.length;tables+=node.querySelectorAll('table').length;
  }
  for(const [k,r] of records){
   node.innerHTML=recordView(k);
   if(!node.querySelector('h3').textContent.trim()||!node.querySelector('.wayHints'))invalid.push([k,'no title or subject']);
   if(k.startsWith('S')&&(r.access!=='full_text')!==!!node.querySelector('.caveat'))invalid.push([k,'qualification']);
   if(k.startsWith('S')&&r.access==='abstract'&&r.supports_claim_ids.length)invalid.push([k,'abstract as claim']);
   if(r.stable_url?.startsWith('http')&&!node.querySelector('a[target="_blank"]'))invalid.push([k,'missing URL']);
   mention(node,k);walks.add(k);
  }
  globalThis.inspectLinks=mention;globalThis.reportLinks=()=>({bad:invalid,internal:edges.size,externalLinks:externalLinks.size,citations:cites.size});
  return {counts,wordCount:books.reduce((n,[,b])=>n+b.words,0),manuscripts:texts.size,sections,tables,records:walks.size,terms:lookups.length};
 });
 assert.deepEqual(snapshot.counts,{D:58,S:97,C:46,K:40,I:39,Q:38,G:23});
 await page.setViewportSize(phone);
 const chapters=await read(()=>[...pages.map(p=>p[0]),...readingWays.map((w,i)=>wayURL(i)),...readingWays.map(w=>w[5][0])]);
 for(const k of [...new Set(chapters)]){
  await visit(k);
  await read(()=>inspectLinks(document.querySelector('#page'),here.join('/')));
 }
 const docIds=await read(()=>books.map(b=>b[0]));
 const dimensions=[];
 for(const k of docIds){
   await visit('archive/read/'+k);
   const problems=await read(()=>{
    inspectLinks(document.querySelector('#page'),here.join('/'));
    const w=document.documentElement.clientWidth;
    const a=[...document.querySelectorAll('.manuscript p,.manuscript h2,.manuscript li,h1,.msSource,.msColumns aside')];
    return [document.documentElement.scrollWidth-w,...a.filter(el=>el.scrollWidth>el.clientWidth+3).map(el=>el.innerText.slice(0,45)).slice(0,2)];
   });
   if(problems[0]>1||problems.length>1)dimensions.push([k,...problems]);
 }
 const links=await read(()=>reportLinks());
 assert.deepEqual(links.bad,[]);
 assert.deepEqual(dimensions,[]);
 await visit('archive/S');
 for(const [level,n] of [['full_text',83],['decisive_partial',12],['abstract',2]]){
  await page.selectOption('#accessGroup',level);assert.equal(await page.locator('#volumeCount').innerText(),n+' of 97');
 }
 await page.selectOption('#accessGroup','');
 await page.fill('#shelfSearch','WUI-S062');
 await page.click('.ledgerRow[data-ref="S062"]');
 assert.equal(await read(()=>panel.dataset.id),'S062');
 await page.locator('dialog .ref').first().click();assert.notEqual(await read(()=>panel.dataset.id),'S062');
 await click('refBack');assert.equal(await read(()=>panel.dataset.id),'S062');
 await key('Escape');
 await page.fill('#shelfSearch','S888');
 assert.equal(await page.locator('#volumeCount').innerText(),'0 of 97');
 await click('clearSearch');await click('shelfPage:1');
 assert.equal(await read(()=>shelfView.page),1);
 await visit('archive/read/child');
 await page.fill('#pageSearch','hand');await key('Enter');assert.equal(await read(()=>paperPosition),0);
 await key('Shift+Enter');assert.equal(await read(()=>paperPosition===matches.length-1),true);
 await page.selectOption('#contentsSelect','1');assert.equal(await read(()=>here[3]),'1');
 const paper=await save('takePaper');assert.equal(fs.readFileSync(paper,'utf-8').trim(),await read(()=>PACKET.readings.child.text.trim()));
 await key('Control+k');await page.fill('#bookQuery','WUI-C029');await key('Enter');
 assert.equal(await read(()=>panel.dataset.id),'C029');
 await click('refBack');assert.equal(await page.inputValue('#bookQuery'),'WUI-C029');
 await page.fill('#bookQuery','pegwell');await page.locator('[data-cmd="foundBook:pegwell"]').first().click();
 await page.waitForFunction(()=>here[2]==='pegwell'&&matches.length>0);
 await visit('archive/S013');assert.ok(await page.locator('.caveat').isVisible());
 return {...snapshot,...links,layouts:docIds.length,questions:14,invalidWidths:dimensions};
},{hasTouch:true});
report("shelf",result);
