import {openBook,report,work} from './harness.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
const result=await openBook(async({page,visit})=>{
 const cmd=id=>page.locator('[data-cmd="'+id+'"]').first();
 const click=(id,mode='click')=>cmd(id)[mode]();
 const read=exp=>page.evaluate(exp);
 const save=async id=>{
  const [dl]=await Promise.all([page.waitForEvent('download'),click(id)]);
  const f=path.join(work,dl.suggestedFilename());
  await dl.saveAs(f);return f;
 };
 const collect=async id=>{
   const before=await read(()=>here.join('/'));
   const file=await save(id);
   assert.equal(await read(()=>here.join('/')),before);
   return fs.readFileSync(file);
 };
 await visit('marks');
 const pixels=await page.evaluate(async()=>{
  let count=0;
  for(const arrived of [false,true]){
   for(const [i,colors] of palettes.entries()){
    const ink=reedpost(arrived),source=ink.bitmap(colors);
    const stencil=source.getContext('2d').getImageData(0,0,ink.w,ink.h).data;
    const exportImage=new Image();
    exportImage.src=inletURL(i,arrived);
    await exportImage.decode();
    if(exportImage.naturalWidth!==ink.w || exportImage.naturalHeight!==ink.h)throw Error('Wrong PNG size');
    const rendered=document.createElement('canvas');
    rendered.width=ink.w;
    rendered.height=ink.h;
    const ctx=rendered.getContext('2d');
    ctx.drawImage(exportImage,0,0);
    const image=ctx.getImageData(0,0,ink.w,ink.h).data;
    if(!image.every((v,k)=>v===stencil[k]))throw Error('The exported PNG changed a pixel');
    count+=ink.w*ink.h;
   }
  }
  return count;
 });
 assert.equal(pixels,6*216*128);
 const pack=await collect('atelier');
 const raw=await collect('saveindex');
 assert.equal(JSON.parse(raw).marks.length,29);
 assert.equal(((await collect('savesprite')).toString().match(/<symbol /g)||[]).length,29);
 assert.ok((await collect('saveglyph')).toString().includes('aria-label='));
 await visit('boards/pegwell/1');
 assert.ok((await collect('plateFile')).toString().includes('Pegwell.'));
 await visit('world');
 assert.ok((await collect('bankfile')).readUInt32BE(0)===0x89504e47);
 await click('settings');
 const again=await collect('atelier');
 assert.ok(pack.equals(again),'Drawing set changed with the page');
 return {pixels,zipDigest:createHash("sha256").update(pack).digest("hex"),bytes:pack.length,identicalAcrossPages:true,otherDownloads:5};
},{hasTouch:true});
report("drawings",result);
