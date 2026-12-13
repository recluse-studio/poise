const surfaceNotes=[
 ['A place to work','sidebar','The work stays in the centre. A list on the left locates it. An inspector on the right reports the selection. The top bar keeps navigation and search within reach. Open a second view without losing the first position.'],
 ['A narrower window','phone','Below 1000 px, fold the inspector behind a control. At 680 px and below, show one place at a time. Remember the current row, scroll and selection. Use the platform’s safe insets, keyboard avoidance and back gesture.'],
 ['Controls','gear','Use a bone pill for the one primary decision. Give other actions a lift or a quiet icon. Pair a destructive mark with the exact verb and object. Keep the hit area even when the line drawing is small.'],
 ['Entry','quill','A single field sits on lift with 10 px corners. A composer has 18 px corners. Preserve the draft through failed sends and keyboard changes. Give grouped fields a label and error beside the value. Keep Send separate from Stop.'],
 ['A deliberate choice','check','Checks select any number. Radios select one. A switch changes a setting now. A segment changes the view. A preview can be cancelled. Committing a draft takes a separate action. Never treat closing as approval.'],
 ['Menus and commands','lantern','Give rows an icon and a name. Let typing narrow the list. Show the current shortcut on a small keycap. Keep Close, Back and Undo distinct. Mirror hover information on focus and touch. Restore focus on exit.'],
 ['Lists and tables','sift','Reserve 4 px between rounded rows. Align numbers by place. Taper the selected row and add a shape or check. Keep the full name available when the middle is shortened. Offer menus for reordering and a count of hidden selections.'],
 ['Search and navigation','search','Keep the find field near the text. Lilac identifies matches. Provide a count, previous and next, and a way back. Use a folded heading for long groups. The current step on a dotted path also has a name.'],
 ['Reading and messages','speech','Set paragraphs in a book face on open ground. Give the person’s own draft a raised surface. Keep a single line per activity with expandable detail. Fold routine history. New arrivals never pull someone away from an earlier passage.'],
 ['Changes and results','diff','Set code and tables on shade. Leave terminals in the hollow. Pair additions and removals with signs. Keep the original on view beside a proof. Give a chart values, units and a text equivalent. Let content use its own colours.'],
 ['A waiting place','eyes','One still line near the object holds status, a problem or an undo. Leave an unresolved problem there. Use a stationary placeholder only after a short wait. Do not spin or float a message over unrelated work.'],
 ['A question','strike','A sheet rises on a dark field with 20 px corners. Give the action one plain sentence. Put cancel at the upper right and a named decision at the lower right. Keep the safe choice first for keys. Require the exact scope for loss or permission.'],
 ['A clock or date','sundial','Keep dates, time zones, turn ownership and countdowns exact. Show today and the chosen day differently. Let a schedule be inspected and stopped. A game clock reflects the real simulation, including when play continues under a menu.'],
 ['A shared place','reach','Separate who, where and what changed. Name the scope of a link, invite or approval before it leaves. Conceal secrets. Pair a code image with another way to connect. Show the latest verified state during an outage.'],
 ['Listening and viewing','mic','Give capture a persistent indicator and a reachable stop. Keep original image and sound controls out of the picture. Offer captions, precise time fields, zoom reset and a keyboard alternative. Restore the prior view on close.'],
 ['A clearing','fir','Put one useful action in empty space. Familiar landmarks can carry real meaning. Use a fixed seed and crop the outer margin when the window changes. Silence and a view without scenery must leave the action fully available.']
];
const surfaceFades=[
 ['seam','Column seam','Depth falls away from the adjacent surface.'],
 ['pool','Raised surface','A little more light reaches the upper left.'],
 ['scroll','Scrolling edge','Fade only the edge that has more to show.'],
 ['line','Notice','Keep a status line anchored to the work.'],
 ['row','Selection','Let the end of the selected row taper away.'],
 ['shadow','Floating surface','Darken the space under a menu or a sheet.']
];
function partStudy(){
 const records=[['The crossing','A footbridge crosses the long reach.'],['North bank','The pond lies beyond the mill.'],['Night watch','A lamp hangs in the arch.']].map(([title,text])=>({title,values:new Map([[1,text]]),model:PoiseAttention.revisions(1)}));
 let index=0,view='work';
 const selected=()=>records[index];
 $page.innerHTML=spread('Surfaces and Controls','Open a note. Try a change and close it with the cross. Apply a second change and begin saving. While the save waits, make one more edit. Watch which version survives.',
 `<div class="poise partsDemo">
 <div class="partBar"><button id="showList" aria-expanded="false" aria-controls="partList">${glyph('sidebar',20)} Notes</button><button id="showInfo" aria-expanded="false" aria-controls="partInfo">${glyph('page',20)} Details</button></div>
 <div class="partFrame" data-view="work">
 <nav id="partList" aria-label="Notes"><div class="smallType">Field book</div>${records.map(({title},i)=>`<button class="poise-row" data-note="${i}">${glyph('page',20)}${title}</button>`).join('')}</nav>
 <section id="partWork" class="poise-seam"><div class="smallType" id="draftNo"></div><h2 id="draftTitle" tabindex="-1"></h2><p id="draftText"></p>
 <div class="actions"><button class="poise-main" id="editNote">${glyph('quill',21)} Edit</button><button id="saveNote">${glyph('check',21)} Start save</button></div>
 <div class="poise-line" id="partState" role="status"></div>
 <div id="replyOps"><div class="smallType">Simulate a reply</div><div class="actions">
 <button data-reply="success">Confirm</button><button data-reply="failed">Fail</button><button data-reply="unknown">Lose contact</button></div></div></section>
 <div id="partInfo" class="poise-seam"><div class="smallType">Last retained</div>
 <strong id="savedNo"></strong><p id="savedText"></p><button id="partBack">${icon('back',16)} Return to note</button></div>
 </div></div>
 <div class="sessionNote"><p>This notebook lives only in this exercise. A lost reply may still mean that the first save worked. Check that request before starting another.</p>${poiseLink('retained','Follow a save in detail')}</div>
 ${section('Six ways to show depth','A surface can settle against another without drawing a rule between them. Use space first. Keep outlines for focus and for boundaries that carry meaning.','Edges')}
 <div class="fadeDemos poise">${surfaceFades.map(([k,name,desc])=>`<div>
 <div class="fadeSample"><div class="poise-${k}" ${k==='row'?'aria-current="true"':k==='scroll'?'data-overflow="both"':''}>${k==='scroll'?repeat(5,()=>'<span></span>'):glyph(({seam:'sidebar',pool:'quill',line:'eyes',row:'check',shadow:'more'})[k],22)}</div></div>
 <h3>${name}</h3><p>${desc}</p></div>`).join('')}</div></section>
 ${section('The parts in use','Use the same controls in a home screen, a game pause menu and a professional editor. Place and consequence decide how much explanation belongs with each one.','Components')}
 <div class="partTopics">${surfaceNotes.map(([name,mark,body])=>`<details><summary>${glyph(mark,23)}${name}${glyph('down',17)}</summary><p>${body}</p></details>`).join('')}</div>
 <div class="actions">${poiseLink('work','Explore eight workflows')}${poiseLink('attention','Try the attention rules')}</div></section>`,'general parts');
 const narrow=matchMedia('(max-width:680px)'),fold=matchMedia('(max-width:999px)');
 function layout(){
  if(!fold.matches||(!narrow.matches&&view==='list'))view='work';
  $('.partFrame').dataset.view=view;
  $('#showList').setAttribute('aria-expanded',view==='list');
  $('#showInfo').setAttribute('aria-expanded',view==='info');
  $('#partList').hidden=narrow.matches&&view!=='list';
  $('#partWork').hidden=narrow.matches&&view!=='work';
  $('#partInfo').hidden=fold.matches&&view!=='info';
 }
 function display(){
  const r=selected(),{working,retained,pending,state}=r.model.read();
  for(const b of $$('[data-note]'))b.setAttribute('aria-current',+b.dataset.note===index);
  $('#draftNo').textContent='Working revision '+working;
  $('#draftTitle').textContent=r.title;$('#draftText').textContent=r.values.get(working);
  $('#savedNo').textContent='Revision '+retained;
  $('#savedText').textContent=r.values.get(retained);
  $('#saveNote').disabled=!!pending||working===retained;
  $('#saveNote').textContent=state==='failed'?'Retry save':'Start save';
  $('#replyOps').hidden=!pending;
  $('[data-reply=unknown]').disabled=state==='unknown';
  $('[data-reply=success]').textContent=state==='unknown'?'Check · found':'Confirm';
  $('[data-reply=failed]').textContent=state==='unknown'?'Check · absent':'Fail';
  const status={
   saved:'Saved revision '+retained+'.',dirty:'Draft here. Revision '+retained+' is saved.',
   working:'Saving revision '+pending?.revision+'. Last saved '+retained+'.',
   failed:'Save failed. Draft here. Last saved '+retained+'.',
   unknown:'Revision '+pending?.revision+' is unconfirmed. Check this request before retrying.'
  };
  $('#partState').textContent=status[state];layout();
 }
 $('#showList').onclick=()=>{view=view==='list'?'work':'list';layout();if(view==='list')$('[data-note][aria-current=true]').focus()};
 $('#showInfo').onclick=()=>{view=view==='info'?'work':'info';layout();if(view==='info')$('#partBack').focus()};
 $('#partBack').onclick=()=>{view='work';layout();$('#showInfo').focus()};
 for(const a of $$('[data-note]'))a.onclick=()=>{view='work';index=+a.dataset.note;display();if(narrow.matches)$('#draftTitle').focus()};
 $('#editNote').onclick=e=>{
  const r=selected(),before=r.values.get(r.model.read().working);
  e.currentTarget.focus({preventScroll:true});
  modal(esc(r.title),`<form id="editForm" class="poise"><label>Draft<textarea rows="5" required maxlength="600" name="draft">${esc(before)}</textarea></label>
  <p class="poise-label">The cross cancels this edit. Apply changes the working copy.</p>
  <div class="actions"><button type="submit" class="poise-main">${glyph('check',20)} Apply edit</button></div></form>`,'partDialog','button');
  $('header button',panel).setAttribute('aria-label','Cancel edit');
  $('#editForm').onsubmit=ev=>{
    ev.preventDefault();const text=ev.target.elements.draft.value;
    if(text!==before){const rev=r.model.edit().working;r.values.set(rev,text)}
    closePanel();display();
  };
 };
 $('#saveNote').onclick=()=>{
   selected().model.begin();display();$('[data-reply=success]').focus({preventScroll:true});
 };
 for(const b of $$('[data-reply]'))b.onclick=()=>{
   const {model}=selected(),{pending}=model.read();
   if(pending)model.answer(pending.id,b.dataset.reply);
   display();
   if(model.read().pending)$('[data-reply=success]').focus({preventScroll:true});
   else ($('#saveNote').disabled?$('#editNote'):$('#saveNote')).focus({preventScroll:true});
 };
 for(const mediaQuery of [narrow,fold])mediaQuery.addEventListener('change',layout);
 cleanup=()=>{for(const mediaQuery of [narrow,fold])mediaQuery.removeEventListener('change',layout)};
 display();
}
