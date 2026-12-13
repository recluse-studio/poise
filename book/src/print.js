/* The screen and the press share the same drawings. All sheets are independent
   of the open tab’s exercise state. */
function pressRun(){
 const node=$('#print');
 if(node.childElementCount)return;
 const sheets=[],starts=new Map();
 const sheet=(ch,title,lead,body,kind='')=>{
   ch=typeof ch==='string'?pages.findIndex(row=>row[0]===ch):ch<0?-ch+5:ch?ch+8:0;
   const [,label]=pages[ch];
   const no=pad(sheets.length+1);
   if(!starts.has(ch))starts.set(ch,no);
   sheets.push(`<section class="leaf ${kind}" data-chapter="${pages[ch][0]}" id="folio-${no}">
    <div class="folioHead"><span>Recluse Studio</span><span>${ch?pad(ch)+' &nbsp;/&nbsp; '+label:'Studio field guide &nbsp; / &nbsp; Vol. 02'}</span></div>
    <div class="leafBody"><div class="leafTitle"><h2>${title}</h2><p>${lead}</p></div>${body}</div>
    <div class="folioFoot"><span><a href="#folio-02" aria-label="Return to contents">Poise</a></span><span>December 2026</span><b>${no}</b></div></section>`);
 };
 const pc=(title,body)=>`<div><h3>${title}</h3><p>${body}</p></div>`;
 const call=(title,body)=>`<div class="pCall">${pc(title,body)}</div>`;
 const group=(rows,cls='')=>`<div class="pGroup ${cls}">${rows.map(row=>pc(...row)).join('')}</div>`;
 const source=(url,text)=>validUrl(url)?`<a href="${esc(url)}" rel="noopener noreferrer" target="_blank">${text}</a>`:text;
 const entry=x=>{
  const id=typeof x==='number'?'S'+String(x).padStart(3,'0'):x;
  return source(PACKET.shelf[id]?.stable_url,id);
 };
 const rule=ids=>`<div class="pLinks">Shelf &nbsp; · &nbsp; ${ids.map(entry).join(' &nbsp; ')}</div>`;
 const plate=(image,title,note='')=>`<figure>${image}<figcaption><b>${title}</b>${note?`<span>${note}</span>`:''}</figcaption></figure>`;
 const local=(svg,key)=>svg.replaceAll('id="','id="p'+key+'-').replaceAll('url(#','url(#p'+key+'-');
 const dark=svg=>svg.replace(/(<svg[^>]+>)/,'$1<rect x="-80" y="-80" width="1080" height="900" fill="#131313"/>');
 const cove=(d,k=0)=>`<img class="pInlet" alt="${dyes[d]}" src="${inletURL(d,k>0,k)}">`;
 sheet(0,'Poise','One design system for games and tools. A quiet surface, an action you can try and a clear way back.',
  `<div class="pCoverImage">${clearing('wood')}</div>
   <div class="pTwin">${poiseCases.map(([key,name,body])=>`<figure><div class="pNight">${studyDrawing(key,newStudy(key))}</div><figcaption><b>${name}</b><span>${body}</span></figcaption></figure>`).join('')}</div>
   <div class="pEmblem"><img src="${$('.brand img').src}" alt=""><div><h3>Wordless UI &nbsp; / &nbsp; Recluse Studio</h3>
   <p>Use the paper studies to predict a result. Open the companion reader to try it, change the conditions and inspect what survives.</p></div></div>`,'frontLeaf');
 sheet(0,'Table of <em>Contents</em>','Choose a chapter. Each footer returns to this page.',
   '<div class="pIndex">CHAPTER_LINKS</div>'+
   call('Reading the plates','The first five chapters give the shared standard. Applications and game studies then put it to work. The six microapps have their own limits. They do not set a ceiling on the complexity, pace or scope of another product.')+
   `<div class="pSmall">Open index.html for live exercises, the optical icon bench and all ${books.length} local readings. Citation IDs lead to their sources.</div>`);
 printPoise({sheet,pc,group,call});
 for(let i=0;i<jobs.length;i+=2){
  const pair=jobs.slice(i,i+2);
  sheet(-1,pair.map(j=>j.name).join(' &amp; '),
   i===0?'The Sumerian word kišib means a cylinder seal or a sealed tablet. Can the reader see what impression an action left on the work?':'Cover the result. Ask which object will change and what the person will be able to recover.',
   pair.map(j=>`<div class="kPaper">${kArt('understory/'+j.symbol,38)}<b>${j.object} · ${j.action}</b></div>`+
    group([['Preview',j.effect],['Confirmed',j.done],['Interrupted',j.fail],['Keyboard and speech',j.access]])+call('Try it',j.test)).join(''),'pJob');
 }
 sheet(-2,'A quiet <em>place</em>','Keep the work in the centre. Crop the scenery before moving the work or covering any control.',
  `<div class="kPaper">${Poise.landscape(kIcons,{width:610,state:'waiting'})}</div>`+
  group(kStates.map(([,name,note])=>[name,note]))+
  call('When nothing moves','Keep the place, selection and last confirmed result intact. In a self-paced lesson, let the world rest. Protect live play. In a tool, leave the cursor where the person put it. Test the same action again in silence with the scenery removed.'));
 sheet(-3,'Studio <em>icon atlas</em>','Read across each row from core study to Woodland to Understory. A blank position has no selected counterpart.',
  variantRows.map(([name,base,wood,under,note])=>`<div class="pAtlasRow">
   <div>${base?mark(base,30):'—'}</div><div>${wood?kArt('woodland/'+wood,30):'—'}</div><div>${under?kArt('understory/'+under,30):'—'}</div>${pc(name,note)}</div>`).join('')+
  call('The complete set','Open the atlas in the offline edition to inspect 29 core drawings, 56 Woodland drawings and 89 Understory entries. Shared drawings retain both sources.'));
 sheet(1,'Motor Control at <em>Age Ten</em>',
  'Tapping an icon is easy; dragging accurately and recovering cleanly from a near miss is where ten-year-olds struggle most.',
  `<div class="pTwo">${[60,90].map((W,i)=>plate(local(dark(lathe({D:180,W,selected:true,miss:[245,142]})),'pin'+i),`Target ${W} px &nbsp; / &nbsp; ${(Math.log2(1+180/W)).toFixed(2)} bits`,i?'The same release point now lands inside the wider 90 px socket.':'The X marks a near miss just outside a 60 px target.')).join('')}</div>`+
  group([
   ['Target width & Fitts’s Law','At 180 px distance, widening a target lowers Fitts’s index of difficulty log₂(1 + D/W). Use it to compare relative effort, then verify real timing on hardware.'],
   ['Touch & stylus accuracy','In a tablet study of 28 eight- and nine-year-olds, small targets caused 20.6% finger misses and 15.2% stylus misses; wide targets cut both to ~8%.'],
   ['The real cost of a miss','Among 67 children aged 9–13, drag-and-reset added 2,404 ms after a drop error, whereas click-and-resume added only 468 ms.'],
   ['Keep the selection alive','After a near miss, keep the piece selected so a single tap on the destination finishes the move. Never force a full restart from scratch.']
  ])+call('Five layout metrics to check','Measure icon silhouette, pickup hitbox, drag corridor, drop capture zone, and cancel margin independently. Start at 60 pt on iPhone and 44 pt on Mac.')+rule([34,40,41,51,62,63,91,'C035','K023','G018']));
 sheet(1,'What a Ten-Year-Old <em>Notices</em>',
  'Build deep mechanics, but keep every causal link visible on screen. Hidden rules overload working memory; visible cause and effect invite experimentation.',
  `<div class="pTwo">${plate(sketch(2,2),'Switch on, gap open','The broken wire visibly explains why the lamp stays dark.')}${plate(sketch(2,5),'Wire seated','Flipping the switch off turns the lamp dark while keeping the wire connected.')}</div>`+
  group([
    ['No gender-split layouts','In the German Motor Test, ten-year-old boys averaged 855.1 and girls 854.1 (SD ~50). Gross motor averages never justify gendered UI layouts.'],
    ['Support every hand','Individual differences in aiming, grip, and steadiness are wide at age ten. Offer stable orientation, comfortable spacing, and tap-to-place alternatives.'],
    ['Show cause, not symbols','Around age ten, arbitrary symbol-to-action rules still carry heavy cognitive load. Reuse the exact same shape in mini-previews and live boards.'],
    ['Do not rely on brief glints','Under moderate load, 0 of 20 nine- and ten-year-olds noticed an unexpected visual cue. Keep hints persistent until the player acts.']
  ])+call('Test transfer on a fresh layout','Move the sockets while keeping the same rule. If the player taps the old spot, the layout did the thinking instead of the visual cue.')+rule([42,43,44,45,46,64,67,68,87,92,93]));
 const roomSpans=[[0,3],[3,6],[6,9],[9,13]];
 roomSpans.forEach(([first,end],sheetNo)=>{
  const [title,opening]=[
   ['A canal lock, <em>three lessons</em>','A switch, a lintel and a forgiving edge. Each pair below restages a design decision in our own canal. The pictures are proposals for Recluse.'],
   ['Where to spend <em>the light</em>','Give the traveler a stable landmark. The rest of a landscape can answer a passing foot or pursue its own small concerns.'],
   ['A road worth <em>remembering</em>','The first crossing and the return can ask different questions. Look at what the traveler has left to navigate by after collecting everything.'],
   ['The room for <em>uncertainty</em>','Let travelers wonder about a flock or an answering voice. Give them certainty about a loss. The two reporting examples are secondary accounts.']
  ][sheetNo];
  sheet(2,title,opening,`<div class="pRooms">${roomsList.slice(first,end).map(([name,why,fact,use,a,b,s],j)=>
    `<div class="pRoom"><div class="pDiff">${lockScene(first+j,false)}${lockScene(first+j,true)}</div>
     <div><small>${name} &nbsp; / &nbsp; ${Array.isArray(s)?s.map(entry).join(' · '):source(s,'Reporting')}</small><h3>${why}</h3><p>${fact}</p><p>${use}</p></div></div>`).join('')}</div>`,
   sheetNo===3?'fourRooms':'threeRooms');
 });
 sheet(3,'The first <em>quiet seconds</em>','Pegwell opens on the tray. A player can act even before the first cue. This clock belongs only to a chosen lesson. Leave unassisted play quiet.',
  `<div class="pStory pBeat">${beats.map(([s,n,why,what],j)=>plate(local(minuteArt(j),'beat'+j),s+' s &nbsp; / &nbsp; '+n,what)).join('')}</div>`+
  call('An active hand cancels the lesson','A missed rim, a switch at another joint and a deliberate edge experiment call for different help. Retire this lesson after two unaided successes. Keep replay in reach.')+rule([38,47,48,62,70,74,93,'Q010']));
 const sample=(i,m=initialModels[i])=>{
  const t=desk(124+i*82,trialInks[i]);
  return t.frame(trialDrawing(t,i,m),describeTrial(i,m));
 };
 sheet(4,'The first <em>six decisions</em>','Each of the six working studies keeps the original in place until the consequence can be inspected. For the paper reading, cover the next panel with your hand.',
  `<div class="pSequence">${appStories.map((a,i)=>`<div>${sample(i)}<div><small>${pad(sheets.length+2+i)} &nbsp; ${a.genre}</small><h3><a href="#folio-${pad(sheets.length+2+i)}">${a.name} &nbsp; <em>${trialBriefs[i][0].split(' · ').at(-1)}</em></a></h3><p>${a.caution}</p></div></div>`).join('')}</div>`+
  call('Inside the eight marks','These six studies each use eight shared marks. Dimloom and Wiretinker point to the target. Veilmote frames the ticket for inspection. Use the actual pieces to teach the relation.'));
 for(const [i,a] of appStories.entries()){
   const marks=PACKET.roles[a.name].symbols;
   sheet(4,`${a.name} &nbsp; <em>${prompts[i][2]}</em>`,a.task,
    `<div class="pStory">${a.frames.map(([title,what,why],j)=>plate(sketch(i,j),pad(j+1)+' &nbsp; '+title,why)).join('')}</div>
     <div class="pDrawers">${marks.map(({icon_id:id})=>`<div>${mark(id,25)}<span>${cuts[id][0]}</span></div>`).join('')}</div>`+
    `<div class="pSmall">${a.access}</div>`+rule(a.refs),'pApp');
 }
 sheet(5,'Leave a window <em>on the shore</em>','A pier across the water. A folded boat. A letter sealed with the same leaf as the box at Ada’s. Remove the letter and see how you would still find the house.',
  `<div class="pInletHero">${cove(0)}</div>
  <div class="pTwo">${plate(cove(1,24),'Copper dusk','The lamp and the roof keep their relative places.')}${plate(cove(2,75),'Low cloud','Notice the far landing after delivery.')}</div>`+
  group([
    ['Ink below','Compose the world on one integer grid. This study uses 216 × 128 pixels. For the studio stage start at 360 × 640 and inspect at whole multiples. Keep photographs and personal documents at their own resolution.'],
    ['Line above','Place the fine control independently over the active object. Carry the rim through every palette. Stop the weather on pickup. Still air should leave the same receiver in place.']
  ])+rule([27,49,64,71,72,85,96,'K035','K040']),'pWorld');
 for(const [i,ids] of [ordered.slice(0,14),ordered.slice(14)].entries()){
  sheet(6,i?'A way back, <em>a way out</em>':'The hand <em>and the state</em>',i?
   'Seven navigation marks and eight system actions. Compare each with the neighbouring interpretation.' :
   'Seven actions and seven states. Each row gives a proposed drawing, a plausible misreading and a way for the object to settle it.',
   `<div class="pMarks">${ids.map(id=>{
    const [name,,,,risk,note]=cuts[id];
    return `<div>${mark(id,35)}<div><b>${name}</b><small>${id}</small></div><i>${risk}</i><p>${note}</p></div>`;
   }).join('')}</div>`+
   `<div class="pSmall">${i?'A slashed toggle is off. It can still be turned on. A lock means something else must happen first.':'24-unit square &nbsp; / &nbsp; 1.5 main stroke &nbsp; / &nbsp; 1.0 hairline &nbsp; / &nbsp; Contact dots up to 1.5 &nbsp; / &nbsp; Round caps and joins'}</div>`);
 }
 sheet(6,'Draw with <em>the book closed</em>','Keep a note about a drawing problem. Put the reference away. Draw from the object and its two states. These nine systems offer comparisons for craft. No icon artwork from them appears here.',
  `<div class="pRefs">${iconPrecedents.map(([name,key,license,terms,why])=>`<div><div><b>${name}</b><small>${terms}</small></div><p>${why}</p><small>${entry(key)}<br>${entry(license)}</small></div>`).join('')}</div>`+
  group([
    ['At the small end','At 16 pixels a main line falls to one pixel and a fine one to two thirds. Compare open space, corners and apparent weight. Switch the color off. Inspect the pair beside its real neighbors.'],
    ['What the terms cover','Read the grant in context. Check notice and modification terms and any inherited material or trademarks. Remix sits outside this comparison because of distribution limits.']
  ])+rule([26,28,30,52,53,69,76,84,89,'C044','C045']));
 sheet(7,'Which cards <em>stay here?</em>','An arrow can suggest travel. To predict an operation, look at both ends. Seven small constructions keep the question in view.',
  `<div class="pJoints">${jointForms.map(([title,path,q,why],i)=>`<div>${wire(i,43)}<div><small>CF${pad(i+1)} · ${title}</small><b>${q}</b></div><p>${why}</p></div>`).join('')}</div>`+
  `<div class="pTwo pMoves">${['Move','Copy'].map((title,i)=>`<div>${transferSymbol(!!i,70)}${pc(title,i?'All three originals stay in Today. Friday receives independent copies of the report and invoice.':'Today keeps the call. The same report and invoice occupy Friday. Undo brings both back.')}</div>`).join('')}</div>`+
  call('Before you press','Select Report and Invoice. Leave Call alone. Cancel the preview. All three should still occupy Today. Compare full trays, the sign alone and the sign with cards. Ask about the source before expanding.')+rule([29,31,32,33,34,37,'C019','K014','K017']));
 for(let i=0;i<2;i++){
   const tidy=t=>esc(t.replaceAll('; ','. ').replace(/\. ([a-z])/g,(_,a)=>'. '+a.toUpperCase()));
   sheet(7,i?'What a control <em>puts at risk</em>':'What a control <em>could mean</em>',i?
   'Examples 13–24. An exact cost, a recipient or a change in ownership can merit written confirmation. Keep a way to cancel before the change.' :
   'Examples 01–12. Try each relationship with a puzzle piece, then try it with a file or task. The right column names the fact a player must be able to recover.',
   `<div class="pCases">${PACKET.actions.slice(i*12,i*12+12).map(([n,label,construction,rival,fix])=>
    `<div><small>${n}</small><div><b>${tidy(label)}</b><p>${tidy(construction)}</p></div><p><i>${tidy(rival)}</i></p><p>${tidy(fix)}</p></div>`).join('')}</div>`+
    '<div class="pSmall">The 24 cases come from the composition study’s action matrix. They are deliberately difficult examples, with no estimate of how often these errors occur.</div>');
 }

 sheet(8,'A receipt for <em>one revision</em>','Save the first edit. Before its reply arrives, add a second cover. Which ticket has made the crossing? The sample below is invented. Nothing leaves this book.',
  `<div class="pReceipts">${[['Working',2],['In transit',1],['Last confirmed',0]].map(([l,n])=>plate(ticket({rev:n,masks:n}),l,`R0${n} · ${n} of 3 covered`)).join('')}</div>`+
  group([
   ['A late success','Attempt one carries R01. A matching reply moves only that sheet to the right. R02 remains on the left. A success sound for R01 must leave the newer work visibly pending.'],
   ['A definite failure','Keep R00 on the right. Keep R02 available for inspection. Retry saves the current sheet once. It must leave the two covers alone. If it replays the last edit, the document has changed.'],
   ['A missing reply','Say that the outcome is unknown. Name the last confirmed sheet and offer to check. A timeout cannot establish either failure or success. Hold another attempt until the uncertainty clears.'],
   ['An older reply','Fail the first attempt. Retry as a second attempt. Deliver a late reply to the first. Reject it by attempt identity, even if both requests happened to carry identical marks.']
  ])+
  call('What a person can ask','Keep the last confirmed copy inspectable. Name the ticket, revision and outcome. A status change should leave focus where the person is working. Restoring an older arrangement creates a new reversible edit.')+
  rule([24,25,30,33,'C018','K013','K015','Q017','G014']));
 sheet(9,'A short sound, <em>a long rest</em>','Let the responding object have the foreground. The table pairs each event with its default movement. Keep a meaningful resting shape after the event and offer a still equivalent.',
  `<div class="pCues">${kit.triggers.map((t,i)=>`<div>${mark(cueData(i).ids[0],31)}<div><b>${triggerNames[i]}</b><small>${spaced(t.default_movement.slice(5))}</small></div><p>${triggerLessons[i]}</p></div>`).join('')}</div>`+
  `<div class="pSmall">Use an optional tick for a step and a dry contact for a seat. Give the sound a visible and spoken counterpart. A hint has no need to call anyone back. Only one waiting decision may breathe.</div>`+rule([3,5,12,16,21,22,23,53,'C012','G006']));
 sheet(10,'The name <em>beneath the dial</em>','A mark can be wordless and still have a name, a role, a value and an action. A child who has never seen the name needs a way to find it.',
  `<div class="pTwo pTime">${plate(dark(durationFace(25)),'Five-minute stops','Tap, key or step. Keep the unit in view.')}
  <div>${pc('Duration','Range slider. Five to sixty minutes. Decrease and Increase each change the same value by five. At an endpoint the next outward step stays put.')}<br>
  ${pc('One scale','The first bell sounds at 5, the gate at 25, the crossing at 40 and the last bell at 60. Two legs take twenty minutes. Distinguish arrival time from time since the previous stop.')}</div></div>`+
  group([
   ['One pointer','Keep a direct tap sequence alongside any nonessential drag. Select the subject, then the receiver. A keyboard route does separate work. Check the same preview, cancellation, correction and return.'],
   ['Voice and focus','Test with the name unknown. Reveal names or numbers through the platform. Check collisions, direction of reading, local names and return focus after closing a sheet. A hidden label alone cannot teach its pronunciation.'],
   ['Without color','Hold the chosen object in a distinct outline. Mark an unavailable receiver with its missing condition. Check actual adjacent contrast. Aim for at least 3∶1 for required control information where the standard applies.'],
   ['Where to write','Give exact words for risk, consent, document ownership, units and unresolved storage. Keep content, narrative and accessibility language. A failure in a wordless task can still end in a successful recovery.']
  ])+rule([1,2,4,9,10,17,18,19,20,34,36,53,'K010','K011']));
 sheet(11,'Read the drawing <em>cold</em>','These are rehearsal questions for the studio. Cover the right-hand answers. A person who has seen the key has already learned part of the lesson.',
 `<div class="pSequence pQuiz">${prompts.map(([k,end,q,answer,fresh],i)=>`<div>${sketch(i,k)}<div><small>${appStories[i].name} &nbsp; / &nbsp; ${pad(k+1)}</small><h3>${q}</h3><p>${answer}</p><p><i>${fresh}</i></p></div></div>`).join('')}</div>`+
 rule([7,8,30,46,69,88,89,'C013','Q013']));
 sheet(11,'A sheet for <em>one attempt</em>','Record the first reading before offering a solution. Keep spontaneous use separate from questions that prompt a prediction. Each check records one inspection.',
  `<div class="pBlanks">${['App & drawing','Input & build','First action','Expected result','Observed result','Help & recovery'].map(x=>`<div>${x}</div>`).join('')}</div>
   <div class="pChecks">${reviewItems.map(([title,note])=>`<div><i></i><b>${title}</b><p>${note}</p></div>`).join('')}</div>`+
   call('Where the drawing failed','Keep the most convincing alternative reading. Change the arrangement while preserving the rule. Separate findings about the build, the art and an unfamiliar person’s first use.')+
   '<div class="pSmall">No participant outcomes are reported here. Future observations with children require appropriate permission and assent. Leave the option to stop visible.</div>');
 for(let page=0;page<2;page++){
   sheet(12,page?'What the player <em>can keep</em>':'What the hand <em>can ask</em>',
    'One question from each field in the research contract. Find the matching number under Fourteen ways in on the shelf. Each reading has a drawing to try and a reason to reconsider it.',
    `<div class="pWays">${readingWays.slice(7*page,7*page+7).map(([theme,title,source,use,test,[hash,label],texts,ids,id],i)=>
    `<div>${mark(id,38)}<div><small>${pad(7*page+i+1)} &nbsp; / &nbsp; ${theme}</small><h3>${title}</h3><p>${test}</p>
    <small>${label} &nbsp; · &nbsp; ${ids.slice(-3).map(entry).join(' &nbsp; ')}</small></div></div>`).join('')}</div>`);
 }
 sheet(12,'Reading <em>across the shelf</em>',`The HTML edition carries ${books.length} studio readings and ${records.length} records. External papers and projects stay with their publishers. Type a title or short identifier into the book’s search.`,
  `<div class="pGuide">${Object.entries(shelfKinds).map(([k,kind],i)=>`<div><small>${k} &nbsp; / &nbsp; ${counts[k]}</small><b>${kind}</b><p>${[
   'Start with the unified specification. It settles older proposals for opening screens, world pixels and the floating pen.',
   'The ledger includes studies, accounts, guidance and licenses. S003 and S023 revisit the same motion document. A record count is not a count of independent experiments.',
   'Read C008 on instruction alongside the later C027. A sequence can help explain a gesture. A small physical assembly study did not find significant overall differences between the formats.',
   'K015 keeps finding Retry separate from predicting which day will own a card when the planner opens again.',
   'I018 asks for an actual object when introducing a command. I024 asks whether a visible relationship survives a change of layout.',
   'Q020 asks whether a boundary reliably shows every affected object and excludes its neighbors.',
   'G020 describes the distance between a picture and its intended function. G022 concerns recognition among neighboring shapes.'
  ][i]}</p></div>`).join('')}</div>`+
  call('How much was read?',`${['full_text','decisive_partial','abstract'].map(x=>`${records.filter(([,r])=>r.access===x).length} ${sourceFlag(x).toLowerCase()}`).join('  ·  ')}. The two abstracts are leads only. The shelf keeps the limits beside each source. These counts describe the research packet on the date of this edition.`));
 sheet(0,'What <em>stays behind</em>','When the weather stops and the letter is gone, the crooked roof should still tell you where you delivered it.',
  `<div class="pInletHero">${cove(0,80)}</div>`+
  group([
    ['The drawings','A lamp engine, the lock and the inlet. Six sequences for Recluse Studio. Twenty-nine proposed marks for the line kit. The pencil plates use the Rough.js pen and original scenes.'],
    ['The type','Libre Bodoni and Helvetica Neue on paper. The reader pairs a book face with monospaced controls. The spider belongs to Recluse Studio. The local reader carries the type and pen licenses under Reading settings, in the colophon.'],
    ['The edition','The paper companion follows the December 2026 studio packet. The interactive edition carries primary references, conflicting readings, accessibility alternatives and working experiments.'],
    ['A reason to redraw','A child makes the right prediction and misses the rim. Keep the selection. If the next touch places the wrong piece, change that rule too.']
  ])+`<div class="pEnd"><img src="${$('.brand img').src}" alt="">Recluse Studio &nbsp; · &nbsp; Vol. 02</div>`,'pClose');
 const index=pages.slice(1).map(([,title,tag],i)=>{
  const n=starts.get(i+1);if(!n)throw Error('Missing printed chapter '+title);
  return `<a href="#folio-${n}"><small>${pad(i+1)}</small><b>${title}</b><span>${tag}</span><small>${n}</small></a>`;
 }).join('');
 sheets[1]=sheets[1].replace('CHAPTER_LINKS',index);
 node.innerHTML=sheets.join('');
}
window.addEventListener('beforeprint',pressRun);
window.addEventListener('afterprint',()=>$('#print').replaceChildren());
