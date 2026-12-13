/* Supplement axe where it cannot see the backing through the paper grain,
   a gradient, SVG art or the edge of a scrolling drawer. Reveal the actual
   backing by suppressing only the lettering. Compare declared ink against
   the pixels under that ink. This is a spot measurement in these views. */
import {openBook,report,work,requireQA,desktop,phone,digest} from './harness.mjs';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const audit=JSON.parse(fs.readFileSync(path.join(work,'audit.json'),'utf8'));
assert.equal(audit.sha256,digest);
const axe=requireQA('axe-core');
const result=await openBook(async({page,visit})=>{
 const notes=[],unread=[],low=[];
 let sampled=0,shots=0;
 await page.addScriptTag({content:axe.source});
 await page.addStyleTag({content:`
  .inkProof [data-paper-sample] { -webkit-text-fill-color:transparent !important; text-shadow:none !important }
  .inkProof text[data-paper-sample] { fill-opacity:0!important }
  * { transition:none !important; animation:none !important; scroll-behavior:auto !important }`});
 const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
 for(const [id] of audit.manualExamples){
  await page.evaluate(()=>{closePanel();prefs.large=false;paintPrefs()});
  await page.setViewportSize(['cover','hand','grammar','retained','access'].includes(id)?desktop:phone);
  if(id==='hand-large'){
   await page.evaluate(()=>{prefs.large=true;paintPrefs()});await visit('hand');
  }else if(id.endsWith('-door')){
   await visit(id.slice(0,-5));await page.evaluate(()=>{commands.trialwords();commands.trialkey()});
   await page.click('[data-cmd="firstDoor"]');
  }else if(['contents','settings','search'].includes(id)){
   await visit('cover');await page.click('[data-cmd="'+id+'"]');
  }else await visit(id);
  await page.evaluate(()=>document.fonts.ready);
  await frame();
  const count=await page.evaluate(async view=>{
   for(const old of document.querySelectorAll('[data-paper-sample]'))old.removeAttribute('data-paper-sample');
   if(view==='guide'){
    // Exercise ink on filled controls as well as the empty field chrome.
    for(const el of document.querySelectorAll('#ownBrief textarea'))el.value='Keep the last confirmed version.';
   }
   const audit=await axe.run(document,{runOnly:['color-contrast'],resultTypes:['incomplete']});
   const elements=new Set();
   for(const item of audit.incomplete)for(const t of item.nodes){
    const el=document.querySelector(t.target[0]);
    if(el)elements.add(el);
   }
   // A change in the prior scroll position can alter axe’s obscured set.
   // Include the drawer text even on a fresh page with no obscured items.
   const also={
    contents:'.toc a small,.toc a span,.toc a em',
    search:'.found > span',
    settings:'.settings p,.settings label > span,.settings label small'
   };
   if(also[view])for(const el of document.querySelectorAll('#panel '+also[view])){
    if(el.closest('#panel')&&el.getClientRects().length&&el.textContent.trim())elements.add(el);
   }
   if(view==='guide'){
    for(const el of document.querySelectorAll('#contextLinks a,#ownBrief textarea'))elements.add(el);
   }
   [...elements].forEach((el,n)=>el.dataset.paperSample=n);
   return elements.size;
  },id);
  const pending=Array.from({length:count},(_,n)=>n);
  const ratios=[];
  while(pending.length){
   await page.evaluate(n=>{
    const cur=document.querySelector('[data-paper-sample="'+n+'"]');
    cur.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
   },pending[0]);
   await frame();
   const targets=await page.evaluate(wanted=>{
    const result=[];
    for(const n of wanted){
     const el=document.querySelector('[data-paper-sample="'+n+'"]');
     const bounds=el.getBoundingClientRect();
     if(n!==wanted[0]&&(bounds.top<85||bounds.bottom>innerHeight-85||bounds.left<0||bounds.right>innerWidth))continue;
     const scroller=el.closest('.poise-scroll');
     if(scroller&&n!==wanted[0]){
      const edge=scroller.getBoundingClientRect();
      if(bounds.top<edge.top+24||bounds.bottom>edge.bottom-24)continue;
     }
     const style=getComputedStyle(el);
     const rgb=(el instanceof SVGElement?style.fill:style.color).match(/[\d.]+/g)?.map(Number);
     if(!rgb)continue;
     let alpha=rgb[3]??1;
     for(let p=el;p;p=p.parentElement)alpha*=Number(getComputedStyle(p).opacity);
     const boxes=[];
     for(const node of el.childNodes){
      if(node.nodeType!==3||!node.textContent.trim())continue;
      const r=new Range();r.selectNodeContents(node);
      for(const b of r.getClientRects())boxes.push([b.left,b.top,b.right,b.bottom]);
     }
     if(!boxes.length)boxes.push([bounds.left,bounds.top,bounds.right,bounds.bottom]);
     result.push({n,boxes,rgb:rgb.slice(0,3),alpha,name:(el.textContent.trim()||el.value||el.placeholder||el.tagName).slice(0,38)});
    }
    return result;
   },pending);
   assert.ok(targets.length&&targets[0].n===pending[0],'Unknown ink '+id);
   const grab=async()=> (await page.screenshot({animations:'disabled',caret:'hide',scale:'css'})).toString('base64');
   const normal=await grab();
   await page.evaluate(()=>document.documentElement.classList.add('inkProof'));
   await frame();
   const empty=await grab();
   await page.evaluate(()=>document.documentElement.classList.remove('inkProof'));
   shots++;
   const findings=await page.evaluate(async({normal,empty,targets})=>{
    const pixels=async b=>{
     const im=new Image();im.src='data:image/png;base64,'+b;await im.decode();
     const canvas=document.createElement('canvas');canvas.width=im.width;canvas.height=im.height;
     const ctx=canvas.getContext('2d');ctx.drawImage(im,0,0);
     return ctx.getImageData(0,0,im.width,im.height);
    };
    const [a,b]=await Promise.all([pixels(normal),pixels(empty)]);
    const L=rgb=>rgb.reduce((sum,u,i)=>{
     const x=u/255;return sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    },0);
    return targets.map(({n,boxes,rgb,alpha,name})=>{
     const values=[];
     for(const [left,top,right,bottom] of boxes){
      for(let y=Math.max(0,Math.floor(top));y<Math.min(a.height,bottom);y++)
       for(let x=Math.max(0,Math.floor(left));x<Math.min(a.width,right);x++){
        const j=(x+y*a.width)*4;
        if(![0,1,2].some(k=>Math.abs(a.data[j+k]-b.data[j+k])>8))continue;
        const bg=Array.from(b.data.subarray(j,j+3));
        const A=L(bg)+.05,B=L(rgb.map((v,i)=>alpha*v+(1-alpha)*bg[i]))+.05;
        values.push(Math.max(A/B,B/A));
       }
     }
     values.sort((x,y)=>x-y);
     const q=p=>Number(values[Math.floor(p*values.length)]?.toFixed(2)||0);
     return {n,name,sites:values.length,min:q(0),p05:q(.05),median:q(.5)};
    });
   },{normal,empty,targets});
   // Keep the reference fixed as pending shrinks. Offscreen neighbours
   // still need a turn of their own in the centre of the scroller.
   const centred=pending[0];
   for(const point of findings){
    if(!point.sites&&point.n!==centred)continue;
    pending.splice(pending.indexOf(point.n),1);
    if(!point.sites)unread.push([id,point.name]);
    else{
     if(point.p05<4.5)low.push([id,point]);
     ratios.push(point.p05);sampled++;
    }
   }
  }
  notes.push({view:id,read:ratios.length,lowestP05:ratios.length?Math.min(...ratios):null});
  assert.ok(count>0,'No samples on '+id);
 }
 return {sampled,shots,notes,unread,low};
});
report('contrast',result);
assert.equal(result.unread.length,0,JSON.stringify(result.unread.slice(0,8)));
assert.equal(result.low.length,0,JSON.stringify(result.low.slice(0,8)));
