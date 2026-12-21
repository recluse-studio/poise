import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {poise} from '@recluse/poise';
import {
  PoiseButton, PoiseMark, PoiseRoomLayout, PoisePanel, PoiseRail, PoiseSidebarRow,
  PoiseConfirmation, PoiseCornerControl, PoiseToolbar, PoiseMenu, PoiseNotice,
  PoiseFirstRun, PoiseEmptyState, PoiseField, PoiseDisclosure, PoiseSectionHeader,
  PoiseSettingsPage, PoiseSettingsSection, PoiseToggleRow, PoiseSliderRow,
  PoisePickerRow, PoiseActionRow,
} from '@recluse/poise/react';
import '@recluse/poise/index.css';
import './gallery.css';

const views = {
  workspace: ['Workspace', 'nav.view', 'Room layout · Rail · Sidebar row · Toolbar · Menu · Corner control'],
  settings: ['Settings', 'nav.levels', 'Settings page · Section · Toggle · Picker · Slider · Action · Reset'],
  controls: ['Controls', 'act.tap', 'Panel · Field · Button · Disclosure · Section heading'],
  feedback: ['Feedback', 'state.target', 'Confirmation · Notice · Undo · Dismiss'],
  empty: ['Empty state', 'nav.pouch', 'Empty state · Primary action'],
  help: ['First visit', 'sys.hint', 'First run · How it works · Help'],
  marks: ['Marks', 'state.pair', '29 named drawings · 24 × 24 grid'],
} as const;
type View = keyof typeof views;
const samples = [
  ['North shore', 'A low tide left the rocks bare. We followed the curve of the bay until the last house fell out of sight.'],
  ['After the rain', 'By morning the path was open. The wet pine branches shone in the wind.'],
  ['Low water', 'The ferry left just before noon. On the far bank, two herons were standing in the shallows.'],
];
const presets = ['Standard', 'Narrow', 'Large text'] as const;
const defaults = {space: 16, width: 'Reading', save: true};

