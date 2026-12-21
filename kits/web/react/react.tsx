import {
  Children, Fragment, isValidElement, useEffect, useId, useRef, useState,
  type ComponentPropsWithoutRef, type ReactNode,
} from 'react';
import {
  mark, poise, orientation, validateButtonLabel, validateDisclosureLabel, validateConfirmation,
  validateEmptyState, validateFirstRun, validateHint, validateMenuBudget, validateSettingsBudget,
} from '../src/index.js';

import type {PoiseMarkName} from '../src/marks.js';
export type {PoiseMarkName} from '../src/marks.js';

type ChildrenProps = {children: ReactNode};
type Command = {label: string; onPress: () => void};
type Description = {label: string; hint?: string};
type Action = Command & {mark: PoiseMarkName; disabled?: boolean};
const classes = (...values: (string | false | undefined)[]) => values.filter(Boolean).join(' ');

function requireValid(problems: string[]) {
  if (problems.length) throw new RangeError('Poise • ' + problems.join(' '));
}

/** Only bundled, named drawings enter the markup. The enclosing control supplies the name. */
export function PoiseMark({name}: {name: PoiseMarkName}) {
  return <span className="poise-mark" aria-hidden="true" dangerouslySetInnerHTML={{__html: mark(name, {decorative: true})}}/>;
}

/** Mount the same two-control opening as the book. Unmounting clears all timers and listeners. */
export function PoiseOrientation({onRead, still = false}: {onRead: () => void; still?: boolean}) {
  const ref = useRef<HTMLElement>(null);
  const latest = useRef({onRead, still});
  useEffect(() => {latest.current = {onRead, still};}, [onRead, still]);
  useEffect(() => orientation(ref.current!, () => latest.current.onRead, {still: () => latest.current.still}), []);
  return <section ref={ref} className="poise-orientation"/>;
}

export function PoiseButton({tone = 'secondary', type = 'button', className, children, ...props}:
  ComponentPropsWithoutRef<'button'> & {tone?: 'primary' | 'secondary' | 'quiet' | 'destructive'}) {
  const parts = Children.toArray(children);
  const text = parts.filter(child => typeof child === 'string').join(' ');
  if (text || props['aria-label'] != null || (!props['aria-labelledby'] &&
      parts.every(child => isValidElement(child) && child.type === PoiseMark))) {
    requireValid(validateButtonLabel(props['aria-label'] ?? text));
  }
  return <button {...props} type={type} className={classes(className, tone === 'primary' && 'poise-main',
    tone === 'quiet' && 'poise-bare', tone === 'destructive' && 'poise-destructive')}>{children}</button>;
}

export function PoisePanel({children}: ChildrenProps) {
  return <div className="poise-pool poise-panel">{children}</div>;
}
export function PoiseSectionHeader({children}: ChildrenProps) {
  return <h2 className="poise-section-header">{children}</h2>;
}
export function PoiseField({label, hint, id, type = 'text', ...props}:
  Description & Omit<ComponentPropsWithoutRef<'input'>, 'children'>) {
  const generated = useId();
  const fieldId = id ?? generated;
  if (!label.trim()) throw new RangeError('Give the field a visible label.');
  requireValid(validateHint(hint));
  return <div className="poise-field"><label htmlFor={fieldId}>{label}</label>
    <input {...props} type={type} id={fieldId} aria-describedby={hint ? fieldId + '-hint' : props['aria-describedby']}/>
    {hint && <span className="poise-settings-hint" id={fieldId + '-hint'}>{hint}</span>}
  </div>;
}
export function PoiseDisclosure({label, children}: ChildrenProps & {label: string}) {
  requireValid(validateDisclosureLabel(label));
  return <details className="poise-disclosure"><summary>{label}</summary>{children}</details>;
}

