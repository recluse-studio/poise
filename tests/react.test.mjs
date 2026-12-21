import assert from 'node:assert/strict';
import {test, before, after} from 'node:test';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
import {chromium, webkit} from 'playwright-core';
import {createElement as h} from 'react';
import {renderToString} from 'react-dom/server';
import {
  PoiseButton, PoiseMenu, PoiseMark, PoiseSettingsPage, PoiseSettingsSection,
  PoiseToggleRow, PoiseConfirmation, PoiseFirstRun, PoiseSliderRow, PoisePickerRow,
} from '@recluse/poise/react';

const gallery = new URL('../gallery/index.html', import.meta.url);
const executablePath = process.env.POISE_CHROMIUM || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/chromium','/usr/bin/google-chrome',
].find(p => existsSync(p));
const engines = {chromium, ...(existsSync(webkit.executablePath()) ? {webkit} : {})};
let browsers = {};
before(async () => {
  for (const [name, engine] of Object.entries(engines)) {
    browsers[name] = await engine.launch({headless:true, ...(name === 'chromium' ? {executablePath} : {})});
  }
});
after(async () => {await Promise.all(Object.values(browsers).map(b=>b.close()));});

const sample = (name, task) => async () => {
  const page = await browsers[name].newPage({viewport:{width:1280,height:900}, reducedMotion:'reduce'});
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {if (/^https?:/.test(request.url())) errors.push(request.url());});
  try {
    await page.goto(gallery.href);
    await page.locator('.manuscript').waitFor();
    const nav = title => page.locator('.contents').getByRole('button',{name:title,exact:true}).click();
    const press = key => page.keyboard.press(key);
    const focus = () => page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim());
    await task(page,nav,press,focus);
    assert.deepEqual(errors, []);
  } finally {await page.close();}
};

test('React validates the actual child tree, names, choices and copy', () => {
  const render = (Component, props, children) => renderToString(h(Component,props,children));
  const settings = count => h(PoiseSettingsSection,{title:'Reading'},
    Array.from({length:count},(_,i)=>h(PoiseToggleRow,{label:'Page '+i, key:i,onChange(){},checked:true})));
  assert.throws(() => render(PoiseSettingsPage,{},settings(3)),/Reset/);
  assert.throws(() => render(PoiseSettingsPage,{onReset(){}},settings(7)),/limit 6/);
  assert.match(render(PoiseSettingsPage,{onReset(){}},settings(3)),/Reset to defaults/);
  assert.throws(() => render(PoiseSettingsPage,{},h('input')), /PoiseSettingsSection/);
  assert.throws(() => render(PoiseMenu,{label:'File',items:[{label:'Help'}]}), /buried/);
  assert.throws(() => render(PoiseMenu,{label:'File',items:Array.from({length:9},(_,i)=>({label:'Open '+i}))}),/limit 8/);
  assert.throws(() => render(PoiseConfirmation,{open:true,title:'Remove?',confirmTitle:'OK'}), /consequence/);
  assert.throws(() => render(PoiseButton,{},h(PoiseMark,{name:'sys.undo'})),/empty/);
  assert.throws(() => render(PoiseMark,{name:'not-a-mark'}),/Unknown/);
  assert.throws(() => render(PoisePickerRow,{choices:[],value:'foo'}),/choices/);
  assert.throws(() => render(PoiseSliderRow,{min:0,max:1,value:2}),/range/);
  assert.throws(() => render(PoiseFirstRun,{presentation:'firstLaunch',appName:'Notes',summary:'Great!',steps:[]}),/steps/);
});

