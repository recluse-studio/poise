// The CLI supplies an isolated output folder and a declarative list of local states.
// Resolve optional tooling from the checkout or consuming app, including portable CLI runs.
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {homedir} from 'node:os';

const [planPath, output] = process.argv.slice(2);
const plan = JSON.parse(await readFile(planPath, 'utf8'));
function dependency(name) {
  const from = [process.cwd(), plan.app, plan.checkout, join(homedir(), '.local/share/poise')];
  try {return createRequire(import.meta.url).resolve(name, {paths: from});}
  catch {throw new Error('Install playwright-core and axe-core for browser capture in the project or ~/.local/share/poise.');}
}
const {chromium} = createRequire(import.meta.url)(dependency('playwright-core'));
const axe = await readFile(dependency('axe-core/axe.min.js'), 'utf8');
const browser = await chromium.launch({
  headless: true, executablePath: process.env.POISE_CHROMIUM ||
    ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium', '/usr/bin/google-chrome']
      .find(path => existsSync(path)),
});

// Text dimensions come from the layout engine, never from source heuristics.
function geometry(touch) {
  const findings = [], controls = [];
  const seen = new Set();
  const visible = element => {
    if (!element.getClientRects().length || element.closest('[inert],[hidden]')) return false;
    const style = getComputedStyle(element);
    return style.visibility !== 'hidden' && style.display !== 'none' && style.opacity !== '0';
  };
  const name = el => (el.getAttribute('aria-label') || el.getAttribute('title') || el.id ||
    el.textContent.trim().replace(/\s+/g,' ').slice(0,72) || el.tagName.toLowerCase());
  const flag = (rule, el, message) => {
    const key = rule + ' ' + name(el) + ' ' + message;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({rule, element: name(el), message});
  };
  const minimum = touch ? 60 : 44;
  const active = document.querySelector('dialog:modal') ?? document.body;
  for (const el of active.querySelectorAll('button, a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=switch],[role=checkbox],[role=tab],[role=menuitem],[role=radio]')) {
    if (!visible(el) || el.closest('[aria-hidden=true]') || el.matches(':disabled,[aria-disabled=true]')) continue;
    if (el.matches('a') && getComputedStyle(el).display === 'inline' && el.closest('p,li,article')) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const targets = [el, ...el.labels || []].filter(visible);
    const size = t => t.getBoundingClientRect();
    const adequate = targets.some(t => size(t).width >= minimum - .5 && size(t).height >= minimum - .5);
    controls.push({name:name(el), x:r.x, y:r.y, width:r.width, height:r.height, adequate});
    if (!adequate) flag('TARGET_SIZE', el, Math.round(r.width) + ' × ' + Math.round(r.height) + ' px, minimum ' + minimum + ' px');
    if (el.matches('input:not([type=checkbox],[type=radio],[type=range]),textarea') &&
        parseFloat(getComputedStyle(el).fontSize) < 16) flag('INPUT_TEXT',el,'Use at least 16 px for editable text.');
    if (el.matches('select') && el.selectedOptions.length) {
      const ctx = document.createElement('canvas').getContext('2d');
      const style = getComputedStyle(el);
      ctx.font = style.font;
      const space = r.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      if (ctx.measureText(el.selectedOptions[0].label).width > space + 1) flag('CLIPPED_TEXT',el,'The selected option does not fit.');
    }
  }
  let textNodes = 0;
  const walker = document.createTreeWalker(active, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    const el = node.parentElement;
    if (!el || !node.textContent.trim() || el.closest('script,style,svg,option,template,[aria-hidden=true]') || !visible(el)) continue;
    if (el.clientWidth <= 2 && el.clientHeight <= 2 && getComputedStyle(el).position === 'absolute') continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    textNodes++;
    for (let a = el; a; a = a.parentElement) {
      const css = getComputedStyle(a), bound = a.getBoundingClientRect();
      if (css.clipPath === 'inset(50%)' || css.clip.startsWith('rect(')) break;
      const x = ['hidden','clip'].includes(css.overflowX) && (rect.right > bound.right + 2 || rect.left < bound.left - 2);
      const y = ['hidden','clip'].includes(css.overflowY) && (rect.bottom > bound.bottom + 2 || rect.top < bound.top - 2);
      if (x || y) {flag('CLIPPED_TEXT', el, 'Text exceeds its ' + (x ? 'horizontal' : 'vertical') + ' boundary.'); break;}
      if (['scroll','auto'].includes(css.overflowY) || ['scroll','auto'].includes(css.overflowX)) break;
    }
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) flag('HORIZONTAL_OVERFLOW', document.body, 'The page is wider than its viewport.');
  for (const menu of active.querySelectorAll('[role=menu]')) {
    if (visible(menu) && Array.from(menu.querySelectorAll('[role^=menuitem]')).filter(visible).length > 8) flag('MENU_DENSITY',menu,'More than eight visible actions.');
  }
  return {findings, controls, textNodes};
}

