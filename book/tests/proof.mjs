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
 await visit('world/studio');
 await page.waitForFunction(()=>proofRoom?.picture);
 const readings=[];
 let checks=0;
 const measure=()=>read(()=>[proofRoom.low,proofRoom.loss,proofRoom.die?.points.length]);
 for(let i=0;i<6;i++){
  await click('inkRoom:'+i);
  await page.waitForFunction(()=>proofRoom.picture);
  assert.equal(await page.locator('#die option').count(),8);
  const [bare,thin]=await measure();assert.ok(thin>0);
  await click('isolate');assert.equal(await cmd('isolate').getAttribute('aria-pressed'),'true');
  await click('inkBacking:1');const [wash]=await measure();
  await click('inkBacking:2');const [ink,weak]=await measure();
  assert.ok(ink>8&&weak===0);
  assert.ok(Math.abs(ink-Number(await read(()=>testRatio(kit.auras[1]))))<.051);
  await click('inkBacking:0');await click('setPlace:1');const [quiet,miss]=await measure();
  assert.ok(quiet>3.5&&miss===0);await click('isolate');
  const x=await read(()=>proofRoom.x);
  const one=await read(()=>{document.querySelector('.measureSlips').open=true;return proofRoom.y});
  await page.locator('#reg0').press('ArrowLeft');
  assert.deepEqual(await read(()=>[proofRoom.x,proofRoom.y]),[x-1,one]);
  const results=await read(()=>{
    const out=[];
    for(const symbol of proofRoom.symbols)for(const px of [16,24,32,48,60]){
     proofRoom.px=px;proofRoom.id=symbol.icon_id;
     drawRoomProof();
     out.push([proofRoom.low,proofRoom.high,proofRoom.die.points.length]);
    }
    proofRoom.px=48;proofRoom.id='nav.door';drawRoomProof();
    return out;
  });
  checks+=results.length;
  assert.ok(results.every(([a,b,n])=>n>5&&a>=1&&b<=21));
  readings.push({room:await read(()=>appStories[proofRoom.i].name),minimum:[bare,wash,ink,quiet].map(n=>+n.toFixed(2))});
 }
 const spot=page.locator('#spotPlate');
 await spot.scrollIntoViewIfNeeded();
 const {x,y}=await spot.boundingBox();
 await drag(spot,[x+5,y+5]);
 assert.deepEqual(await read(()=>[proofRoom.x,proofRoom.y]),[38,38]);
 await page.selectOption('#die','sys.save');await page.selectOption('#dieWidth','32');
 assert.deepEqual(await read(()=>[proofRoom.die.id,proofRoom.die.px]),['sys.save',32]);
 const file=await save('roomFile'),img=fs.readFileSync(file);
 assert.deepEqual([img.readUInt32BE(16),img.readUInt32BE(20)],[640,400]);
 const palette=JSON.parse(fs.readFileSync(await save('pigmentFile'),'utf-8'));
 assert.equal(Object.keys(palette.room).length,6);
 await click('roomAgain:0');
 await page.waitForFunction(()=>proofRoom.id==='nav.door'&&proofRoom.picture);
 await visit('hand');assert.equal(await read(()=>proofRoom),null);
 return {checks,plateMinimum:'bare, wash, ink, quiet patch for ambient door at 48',readings};
},{hasTouch:true});
report("proof",result);