for (const engine of Object.keys(engines)) {
  test(engine + ' menu, keyboard navigation, escape, modal containment and return',sample(engine, async (page,nav,press,focus) => {
    const trigger = page.locator('[aria-haspopup=menu]');
    await trigger.focus();
    await press('ArrowUp');
    await page.locator('[role=menuitem]:focus').waitFor();
    assert.equal(await focus(),'Remove note');
    await press('ArrowDown');
    assert.equal(await focus(),'New note');
    await press('d');
    assert.equal(await focus(),'Duplicate note');
    await press('Escape');
    assert.equal(await focus(),'Note actions');
    await press('ArrowDown');
    await page.locator('[role=menuitem]:focus').waitFor();
    await press('End');
    await press('Enter');
    const modal = page.getByRole('dialog');
    await modal.waitFor();
    assert.equal(await focus(),'Cancel');
    await press('Shift+Tab');
    assert.equal(await focus(),'Remove note');
    await press('Tab');
    assert.equal(await focus(),'Cancel');
    await press('Escape');
    await modal.waitFor({state:'hidden'});
    assert.equal(await focus(),'Note actions');
    await trigger.click();
    await page.getByRole('menuitem',{name:'Remove note'}).click();
    await modal.getByRole('button',{name:'Remove note'}).click();
    await page.getByRole('button',{name:'Undo'}).click();
    assert.equal(await page.locator('.manuscript h2').innerText(), 'North shore');
    await nav('First visit');
    await page.locator('.sample .poise-main').click();
    await modal.waitFor();
    assert.equal(await focus(), 'Start');
    await press('Tab');
    assert.equal(await focus(), 'Start');
    await press('Escape');
    await page.locator('.sample').getByRole('button',{name:'How it works'}).click();
    await modal.getByRole('button',{name:'Done'}).click();
  }));
  test(engine + ' settings, field, reset, draft preservation and all preview sizes',sample(engine, async (page,nav,press,focus) => {
    await nav('Settings');
    const toggle = page.getByRole('checkbox',{name:'Save as I write'});
    assert.ok(await toggle.isChecked());
    await toggle.uncheck();
    const select = page.getByRole('combobox',{name:'Page width'});
    await select.selectOption('Wide');
    await page.getByRole('slider',{name:'Line spacing'}).focus();
    await press('ArrowRight');
    assert.equal(await page.getByRole('slider').getAttribute('aria-valuetext'),'1.7');
    await page.getByRole('button',{name:'Reset to defaults'}).click();
    assert.ok(await toggle.isChecked());
    assert.equal(await select.inputValue(), 'Reading');
    await nav('Controls');
    await page.getByLabel('Title',{exact:true}).fill('High tide');
    await page.locator('summary').click();
    await page.getByRole('button',{name:'Create note'}).click();
    assert.equal(await page.locator('.manuscript h2').innerText(),'High tide');
    await page.getByRole('button',{name:'Narrow',exact:true}).click();
    await page.locator('[data-switch=rail]').click();
    await page.getByRole('navigation',{name:'Notebook'}).waitFor();
    await page.getByRole('button',{name:'High tide',exact:true}).focus();
    await press('Escape');
    assert.equal(await focus(),'Navigation');
    assert.equal(await page.locator('.manuscript h2').innerText(),'High tide');
    await nav('Marks');
    assert.equal(await page.locator('.mark-grid li').count(),29);
    for (const button of await page.locator('.contents > button').all()) {
      await button.click();
      for (const size of ['Narrow','Large text','Standard']) {
        await page.locator('.modes').getByRole('button',{name:size,exact:true}).click();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth ||
          document.querySelector('.preview').scrollWidth > document.querySelector('.preview').clientWidth+1);
        assert.equal(overflow,false,(await button.innerText()) + ' ' + size);
      }
    }
  }));
  test(engine + ' mirrored thumb controls support keyboard and vertical drags',sample(engine, async (page,nav,press,focus) => {
    const show = page.getByRole('button',{name:'Show actions'});
    const previous = page.getByRole('button',{name:'Previous note'});
    assert.ok((await previous.boundingBox()).x > (await show.boundingBox()).x);
    await show.focus();
    await press('Space');
    await page.locator('.poise-corner [aria-label="How it works"]:focus').waitFor();
    await press('Escape');
    assert.equal(await focus(),'Show actions');
    await show.click();
    await page.getByRole('button',{name:'Switch hand'}).click();
    assert.ok((await previous.boundingBox()).x < (await show.boundingBox()).x);
    const drag = async (node,dy) => {
      const {x,y,width,height} = await node.boundingBox();
      await page.mouse.move(x+width/2,y+height/2);
      await page.mouse.down();
      await page.mouse.move(x+width/2,y+height/2+dy,{steps:3});
      await page.mouse.up();
    };
    await drag(show,-70);
    const close = page.getByRole('button',{name:'Close actions'});
    await close.waitFor();
    await drag(close,70);
    await show.waitFor();
    await show.click();
    await page.locator('.manuscript h2').click();
    await show.waitFor();
  }));
}
