import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { chromium, webkit } from 'playwright-core';
import axe from 'axe-core';
import { openLocal } from '../book/tests/offline.mjs';

const spec = JSON.parse(readFileSync('spec/poise.json'));
const book = resolve('book/index.html');
const digest = createHash('sha256').update(readFileSync(book)).digest('hex');
const folder = resolve(process.env.POISE_QA || '.qa/reports');
mkdirSync(folder,{recursive:true});
const modes = ['keyboard','pointer','reduced','contrast','grayscale','phone','combined'];
const url = pathToFileURL(book).href;
const timeout = 60000;

for (const engine of (process.argv.length > 2 ? process.argv.slice(2) : ['chrome','webkit'])) {
  const browser = await (engine === 'chrome'
    ? chromium.launch({channel:'chrome',args:['--disable-background-networking']}) : webkit.launch());
  const result = {engine,version:browser.version(),sha256:digest,flows:0,scans:0,marks:0,
                  labels:0,hints:0,skips:0,modes:[],errors:[],requests:[]};
  const checkAxe = async (page, step) => {
    const issues = await page.evaluate(async () => (await axe.run(document, {
      runOnly: {type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},
      resultTypes: ['violations']
    })).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
    assert.deepEqual(issues, [], step + ' ' + JSON.stringify(issues));
    result.scans++;
  };
  async function create(mode) {
    const small = mode === 'phone' || mode === 'combined';
    const page = await browser.newPage({
      viewport:small ? {width:320,height:568} : {width:1140,height:760},
      offline:engine === 'chrome',
      reducedMotion:['reduced','combined'].includes(mode) ? 'reduce':'no-preference',
      contrast:['contrast','combined'].includes(mode) ? 'more':'no-preference',
      hasTouch:small
    });
    page.setDefaultTimeout(timeout);
    await page.route(/^https?:/, route => route.abort());
    page.on('request', r => {if (/^https?:/.test(r.url())) result.requests.push(r.url())});
    page.on('pageerror',e=>{console.error(e.message);result.errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error')result.errors.push(m.text().slice(0,256))});
    await page.addInitScript(mode => {
      try {
        for(const key of ['contrast','grayscale'])localStorage.setItem('recluse.wordless.book.1.' + key,
          JSON.stringify(mode === key || mode === 'combined'));
      } catch {}
    },mode);
    result.loader = await openLocal(page,url);
    assert.deepEqual(result.errors,[]);
    await page.waitForSelector('[data-page="orientation"]');
    await page.addScriptTag({content:axe.source});
    return page;
  }
  const deadline=setTimeout(()=>browser.close(),480000);
  try {
    for (const mode of modes) {
      console.log(engine,mode);
      const page = await create(mode);
      const tile = page.locator('[data-poise-tile]');
      const bookButton = page.locator('[data-poise-index]');
      const root = page.locator('[data-poise-wordless]');
      const reduced = ['reduced','combined'].includes(mode);
      if (['contrast','grayscale','combined'].includes(mode)) {
        const check = await page.evaluate(mode => {
          const root = document.documentElement;
          return (mode==='grayscale'||mode==='combined'
            ? getComputedStyle(document.querySelector('[data-poise-wordless]')).filter.includes('grayscale')
            : root.classList.contains('contrast'));
        },mode);
        assert.ok(check,'Apply the requested mode');
      }
      const keyboard = !['pointer','phone'].includes(mode);
      if (keyboard) {
        await page.keyboard.press('Tab');
        assert.equal(await tile.evaluate(el=>el===document.activeElement),true,'Tab to the action');
        await page.keyboard.press('Tab');
        assert.equal(await bookButton.evaluate(el=>el===document.activeElement),true,'Tab to reading');
        await page.keyboard.press('Shift+Tab');
      }
      const frame = await tile.boundingBox();
      // Sample each actual transition at the time the DOM changes. A slow
      // browser transport can take longer than the entire 140 ms response.
      await root.evaluate(scene => {
        window.poiseTimings = [];
        const element = scene.querySelector('[data-poise-tile]');
        const observer = new MutationObserver(() => {
          window.poiseTimings.push([scene.dataset.phase,
            getComputedStyle(element,'::before').transitionDuration]);
        });
        observer.observe(scene,{attributes:true, attributeFilter:['data-phase']});
      });
      for (const [i,step] of spec.opening.entries()) {
        assert.equal(await root.getAttribute('data-step'),step.id);
        assert.equal(await tile.getAttribute('aria-label'),step.label);
        assert.equal(await bookButton.getAttribute('aria-label'),spec.access.skip);
        assert.equal(await page.getByRole('button').count(),2);
        assert.equal(await page.getByRole('button',{name:step.label,exact:true}).count(),1);
        assert.equal(await page.getByRole('button',{name:spec.access.skip,exact:true}).count(),1);
        result.labels+=2;
        assert.deepEqual(await tile.boundingBox(),frame);
        if (keyboard) assert.ok(await tile.evaluate(b=>b===document.activeElement));
        const state = await root.evaluate(el=>{
          const tile=el.querySelector('button');
          const mark=tile.querySelector('svg');
          const active=getComputedStyle(mark);
          const visibleText=[...document.querySelectorAll('body *')].filter(n=>n.getClientRects().length &&
            n.getAttribute('role')!=='status' && [...n.childNodes].some(t=>t.nodeType===3 && t.textContent.trim()));
          return {
            prose:visibleText.map(n=>n.textContent.slice(0,110)),
            mark:active.animationName,duration:active.animationDuration,
            labels:el.querySelectorAll('[title],title,[role=tooltip]').length,
            border:getComputedStyle(tile).borderTopWidth,
            loops:el.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===Infinity).length,
            active:el.getAnimations({subtree:true}).length,
            name:el.querySelector('[role=status]').textContent,
            geometry:[...el.querySelectorAll('svg')].every(s=>s.getAttribute('viewBox')==='0 0 24 24' && s.getAttribute('aria-hidden')==='true')
          };
        });
        assert.deepEqual(state.prose,[]);
        assert.equal(state.labels,0);
        assert.equal(state.border,'0px');
        assert.equal(state.loops,i===0&&!reduced?1:0);
        if (!i && !reduced) assert.equal(state.duration,'4s');
        if (reduced) assert.equal(state.active,0);
        if (i) assert.equal(state.name,step.result);
        assert.ok(state.geometry);
        if (mode==='pointer'||mode==='phone') {
          await page.screenshot({path:resolve(folder,engine+'-'+mode+'-'+step.id+'.png')});
        }
        await checkAxe(page,step.id);
        if (i===3) assert.equal(await root.getAttribute('data-step'),'recovered');
        if (i===3) break;
        if (keyboard) await page.keyboard.press(i===1?'Space':'Enter');
        else if(mode==='phone') await tile.tap();
        else await tile.click();
        if (!reduced && i===0) {
          await page.waitForFunction(()=>window.poiseTimings.length>=3);
          assert.deepEqual(await page.evaluate(()=>window.poiseTimings.slice(0,3)),
            [['answer','0.14s'],['settle','0.6s'],['rest','0.6s']]);
        }
      }
      await page.waitForSelector('#page h1');
      assert.equal(await page.locator('h1').first().innerText(),'Poise');
      assert.ok(await page.locator('#page').evaluate(el=>el===document.activeElement));
      assert.ok(await root.isHidden());
      await page.evaluate(async()=>await Promise.all(document.querySelector('#poise-reading').getAnimations().map(a=>a.finished)));
      await checkAxe(page,'reading');
      if (mode === 'keyboard') {
        await page.locator('[href="#archive/read/unified"]').first().focus();
        await page.keyboard.press('Enter');
        await page.waitForSelector('[data-page="archive"]');
        assert.match(await page.locator('#page').innerText(),/Poise/);
        await page.evaluate(()=>go('marks'));
        await page.waitForSelector('[data-cmd="specimens"]');
        await page.locator('[data-cmd="specimens"]').first().focus();
        await page.keyboard.press('Enter');
        assert.ok(await page.locator('#specPage svg').first().isVisible());
        await page.keyboard.press('Escape');
        const labels=await page.evaluate(()=>Object.entries(PACKET.system.labels).map(([id,name])=>[id,name,PACKET.system.art[id]]));
        for(const [id,name,body] of labels){
          assert.equal(name,id==='index'?spec.access.skip:id==='placed'?spec.placement.label:spec.marks[id].voiceover_label);
          assert.ok(body.includes('stroke-width="1.5"'));
          if(spec.marks[id])result.marks++;
        }
      }
      result.flows++;
      result.modes.push(mode);
      await page.close();
    }
    console.log(engine, 'skip and replay');
    for (let i=0;i<3;i++) {
      const page=await create('keyboard');
      for(let n=0;n<i;n++)await page.locator('[data-poise-tile]').click();
      await page.locator('[data-poise-index]').focus();
      await page.keyboard.press('Enter');
      await page.waitForSelector('[data-page=cover] h1');
      await page.locator('[href="#orientation"]').first().click();
      await page.waitForSelector('[data-step="waiting"]:visible');
      await page.keyboard.press('Escape');
      await page.waitForSelector('[data-page=cover] h1');
      result.skips++;
      await page.close();
    }
    const page=await create('keyboard');
    console.log(engine,'hint timing');
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now()+1500));
    const tile=page.locator('[data-poise-tile]');
    await page.clock.fastForward(27000);
    assert.equal(await page.locator('[data-poise-wordless]').getAttribute('data-hint'),'0');
    await tile.evaluate(el=>el.click());
    for(const [delta,n] of [[9999,0],[1,1],[8000,2],[8000,3]]){
      await page.clock.fastForward(delta);
      assert.equal(await page.locator('[data-poise-wordless]').getAttribute('data-hint'),String(n));
      assert.equal(await page.locator('[data-poise-hint] svg').count(),[0,0,1,3][n]);
      if(n) {
        assert.equal(await page.locator('[data-poise-wordless] [role=status]').textContent(),spec.access.hints[n]);
        // Axe schedules its own work. Let that clock advance while the
        // lesson is held at the current level.
        const scan=checkAxe(page,'hint '+n);
        let done=false;
        scan.then(()=>{done=true},()=>{done=true});
        for(let i=0;i<50&&!done;i++) await page.clock.runFor(16);
        if(!done)throw new Error('Axe failed to finish during the hint');
        await scan;
        result.hints++;
      }
    }
    await tile.evaluate(el=>el.click());
    assert.equal(await page.locator('[data-poise-wordless]').getAttribute('data-hint'),'0');
    await page.close();

    // Keyboard focus already lifts the wash. A change in the hint number alone
    // cannot establish that the person saw anything change.
    result.visibleHints = 0;
    for (const mode of ['reduced','combined']) {
      const scene = await create(mode);
      await scene.clock.install();
      await scene.clock.pauseAt(new Date(Date.now()+1200));
      await scene.keyboard.press('Tab');
      const action = scene.locator('[data-poise-tile]');
      const wash = () => action.evaluate(b => Number(getComputedStyle(b,'::before').opacity));
      for (const id of ['preview','committed']) {
        await scene.keyboard.press('Enter');
        await scene.clock.fastForward(spec.lesson.firstHint - 1);
        assert.equal(await scene.locator('[data-poise-wordless]').getAttribute('data-step'),id);
        assert.ok(await action.evaluate(b => b.matches(':focus-visible')));
        const before = await wash();
        await scene.clock.fastForward(1);
        const after = await wash();
        assert.equal(after,spec.luminance.hintWash);
        assert.ok(after > before,mode + ' ' + id + ' needs a visible hint');
        assert.equal(await scene.locator('[data-poise-wordless] [role=status]').textContent(),spec.access.hints[1]);
        assert.equal(await scene.locator('[data-poise-wordless]').evaluate(e=>e.getAnimations({subtree:true}).length),0);
        result.visibleHints++;
      }
      await scene.close();
    }
    assert.deepEqual(result.errors,[]);
    assert.deepEqual(result.requests,[]);
    console.log(JSON.stringify(result));
    writeFileSync(resolve(folder,engine+'.json'),JSON.stringify(result,null,2)+'\n');
  } finally {
    clearTimeout(deadline);
    await browser.close();
  }
}