export function PoiseRoomLayout({rail, detail, children}: ChildrenProps & {rail?: ReactNode; detail?: ReactNode}) {
  const [open, setOpen] = useState(false);
  const [inspect, setInspect] = useState(false);
  const id = useId();
  return <div className="poise-room-frame" onKeyDown={event => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    const visible = (key: string) => event.currentTarget.querySelector<HTMLButtonElement>('[data-switch=' + key + ']');
    const trigger = inspect && visible('detail')?.offsetWidth ? visible('detail') : open && visible('rail');
    if (!trigger || !trigger.offsetWidth) return;
    event.stopPropagation();
    if (trigger.dataset.switch === 'rail') setOpen(false); else setInspect(false);
    trigger.focus();
  }}>
    <div className="poise-room-switches">
      {rail && <button type="button" data-switch="rail" aria-expanded={open} aria-controls={id + '-rail'}
        onClick={() => {setOpen(!open); setInspect(false);}}>Navigation</button>}
      {detail && <button type="button" data-switch="detail" aria-expanded={inspect} aria-controls={id + '-detail'}
        onClick={() => {setInspect(!inspect); setOpen(false);}}>Inspector</button>}
    </div>
    <div className="poise-room">
      {rail && <div id={id + '-rail'} data-poise-rail="" data-open={open}>{rail}</div>}
      <div className="poise-room-main">{children}</div>
      {detail && <aside id={id + '-detail'} data-poise-detail="" data-open={inspect}>{detail}</aside>}
    </div>
  </div>;
}
export function PoiseRail({label, children, onSettings, onHelp}: ChildrenProps & {
  label: string; onSettings: () => void; onHelp: () => void;
}) {
  return <nav aria-label={label} className="poise-rail">{children}<div className="poise-rail-footer">
    <PoiseSidebarRow label="Settings" onPress={onSettings}/>
    <PoiseHelpEntry onPress={onHelp}/>
  </div></nav>;
}
export function PoiseSidebarRow({label, onPress, selected, mark}: Command & {selected?: boolean; mark?: PoiseMarkName}) {
  return <PoiseButton className="poise-row" aria-current={selected ? 'page' : undefined} onClick={onPress}>
    {mark && <PoiseMark name={mark}/>}{label}</PoiseButton>;
}
export function PoiseHelpEntry({onPress}: Pick<Command, 'onPress'>) {
  return <PoiseButton tone="quiet" className="poise-help-entry" onClick={onPress}>Help</PoiseButton>;
}
export function PoiseToolbar({label, children}: ChildrenProps & {label: string}) {
  return <div role="group" aria-label={label} className="poise-toolbar"><span>{label}</span>
    <div className="poise-toolbar-actions">{children}</div></div>;
}

