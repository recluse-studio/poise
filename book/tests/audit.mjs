import {openBook,report,requireQA,phone,desktop} from './harness.mjs';
import assert from 'node:assert/strict';
const axe=requireQA('axe-core');
const outcomes=await openBook(async({page,visit})=>{
 const violations=[],overflows=[],omissions=[],results=[],warnings={},manualExamples=[];
 const chapters=await page.evaluate(()=>pages.map(p=>p[0]));
 await page.addScriptTag({content:axe.source});
 const check=async id=>{
  const a=await page.evaluate(async()=>{
   const audit=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},resultTypes:['violations','incomplete']});
   return {violations:audit.violations.map(v=>({rule:v.id,count:v.nodes.length,nodes:v.nodes.slice(0,3).map(n=>[n.target,n.failureSummary.slice(0,240)])})),unchecked:audit.incomplete.map(v=>v.id),inspect:audit.incomplete.flatMap(v=>v.nodes.slice(0,6).map(n=>[v.id,n.target,n.failureSummary?.slice(0,165)]))};
  });
  if(a.violations.length)violations.push([id,a.violations]);
  for(const k of a.unchecked)warnings[k]=(warnings[k]||0)+1;
  if(a.inspect.length)manualExamples.push([id,a.inspect]);
  results.push(id);
 };
 const layout=async id=>{
  const metrics=await page.evaluate(()=>{
    const d=document.documentElement,w=d.clientWidth;
    const hide=el=>el.closest('svg,.sr,[hidden],.paperTable,[inert],#print,.skip,dialog:not([open])');
    const overflow=[],problems=[];
    if(d.scrollWidth>w+1)overflow.push(['document',d.scrollWidth,w]);
    const brand=document.querySelector('.brand').getBoundingClientRect(),title=document.querySelector('#running').getBoundingClientRect(),nav=document.querySelector('#tools').getBoundingClientRect();
    if(brand.right>nav.left+1||title.width&&(brand.right>title.left||nav.left<title.right))problems.push('header collision');
    const dupe=new Set();
    for(const el of document.querySelectorAll('[id]')){
     if(dupe.has(el.id))problems.push('duplicate '+el.id);dupe.add(el.id);
    }
    for(const el of document.querySelectorAll('button, h1,h2,h3,p,.row,.markTitle,.family,.sheetWrap,.planner,a,select,.spec,details,.pane')){
     if(hide(el)||!el.offsetWidth)continue;
     const r=el.getBoundingClientRect();
     if(r.right>w+2||r.left<-2||(el.clientWidth>0&&el.tagName!=='SELECT'&&el.tagName!=='DETAILS'&&el.clientWidth+3<el.scrollWidth)){
       overflow.push([el.id||el.className||el.tagName,el.textContent.trim().slice(0,27),Math.round(r.left),Math.round(r.right),el.scrollWidth,el.clientWidth]);
     }
    }
    return [overflow.slice(0,5),problems];
  });
  if(metrics[0].length)overflows.push([id,metrics[0]]);
  if(metrics[1].length)omissions.push([id,metrics[1]]);
 };
 let layouts=0;
 for(const viewport of [desktop,{width:981,height:730},phone,{width:320,height:640}]){
  await page.setViewportSize(viewport);
  for(const k of chapters){
   await visit(k);await layout(k+'-'+viewport.width);layouts++;
   if(viewport===desktop)await check(k);
  }
 }
 await page.setViewportSize(phone);
 await page.evaluate(()=>{prefs.large=true;paintPrefs()});
 for(const k of chapters){
   await visit(k);await layout(k+'-large');layouts++;
   if(k==='marks'||k==='hand'||k==='world')await check(k+'-large');
 }
 await page.evaluate(()=>{prefs.large=false;paintPrefs()});
 const more=await page.evaluate(()=>appStories.flatMap((a,i)=>[scenePath(i),firstPath(i),platePath(i,5)]).concat(['world/studio','archive/ways','archive/ways/02','marks/sys.undo/sys.restart']));
 for(const viewport of [desktop,phone,{width:320,height:640},{width:640,height:320}]){
  await page.setViewportSize(viewport);
  for(const k of more){
   await visit(k);
   await layout(k+'-'+viewport.width);layouts++;
   if(viewport===phone)await check(k);
   if(k.endsWith('/first')){
    await page.evaluate(()=>{commands.trialwords();commands.trialkey()});
    await layout(k+'-labelled-'+viewport.width);layouts++;
    if(viewport===phone){
      await check(k+'-labelled');
      await page.click('[data-cmd="firstDoor"]');
      await layout(k+'-door');layouts++;
      if(k.includes('pegwell'))await check(k+'-door');
      await page.keyboard.press('Escape');
    }
   }
  }
 }
 await page.setViewportSize(phone);
 for(const k of ['archive/read/child','archive/read/teaching','archive/S062']){
  await visit(k);await layout(k);layouts++;await check(k);
  await page.evaluate(()=>closePanel());
 }
 for(const k of ['contents','settings','search']){
   await page.click('[data-cmd="'+k+'"]');
   await check(k);await layout(k);layouts++;await page.keyboard.press('Escape');
 }
 return {axe:axe.version,layouts,automatedScans:results.length,violations,overflows,omissions,manualChecks:warnings,manualExamples};
});
report('audit',outcomes);
for(const k of ['violations','overflows','omissions'])assert.equal(outcomes[k].length,0,k);