// Axe defers text on gradients and images. Sample the actual painted background
// at the text bounds with only the glyph fill hidden. Leave uncertain cases visible.
async function measureBackdrop(selectors, page, evaluate) {
  const targets = await evaluate('(' + function targets(selectors) {
    return selectors.slice(0,100).flatMap(selector => {
      let el;
      try {el = document.querySelector(selector);} catch {return [];}
      if (!el || el.matches(':disabled,[aria-disabled=true]')) return [];
      const style = getComputedStyle(el);
      const rgb = style.color.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
      if (!rgb || style.textShadow !== 'none' || style.mixBlendMode !== 'normal') return [];
      for (let node = el; node; node = node.parentElement) if (getComputedStyle(node).opacity !== '1') return [];
      const fontSize = parseFloat(style.fontSize);
      const minimum = fontSize >= 24 || (fontSize >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
      const boxes = Array.from(el.childNodes).filter(n => n.nodeType === 3 && n.textContent.trim()).flatMap(n => {
        const range = document.createRange();
        range.selectNode(n);
        return Array.from(range.getClientRects(), rect => ({x:rect.x + scrollX,y:rect.y + scrollY,w:rect.width,h:rect.height}));
      });
      return boxes.length ? [{selector, rgb:rgb.slice(1).map(Number), minimum, boxes}] : [];
    });
  } + ')(' + JSON.stringify(selectors) + ')');
  if (!targets.length) return [];
  const hidden = await page.addStyleTag({content:'* { -webkit-text-fill-color: transparent !important; text-shadow:none !important; }'});
  let bytes;
  try {bytes = await page.screenshot({animations:'disabled',fullPage:true});}
  finally {await hidden.evaluate(el => el.remove());}
  return evaluate('(' + async function sample(data,targets) {
    const image = new Image();
    image.src = 'data:image/png;base64,' + data;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(image,0,0);
    const luminance = rgb => {
      const [r,g,b] = rgb.map(v => v <= 10 ? v / 3294.6 : ((v/255 + .055) / 1.055) ** 2.4);
      return .2126*r + .7152*g + .0722*b;
    };
    return targets.flatMap(({selector,rgb,minimum,boxes}) => {
      let ratio = Infinity;
      const fg = luminance(rgb);
      for (const {x,y,w,h} of boxes) {
        if (x < 0 || y < 0 || x+w > canvas.width || y+h > canvas.height || w*h > 1000000) return [];
        const pixels = ctx.getImageData(x,y,Math.max(1,w),Math.max(1,h)).data;
        for (let i=0; i<pixels.length; i+=4) {
          const bg = luminance([pixels[i],pixels[i+1],pixels[i+2]]);
          ratio = Math.min(ratio,(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05));
        }
      }
      return Number.isFinite(ratio) ? [{selector,ratio,minimum}] : [];
    });
  } + ')(' + JSON.stringify(bytes.toString('base64')) + ',' + JSON.stringify(targets) + ')');
}

async function measure(state) {
  const context = await browser.newContext({
    storageState: !state.fresh && !plan.url.startsWith('file:') ? process.env.POISE_TEST_STORAGE : undefined,
    viewport: {width:state.width, height:state.height}, deviceScaleFactor:1, hasTouch:state.touch,
    reducedMotion:'reduce', serviceWorkers:'block', bypassCSP:true, acceptDownloads:false,
  });
  try {
    // No live accounts, persistent browser state or remote analytics.
    const allowed = value => {
      const url = new URL(value);
      return ['blob:', 'data:', 'about:'].includes(url.protocol) ||
        (url.protocol === 'file:' && plan.url.startsWith('file:')) ||
        (['http:', 'https:', 'ws:', 'wss:'].includes(url.protocol) && ['localhost','127.0.0.1','[::1]'].includes(url.hostname));
    };
    await context.route('**/*', route => allowed(route.request().url()) ? route.continue() : route.abort());
    await context.routeWebSocket('**/*', socket => {
      if (allowed(socket.url())) socket.connectToServer();
      else socket.close();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const url = new URL(state.path || plan.url, plan.url);
    if (!allowed(url.href) || url.origin !== new URL(plan.url).origin) throw new Error('Use a local route on the test origin.');
    const response = await page.goto(url.href, {waitUntil:'domcontentloaded'});
    if (response && !response.ok()) throw new Error('Page returned HTTP ' + response.status());
    for (const step of state.steps) {
      const [[action, value]] = Object.entries(step);
      if (action === 'press') await page.keyboard.press(value);
      else if (action === 'click') await page.locator(value).click();
      else if (action === 'context') await page.locator(value).click({button:'right'});
      else if (action === 'hover') await page.locator(value).hover();
      else if (action === 'waitFor') await page.locator(value).waitFor({state:'visible'});
      else throw new Error('Unknown action ' + action);
    }
    if (state.ready) await page.locator(state.ready).waitFor({state:'visible'});
    await page.evaluate(async scale => {
      await document.fonts.ready;
      if (scale !== 1) {
        // Stress both rem-based typography and hard-coded labels without magnifying the viewport.
        const texts = Array.from(document.body.querySelectorAll('*')).filter(el =>
          el instanceof HTMLElement && (el.matches('input,textarea,select') ||
            Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim())));
        const sizes = texts.map(el => parseFloat(getComputedStyle(el).fontSize));
        texts.forEach((el,i) => el.style.setProperty('font-size', sizes[i] * scale + 'px', 'important'));
      }
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }, state.scale);
    // Run axe in an isolated page world so the host cannot supply its own axe result.
    const cdp = await context.newCDPSession(page);
    await cdp.send('Accessibility.enable');
    const {frameTree} = await cdp.send('Page.getFrameTree');
    const {executionContextId} = await cdp.send('Page.createIsolatedWorld',{frameId:frameTree.frame.id,worldName:'poise'});
    const evaluate = async expression => {
      const {result,exceptionDetails} = await cdp.send('Runtime.evaluate', {
        expression, contextId: executionContextId, awaitPromise: true, returnByValue:true,
      });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
      return result.value;
    };
    const layout = await evaluate('(' + geometry + ')(' + JSON.stringify(state.touch) + ')');
    await evaluate(axe + '\n;void 0');
    const audit = await evaluate('axe.run(document, {runOnly: {type:"rule", values:["color-contrast","button-name","link-name","label","select-name","aria-dialog-name","aria-input-field-name","aria-command-name","aria-required-attr","aria-valid-attr-value","aria-hidden-focus"]}, resultTypes:["violations","incomplete"]}).then(r => ({violations:r.violations.map(v=>({id:v.id,help:v.help,nodes:v.nodes.map(n=>n.target.join(" "))})), incomplete:r.incomplete.map(v=>({rule:v.id,selectors:v.nodes.map(n=>n.target.join(" "))})), contrast:r.passes.some(x=>x.id==="color-contrast")}))');
    for (const v of audit.violations) for (const selector of v.nodes) layout.findings.push({
      rule:v.id === 'color-contrast' ? 'CONTRAST' : 'ACCESSIBLE_NAME_OR_ROLE', element:selector, message:v.help,
    });
    const contrast = audit.incomplete.find(v => v.rule === 'color-contrast');
    if (contrast) {
      layout.backdrops = await measureBackdrop(contrast.selectors,page,evaluate);
      for (const sample of layout.backdrops) {
        contrast.selectors = contrast.selectors.filter(s => s !== sample.selector);
        if (sample.ratio < sample.minimum) layout.findings.push({rule:'CONTRAST',element:sample.selector,
          message:'Contrast ' + sample.ratio.toFixed(2) + ' to 1, minimum ' + sample.minimum + ' to 1.'});
      }
      if (layout.backdrops.length) audit.contrast = true;
    }
    // Resolve axe's pending aria-controls case against the open menu and its actual target.
    for (const item of audit.incomplete.filter(item => item.rule === 'aria-valid-attr-value')) {
      const unresolved = [];
      for (const selector of item.selectors) {
        const verified = await page.evaluate(s => {
          let el;
          try {el = document.querySelector(s);} catch {return false;}
          const target = document.getElementById(el?.getAttribute('aria-controls') || '');
          return !!el?.matches('button[aria-haspopup=menu][aria-expanded=true]') &&
            !!target?.matches('[role=menu]') && !!target.getClientRects().length;
        }, selector);
        if (!verified) unresolved.push(selector);
      }
      item.selectors = unresolved;
    }
    layout.unresolved = audit.incomplete.filter(item => item.selectors.length);
    const {nodes} = await cdp.send('Accessibility.getFullAXTree');
    const tree = nodes.filter(n => !n.ignored && n.role?.value !== 'InlineTextBox').map(n => ({
      id:n.nodeId, parent:n.parentId, role:n.role?.value, name:n.name?.value ?? '',
    }));
    if (!tree.some(n => n.name && !['RootWebArea','WebArea'].includes(n.role))) throw new Error('No named content in the accessibility tree.');
    await page.screenshot({path:join(output,state.id + '.png'),animations:'disabled', fullPage:true});
    await writeFile(join(output,state.id + '.json'),JSON.stringify({
      id:state.id, engine:'chromium', width:state.width, height:state.height, scale:state.scale, touch:state.touch,
      tree, ...layout, checks:{contrast:audit.contrast || audit.violations.some(v=>v.id==='color-contrast') ? 'measured' : 'unresolved', clipping:'measured',
        targets:'measured', accessibility:'measured'}, incomplete:layout.unresolved.map(item => item.rule),
    },null,2));
  } finally {await context.close();}
}
try {
  const errors = {};
  for (const state of plan.states) {
    try {await measure(state);}
    catch (error) {errors[state.id] = String(error.message).split('\n').slice(0,3).join(' ');}
  }
  await writeFile(join(output,'errors.json'),JSON.stringify(errors));
} finally {await browser.close();}
