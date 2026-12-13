import {openBook,report,work,phone,desktop,requireQA} from './harness.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
const data=await openBook(async({page,visit})=>{
 const axe=requireQA('axe-core');
 await page.addScriptTag({content:axe.source});
 const cmd=k=>page.locator('[data-cmd="'+k+'"]').first();
 const file=name=>path.join(work,name);
 const result={sheets:0,layouts:0,printProofs:0,svgDownloads:0,issues:[]};
 await visit('marks');
 await page.evaluate(()=>{window.print=()=>{window.dispatchEvent(new Event('beforeprint'))}});
 await cmd('specimens').click();
 for(let i=-1;i<6;i++){
  await page.locator('#specPick').selectOption(String(i));
  assert.equal(await page.locator('#specPage svg [data-glyph]').count(),i===-1?33:8);
  const name=await page.evaluate(i=>specimenName(i),i);
  const svg=page.locator('#specPage>svg');
  for(const viewport of [desktop,phone,{width:320,height:640}]){
   await page.setViewportSize(viewport);
   const issues=await svg.evaluate(el=>{
    const marks=[...el.querySelectorAll('text')].map(e=>[e.textContent,e.getBBox()]);
    const problems=[];
    for(const [a,[txt,b]] of marks.entries()){
     if(b.x<40||b.x+b.width>980||b.y<20||b.y+b.height>1300)problems.push('margin '+txt);
     for(const [other,r] of marks.slice(a+1)){
      if(b.y+b.height>r.y+2&&r.y+r.height>b.y+2&&b.x+b.width>r.x&&r.x+r.width>b.x)
       problems.push(txt+' collides with '+other);
     }
    }
    const p=document.querySelector('dialog .pane');
    if(p.scrollWidth>p.clientWidth+1)problems.push('drawer width');
    if(el.getBoundingClientRect().width>innerWidth)problems.push('sheet width');
    return problems;
   });
   if(issues.length)result.issues.push([name,viewport.width,issues.slice(0,3)]);
   result.layouts++;
  }
  await page.setViewportSize(desktop);await page.evaluate(()=>document.fonts.ready);
  const [dl]=await Promise.all([page.waitForEvent('download'),cmd('saveSpecimen').click()]);
  const dst=file(name+'.svg');
  assert.equal(dl.suggestedFilename(),name+'.svg');await dl.saveAs(dst);
  assert.equal(fs.readFileSync(dst,'utf8'),await page.evaluate(i=>specimen(i),i));
  result.svgDownloads++;
  if(i===-1||i===3){
   const flags=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},resultTypes:['violations']})).violations.map(v=>[v.id,v.nodes[0].target]));
   if(flags.length)result.issues.push([name,'axe',flags]);
  }
  await cmd('onePage').click();
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('#print .singleProof>svg').count(),1);
  const plates=page.locator('#print .singleProof>svg>svg');
  assert.equal(await plates.count(),i<0?0:2);
  if(i>=0){
   const ends=await plates.evaluateAll(els=>els.map(el=>{
    // A nested SVG’s bounding box includes its clipped strokes. Measure
    // its viewport in page coordinates and verify the paper in the gutter.
    const v=el.viewBox.baseVal,m=el.getScreenCTM();
    const a=new DOMPoint(0,0).matrixTransform(m);
    const b=new DOMPoint(v.width,v.height).matrixTransform(m);
    const x=a.x+(el===els[0]?v.width+12:-12)*m.a;
    for(let y=a.y+2;y<b.y;y+=6){
     if(el.contains(document.elementFromPoint(x,y)))throw Error('Pen in the gutter');
    }
    return [a.x,b.x,b.y-a.y,getComputedStyle(el).overflow];
   }));
   assert.ok(ends[0][1]<ends[1][0]&&ends.every(e=>e[2]>150&&e[3]==='hidden'),JSON.stringify(ends));
  }
  assert.equal(await page.locator('#print .leaf').count(),0);
  assert.equal(await page.locator('#print>div>svg').isVisible(),true);
  if(process.env.BOOK_BROWSER==='chrome'){
   const pdf=await page.pdf({path:file(name+'.pdf'),printBackground:true,preferCSSPageSize:true,outline:true,tagged:true});
   assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1);
   result.printProofs++;
  }
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  await page.emulateMedia({media:'screen'});
  assert.equal(await page.locator('#print>*').count(),0);
  if(i!==5)await cmd('specimens').click();
  result.sheets++;
 }
 await page.locator('#role').selectOption('Veilmote');await cmd('specimens').click();
 assert.equal(await page.inputValue('#specPick'),'5');
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('dialog[open]').count(),0);
 await cmd('specimens').click();await cmd('onePage:all').click();
 await page.emulateMedia({media:'print'});
 assert.equal(await page.locator('#print .singleProof>svg').count(),7);
 if(process.env.BOOK_BROWSER==='chrome'){
  const pdf=await page.pdf({path:file('Poise-Marks.pdf'),printBackground:true,preferCSSPageSize:true,outline:true,tagged:true});
  result.setPages=(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;
  result.pdfDigest=createHash('sha256').update(pdf).digest('hex');
  assert.equal(result.setPages,7);
 }
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 await page.emulateMedia({media:'screen'});
 assert.equal(await page.locator('#print>*').count(),0);
 return result;
});
report('sheets',data);
assert.deepEqual(data.issues,[]);
