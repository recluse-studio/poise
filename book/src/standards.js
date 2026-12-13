/* The same values drive the illustrations, the reference kit and the reader. */
const poiseCases=[
 ['leap','A jump','The ball leaves the lip on the press. On a miss it comes back to the same lip. The shelf makes the first failure cheap.'],
 ['sheet','A range','The total follows the range immediately. The source cells stay put. A separate action keeps the result.']
];
const poiseRules=[
 ['frame','Give the work its place','Hold the centre steady. Keep tools near the thing they change. Tuck lists and inspectors to either side. On a phone, return to the same selection, scroll position and input.'],
 ['pin','Point to the relation','Pair a grip with a visible boundary, a ledge with a landing or a file with its destination. Outline the selected thing. Let someone find it in grayscale and hear its name.'],
 ['check','Answer the hand','Show contact on the first available frame. Let the landing, cut or new value do the explaining. A request to save can be immediate. A promise that it is saved has to wait for evidence.'],
 ['eyes','Budget attention','An approaching turn, an active microphone and a late save have different claims on the eye. Let play keep its tempo. Hold ordinary updates beside their source until a break.'],
 ['undo','Leave a route back','Offer a harmless first try. Preserve the selection on a miss. Give each draft a way out. Explain any real loss in words and require the person to choose it.'],
 ['speech','Know when to speak','Let a person begin without reading an instruction. Preserve language in the work itself. Name ownership, values, risk, permission, time, failures and irreversible choices. Always provide accessible names.']
];
const poiseInputs=[
 ['Touch','Keep grips clear of the finger. Give long presses, drags and gestures a visible tap path. Let a lifted finger outside the target cancel. Protect the edges and the home indicator.'],
 ['Mouse and pen','Show the whole hit area on approach. Make the down state visible. Commit on release where timing permits. Keep hover help available from focus or an explicit help control.'],
 ['Keyboard and switches','Follow a predictable focus order. Use one control per action. Keep Tab, activation, Back and a single-step path available. Leave shortcuts alone while the person types.'],
 ['Controller and distance','Anchor focus to the player and show the current binding. Move focus in the direction pressed. Reserve Back for retreat. Check a seated viewing distance and a disconnected controller.'],
 ['Speech and audio','Name the object, state and result in reading order. Provide captions, separate volume controls and a way to hear a cue again. Pair directional sound with a stable visual or tactile equivalent.'],
 ['Spatial and live','Keep the horizon steady. Offer seated reach, step turns and a non-motion equivalent. In a shared session, explain whether time continues. Rejoin current play before showing a backlog.']
];
const poiseBoundaries=[
 ['A local lesson','Pause safely. Retry without losing work. Offer help on request. When the layout changes, leave the teaching cue out.'],
 ['Live play','A round, race or song can continue while a panel is open. Protect the next input and reserve ambient messages for a break. Teach the control first in a safe space.'],
 ['A local document','Show the working copy, last retained revision and pending action separately. Keep selection, undo and recovery available after the brief feedback has gone.'],
 ['Shared work','Name the actor and version. Keep the last confirmed result visible during an outage. Check an uncertain attempt before sending another one.']
];
const inkUses=['Scenery only','Resting marks','Secondary text on ground','Reading','Chosen or waiting'];
const groundUses=['Deep work','Page','Data','Controls','Menus','Chosen'];
const ruleEntries=(rows,style='rulebook')=>`<div class="${style}">${rows.map(([title,body])=>`<div><h3>${title}</h3><p>${body}</p></div>`).join('')}</div>`;
const poiseLink=(id,label)=>`<a class="poiseLink" href="#${id}">${label} ${icon('forward',18)}</a>`;
function standards(){
 const toneRow=(tokens,names,cls)=>`<div class="toneRow ${cls}">${Object.entries(tokens).map(([name,c],i)=>`<div>
  <i style="background:${c}"></i><strong>${names[i]}</strong><small>${name} · ${c}</small></div>`).join('')}</div>`;
 $page.innerHTML=spread('The Common Rules','What can I change here? What changed when I tried? Can I get back? Start with those three questions, whether the person has a controller in hand or a document open.',
 `<div class="pairedExamples">${poiseCases.map(([key,label,body])=>`<figure><a href="#first/${key}" aria-label="Try ${label.toLowerCase()}">${studyDrawing(key,newStudy(key))}</a><figcaption><h2>${label}</h2><p>${body}</p></figcaption></figure>`).join('')}</div>
 ${section('One system','Understory and Woodland give the work the middle of the screen. The wordless studies give the person a first move. Calm computing decides what else may ask for attention.','The standard')}
 <div class="rulesSix">${poiseRules.map(([key,title,body])=>`<div>${glyph(key,29)}<h3>${title}</h3><p>${body}</p></div>`).join('')}</div></section>
 ${section('The first minute','These are decisions in order. There is no clock on understanding. A player can skip a lesson, come back for help or just take a look.','Orientation')}
 <ol class="pathSteps">${poiseSystem.orientation.map(([a,b],i)=>`<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ol>
 <div class="actions">${poiseLink('first/leap/blind','Try without the book')}${poiseLink('review','Observe a first encounter')}</div></section>
 ${section('Who controls the pace?','Pick the conditions of the next action. One product can cross all four. A solo practice room can lead into a live round. A local edit can become a shared release.','Interaction')}
 ${ruleEntries(poiseBoundaries,'rulebook two')}${poiseLink('guide','Find a game or a tool')}</section>
 ${section('From the ground up','Keep controls out of the artwork, text and data. Let surface depth and empty space separate groups. Keep a single bone-coloured primary action in each decision.','Surfaces and ink')}
 ${toneRow(poiseSystem.surfaces,groundUses,'grounds')}${toneRow(poiseSystem.inks,inkUses,'levels')}
 <div class="typeRead"><p>The last light slipped through the branches.</p><span class="smallType">Field notes &nbsp; / &nbsp; Revision 14 &nbsp; / &nbsp; Saved</span></div>
 ${ruleEntries([
 ['Reading and operation','Use a book face for writing and titles. Use a monospaced face for commands, values and short labels. Keep running text at a comfortable size. The small label floor is 12 px and editable fields start at 16 px. Honour text scaling.'],
 ['Marks and reach','Draw on a 24-unit square with a 1.5-unit round stroke. Test at 16, 20 and 24. Start from a 4 px spacing step. Give a small glyph at least a 44 px control and favour 60 px for touch and new players.'],
 ['Colour and content','Keep colour in the work itself. Use light, position and form for states. Give additions and removals plus and minus signs. Underline the current search match. Check every change in grayscale.'],
 ['Scenery and silence','Use familiar line forms in empty space. A path can show sequence. A building can hold the place of a remote job. Keep the same object in the same place across changes. Offer a plain cue and a clear surface with no scenery.']
 ],'rulebook two')}<div class="actions">${poiseLink('parts','See the controls')}${poiseLink('climate','Change the landscape')}${poiseLink('atlas','Inspect the marks')}</div></section>
 ${section('Same action, different reach','A binding can change without changing the meaning. Preserve an independent route when timing, dexterity, sight or sound makes the first one hard.','Input and access')}
 ${ruleEntries(poiseInputs)}${poiseLink('access','Check names and access')}</section>
 ${section('Where the rules came from','Understory describes a proposed design. Woodland supplies a design book and working screen primitives. The times, dimensions and limits here are studio choices to test in the product.','Sources')}
 <details class="sourceNotes"><summary>Read the design sources</summary><p>The paths below identify the local copies used for this edition. The book works without them.</p>
 ${PACKET.referenceFiles.map(f=>`<p><b>${esc(f.project)}</b> <code>${esc(f.path)}</code></p>`).join('')}</details>
 <div class="actions"><button class="control" id="saveRules">${icon('download',18)} Design values · JSON</button>${poiseLink('archive','Original research library')}</div></section>`,'general standard');
 $('#saveRules').onclick=()=>download('Poise-system.json',JSON.stringify(poiseSystem,null,2),'application/json');
}
