/* Take the original plates out of the book without fetching any outside art.
   Classic ZIP, UTF-8 paths, uncompressed entries, fixed issue date. */
function packLink(){
 return `<div class="packLink"><div><h3>Download all vector &amp; pixel assets</h3>
 <p class="fine">Export a complete ZIP containing 145 Woodland and Understory variants, all 29 core SVG icons, toggle off-states, 7 specimen sheets, 36 storyboard frames, 26 canal-lock diagrams, and 6 pixel-art inlet PNGs.</p></div>
 ${button('atelier','Download Asset Pack · ZIP','download')}</div>`;
}
// PNG and ZIP share the same CRC. Keep the six stills in their original
// indexed palette. Canvas encoders write different bytes for identical pixels.
const drawingCRC = Uint32Array.from({length:256},(_,i)=>{
 for(let n=0;n<8;n++)i=(i>>>1)^((i&1)?0xedb88320:0);
 return i;
});
function drawingChecksum(bytes){
 let crc=0xffffffff;
 for(const v of bytes)crc=(crc>>>8)^drawingCRC[(crc^v)&255];
 return (crc^0xffffffff)>>>0;
}
function inletPNG({w,h,a},colors){
 // One uncompressed DEFLATE block is enough for this 216 by 128 study.
 const scan=new Uint8Array((w+1)*h);
 if(scan.length>65535 || a.length!==w*h)throw Error('Unexpected inlet dimensions');
 for(let y=0;y<h;y++)scan.set(a.subarray(y*w,(y+1)*w),y*(w+1)+1);
 const u32=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255];
 const chunk=(name,bytes)=>{
  const data=new Uint8Array([...new TextEncoder().encode(name),...bytes]);
  return [...u32(bytes.length),...data,...u32(drawingChecksum(data))];
 };
 const palette=colors.flatMap(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
 let s1=1,s2=0;
 for(const v of scan){
  s1=(s1+v)%65521;
  s2=(s2+s1)%65521;
 }
 const n=scan.length;
 const stream=[0x78,0x01,1,n&255,n>>8,~n&255,(~n>>8)&255,...scan,...u32(s2*65536+s1)];
 return Uint8Array.from([137,80,78,71,13,10,26,10,
  ...chunk('IHDR',[...u32(w),...u32(h),8,3,0,0,0]),
  ...chunk('PLTE',palette),...chunk('IDAT',stream),...chunk('IEND',[])]);
}
function storeDrawings(files){
 const encoder=new TextEncoder(),start=[],index=[];
 const header=(n,magic)=>{
  const buf=new DataView(new ArrayBuffer(n));buf.setUint32(0,magic,true);
  return {buf,u16:(pos,x)=>buf.setUint16(pos,x,true),u32:(pos,x)=>buf.setUint32(pos,x,true)};
 };
 const [year,month,day]=PACKET.system.releaseDate.split("-").map(Number);
 const date=((year-1980)<<9)|(month<<5)|day;
 let offset=0,length=0;
 for(const [name,content] of files){
  const path=encoder.encode('Poise-Drawings/'+name);
  const data=typeof content==='string'?encoder.encode(content):content;
  const crc=drawingChecksum(data);
  const local=header(30,0x04034b50),entry=header(46,0x02014b50);
  entry.u16(4,20);
  for(const [h,n] of [[local,0],[entry,2]]){
   h.u16(4+n,20);h.u16(6+n,0x800);h.u16(12+n,date);
   h.u32(14+n,crc);h.u32(18+n,data.length);h.u32(22+n,data.length);h.u16(26+n,path.length);
  }
  entry.u32(42,offset);index.push(entry.buf,path);
  start.push(local.buf,path,data);
  offset+=30+path.length+data.length;length+=46+path.length;
 }
 const end=header(22,0x06054b50);
 end.u16(8,files.length);end.u16(10,files.length);end.u32(12,length);end.u32(16,offset);
 return new Blob([...start,...index,end.buf],{type:'application/zip'});
}
function drawingSet(){
 const files=[],json=o=>JSON.stringify(o,null,2)+'\n';
 const add=(name,s)=>files.push([name,s]);
 const notes=(dir,lines)=>add(dir+'/README.md',lines.join('\n\n')+'\n');
 const attach=refs=>refs.map(n=>'WUI-'+(typeof n==='number'?'S'+String(n).padStart(3,'0'):n)).join(', ');
 for(const key of Object.keys(kIcons))add('Poise/'+key+'.svg',kFile(key));
 add('Poise/sources.json',json(Object.fromEntries(Object.entries(kIcons).map(([key,{ink,...meta}])=>[key,meta]))));
 add('README.md',`# Poise · Drawing collection

Recluse Studio · Poise ${PACKET.system.version} · ${PACKET.system.releaseDate}

Open the SVGs in a browser or a vector editor. Each sequence has a reading order. Read the caption after looking at the picture. Try to name the result before turning the page.

* Poise holds the interface and landscape drawings and their sources. Of 89 Understory entries, 31 carry a Woodland credit. The Woodland folder has 56 entries.\n* Study-colors.json lists the print colors, room inks, grid and interface lights.
* Marks contains the 24-unit drawings, three off states, a symbol sprite and the application notes. Use the study names to find their counterparts in the book.
* Sheets has a specimen of the whole set and six app sheets. Each puts the spoken names under the original moment and its result. Print one at a time from Drawing sheets in the book.
* Boards has six proposal folders. Each includes six paper frames, two color views of the rehearsal and a task you can try in the book.
* Canal holds thirteen pairs. Both pictures in every pair show our own lock. The referenced games supplied a design question.
* Inlet has both ends of the delivery in three lights. Keep the 216 × 128 pixel grid intact on enlargement.

The drawings are original proposals for internal use. No third-party icon set, font or engine is bundled in this folder. The paper strokes were drawn with Rough.js 4.6.6. See the book’s colophon for its license. The identifiers point to the research shelf in Drawing collection. The production kit remains separate.
`);
 add('Study-colors.json',json(studioNotes()));
 const marks=drawingIndex();
 add('Marks/drawings.json',json(marks));add('Marks/recluse-29.svg',spriteFile());
 const descriptions=['# One pen, four drawers','The main line is 1.5 on a 24-unit square. The secondary line is 1. Use round ends and joins. At the final display size check that each gap still reads as a gap. Allow space around the drawing for the hand. Use the accessible names in context.','In the sprite, act.tap becomes act-tap. The off states have separate files.'];
 marks.marks.forEach(m=>{
  add('Marks/'+m.id+'.svg',svgFile(m.id));
  if(m.toggleable)add('Marks/'+m.id+'-off.svg',svgFile(m.id,true));
  descriptions.push('## '+m.id+' · '+m.name,'Compare with '+cuts[m.compare][0]+'. '+m.check);
 });
 notes('Marks',descriptions);
 for(let i=-1;i<appStories.length;i++)add('Sheets/'+specimenName(i)+'.svg',specimen(i));
 appStories.forEach((a,i)=>{
  const dir='Boards/'+a.name;
  const text=['# '+a.name+' · '+a.title,a.task];
  a.frames.forEach(([title,scene,note],k)=>{
   add(dir+'/'+pad(k+1)+'.svg',sketch(i,k));
   text.push('## '+pad(k+1)+' · '+title,scene,note);
  });
  for(const [label,state] of [['start',initialModels[i]],['result',studyResults[i]]]){
   const t=desk(124+i*82,trialInks[i]);
   add(dir+'/Study-'+label+'.svg',t.frame(trialDrawing(t,i,state),describeTrial(i,state)));
  }
  text.push('## Reading the change',a.caution,a.access,trialBriefs[i][5],'## Eight marks',
    PACKET.roles[a.name].symbols.map(s=>'* '+s.icon_id+' · '+s.accessible_name).join('\n'),
    '## On the shelf',attach(a.refs));
  notes(dir,text);
 });
 const canal=['# One lock in thirteen pairs','Read A and B together. These are variations on one studio drawing. Each tests a possible transfer from the named game. For the reporting on LIMBO and Journey, the book marks the evidence as secondary.'];
 roomsList.forEach(([game,title,,idea,a,b,ids],i)=>{
  const n=pad(i+1);
  add('Canal/'+n+'-A.svg',lockScene(i,false));
  add('Canal/'+n+'-B.svg',lockScene(i,true));
  canal.push('## '+n+' · '+title+' · '+game,'A · '+a,'B · '+b,idea,Array.isArray(ids)?attach(ids):'[Secondary account in Game Developer]('+ids+')');
 });
 notes('Canal',canal);
 const liquid=['# Reedpost · Ada’s inlet','The letter on the boat carries the same seal as the box. The six images share size, location and time. Each pair differs in the state of the errand. The controls live above the world and stay out of these files.'];
 dyes.forEach((light,i)=>{
  const name=light.replaceAll(' ','-');
  for(const done of [false,true]){
   const bytes=atob(inletURL(i,done).split(',')[1]);
   add('Inlet/'+name+(done?'-delivered':'-boat')+'.png',Uint8Array.from(bytes,b=>b.charCodeAt(0)));
  }
  liquid.push('## '+light,palettes[i].join(' '));
 });
 notes('Inlet',liquid);
 return storeDrawings(files);
}
commands.atelier=()=>{
 download('Poise-Drawings.zip',drawingSet(),'application/zip');
 say('Drawing set prepared. The ZIP includes the marks, six storyboards, the canal and the inlet.');
};

