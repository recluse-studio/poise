// Render a decorative margin. Hosts own content, focus, action labels and persistence.
import {poise as PoiseData} from './values.js';
export const Poise = (() => {
 const tokens = Object.freeze({...PoiseData.surfaces, ...PoiseData.inks,
   lantern:PoiseData.inks.bone,quiet:PoiseData.inks.mid,
   durationMs:PoiseData.time.settle,waitMs:PoiseData.time.breath});
 const states = Object.freeze({
   empty:['wood/mound','plus'], working:['machines/longhouse','smoke'],
   waiting:['machines/longhouse','wood/eyes'], away:['machines/longhouse','wood/mist'],
   failed:['wood/log','dust'], saved:['machines/longhouse','check']
 });
 function drawing(catalog,key,size=24){
   const {box,stroke,ink}=catalog[key];
   const [, ,w,h]=box.split(' ').map(Number);
   return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="${box}" width="${size*w/h}" height="${size}" stroke="${stroke}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none">${ink}</svg>`;
 }
 function landscape(catalog,{seed=21,state='empty',view='wood',width=800,still=true}={}){
   if(view==='none')return '';
   if(!['wood','shore','plain'].includes(view)||!Object.hasOwn(states,state))throw Error('Unknown Poise environment');
   // Width only crops outer trees. Every landmark keeps its offset from the clearing.
   const span=Math.max(260,Math.min(1600,Math.round(width)));
   let n=seed>>>0;
   const roll=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
   const place=(id,x,y,size,color,attr='')=>`<g ${attr} color="${color}" transform="translate(${x} ${y}) scale(${size/24}) translate(-12 -12)">${catalog['woodland/'+id].ink}</g>`;
   let forest='';
   const plants=view==='wood'?['fir','old-tree','mushroom','sycamore','stone']:['pond','stone','mist','pool','mound'];
   if(view!=='plain'){
     for(let i=0;i<14;i++)for(const side of [-1,1]){
       const x=side*(115+i*56+Math.floor(roll()*12));
       const type=plants[Math.floor(roll()*plants.length)];
       const y=32+Math.floor(roll()*102);
       const size=20+Math.floor(roll()*30);
       if(Math.abs(x)+size/2<span/2)forest+=place('wood/'+type,x,y,size,y<74?'#45454c':'#73726e');
     }
   }
   const [placeId,cue]=states[state];
   const moving=!still&&state==='waiting';
   const landmark=view==='shore'&&placeId==='machines/longhouse'?'machines/boathouse':placeId;
   const subject=view==='plain'?'':place(landmark,0,103,70,state==='away'?tokens.quiet:tokens.bone);
   return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="${-span/2} 0 ${span} 164" width="${span}" height="164" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5">${forest}${subject}${place(cue,0,view==='plain'?82:42,36,tokens.bone,moving?'class="poise-wait"':'')}</svg>`;
 }
 return {tokens,states,drawing,landscape};
})();