function expand(children: ReactNode): React.ReactElement[] {
  return Children.toArray(children).flatMap(child => {
    if (!isValidElement<ChildrenProps>(child)) throw new TypeError('Use Poise sections and rows in Settings.');
    return child.type === Fragment ? expand(child.props.children) : [child];
  });
}
export function PoiseSettingsPage({title = 'Settings', children, onHelp, onReset}: ChildrenProps & {
  title?: string; onHelp: () => void; onReset?: () => void;
}) {
  const id = useId();
  const sections = expand(children).map(section => {
    if (section.type !== PoiseSettingsSection) throw new TypeError('Use PoiseSettingsSection inside PoiseSettingsPage.');
    const {title, children} = section.props as ChildrenProps & {title: string};
    return {title, controls: expand(children).map(row => {
      if (![PoiseSettingsRow, PoiseToggleRow, PoisePickerRow, PoiseSliderRow, PoiseActionRow].some(type => type === row.type)) {
        throw new TypeError('Place custom settings controls in a PoiseSettingsRow.');
      }
      return row.props as Description;
    })};
  });
  requireValid(validateSettingsBudget({sections, hasResetToDefaults: !!onReset}).problems);
  return <section aria-labelledby={id} className="poise-settings-page">
    <h1 id={id}>{title}</h1>{children}
    <PoiseButton tone="quiet" onClick={onHelp}>How it works</PoiseButton>
    {onReset && <PoiseResetBar onReset={onReset}/>}
  </section>;
}
export function PoiseSettingsSection({title, children}: ChildrenProps & {title: string}) {
  return <fieldset className="poise-settings-section"><legend>{title}</legend>{children}</fieldset>;
}
export function PoiseSettingsRow({label, hint, children}: Description & {
  children: (props: {id: string; 'aria-describedby'?: string}) => ReactNode;
}) {
  const id = useId();
  requireValid(validateHint(hint));
  return <div className="poise-settings-row">
    <div><label htmlFor={id}>{label}</label>{hint && <p className="poise-settings-hint" id={id + '-hint'}>{hint}</p>}</div>
    {children({id, 'aria-describedby': hint ? id + '-hint' : undefined})}
  </div>;
}
export function PoiseToggleRow({checked, onChange, ...description}: Description & {checked: boolean; onChange: (v: boolean) => void}) {
  return <PoiseSettingsRow {...description}>{props =>
    <input type="checkbox" {...props} checked={checked} onChange={e => onChange(e.currentTarget.checked)}/>}
  </PoiseSettingsRow>;
}
export function PoisePickerRow({value, choices, onChange, ...description}: Description & {
  value: string; choices: readonly {label: string; value: string}[]; onChange: (v: string) => void;
}) {
  if (!choices.length || choices.some(c => !c.label.trim()) || !choices.some(c => c.value === value) ||
      new Set(choices.map(c => c.value)).size !== choices.length) {
    throw new RangeError('Use unique, named choices and select an existing option.');
  }
  return <PoiseSettingsRow {...description}>{props =>
    <select {...props} value={value} onChange={e => onChange(e.currentTarget.value)}>
      {choices.map(choice => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
    </select>}</PoiseSettingsRow>;
}
export function PoiseSliderRow({value, min, max, step, onChange, format, ...description}: Description & {
  value: number; min: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string;
}) {
  if (![min,max,step ?? 1,value].every(Number.isFinite) || min >= max || value < min || value > max || (step ?? 1) <= 0) {
    throw new RangeError('Give the slider a valid range, step and value.');
  }
  const display = format ? format(value) : String(value);
  return <PoiseSettingsRow {...description}>{props => <div className="poise-slider">
    <input {...props} type="range" min={min} max={max} step={step} value={value} aria-valuetext={display}
      onChange={e => onChange(e.currentTarget.valueAsNumber)}/><span aria-hidden="true">{display}</span>
  </div>}</PoiseSettingsRow>;
}
export function PoiseActionRow({onPress, action, ...description}: Command & Description & {action: string}) {
  return <PoiseSettingsRow {...description}>{props =>
    <PoiseButton {...props} onClick={onPress}>{action}</PoiseButton>}</PoiseSettingsRow>;
}
export function PoiseResetBar({onReset}: {onReset: () => void}) {
  return <div className="poise-reset-bar"><PoiseButton onClick={onReset}>Reset to defaults</PoiseButton></div>;
}

export type PoiseMenuItem = Command & {disabled?: boolean; mark?: PoiseMarkName};
export function PoiseMenu({label, items}: {label: string; items: readonly PoiseMenuItem[]}) {
  requireValid(validateButtonLabel(label));
  if (!items.length || new Set(items.map(item => item.label)).size !== items.length) {
    throw new RangeError('Give each menu action a distinct label.');
  }
  requireValid(validateMenuBudget({items: items.map(item => ({title: item.label}))}).problems);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState<'first' | 'last' | null>(null);
  const open = edge !== null;
  const enabled = () => Array.from(popup.current?.querySelectorAll<HTMLButtonElement>('button:enabled') ?? []);
  function close(restore = true) {
    setEdge(null);
    if (restore) trigger.current?.focus();
  }
  useEffect(() => {
    if (!open) return;
    const position = () => {
      const element = popup.current;
      if (!element || !trigger.current) return;
      const anchor = trigger.current.getBoundingClientRect();
      const usableBelow = window.innerHeight - anchor.bottom - 12;
      const above = usableBelow < element.scrollHeight && anchor.top > usableBelow;
      element.style.maxHeight = Math.max(44, above ? anchor.top - 12 : usableBelow) + 'px';
      element.style.top = (above ? Math.max(4, anchor.top - element.offsetHeight - 4) : anchor.bottom + 4) + 'px';
      element.style.left = Math.max(8, Math.min(anchor.left, window.innerWidth - element.offsetWidth - 8)) + 'px';
    };
    position();
    enabled().at(edge === 'last' ? -1 : 0)?.focus();
    function outside(event: Event) {
      if (event.target instanceof Node && !popup.current?.contains(event.target) && !trigger.current?.contains(event.target)) close(false);
    }
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside);
    };
  }, [edge, open]);
  return <div className="poise-menu-anchor">
    <button ref={trigger} type="button" aria-haspopup="menu" aria-expanded={open}
      aria-controls={open ? id : undefined} disabled={!items.some(item => !item.disabled)}
      onClick={() => open ? close() : setEdge('first')}
      onKeyDown={e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          setEdge(e.key === 'ArrowUp' ? 'last' : 'first');
        }
      }}>{label}</button>
    {open && <div id={id} role="menu" className="poise-menu" ref={popup} aria-label={label}
      onKeyDown={e => {
        const buttons = enabled();
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        let next;
        switch (e.key) {
          case 'Escape': close(); break;
          case 'ArrowDown': next = buttons[(index + 1) % buttons.length]; break;
          case 'ArrowUp': next = buttons.at(index - 1); break;
          case 'Home': next = buttons[0]; break;
          case 'End': next = buttons.at(-1); break;
          case 'Tab': close(); return;
          default:
            if (e.key.length !== 1 || e.key === ' ' || e.metaKey || e.altKey || e.ctrlKey) return;
            next = buttons.slice(index + 1).concat(buttons.slice(0, index + 1))
              .find(b => b.textContent?.trim().toLowerCase().startsWith(e.key.toLowerCase()));
        }
        e.preventDefault();
        e.stopPropagation();
        next?.focus();
      }}>
      {items.map(item => <button type="button" role="menuitem" key={item.label} tabIndex={-1}
        disabled={item.disabled} onClick={() => { close(); item.onPress(); }}>
        {item.mark && <PoiseMark name={item.mark}/>}{item.label}</button>)}
    </div>}
  </div>;
}