function Shore({seed}: {seed: number}) {
  // Each printing uses the same small set of hand-placed ridges. Keep the field quiet.
  const curve = (n: number, row: number) => 64 - 26 * Math.sin(n / 114 + seed) +
    14 * Math.sin(n / 43 + row * 0.04) + 4 * Math.sin(n / 19 + row * .12) +
    2 * Math.sin(n / 8 + row * .1) + row * (1.5 + .4 * Math.cos(n / 52));
  return <svg className="shore" viewBox="0 0 640 156" fill="none" aria-hidden="true">
    <defs><linearGradient id="fog" x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".7"/>
      <stop offset="1" stopColor="currentColor" stopOpacity="0"/></linearGradient></defs>
    <circle fill="currentColor" cx="470" cy="34" r="12"/>
    <g stroke="url(#fog)" strokeWidth=".85">
      {Array.from({length: 40}, (_, row) => <path key={row} d={Array.from({length: 161}, (_, i) =>
        (i === 0 ? 'M' : 'L') + (i * 4) + ' ' + curve(i * 4, row).toFixed(2)).join(' ')}/>)}
    </g>
  </svg>;
}
function Gallery() {
  const query = new URLSearchParams(location.search);
  const [view, setView] = useState<View>(() => {
    const v = query.get('view') ?? 'workspace';
    return Object.hasOwn(views, v) ? v as View : 'workspace';
  });
  const [size, setSize] = useState<string>(presets.includes(query.get('size') as any) ? query.get('size')! : 'Standard');
  const [active, setActive] = useState(0);
  const [notes, setNotes] = useState(samples);
  const [draft, setDraft] = useState('Along the inlet');
  const [settings, setSettings] = useState(defaults);
  const [confirmation, setConfirmation] = useState(false);
  const [guide, setGuide] = useState<'firstLaunch' | 'reopened' | null>(null);
  const [notice, setNotice] = useState('');
  const [removed, setRemoved] = useState<{index: number; item: string[]} | null>(null);
  const [left, setLeft] = useState(false);
  function switchTo(next: View) {
    setView(next); setNotice(''); setGuide(null); setConfirmation(false); setRemoved(null);
    const url = new URL(location.href);
    url.searchParams.set('view', next);
    history.replaceState(null, '', url);
  }
  function add(name: string) {
    setNotes([...notes, [name, 'A new page is ready.']]); setActive(notes.length); switchTo('workspace');
  }
  function remove() {
    setRemoved({index: active, item: notes[active]});
    setNotes(notes.filter((_, i) => i !== active)); setActive(0);
    setConfirmation(false); setNotice('Note removed.');
  }
  function restore() {
    if (!removed) return;
    const next = notes.slice(); next.splice(removed.index, 0, removed.item);
    setNotes(next); setActive(removed.index); setRemoved(null);
  }
  const how = () => setGuide('reopened');
  const empty = <PoiseEmptyState title="A blank notebook" message="Start with a note about this place."
    action={{label:'New note', onPress: () => switchTo('controls')}}/>;
  const example = () => {
    switch (view) {
      case 'settings': return <PoiseSettingsPage onHelp={how} onReset={() => {setSettings(defaults); setNotice('Defaults restored.');}}>
        <PoiseSettingsSection title="Writing">
          <PoiseToggleRow label="Save as I write" checked={settings.save} onChange={save => setSettings({...settings,save})}/>
          <PoisePickerRow label="Page width" value={settings.width} choices={['Reading','Wide'].map(value => ({label:value, value}))}
            onChange={width => setSettings({...settings,width})}/>
          <PoiseSliderRow label="Line spacing" value={settings.space} min={12} max={24} format={n => (n/10).toFixed(1)}
            onChange={space => setSettings({...settings,space})}/>
          <PoiseActionRow label="Notebook" action="Open notes" onPress={() => switchTo('workspace')}/>
        </PoiseSettingsSection>
      </PoiseSettingsPage>;
      case 'controls': return <div className="sample"><PoisePanel>
        <PoiseSectionHeader>New note</PoiseSectionHeader>
        <form onSubmit={e => {e.preventDefault(); if (draft.trim()) add(draft.trim());}}>
          <PoiseField label="Title" value={draft} onChange={e => setDraft(e.currentTarget.value)} maxLength={80} required/>
          <PoiseDisclosure label="Where notes go"><p>Notes stay in this example until you reload.</p></PoiseDisclosure>
          <div className="actions"><PoiseButton onClick={() => switchTo('workspace')}>Cancel</PoiseButton>
            <PoiseButton type="submit" tone="primary" disabled={!draft.trim()}>Create note</PoiseButton></div>
        </form>
      </PoisePanel></div>;
      case 'feedback': return notes.length ? <div className="sample"><PoisePanel>
        <PoiseSectionHeader>{notes[active][0]}</PoiseSectionHeader>
        <p>{notes[active][1]}</p>
        <div className="actions"><PoiseButton onClick={() => setNotice('Note saved in this preview.')}>Save note</PoiseButton>
          <PoiseButton tone="destructive" onClick={() => setConfirmation(true)}>Remove note</PoiseButton></div>
      </PoisePanel></div> : empty;
      case 'empty': return empty;
      case 'help': return <div className="sample"><PoisePanel>
        <PoiseSectionHeader>Field notes</PoiseSectionHeader>
        <p>Open the guide for a first visit or return to it from Settings.</p>
        <div className="actions"><PoiseButton tone="primary" onClick={() => setGuide('firstLaunch')}>First visit</PoiseButton>
          <PoiseButton onClick={how}>How it works</PoiseButton></div>
      </PoisePanel></div>;
      case 'marks': return <ul className="mark-grid">{Object.keys(poise.labels).filter(key => key.includes('.')).map(key =>
        <li key={key}><PoiseMark name={key}/><code>{key}</code></li>)}</ul>;
      case 'workspace': return <PoiseRoomLayout rail={
        <PoiseRail label="Notebook" onSettings={() => switchTo('settings')} onHelp={how}>
          <h2>Field notes</h2>
          {notes.map(([title], i) => <PoiseSidebarRow key={i} label={title} selected={active === i} onPress={() => setActive(i)}/>)}
        </PoiseRail>}>
        {notes.length ? <article>
          <PoiseToolbar label={'Note ' + String(active + 1).padStart(2, '0')}>
            <PoiseMenu label="Note actions" items={[
              {label: 'New note', mark: 'sys.open', onPress: () => switchTo('controls')},
              {label: 'Duplicate note', mark: 'state.pair', onPress: () => {
                setNotes([...notes, [notes[active][0] + ' copy',notes[active][1]]]); setActive(notes.length);
              }},
              {label: 'Remove note', mark: 'nav.close', onPress: () => setConfirmation(true)},
            ]}/>
          </PoiseToolbar>
          <div className="manuscript" style={{maxWidth: settings.width === 'Wide' ? 'none' : '39em'}}>
            <Shore seed={active}/>
            <h2>{notes[active][0]}</h2><p style={{lineHeight:settings.space / 10}}>{notes[active][1]}</p>
          </div>
          <PoiseCornerControl hand={left ? 'left' : 'right'}
            primary={[{mark:'nav.back', label:'Previous note', disabled:active===0, onPress:() => setActive(active-1)},
              {mark:'nav.next', label:'Next note', disabled:active===notes.length-1, onPress:() => setActive(active+1)}]}
            secondary={[{mark:'sys.hint',label:'How it works',onPress:how},
              {mark:'nav.door',label:'Switch hand',onPress:() => setLeft(!left)}]}/>
        </article> : empty}
      </PoiseRoomLayout>;
    }
  };
  return <main className="poise gallery">
    <header className="mast">
      <div className="identity"><PoiseMark name="act.place"/><h1>Poise</h1><span>Component gallery</span></div>
      <small>v{poise.version}</small>
    </header>
    <div className="gallery-body">
      <nav aria-label="Examples" className="contents">
        <h2>Examples</h2>
        {(Object.keys(views) as View[]).map(k =>
          <PoiseSidebarRow key={k} label={views[k][0]} selected={view===k} mark={views[k][1]} onPress={() => switchTo(k)}/>)}
      </nav>
      <section className="stage" aria-label="Live example">
        <div className="stage-head">
          <h2>{views[view][0]}</h2>
          <div role="group" aria-label="Preview size" className="modes">{presets.map(p =>
            <button type="button" key={p} aria-pressed={p===size} onClick={() => setSize(p)}>{p}</button>)}</div>
        </div>
        <div className="preview" data-size={size}>
          {example()}
          {notice && <PoiseNotice message={notice} onDismiss={() => {setNotice(''); setRemoved(null);}}
            onUndo={removed ? restore : undefined}/>}
          <PoiseConfirmation open={confirmation} title={'Remove “' + (notes[active]?.[0] ?? '') + '”?'}
            consequence="This removes the note from this notebook." recovery="You can undo the removal for eight seconds."
            confirmTitle="Remove note" onConfirm={remove} onCancel={() => setConfirmation(false)}/>
          <PoiseFirstRun appName="Field notes" summary="Keep observations together in a notebook."
            steps={['Create a note.', 'Pick a title to read it again.']} presentation={guide} onDismiss={() => setGuide(null)}/>
        </div>
        <footer>{views[view][2]}</footer>
      </section>
    </div>
  </main>;
}
createRoot(document.getElementById('gallery')!).render(<Gallery/>);
