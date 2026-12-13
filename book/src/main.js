document.addEventListener('click',e=>{
 const b=e.target.closest('[data-cmd]');
 const a=e.target.closest('a[href^="#"]');
 if(a?.hash==='#page'){e.preventDefault();commands.top();return}
 if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){
   e.preventDefault();go(a.hash.slice(1));return;
 }
 const refLink=e.target.closest('[data-ref]');
 if(refLink){record(refLink.dataset.ref);return}
 if(b){
   const [cmd,...args]=b.dataset.cmd.split(':');
   if(commands[cmd])commands[cmd](b,...args)
 }
});
document.addEventListener('keydown',e=>{
 if(document.body.dataset.page==='orientation')return;
 if(e.isComposing||e.altKey||e.metaKey&&!['k','K'].includes(e.key)||e.ctrlKey&&!['k','K'].includes(e.key))return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();findBook('');return}
 if(panel.open||e.defaultPrevented||e.target.closest('input,textarea,select,[contenteditable]'))return;
 if(document.body.hasAttribute('data-first')||document.body.hasAttribute('data-blind'))return;
 if(e.key==='/'){e.preventDefault();findBook('');return}
 if(e.target.closest('[data-arrows],button,summary,[role=slider]'))return;
 if(e.key==='ArrowRight'){e.preventDefault();commands.next()}
 if(e.key==='ArrowLeft'){e.preventDefault();commands.previous()}
})
panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}});
panel.addEventListener('change',e=>{
 const key=e.target.dataset.pref;
 if(key in prefs){
  prefs[key]=e.target.checked;remember('.'+key,prefs[key]);
  paintPrefs();document.dispatchEvent(new Event('bookpref'));
 }
});
media.addEventListener('change',()=>{paintPrefs();document.dispatchEvent(new Event('bookpref'))});
window.addEventListener('hashchange',()=>route());
if('scrollRestoration' in history)history.scrollRestoration='manual';
paintPrefs();binding();route(true);