/** The native modal makes the rest of the document inert. Keep focus in the page on Tab. */
function Modal({title, description, children, onDismiss}: ChildrenProps & {
  title: string; description: ReactNode; onDismiss: () => void;
}) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const modal = ref.current!;
    const previous = document.activeElement;
    modal.showModal();
    modal.querySelector('button')?.focus();
    return () => {
      modal.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);
  return <dialog ref={ref} className="poise-confirmation" aria-labelledby={id} aria-describedby={id + '-body'}
    onCancel={e => {e.preventDefault(); onDismiss();}}
    onKeyDown={e => {
      if (e.key !== 'Tab') return;
      const controls = Array.from(e.currentTarget.querySelectorAll('button:enabled')) as HTMLButtonElement[];
      const first = controls[0], last = controls.at(-1);
      if (document.activeElement === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    }}>
    <h2 id={id}>{title}</h2><div id={id + '-body'}>{description}</div>
    <div className="poise-confirmation-actions">{children}</div>
  </dialog>;
}
export function PoiseConfirmation(props: {
  open: boolean; title: string; consequence: string; recovery: string; confirmTitle: string;
  onConfirm: () => void; onCancel: () => void;
}) {
  if (!props.open) return null;
  requireValid(validateConfirmation(props).problems);
  return <Modal title={props.title} onDismiss={props.onCancel}
    description={<><p>{props.consequence}</p><p>{props.recovery}</p></>}>
    <PoiseButton onClick={props.onCancel}>Cancel</PoiseButton>
    <PoiseButton tone="destructive" onClick={props.onConfirm}>{props.confirmTitle}</PoiseButton>
  </Modal>;
}
type Presentation = 'firstLaunch' | 'reopened' | null;

/** One durable dismissal per app. A storage error stays observable to the host. */
export function usePoiseFirstRun(key: string) {
  if (!key.trim()) throw new RangeError('Give the app a stable storage key.');
  const [presentation, set] = useState<Presentation>(null);
  const [storageError, setError] = useState<unknown>(null);
  useEffect(() => {
    try {set(localStorage.getItem(key) === 'seen' ? null : 'firstLaunch'); setError(null);}
    catch (error) {setError(error); set('firstLaunch');}
  }, [key]);
  return {presentation, storageError, reopen: () => set('reopened'), onDismiss: () => {
    try {localStorage.setItem(key, 'seen'); setError(null);} catch (error) {setError(error);}
    set(null);
  }};
}

