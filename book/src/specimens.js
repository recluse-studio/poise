/* Seven proofs cut from the same paths as the live plates. The SVGs have
   their own stock and use installed type if separated from the reader. */
const studyResults=[{done:true},{lights:[false,false,false]},{join:true,on:true},{done:true},{done:true},{mask:3,copy:3}];
const proofNotes=[
 ['Pegwell · Full undo','Undo must restore both the jumped peg and the removed middle peg together.'],
 ['Dimloom · Tap preview','Every hold-to-preview action must also work with a single tap or keyboard press.'],
 ['Wiretinker · Open switch','Flipping the switch off turns the lamp dark while keeping the bridged wire seated.'],
 ['Reedpost · Lasting landmarks','Even without the wax seal, Ada’s chimney, lit window, and pier keep the route clear.'],
 ['Wellroads · Clean miss','A stone dropped on the wet edge returns to hand immediately without moving the tail.'],
 ['Veilmote · Separate copy','Editing the left draft never alters a previously confirmed copy on the right.']
];
function specimen(i=-1){
 const room=appStories[i],set=!room;
 const header=set?'Twenty-nine marks':room.name;
 const primary='#211f1b',oak='#85431e',mid='#574f44',edge='#b8a88f',paper='#faf6ec';
 const roman="Bodoni, 'Libre Bodoni', 'Bodoni 72', Georgia, serif",plain="Recluse, Inter, 'Helvetica Neue', Arial, sans-serif",mono="Menlo, 'Courier New', monospace";
 const line=(x,y,x2=958,y2=y,w=1,c=edge)=>`<path d="M${x} ${y}L${x2} ${y2}" stroke="${c}" stroke-width="${w}"/>`;
 const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
 const text=(x,y,str,sz=20,col=primary,font=plain,anchor='start',spacing=0,style='normal')=>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${sz}" font-style="${style}" letter-spacing="${spacing}" text-anchor="${anchor}" fill="${col}">${esc(str)}</text>`;
 const label=(x,y,str,anchor='start')=>text(x,y,str,14,oak,mono,anchor,1.35);
 const point=(x,y,id,size=48,off=false,ink=primary)=>`<g data-glyph="${id}" transform="translate(${x-size/2} ${y-size/2}) scale(${size/24})" color="${ink}">${cut(id,off)}</g>`;
 const title='Poise · Recluse Studio · '+header+(set?'':' · Eight marks');
 let p=rect(0,0,1020,1320,paper)+text(62,71,'Recluse Studio',30,primary,roman,'start',-1)+
   label(958,68,'POISE    /    PLATE '+pad(i+1),'end')+line(62,88,958,88,1.65,oak)+
   text(60,169,header,72,primary,roman,'start',-3);
 if(set){
  p+=text(63,226,'Four families on a 24-unit square. The small studies use up to eight.',22,mid);
  families.forEach(([key,name],j)=>{
   const row=ordered.filter(id=>id.startsWith(key+'.')),top=258+166*j;
   p+=line(62,top)+text(62,top+34,name,27,oak,roman)+label(958,top+30,pad(row.length),'end');
   row.forEach((id,k)=>{
    const x=118+k*112;
    const name=cuts[id][0], words=name.split(' ');
    const lines=name.length<=12?[name]:[words.slice(0,Math.ceil(words.length/2)).join(' '),words.slice(Math.ceil(words.length/2)).join(' ')];
    p+=point(x,top+83,id,51);
    lines.forEach((line,n)=>{p+=text(x,top+130+19*n,line,15.5,primary,plain,'middle')});
   });
  });
  p+=line(62,922)+rect(62,955,204,204,'#1a1917');
  for(let j=0;j<=24;j++){
   const n=j*7.5,color=j%6?'#514739':'#927355';
   p+=line(74+n,967,74+n,1147,.8,color)+line(74,967+n,254,967+n,.8,color);
  }
  p+=point(164,1057,'act.tap',180,false,paper)+label(307,976,'THE PEN')+
   text(307,1024,'1.5 main stroke',22)+text(307,1058,'1.0 hairline',22)+text(307,1092,'Dots up to 1.5',22)+
   text(307,1139,'Round caps and joins',18,mid)+line(589,955,589,1159)+label(624,976,'SWITCHED OFF');
  PACKET.kit.icons.filter(row=>row.toggleable).forEach(({id},k)=>{
   const x=673+k*115;
   p+=point(x,1041,id,47,true)+text(x,1094,cuts[id][0],17,primary,plain,'middle');
  });
  p+=text(624,1139,'A second press turns it back on.',18,mid);
 }else{
  const colors=trialInks[i];
  p+=text(956,162,prompts[i][2],27,oak,roman,'end',-.5,'italic');
  for(const [n,m] of [initialModels[i],studyResults[i]].entries()){
   const x=62+n*456,t=desk(124+i*82,colors);
   p+=label(x,224,n?'B   /   RESULT':'A   /   START')+rect(x,241,440,275,colors[1])+
    `<svg x="${x}" y="241" width="440" height="275" viewBox="0 0 640 400" style="overflow:hidden;width:440px;height:275px" stroke-linecap="round" stroke-linejoin="round"><title>${esc(describeTrial(i,m))}</title>${trialDrawing(t,i,m)}</svg>`;
  }
  colors.forEach((v,j)=>{
   p+=rect(62+j*112,538,112,34,v)+text(118+j*112,599,v,15,mid,mono,'middle');
  });
  p+=label(62,647,'EIGHT MARKS')+label(958,647,'SPOKEN NAMES FROM THE APP PLAN','end');
  PACKET.roles[header].symbols.forEach(({icon_id:id,accessible_name:name},j)=>{
   const x=j%2?525:62,y=672+103*Math.floor(j/2);
   p+=line(x,y,x+433)+point(x+33,y+52,id,47)+text(x+84,y+39,id,16,oak,mono)+text(x+84,y+73,name,19);
  });
  p+=line(62,1084)+text(62,1139,proofNotes[i][0],33,oak,roman,'start',-.5,'italic')+text(62,1181,proofNotes[i][1],21);
 }
 p+=line(62,1231)+label(62,1266,set?'STUDIO DRAWINGS    /    DECEMBER 2026':'STUDY DRAWINGS    /    '+room.name.toUpperCase())+
  label(958,1266,set?'24 × 24':'24 × 24    /    1.5 + 1.0','end');
 return `<svg xmlns="${ns}" width="8.5in" height="11in" viewBox="0 0 1020 1320" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${p}</svg>`;
}
const specimenName=i=>i<0?'Poise-29-marks':appStories[i].name+'-eight';
commands.specimens=()=>{
 const options=['All 29 drawings',...appStories.map(a=>a.name)];
 const i=appStories.findIndex(a=>a.name===drawing.app);
 modal('Drawing sheets',`<div class="specOptions">
 <select id="specPick" aria-label="Drawing sheet">${options.map((n,j)=>`<option value="${j-1}" ${j-1===i?'selected':''}>${n}</option>`).join('')}</select>
 <div class="actions">${button('saveSpecimen','SVG','download','bare','aria-label="Save this sheet as SVG"')}
 ${button('onePage','Print sheet','print','bare')}
 ${button('onePage:all','Print all seven','','bare')}</div></div>
 <div id="specPage">${specimen(i)}</div>
 <p class="fine">Each room shows its start and finish, the eight colors of its drawing and the eight marks from the app plan. Check the spoken names against the action before using them.</p>`,'specView','#specPick');
 $('#specPick').onchange=e=>{
  const n=Number(e.target.value);
  $('#specPage').innerHTML=specimen(n);say(options[n+1]+'. Drawing sheet ready.');
 };
};
commands.saveSpecimen=()=>{
 const i=Number($('#specPick').value);
 download(specimenName(i)+'.svg',specimen(i),'image/svg+xml');
};
commands.onePage=(_,mode)=>{
 const i=Number($('#specPick').value);
 closePanel();
 const which=mode==='all'?[-1,...appStories.keys()]:[i];
 $('#print').innerHTML=which.map(n=>`<div class="singleProof">${specimen(n)}</div>`).join('');
 window.print();
};
