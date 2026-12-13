import {openBook,report,work,phone,desktop,requireQA} from './harness.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const axe=requireQA('axe-core');
const result=await openBook(async({page,visit})=>{
 const trace=step=>{if(process.env.BOOK_TRACE)console.error(step)};
 const action=id=>page.locator('[data-action="'+id+'"]');
 const task=id=>page.locator('[data-task="'+id+'"]');
 const read=fn=>page.evaluate(fn);
 const by=selector=>page.locator(selector);
 const run=async ids=>{for(const id of ids)await action(id).click()};
 const outcomes={
  leap:[['low'],['high'],['high']],
  circuit:[['ccw'],['cw'],['ccw','ccw']],
  look:[['open'],['right','open'],['left','left','open']],
  route:[['keep'],['upper','keep'],['lower','keep']],
  beat:[['tap'],[...Array(5).fill('step'),'tap'],['step','step','step','tap']],
  sheet:[['keep'],['more','more','keep'],['more','keep']],
  trim:[['keep'],['in','out','keep'],['out','keep']],
  move:[[],['copy','keep'],['move','keep']]
 };
 const status=async expected=>{assert.equal(await by('.session').getAttribute('data-state'),expected)};
 const visible=async()=>await read(()=>{
  const text=document.querySelector('.session').innerText.trim();
  const outside=[...document.querySelectorAll('#head,#foot,.practice>:not(.tryHere,.opener),.tryHere>:not(.session)')];
  if(outside.some(e=>e.getClientRects().length)||getComputedStyle(document.querySelector('.opener')).clipPath==='none')return 'book visible';
  return text;
 });
 const snapshots=[],violations=[];
 await page.addScriptTag({content:axe.source});
 const audit=async id=>{
  const report=await page.evaluate(async()=>{
   const a=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},resultTypes:['violations']});
   return a.violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary.slice(0,124)]).slice(0,3)]);
  });
  if(report.length)violations.push([id,report]);
 };
 const viewport=async (width,height)=>page.setViewportSize({width,height});
 const check=async id=>{
  const report=await read(()=>{
   const w=document.documentElement.clientWidth;
   const bad=[];
   if(document.documentElement.scrollWidth>w+1)bad.push('document width');
   for(const e of document.querySelectorAll('.general :is(button,select,textarea,a,input,summary,h1,h2,p)')){
    const r=e.getBoundingClientRect();
    if(!r.width||!r.height||e.closest('.sr,.opener')&&document.body.hasAttribute('data-blind'))continue;
    if(r.left< -1||r.right>w+1)bad.push([e.localName,e.textContent.slice(0,24),r.x,r.right]);
    if(e.matches('.session button')&&(!e.getAttribute('aria-label')||r.width<43.9||r.height<43.9))bad.push('target '+e.dataset.task);
    if(e.matches('button,select,textarea,input')&&parseFloat(getComputedStyle(e).fontSize)<12)bad.push('size');
   }
   return bad;
  });
  assert.deepEqual(report,[],id+JSON.stringify(report));
 };
 await page.emulateMedia({reducedMotion:'reduce'});
 await visit('first/leap');
 assert.ok(await read(()=>document.querySelector('.studyKeys').getBoundingClientRect().bottom<=document.querySelector('#foot').getBoundingClientRect().top));
 await task('full').click();
 assert.equal(await read(()=>location.hash),'#first/leap/blind');
 await page.keyboard.press('ArrowRight');
 await page.keyboard.press('ArrowRight');
 await page.keyboard.press('Space');
 await status('done');
 await task('back').click();await status('ready');
 await page.keyboard.press('Escape');
 assert.equal(await read(()=>location.hash),'#first/leap');
 assert.equal(await read(()=>document.activeElement.dataset.task),'full');
 await page.setViewportSize(phone);
 await visit('first/trim');
 assert.ok(await read(()=>document.querySelector('.studyKeys').getBoundingClientRect().bottom<=document.querySelector('#foot').getBoundingClientRect().top));
 await by('#chooseStudy').selectOption('sheet');
 await page.waitForSelector('[data-action="more"]');
 await action('more').tap();
 assert.match(await by('.studyStage').getAttribute('aria-label'),/2 of 3/);
 await by('#chooseStudy').selectOption('leap');
 await page.waitForSelector('[data-action="low"]');
 for(const [key,[miss,pass,other]] of Object.entries(outcomes)){
  await visit('first/'+key+'/blind');
  assert.equal(await visible(),'',key+' wordless presentation');
  await audit('blind/'+key);
  await check('blind/'+key);
  if(key==='beat')assert.equal(await action('run').count(),0);
  if(miss.length){
   await run(miss);await status('miss');
   await task('back').click();await status('ready');
  }
  await run(pass);await status('done');
  assert.equal(await visible(),'');
  const firstResult=await by('.studyStage').getAttribute('aria-label');
  await task('words').click();assert.ok((await visible()).includes(firstResult));
  await task('back').click();await status('ready');
  await task('reset').click();await status('ready');
  await run(pass);await action('other').click();
  assert.equal(await by('.session').getAttribute('data-layout'),'second');
  await run(other);await status('done');
  const secondResult=await by('.studyStage').getAttribute('aria-label');
  if(key==='move'){
   assert.ok(firstResult.includes('Copied.')&&firstResult.includes('2 in the left source'));
   assert.ok(secondResult.includes('Moved.')&&secondResult.includes('1 in the right source'));
  }
  await viewport(320,640);await check('guided/'+key);await audit('guided/'+key);
  await task('words').click();assert.equal(await visible(),'');
  await viewport(640,320);await check('short/'+key);
  await page.setViewportSize(phone);
  snapshots.push([key,firstResult,secondResult]);
 }
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.setViewportSize(desktop);
 await visit('first/leap');
 await action('high').click();
 await page.waitForSelector('[data-state="done"]');
 await task('next').click();await page.waitForSelector('[data-action=cw]');
 await visit('first/beat');
 await action('run').click();await status('running');
 await action('run').click();await status('ready');
 await action('run').click();await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForSelector('[data-action="run"]',{state:'detached'});await status('ready');
 await page.emulateMedia({reducedMotion:'no-preference'});
 trace('Completed eight scenes.');
 await visit('guide');
 await page.keyboard.press('Control+k');
 await by('#bookQuery').fill('first-person shooter');
 await by('#bookResults a[href="#guide/first-person-shooter-fps"]').click();
 await page.waitForFunction(()=>location.hash==='#guide/first-person-shooter-fps'&&document.querySelector('#contextBody h2')?.textContent.includes('FPS'));
 await visit('guide');
 const rows=await read(()=>PACKET.contexts);
 assert.equal(rows.length,48);
 for(const r of rows){
   await by('[data-context="'+r.id+'"]').click();
   assert.equal(await by('#contextBody h2').textContent(),r.name);
   assert.deepEqual(await by('.briefRows dd').allTextContents(),[r.opening,r.action,r.feedback,r.recovery,r.breakpoint,r.language,r.input,r.transfer]);
   assert.equal(await by('#contextBody a').getAttribute('href'),'#first/'+r.scene);
   assert.equal(await read(()=>location.hash),'#guide/'+r.id);
 }
 await by('[data-choice=play]').click();assert.equal(await by('#contextLinks a').count(),32);
 await by('#where').fill('fps');assert.equal(await by('#contextLinks a').count(),1);
 await by('#where').press('Enter');assert.match(await by('#contextBody h2').innerText(),/FPS/);
 await by('#editBrief').click();
 assert.equal(await by('#ownBrief [name="mode"]').inputValue(),'live');
 assert.equal(await by('#ownBrief').evaluate(f=>f.checkValidity()),true);
 const fps=rows.find(r=>r.id==='first-person-shooter-fps');
 assert.equal(await by('[name="input"]').inputValue(),fps.input);
 assert.equal(await by('[name="transfer"]').inputValue(),fps.transfer);
 await by('[name="input"]').fill('Step turn or named focus');
 await by('[name="transfer"]').fill('Change the approach.');
 await by('[name="name"]').fill('A new room <X> & the next');
 await by('#emptyBrief').click();
 assert.equal(await by('[name="name"]').inputValue(),'');
 await by('#useContext').click();
 assert.equal(await by('[name="name"]').inputValue(),'A new room <X> & the next');
 trace('Saving brief.');
 const [dl]=await Promise.all([page.waitForEvent('download'),by('#ownBrief [type=submit]').click()]);
 const file=path.join(work,'brief.json');await dl.saveAs(file);
 trace('Brief saved.');
 const brief=JSON.parse(fs.readFileSync(file,'utf8'));
 assert.equal(brief.name,'A new room <X> & the next');
 assert.equal(brief.mode,'live');assert.equal(brief.example,'first-person-shooter-fps');
 await by('#where').fill('');await by('[data-choice="work"]').click();assert.equal(await by('#contextLinks a').count(),16);
 await by('#contextLinks a').last().click();await audit('chosen work');
 await visit('guide/first-person-shooter-fps');
 assert.equal(await by('[name="input"]').inputValue(),brief.input);
 trace('Attention.');
 await visit('attention');
 const event=id=>by('[data-event="'+id+'"]');
 await by('#poise-notify').check();await by('#poise-away').check();
 await event('all').click();await event('all').click();
 assert.match(await by('.quietSignal').textContent(),/3 waiting · 1 notice/);
 assert.equal(await by('[data-breathe=true]').count(),0);
 await by('#poise-away').uncheck();
 assert.equal(await by('[data-breathe=true]').count(),0);
 await page.waitForSelector('[data-owner="0"] [data-breathe=true]');
 assert.equal(await by('[data-breathe=true]').count(),1);
 assert.equal(await by('[data-breathe=true]').evaluate(e=>getComputedStyle(e).animationDuration),'4s');
 await event('answer').click();assert.match(await by('.quietSignal').textContent(),/2 waiting/);
 await page.waitForSelector('[data-owner="1"] [data-breathe=true]');
 await by('#poise-busy').check();assert.equal(await by('[data-breathe=true]').count(),0);
 await by('#poise-busy').uncheck();
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(2110);
 assert.equal(await by('[data-breathe=true]').count(),0);
 await event('reset').click();await event('fault').click();
 assert.ok((await by('.quietOwners').textContent()).includes('Offline. Last result kept.'));
 await event('fault').click();assert.ok((await by('.quietOwners').textContent()).includes('Connected'));
 await by('#quietMode').selectOption('live');
 assert.ok(await by('#poise-notify').isDisabled());
 await by('#poise-away').check();await event('all').click();
 assert.match(await by('.quietSignal').textContent(),/3 waiting · 0 notices/);
 await audit('attention under load');
 await by('#quietMode').selectOption('connected');
 assert.match(await by('.quietSignal').textContent(),/3 waiting · 0 notices/);
 await by('#poise-away').uncheck();
 await event('answer').click();
 assert.match(await by('.quietSignal').textContent(),/2 waiting/);
 trace('Notebook.');
 await visit('parts');
 const note=async(text,commit)=>{
  await by('#editNote').click();
  await page.waitForSelector('#editForm');
  assert.equal(await read(()=>document.activeElement.getAttribute('aria-label')),'Cancel edit');
  await by('#editForm textarea').fill(text);
  if(commit)await by('#editForm button').click();else await page.keyboard.press('Escape');
  assert.equal(await read(()=>document.activeElement.id),'editNote');
 };
 const start=await by('#draftText').textContent();
 await note('Discarded',false);
 assert.equal(await by('#draftText').textContent(),start);
 await note('Second revision',true);
 await by('#saveNote').click();
 await note('Third revision',true);
 await by('[data-reply=unknown]').click();
 assert.match(await by('#partState').textContent(),/2 is unconfirmed/);
 assert.ok(await by('#saveNote').isDisabled());
 await by('[data-reply=success]').click();
 assert.equal(await by('#savedText').textContent(),'Second revision');
 assert.equal(await by('#draftText').textContent(),'Third revision');
 await by('#saveNote').click();await by('[data-reply=failed]').click();
 assert.match(await by('#partState').textContent(),/failed/);
 await by('#saveNote').click();await by('[data-reply=success]').click();
 assert.equal(await by('#savedText').textContent(),'Third revision');
 await viewport(900,700);await page.waitForSelector('#partInfo',{state:'hidden'});
 await by('#showInfo').click();await page.waitForSelector('#partInfo',{state:'visible'});
 await page.setViewportSize(phone);
 await page.waitForSelector('#partWork',{state:'hidden'});
 await by('#partBack').click();await by('#showList').click();await by('[data-note="1"]').click();
 assert.ok((await by('#draftText').textContent()).includes('pond'));
 await by('#showList').click();await by('[data-note="0"]').click();assert.equal(await by('#draftText').textContent(),'Third revision');
 await by('#editNote').click();await audit('edit sheet');
 await by('#panel [aria-label="Cancel edit"]').click();assert.equal(await read(()=>document.activeElement.id),'editNote');
 trace('Large type.');
 await page.evaluate(()=>{prefs.large=true;prefs.grayscale=true;prefs.contrast=true;paintPrefs()});
 for(const route of ['system','first/route','parts','guide/audio-and-video-editing','attention']){
  await visit(route);await check('large '+route);
 }
 return {scenes:snapshots.length,changedLayouts:snapshots.length,contexts:rows.length,brief:true,notices:true,revisions:true,violations};
},{hasTouch:true});
report('general',result);
assert.deepEqual(result.violations,[]);