export function PoiseFirstRun(props: {
  appName: string; summary: string; steps: string[]; enterTitle?: string;
  presentation: Presentation; onDismiss: () => void;
}) {
  if (!props.presentation) return null;
  requireValid(validateFirstRun(props).problems);
  return <Modal title={props.appName} onDismiss={props.onDismiss}
    description={<><p>{props.summary}</p><ol>{props.steps.map(step => <li key={step}>{step}</li>)}</ol></>}>
    <PoiseButton tone="primary" onClick={props.onDismiss}>
      {props.presentation === 'firstLaunch' ? props.enterTitle ?? 'Start' : 'Done'}
    </PoiseButton>
  </Modal>;
}
export function PoiseEmptyState({title, message, action}: {title: string; message: string; action?: Command}) {
  requireValid(validateEmptyState({title, message, actionTitle: action?.label}).problems);
  return <div className="poise-empty-state">
    <h2>{title}</h2><p>{message}</p>
    {action && <PoiseButton tone="primary" onClick={action.onPress}>{action.label}</PoiseButton>}
  </div>;
}
export function PoiseNotice({message, onDismiss, onUndo}: {message: string; onDismiss: () => void; onUndo?: () => void}) {
  requireValid(validateHint(message));
  const [focused, setFocused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const dismiss = useRef(onDismiss);
  const remaining = useRef<number>(poise.time.undo);
  useEffect(() => {remaining.current = poise.time.undo;}, [message]);
  useEffect(() => {dismiss.current = onDismiss;}, [onDismiss]);
  useEffect(() => {
    if (focused || hovering || !onUndo) return;
    const started = performance.now();
    const timer = window.setTimeout(() => dismiss.current(), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (performance.now() - started));
    };
  }, [message, focused, hovering, !!onUndo]);
  return <div className="poise-notice" onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
    <span role="status">{message}</span>
    {onUndo && <PoiseButton onClick={() => {onUndo(); onDismiss();}}>Undo</PoiseButton>}
    <PoiseButton tone="quiet" onClick={onDismiss}>Dismiss</PoiseButton>
  </div>;
}

export function PoiseCornerControl({primary, secondary, hand = 'right'}: {
  primary: readonly Action[]; secondary: readonly Action[]; hand?: 'left' | 'right';
}) {
  if (!primary.length || primary.length > 4 || !secondary.length || secondary.length > 5) throw new RangeError('Use one to four primary actions and one to five secondary actions.');
  const [open, setOpen] = useState(false);
  const id = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const options = useRef<HTMLDivElement>(null);
  const start = useRef<{x: number; y: number; time: number; pointer: number} | null>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (event.target instanceof Node && !group.current?.contains(event.target)) setOpen(false);
    };
    options.current?.querySelector<HTMLButtonElement>('button:enabled')?.focus({preventScroll: true});
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);
  const flick = useRef(false);
  const buttons = (items: readonly Action[]) => items.map(item =>
    <PoiseButton className="poise-glyph" key={item.label} aria-label={item.label} disabled={item.disabled}
      onClick={() => {if (open) {setOpen(false); toggle.current?.focus();} item.onPress();}}><PoiseMark name={item.mark}/></PoiseButton>);
  return <div ref={group} className="poise-corner" role="group" aria-label="Workspace actions" data-hand={hand}
    onKeyDown={e => {if (e.key === 'Escape' && open) {e.stopPropagation(); setOpen(false); toggle.current?.focus();}}}
    onPointerCancel={() => {start.current = null;}}
    onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0) return;
      flick.current = false;
      // Capture on the button so a short tap still goes to its original target.
      (e.target as Element).closest('button')?.setPointerCapture(e.pointerId);
      start.current = {x: e.clientX, y: e.clientY, time: e.timeStamp, pointer: e.pointerId};
    }}
    onPointerUp={e => {
      const p = start.current;
      if (!p || p.pointer !== e.pointerId) return;
      start.current = null;
      const dy = e.clientY - p.y, dx = e.clientX - p.x, elapsed = e.timeStamp - p.time;
      const distance = Math.hypot(dx, dy);
      flick.current = distance >= 36;
      if (flick.current && Math.abs(dx) <= Math.abs(dy) * Math.tan(35 * Math.PI / 180) &&
          ((elapsed >= 0 && elapsed <= 220) || Math.abs(dy) >= 64)) {
        setOpen(dy < 0);
        if (dy > 0) toggle.current?.focus();
      }
    }}
    onClickCapture={e => {if (flick.current && e.detail) {e.preventDefault(); e.stopPropagation(); flick.current = false;}}}>
    <div ref={options} id={id} hidden={!open}>{buttons(secondary)}</div>
    <div>{buttons(primary)}
      {!!secondary.length && <button type="button" ref={toggle} className="poise-glyph"
        aria-expanded={open} aria-controls={id} aria-label={open ? 'Close actions' : 'Show actions'}
        onClick={() => setOpen(!open)}><PoiseMark name={open ? 'nav.close' : 'nav.levels'}/></button>}
    </div>
  </div>;
}
