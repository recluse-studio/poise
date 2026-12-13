/* Six wordless-UI storyboards, each drawn as a six-frame sequence. */
const appStories=[
 {name:'Pegwell',title:'Jumping a peg over a neighbor',genre:'Puzzle · Greenhouse',refs:[40,62,63,34,'K023','K029'],
 task:'Jump the left peg over the middle peg into the empty hole, then test Undo to verify both pegs return.',
 access:'Label all three holes in order. Tap-to-pick and tap-to-place must work identically to drag, and screen readers should announce both removed pegs and the landing hole.',
 caution:'An arrow drawn across three holes can look like a simple move without showing that the middle peg disappears. Show the empty middle hole clearly after the jump.',
 frames:[
 ['Starting tray','Two wooden pegs and one empty hole sit on the greenhouse bench, with a soft ring around the movable left peg.','Keep all three holes fully inside the viewport so the player sees the entire puzzle at once.'],
 ['Goal picture','A small thought bubble above the tray shows the solved state: one peg in the right hole and two empty holes.','Show the target end state without animating the solution, leaving the jump for the player to discover.'],
 ['Jump preview','The left peg lifts and an arc traces its path over the middle peg to the empty right hole.','Keep the left peg anchored visually to its starting hole until the player completes the drop.'],
 ['Near miss on wood','The player drops the peg just short of the rim; both pegs remain in place and the right hole stays highlighted.','Keep the left peg selected after a near miss so a single tap on the hole finishes the jump.'],
 ['Solved jump','The left and middle holes are now empty and a single peg sits in the right hole.','Pause here with a brief arc trace so the player can inspect what changed without replaying the move.'],
 ['Full undo','Undo returns the jumped peg to the left hole and restores the removed middle peg at the same time.','Undo must restore the complete prior board state, not merely slide the moved peg backward.']
 ]},
 {name:'Dimloom',title:'Turning off linked optical lenses',genre:'Puzzle · Optical bench',refs:[45,46,87,93,'K025','K032'],
 task:'Dim a single lit lens first, then move to a three-lens tray where pressing one lens flips its neighbors too.',
 access:'Announce each lens by row, column, and lit/dark state. Provide a preview action that lists which neighboring lenses will toggle before committing.',
 caution:'Pressing an end lens leaves one light on, which is often a deliberate experiment to learn the rule. Never punish or auto-reset a valid exploratory move.',
 frames:[
 ['Single lit lens','An owl sits beside a wooden tray holding one glowing glass lens, framed by a subtle cue ring.','Keep background lamps dimmer than the active lens so the player’s eye goes straight to the glass.'],
 ['Target dark state','The owl’s thought bubble shows the exact same tray with the lens darkened while a hand approaches the glass.','Preserve the brass rim in both lit and dark states so darkness reads as a toggle, not a missing object.'],
 ['Lens dimmed','The lens turns dark inside its rim and the glow disappears, leaving a quiet pause after the first success.','Give the player a calm moment after the first win; reveal optional replay behind the menu door.'],
 ['Three-lens tray','Three lit lenses sit in a row with a red bracket above the center lens showing its three-lens reach.','Preview the exact footprint of a press before committing so players can reason about linked neighbors.'],
 ['End-lens experiment','Pressing the left lens dims the first two lenses and leaves the right lens bright.','Keep that partial result on screen with Undo available so the player can compare what changed.'],
 ['Center-lens solution','After undoing, pressing the center lens dims all three lenses to match the owl’s goal picture.','Once the 1D rule is clear, vary starting patterns before expanding to a 2D grid.']
 ]},
 {name:'Wiretinker',title:'Switching and bridging a broken circuit',genre:'Logic · Workshop',refs:[49,50,70,75,'K034'],
 task:'Flip a working switch to see a lamp light up, then bridge an open wire gap on the next bench.',
 access:'Announce switch position, wire continuity, and lamp state separately. Support two-tap terminal connections alongside drag, with audible and visual confirmation.',
 caution:'A working switch on an open circuit must still move physically while the lamp stays dark. If the switch freezes, the player cannot tell a broken wire from a missed tap.',
 frames:[
 ['Closed circuit','A complete wire connects a red-knobbed switch to an unlit desk lamp on the workshop bench.','Let the player test a working switch first before introducing broken wires or construction.'],
 ['Circuit powered','Flipping the switch to the right lights the lamp filament and highlights the full continuous wire.','Keep the entire wire path visible so toggling the switch on and off makes cause and effect unmistakable.'],
 ['Open wire gap','On the next bench the switch is on, but the wire stops at an open brass terminal while the beetle pictures a lit lamp.','Two exposed terminals make the break obvious instead of presenting a mysterious dead switch.'],
 ['Dragging the lead','Lifting the loose wire end draws a dashed arc across the gap toward the empty right terminal.','Allow tapping the second terminal to connect; keep the lamp dark until the plug actually seats.'],
 ['Missed terminal','Releasing the plug slightly above the right terminal leaves the lamp dark and highlights the open socket rim.','Keep the loose wire selected after a near miss and leave the switch in its current position.'],
 ['Circuit bridged','Seating the plug completes the continuous wire and lights the lamp immediately.','Let the player flip the switch off and on again to confirm the connection is real, not a one-time trigger.']
 ]},
 {name:'Reedpost',title:'Delivering a sealed letter across the water',genre:'Journey · The first letter',refs:[27,71,72,85,90,'K035'],
 task:'Carry Oren’s wax-sealed letter in a paper boat to Ada’s pier, using permanent landmarks once trail cues fade.',
 access:'List the letter, boat, and pier box in left-to-right shore order. Let players tap the letter then the pier box, and announce when the boat is empty.',
 caution:'Temporary current lines or dots can disappear or hide under a finger. Ada’s lit window and matching wax seal must remain clear enough to guide the return trip.',
 frames:[
 ['Establishing inlet','Fen looks from the near pier toward a paper boat and Ada’s lit cottage window across the reeds.','Show the destination cottage in the first frame so the thought bubble matches a real landmark on screen.'],
 ['Loading the letter','Oren hands over a wax-sealed envelope next to the folded paper boat waiting at the dock.','Wait to introduce inventory or tools until the player actually has an item to carry.'],
 ['Crossing the water','The paper boat carries the sealed letter along a gentle current line past the reeds.','Keep the lit window and shoreline curve visible so the route still reads after temporary cues fade.'],
 ['Matching wax seal','At the far pier, the leaf seal on the envelope matches the emblem stamped on Ada’s postbox.','Ensure the matching seal shape reads clearly by silhouette alone without relying on color.'],
 ['Short drop at the pier','Dropping the letter short of the box leaves it selected beside the boat while the postbox slot stays highlighted.','A missed drop never consumes or loses the letter; a second tap on the box completes delivery.'],
 ['Delivered to Ada','The sealed letter sits inside the postbox, Ada steps onto the pier, and the paper boat rests empty.','Leave the empty boat visible so the player sees the errand is finished before moving on.']
 ]},
 {name:'Wellroads',title:'Wedging a stone under a heavy slab',genre:'Journey · The well court',refs:[46,65,73,96,97,'K040'],
 task:'Pick up a flat stone in the courtyard and test which edge of the stone slab can be wedged to free the dragon’s tail.',
 access:'Expose the near corner and wet far edge as named choices, preview the slab tilt before committing, and let any tap outside cancel safely.',
 caution:'A quiet pause in a cozy scene often means the player is enjoying the art or thinking. Waiting must never harm the dragon or worsen the puzzle.',
 frames:[
 ['The courtyard','A traveler arrives below the stone well where a heavy fallen slab pins a dragon’s tail to the ground.','Keep the traveler, the well, the slab, and the pinned tail in one continuous frame.'],
 ['The dragon’s goal','A thought bubble above the dragon shows it standing upright with its tail lifted freely in the air.','Show the desired outcome in the bubble without giving away which object solves it.'],
 ['Spotting the wedge','A flat stone beside the traveler’s feet catches a clean highlight ring along its top edge.','Make picking up the stone reversible, and reveal the pouch only after the player holds something.'],
 ['Testing the near corner','Dragging the flat stone toward the dry near lip previews the lever angle while keeping the tail visible.','Make sure the player’s finger on the stone never covers the dragon’s tail during the preview.'],
 ['Slipping off the wet edge','Trying the slippery far edge causes the stone to slide cleanly aside while the slab settles back down.','Return the stone to the player’s hand immediately and mark the failed spot briefly so they do not repeat it.'],
 ['Slab wedged open','Wedging the stone under the dry near corner tilts the slab and frees the dragon’s tail to curl upward.','Let the dragon’s free tail carry the celebration, and let the player decide when to walk on.']
 ]},
 {name:'Veilmote',title:'Redacting a sample ticket into a new copy',genre:'Mac utility · Sample only',refs:[24,25,33,34,'C018','K013'],
 task:'Mask two sensitive lines on a sample ticket, save a separate copy, and verify that editing the draft does not alter the saved copy.',
 access:'Support two-corner taps plus keyboard placement and resizing. Announce each mask, save status, and retry options in plain words whenever a write fails.',
 caution:'This interactive study is a safe drawing simulation that touches no real files. A real redaction app must flatten pixels independently and never overwrite the original.',
 frames:[
 ['Overview desk','Three miniature pages show the workflow at a glance: original ticket, masked draft, and separate saved copy, with a sample below.','Let the empty window explain the three-step job visually while keeping the original file untouched.'],
 ['First mask guide','Opening the sample ticket displays a dashed box and hand guide showing how to cover the first line.','Run onboarding only on the built-in sample ticket — never auto-demonstrate on a user’s real document.'],
 ['Drafting two masks','The first line turns solid black while the second line shows its dashed outline; Undo and Save Copy appear in the toolbar.','A black bar on screen proves only that a draft mask exists — it does not prove a file has been saved.'],
 ['Saving in progress','With both lines masked on the left, a preview sheet travels along a progress line toward the destination copy on the right.','Keep the previous confirmed copy intact and disable a second save until the current write finishes.'],
 ['Failed save recovery','When the write drops before reaching the destination, the unconfirmed ticket parks beneath the draft with a Retry Save cue.','Never make the user redraw their masks after a save error; state clearly whether the file was written.'],
 ['Confirmed separate copy','Both redaction bars appear on the verified right-hand copy with a checkmark, while the working draft remains open on the left.','Let the user inspect the flattened copy before closing the window. (This diagram writes no real files.)']
 ]}
];

