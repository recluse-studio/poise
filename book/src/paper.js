/* Print uses the same decisions and drawings as the local reader. */
function printPoise({sheet,pc,group,call}){
 const boxed=(key,s)=>`<div class="pNight">${studyDrawing(key,s,true)}</div>`;
 const split=(key,a,b)=>`<div class="pTwin">${boxed(key,a)}${boxed(key,b)}</div>`;
 const reference=(title,items)=>`<div class="pRefBand"><h3>${title}</h3><div>${Object.entries(items).map(([k,c])=>`<div><i style="background:${c}"></i><span>${k}</span><small>${c}</small></div>`).join('')}</div></div>`;
 sheet('system','The common <em>rules</em>','What can I change here? What changed when I tried? Can I get back?',
  `<div class="pTwin">${poiseCases.map(([key,title,line])=>`<div>${boxed(key,newStudy(key))}${pc(title,line)}</div>`).join('')}</div>`+
  group(poiseRules.map(([,name,body])=>[name,body]))+
  call('Where this comes from','Understory proposes a shared surface. Woodland supplies working screen primitives. These first encounters apply their attention rules to games and tools. Each product still needs observation with its own players and users.'),'pCommon');
 sheet('system','A first <em>encounter</em>','The first minute is a sequence of decisions. A person can look for as long as they like, start immediately, ask for help or come back later.',
  `<div class="pWalk">${poiseSystem.orientation.map(([name,text],i)=>`<div>${glyph(['frame','pin','link','run','undo','sift'][i],28)}${pc(name,text)}</div>`).join('')}</div>`+
  group(poiseBoundaries)+call('Name the boundary','A single product can cross all four. A game may teach in a safe room then join a live session. A local draft can become a shared edition. Spell out the cost before that change.'),'pCommon');
 sheet('system','A quiet <em>surface</em>','Let the page, the work and the controls occupy different depths. The game world, media, writing and data keep their own character.',
  reference('From the well to the selected row',poiseSystem.surfaces)+reference('From peripheral marks to a choice',poiseSystem.inks)+
  group([
   ['Using ink','Reserve the two quietest inks for nonessential marks. Keep secondary text at mid or stronger on ground. Check text, icons and focus at the point of use.'],
   ['Colour and evidence','Pair additions and removals with signs. Use lilac for an actual match. A hut can hold a warm window. A status always needs shape, position or words.'],
   ['Two kinds of type','Set writing and titles in a book face. Reserve monospaced type for short commands, tabular numbers and labels. Start at 12 px for small labels and 16 px for entry. Honour scaling.'],
   ['One line family','Use round joins and caps, a 1.5-unit stroke on 24 units. Inspect at 16, 20 and 24. Start at 44 px for the control, 60 px for touch. Check the target at the actual viewing distance.'],
   ['Edges','Start on a 4 px rhythm with 12 and 20 px gutters. Round small keys at 6 px, fields at 10, panels at 14, composers at 18 and sheets at 20. Keep buttons round.'],
   ['An empty place','Use the same line vocabulary outside the work. A seeded landscape may crop as the window changes. The landmarks stay put. Offer a plain cue and a clear field.']
  ])+call('Check the quiet version','Remove colour, movement, scenery and sound together. Confirm that the action, its target, the current state and the way back remain plain.'),'pCommon');
 sheet('system','Different ways <em>in</em>','Keep meaning stable across bindings. A person must be able to enter, try, inspect, leave and return.',
  `<div class="pWalk">${poiseInputs.map(([title,body],i)=>`<div>${glyph(['phone','quill','keys','run','speak','frame'][i],32)}${pc(title,body)}</div>`).join('')}</div>`+
  call('When to keep language','Keep the work itself, speech names, captions, quantities, bindings, risk, consent, ownership, time and recovery available in words. A quiet opening is useful only if the person can act with understanding.'),'pCommon');
 const routes={leap:['high'],circuit:['cw'],look:['right','open'],route:['upper','keep'],beat:['step','step','step','step','step','tap'],sheet:['more','more','keep'],trim:['in','out','keep'],move:['move','keep']};
 for(let n=0;n<studyKeys.length;n+=2){
  const keys=studyKeys.slice(n,n+2);
  sheet('first',keys.map(k=>studies[k][0]).join(' &amp; '),
    'Cover the right picture. What can the person change? Where will they look to see the result?',
    keys.map(key=>{
     const [name,,action,transfer,cost]=studies[key],before=newStudy(key),after=routes[key].reduce((state,id)=>tryAction(key,state,id),before);
     if(!after.done)throw Error('Incomplete paper study '+key);
     return `<div class="pEncounter"><h3>${name}</h3>${split(key,before,after)}${group([['Try it',action],['Change the arrangement',transfer]])}<p>${cost}</p></div>`;
    }).join(''),'pStudy');
 }
 const bins=[PACKET.contexts.filter(isGame),PACKET.contexts.filter(c=>!isGame(c))];
 for(const [section,rows] of bins.entries()){
  for(let i=0;i<rows.length;i+=2){
   sheet('guide',`${section?'Productivity':'Games'} &nbsp; <em>${pad(i+1)}–${pad(Math.min(i+2,rows.length))}</em>`,
    'Use the nearest example. Choose the actual input, consequences and safe break for the activity at hand.',
    rows.slice(i,i+2).map(c=>`<div class="pContext">
    <div><h3>${esc(c.name)}</h3><small>${modeNames[c.mode]}</small></div>
    <div><p>${esc(c.opening)} ${esc(c.action)} ${esc(c.feedback)}</p>
    <p><strong>Return</strong> ${esc(c.recovery)}</p>
    <p><strong>Attention</strong> ${esc(c.breakpoint)}</p>
    <p><strong>Language</strong> ${esc(c.language)}</p>
    <p><strong>Another input</strong> ${esc(c.input)}</p>
    <p class="pTransfer"><strong>Try again</strong> ${esc(c.transfer)}</p></div></div>`).join(''),'pContextPage');
  }
 }
 sheet('guide','A brief of <em>your own</em>','Choose one decision. Record what the person will actually see, hear or feel. Write a second brief if the next step changes the pace or puts something at risk.',
  `<div class="pForm">${['Name the activity and who controls its pace.',...contextFields.map(r=>r[1])].map(t=>`<div><h3>${t}</h3></div>`).join('')}</div>`+
  call('Try it in the room','Give the person the first attempt. Record help separately from unprompted success. The editable version in the reader saves a brief as a local file.'),'pBrief');
 sheet('attention','How much <em>attention?</em>','Keep direct input and essential play immediate. Give everything else the least interruption that lets the person understand and act.',
  `<div class="pWalk">${poiseSystem.rungs.map(r=>`<div>${glyph(r.mark,30)}${pc(r.title,r.response+' '+r.example)}</div>`).join('')}</div>`+
  call('A working test','Step away during a shared edit with notices enabled. Three questions should produce one quiet notice. Return, resume input, then pause. Only the oldest question can breathe. In a live game, the same service events wait for a break.'),'pCommon');
 sheet('attention','The time a <em>change takes</em>','These are studio settings for the surrounding interface. Actual play, capture, playback, a deadline and the person’s hand each keep their own time.',
  `<div class="pClock">${poiseTiming.map(([key,title,text])=>`<div><b>${formatTime(poiseSystem.time[key])}</b>${pc(title,text)}</div>`).join('')}</div>`+
  call('Keep a quiet path','Under reduced motion, show a steady final state. Mute by default. Offer speech, captions, visual equivalents and controls for optional sound, haptics and notices. Keep ordinary sound out of recording.'),'pCommon');
 for(const i of [0,8]){
  sheet('parts',i?'Beyond the <em>editor</em>':'Surfaces and <em>controls</em>',
   i?'When a workspace grows, the activity in the middle keeps its place. Preserve the object, the person’s input and the last verified state.':'Place and consequence decide how much explanation belongs with an action. Use the same vocabulary across sizes and platforms.',
   `<div class="pParts">${surfaceNotes.slice(i,i+8).map(([title,mark,body])=>`<div>${glyph(mark,27)}${pc(title,body)}</div>`).join('')}</div>`+
   call(i?'On return':'Focus and selection',i?'The first thing a person should see on return is the work they left, with an honest account of what changed.':'Use a light ring with a dark buffer on keyboard focus. Current selection has a persistent shape. Test both on the brightest and darkest backgrounds.'),'pCommon');
 }
 sheet('parts','The revision that <em>survives</em>','Edit a sentence. Cancel with the cross. Reopen it, apply the edit and start saving. Make a second change before the reply arrives.',
   `<div class="pSave">${[['Original','1','1','Saved'],['Edit','2','1','Draft'],['Send','2','1','Saving 2'],['Edit again','3','1','Saving 2'],['No reply','3','1','Check 2'],['Confirmed','3','2','Draft 3']].map(([label,a,b,c],i)=>
    `${i===0?'<div><span>Action</span><span>Here</span><span>Kept</span><span>State</span></div>':''}<div><span>${label}</span><span>${a}</span><span>${b}</span><span>${c}</span></div>`).join('')}</div>`+
   group(surfaceFades.map(([,title,line])=>[title,line]))+
   call('A late answer','The reply belongs to one attempt on one document. A successful reply to revision 2 cannot save revision 3. An absent reply leaves the outcome unknown. Check the original attempt before trying again.'),'pCommon');
}