let story=0,frameNo=0;
const platePath=(i,k)=>'boards/'+appStories[i].name.toLowerCase()+'/'+(k+1);
function boardDetails(i,k){
 const {name,genre,title,task,frames}=appStories[i], [cue,seen,note]=frames[k];
 return `<div class="stage"><div class="boardArt"><button class="artZoom" data-cmd="zoom" aria-label="Enlarge ${name} drawing ${k+1}">${sketch(i,k)}<span>${icon('expand',18)}</span></button>
 ${caption('4.'+(i+1)+String.fromCharCode(97+k),title,genre)}</div>
 <div class="direction">
 <div class="row"><span class="eyebrow">${name} &nbsp; / &nbsp; ${pad(k+1)} of 06</span>
 ${tool('plateFile','download','Download this frame as an SVG')}</div>
 <h2>${cue}</h2><p>${seen}</p><div class="annotation"><span class="tiny">Design rule</span><p>${note}</p></div>
 <div class="row playhead"><div class="row">
 ${button('frameprev','Previous','back','bare',k?'':'disabled')}
 ${button('framenext',k===5?'Start over':'Next frame',k===5?'turn':'forward','control')}
 </div></div></div></div>`;
}
function strip(i,k){
 return appStories[i].frames.map(([name],j)=>`<button data-cmd="panelstep:${j}" aria-pressed="${j===k}" aria-label="Frame ${j+1}. ${name}">${sketch(i,j)}<span>${pad(j+1)} <i>${name}</i></span></button>`).join('');
}
function pageNotes(i){
 const a=appStories[i];
 const extra=['','Show the change on the lens and its tray. ','Show the connection on the wire and the lamp. ','','','The selection frame shows where to drag. Inspect the two versions to see the result. '][i];
 return `<div class="columns notes">
 ${aside('Goal of this sequence',a.task,a.refs)}
 ${aside('Common pitfall',a.caution)}
 ${aside('Accessible equivalent',a.access)}
 </div>
 <div class="symbolsFor"><div><h3>${a.name}’s 8 UI marks</h3><p class="fine">Select any mark to inspect its vector grid and construction notes.</p></div>
 <div>${PACKET.roles[a.name].symbols.map(({icon_id:id,accessible_name:name})=>`<a href="#marks/${id}" title="${esc(name)}">${mark(id,26)}<span>${cuts[id][0]}</span></a>`).join('')}</div></div>
 <div class="marginStudy"><p class="fine">${extra}${trialBriefs[i][5]}</p>
 <a class="bare" href="#archive/read/${a.name.toLowerCase()}">Read the full ${a.name} plan ${icon('out',14)}</a></div>`;
}
function boards(){
 story=Math.max(0,appStories.findIndex(a=>a.name.toLowerCase()===here[1]));
 activeTrial=here[2]==='try'||here[2]==='first';trial=newTrial(story);
 frameNo=clamp(parseInt(here[2]||'1',10)||1,1,6)-1;
 if(here[2]==='first')return firstScene();
 $page.innerHTML=spread('Six App <em>Storyboards</em>',
 'Step through six microapp onboarding sequences frame by frame, then switch to “Try the scene” to test the exact interaction, near-miss recovery, and preview cards yourself.',
 `<div class="plateSwitch">${choice('changeapp',appStories.map(a=>a.name),story,'Choose an app storyboard','applications')}
 ${choice('editStrip',[icon('grid',17)+'Storyboards',icon('play',16)+'Try the scene',mark('inspect',18)+'First look'],+activeTrial,'Switch view mode','studyChoice')}</div>
 <div class="boards" data-arrows>
 <div id="storyframe">${activeTrial?trialPage(trial):boardDetails(story,frameNo)}</div>
 <div class="strips" ${activeTrial?'hidden':''} role="group" aria-label="Choose a storyboard frame">${strip(story,frameNo)}</div></div>
 <div id="plateNotes">${pageNotes(story)}</div>
 ${packLink()}
 ${section('Turning a static storyboard into live play','Use these six-frame strips to plan the exact order of discovery, then let players act directly on the live objects instead of watching a separate movie.')}
 <div class="columns two">${aside('Show the move on the real object','A static drawing can hide direction, timing, or touch pressure. Keep the live object interactive throughout. In a 57-person assembly study, static pictures, video, and interactive demos showed no significant overall error difference — so pick whichever format leaves the real object ready to touch.',[38,'C027'])}
 ${aside('Let returning players skip straight in','Never lock returning players behind mandatory tutorials. Keep optional replays, sound, and reduced-motion toggles inside the menu door, and keep Veilmote’s practice ticket strictly separate from real user files.',[6,39,'C028'])}</div></section>`,'boardsPage');
 if(activeTrial){bindTrials();requestAnimationFrame(frameTrial)}
}
function stepTo(k,change=false){
 frameNo=clamp(k,0,5);
 setPath(platePath(story,frameNo));
 fill('#storyframe',boardDetails(story,frameNo));
 if(change){
   $('.strips').innerHTML=strip(story,frameNo);$('#plateNotes').innerHTML=pageNotes(story);
 }else selectChoice($('.strips'),frameNo);
 const frame=appStories[story].frames[frameNo];
 say(appStories[story].name+', '+(frameNo+1)+' of 6. '+frame[0]+'. '+frame[1]);
 if(panel.open&&panel.classList.contains('zoom')){modalOrigin=$('.artZoom');showPlate();}
}
commands.changeapp=(b,i)=>{
 if(story===+i)return;
 story=+i;selectChoice(b.parentElement,story);
 if(!activeTrial)return stepTo(0,true);
 frameNo=0;refreshTrial();
 $('.strips').innerHTML=strip(story,0);$('#plateNotes').innerHTML=pageNotes(story);
};
commands.panelstep=(b,i)=>stepTo(+i);
commands.frameprev=()=>stepTo(frameNo-1);
commands.framenext=()=>stepTo((frameNo+1)%6);
function showPlate(){
 const a=appStories[story],wasOpen=panel.open,from=document.activeElement?.dataset.cmd;
 modal(a.name+' · '+pad(frameNo+1)+' / 06',`<div class="bigPlate">${sketch(story,frameNo)}</div>
 <div class="row zoomnav">${tool('frameprev','back','Previous frame')}<p>${a.frames[frameNo][0]}</p>${tool('framenext',frameNo===5?'turn':'forward',frameNo===5?'Start again':'Next frame')}</div>`,'zoom');
 $('[data-cmd="frameprev"]',panel).disabled=frameNo===0;
 if(wasOpen&&from)($('[data-cmd="'+from+'"]:not(:disabled)',panel)||$('[data-cmd="framenext"]',panel)).focus({preventScroll:true});
}
commands.zoom=showPlate;
commands.plateFile=()=>download(appStories[story].name+'-'+pad(frameNo+1)+'.svg',sketch(story,frameNo),'image/svg+xml');
document.addEventListener('keydown',e=>{
 if(pageId()!=='boards'||activeTrial||(!e.target.closest('.boards')&&!panel.classList.contains('zoom'))||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();stepTo(clamp(frameNo+(e.key==='ArrowRight'?1:-1),0,5));
   if(e.target.closest('.strips'))$('.strips [aria-pressed=true]').focus({preventScroll:true});
 }
});
