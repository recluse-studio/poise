// Generated from kits/web/react/react.tsx by npm run build:react.
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Children, Fragment, isValidElement, useEffect, useId, useRef, useState, } from 'react';
import { mark, poise, orientation, validateButtonLabel, validateDisclosureLabel, validateConfirmation, validateEmptyState, validateFirstRun, validateHint, validateMenuBudget, validateSettingsBudget, } from './index.js';
const classes = (...values) => values.filter(Boolean).join(' ');
function requireValid(problems) {
    if (problems.length)
        throw new RangeError('Poise • ' + problems.join(' '));
}
/** Only bundled, named drawings enter the markup. The enclosing control supplies the name. */
export function PoiseMark({ name }) {
    return _jsx("span", { className: "poise-mark", "aria-hidden": "true", dangerouslySetInnerHTML: { __html: mark(name, { decorative: true }) } });
}
/** Mount the same two-control opening as the book. Unmounting clears all timers and listeners. */
export function PoiseOrientation({ onRead, still = false }) {
    const ref = useRef(null);
    const latest = useRef({ onRead, still });
    useEffect(() => { latest.current = { onRead, still }; }, [onRead, still]);
    useEffect(() => orientation(ref.current, () => latest.current.onRead, { still: () => latest.current.still }), []);
    return _jsx("section", { ref: ref, className: "poise-orientation" });
}
export function PoiseButton({ tone = 'secondary', type = 'button', className, children, ...props }) {
    const parts = Children.toArray(children);
    const text = parts.filter(child => typeof child === 'string').join(' ');
    if (text || props['aria-label'] != null || (!props['aria-labelledby'] &&
        parts.every(child => isValidElement(child) && child.type === PoiseMark))) {
        requireValid(validateButtonLabel(props['aria-label'] ?? text));
    }
    return _jsx("button", { ...props, type: type, className: classes(className, tone === 'primary' && 'poise-main', tone === 'quiet' && 'poise-bare', tone === 'destructive' && 'poise-destructive'), children: children });
}
export function PoisePanel({ children }) {
    return _jsx("div", { className: "poise-pool poise-panel", children: children });
}
export function PoiseSectionHeader({ children }) {
    return _jsx("h2", { className: "poise-section-header", children: children });
}
export function PoiseField({ label, hint, id, type = 'text', ...props }) {
    const generated = useId();
    const fieldId = id ?? generated;
    if (!label.trim())
        throw new RangeError('Give the field a visible label.');
    requireValid(validateHint(hint));
    return _jsxs("div", { className: "poise-field", children: [_jsx("label", { htmlFor: fieldId, children: label }), _jsx("input", { ...props, type: type, id: fieldId, "aria-describedby": hint ? fieldId + '-hint' : props['aria-describedby'] }), hint && _jsx("span", { className: "poise-settings-hint", id: fieldId + '-hint', children: hint })] });
}
export function PoiseDisclosure({ label, children }) {
    requireValid(validateDisclosureLabel(label));
    return _jsxs("details", { className: "poise-disclosure", children: [_jsx("summary", { children: label }), children] });
}
export function PoiseRoomLayout({ rail, detail, children }) {
    const [open, setOpen] = useState(false);
    const [inspect, setInspect] = useState(false);
    const id = useId();
    return _jsxs("div", { className: "poise-room-frame", onKeyDown: event => {
            if (event.key !== 'Escape' || event.defaultPrevented)
                return;
            const visible = (key) => event.currentTarget.querySelector('[data-switch=' + key + ']');
            const trigger = inspect && visible('detail')?.offsetWidth ? visible('detail') : open && visible('rail');
            if (!trigger || !trigger.offsetWidth)
                return;
            event.stopPropagation();
            if (trigger.dataset.switch === 'rail')
                setOpen(false);
            else
                setInspect(false);
            trigger.focus();
        }, children: [_jsxs("div", { className: "poise-room-switches", children: [rail && _jsx("button", { type: "button", "data-switch": "rail", "aria-expanded": open, "aria-controls": id + '-rail', onClick: () => { setOpen(!open); setInspect(false); }, children: "Navigation" }), detail && _jsx("button", { type: "button", "data-switch": "detail", "aria-expanded": inspect, "aria-controls": id + '-detail', onClick: () => { setInspect(!inspect); setOpen(false); }, children: "Inspector" })] }), _jsxs("div", { className: "poise-room", children: [rail && _jsx("div", { id: id + '-rail', "data-poise-rail": "", "data-open": open, children: rail }), _jsx("div", { className: "poise-room-main", children: children }), detail && _jsx("aside", { id: id + '-detail', "data-poise-detail": "", "data-open": inspect, children: detail })] })] });
}
export function PoiseRail({ label, children, onSettings, onHelp }) {
    return _jsxs("nav", { "aria-label": label, className: "poise-rail", children: [children, _jsxs("div", { className: "poise-rail-footer", children: [_jsx(PoiseSidebarRow, { label: "Settings", onPress: onSettings }), _jsx(PoiseHelpEntry, { onPress: onHelp })] })] });
}
export function PoiseSidebarRow({ label, onPress, selected, mark }) {
    return _jsxs(PoiseButton, { className: "poise-row", "aria-current": selected ? 'page' : undefined, onClick: onPress, children: [mark && _jsx(PoiseMark, { name: mark }), label] });
}
export function PoiseHelpEntry({ onPress }) {
    return _jsx(PoiseButton, { tone: "quiet", className: "poise-help-entry", onClick: onPress, children: "Help" });
}
export function PoiseToolbar({ label, children }) {
    return _jsxs("div", { role: "group", "aria-label": label, className: "poise-toolbar", children: [_jsx("span", { children: label }), _jsx("div", { className: "poise-toolbar-actions", children: children })] });
}
function expand(children) {
    return Children.toArray(children).flatMap(child => {
        if (!isValidElement(child))
            throw new TypeError('Use Poise sections and rows in Settings.');
        return child.type === Fragment ? expand(child.props.children) : [child];
    });
}
export function PoiseSettingsPage({ title = 'Settings', children, onHelp, onReset }) {
    const id = useId();
    const sections = expand(children).map(section => {
        if (section.type !== PoiseSettingsSection)
            throw new TypeError('Use PoiseSettingsSection inside PoiseSettingsPage.');
        const { title, children } = section.props;
        return { title, controls: expand(children).map(row => {
                if (![PoiseSettingsRow, PoiseToggleRow, PoisePickerRow, PoiseSliderRow, PoiseActionRow].some(type => type === row.type)) {
                    throw new TypeError('Place custom settings controls in a PoiseSettingsRow.');
                }
                return row.props;
            }) };
    });
    requireValid(validateSettingsBudget({ sections, hasResetToDefaults: !!onReset }).problems);
    return _jsxs("section", { "aria-labelledby": id, className: "poise-settings-page", children: [_jsx("h1", { id: id, children: title }), children, _jsx(PoiseButton, { tone: "quiet", onClick: onHelp, children: "How it works" }), onReset && _jsx(PoiseResetBar, { onReset: onReset })] });
}
export function PoiseSettingsSection({ title, children }) {
    return _jsxs("fieldset", { className: "poise-settings-section", children: [_jsx("legend", { children: title }), children] });
}
export function PoiseSettingsRow({ label, hint, children }) {
    const id = useId();
    requireValid(validateHint(hint));
    return _jsxs("div", { className: "poise-settings-row", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: id, children: label }), hint && _jsx("p", { className: "poise-settings-hint", id: id + '-hint', children: hint })] }), children({ id, 'aria-describedby': hint ? id + '-hint' : undefined })] });
}
export function PoiseToggleRow({ checked, onChange, ...description }) {
    return _jsx(PoiseSettingsRow, { ...description, children: props => _jsx("input", { type: "checkbox", ...props, checked: checked, onChange: e => onChange(e.currentTarget.checked) }) });
}
export function PoisePickerRow({ value, choices, onChange, ...description }) {
    if (!choices.length || choices.some(c => !c.label.trim()) || !choices.some(c => c.value === value) ||
        new Set(choices.map(c => c.value)).size !== choices.length) {
        throw new RangeError('Use unique, named choices and select an existing option.');
    }
    return _jsx(PoiseSettingsRow, { ...description, children: props => _jsx("select", { ...props, value: value, onChange: e => onChange(e.currentTarget.value), children: choices.map(choice => _jsx("option", { value: choice.value, children: choice.label }, choice.value)) }) });
}
export function PoiseSliderRow({ value, min, max, step, onChange, format, ...description }) {
    if (![min, max, step ?? 1, value].every(Number.isFinite) || min >= max || value < min || value > max || (step ?? 1) <= 0) {
        throw new RangeError('Give the slider a valid range, step and value.');
    }
    const display = format ? format(value) : String(value);
    return _jsx(PoiseSettingsRow, { ...description, children: props => _jsxs("div", { className: "poise-slider", children: [_jsx("input", { ...props, type: "range", min: min, max: max, step: step, value: value, "aria-valuetext": display, onChange: e => onChange(e.currentTarget.valueAsNumber) }), _jsx("span", { "aria-hidden": "true", children: display })] }) });
}
export function PoiseActionRow({ onPress, action, ...description }) {
    return _jsx(PoiseSettingsRow, { ...description, children: props => _jsx(PoiseButton, { ...props, onClick: onPress, children: action }) });
}
export function PoiseResetBar({ onReset }) {
    return _jsx("div", { className: "poise-reset-bar", children: _jsx(PoiseButton, { onClick: onReset, children: "Reset to defaults" }) });
}
export function PoiseMenu({ label, items }) {
    requireValid(validateButtonLabel(label));
    if (!items.length || new Set(items.map(item => item.label)).size !== items.length) {
        throw new RangeError('Give each menu action a distinct label.');
    }
    requireValid(validateMenuBudget({ items: items.map(item => ({ title: item.label })) }).problems);
    const id = useId();
    const trigger = useRef(null);
    const popup = useRef(null);
    const [edge, setEdge] = useState(null);
    const open = edge !== null;
    const enabled = () => Array.from(popup.current?.querySelectorAll('button:enabled') ?? []);
    function close(restore = true) {
        setEdge(null);
        if (restore)
            trigger.current?.focus();
    }
    useEffect(() => {
        if (!open)
            return;
        const position = () => {
            const element = popup.current;
            if (!element || !trigger.current)
                return;
            const anchor = trigger.current.getBoundingClientRect();
            const usableBelow = window.innerHeight - anchor.bottom - 12;
            const above = usableBelow < element.scrollHeight && anchor.top > usableBelow;
            element.style.maxHeight = Math.max(44, above ? anchor.top - 12 : usableBelow) + 'px';
            element.style.top = (above ? Math.max(4, anchor.top - element.offsetHeight - 4) : anchor.bottom + 4) + 'px';
            element.style.left = Math.max(8, Math.min(anchor.left, window.innerWidth - element.offsetWidth - 8)) + 'px';
        };
        position();
        enabled().at(edge === 'last' ? -1 : 0)?.focus();
        function outside(event) {
            if (event.target instanceof Node && !popup.current?.contains(event.target) && !trigger.current?.contains(event.target))
                close(false);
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
    return _jsxs("div", { className: "poise-menu-anchor", children: [_jsx("button", { ref: trigger, type: "button", "aria-haspopup": "menu", "aria-expanded": open, "aria-controls": open ? id : undefined, disabled: !items.some(item => !item.disabled), onClick: () => open ? close() : setEdge('first'), onKeyDown: e => {
                    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        setEdge(e.key === 'ArrowUp' ? 'last' : 'first');
                    }
                }, children: label }), open && _jsx("div", { id: id, role: "menu", className: "poise-menu", ref: popup, "aria-label": label, onKeyDown: e => {
                    const buttons = enabled();
                    const index = buttons.indexOf(document.activeElement);
                    let next;
                    switch (e.key) {
                        case 'Escape':
                            close();
                            break;
                        case 'ArrowDown':
                            next = buttons[(index + 1) % buttons.length];
                            break;
                        case 'ArrowUp':
                            next = buttons.at(index - 1);
                            break;
                        case 'Home':
                            next = buttons[0];
                            break;
                        case 'End':
                            next = buttons.at(-1);
                            break;
                        case 'Tab':
                            close();
                            return;
                        default:
                            if (e.key.length !== 1 || e.key === ' ' || e.metaKey || e.altKey || e.ctrlKey)
                                return;
                            next = buttons.slice(index + 1).concat(buttons.slice(0, index + 1))
                                .find(b => b.textContent?.trim().toLowerCase().startsWith(e.key.toLowerCase()));
                    }
                    e.preventDefault();
                    e.stopPropagation();
                    next?.focus();
                }, children: items.map(item => _jsxs("button", { type: "button", role: "menuitem", tabIndex: -1, disabled: item.disabled, onClick: () => { close(); item.onPress(); }, children: [item.mark && _jsx(PoiseMark, { name: item.mark }), item.label] }, item.label)) })] });
}
/** The native modal makes the rest of the document inert. Keep focus in the page on Tab. */
function Modal({ title, description, children, onDismiss }) {
    const id = useId();
    const ref = useRef(null);
    useEffect(() => {
        const modal = ref.current;
        const previous = document.activeElement;
        modal.showModal();
        modal.querySelector('button')?.focus();
        return () => {
            modal.close();
            if (previous instanceof HTMLElement && previous.isConnected)
                previous.focus();
        };
    }, []);
    return _jsxs("dialog", { ref: ref, className: "poise-confirmation", "aria-labelledby": id, "aria-describedby": id + '-body', onCancel: e => { e.preventDefault(); onDismiss(); }, onKeyDown: e => {
            if (e.key !== 'Tab')
                return;
            const controls = Array.from(e.currentTarget.querySelectorAll('button:enabled'));
            const first = controls[0], last = controls.at(-1);
            if (document.activeElement === (e.shiftKey ? first : last)) {
                e.preventDefault();
                (e.shiftKey ? last : first)?.focus();
            }
        }, children: [_jsx("h2", { id: id, children: title }), _jsx("div", { id: id + '-body', children: description }), _jsx("div", { className: "poise-confirmation-actions", children: children })] });
}
export function PoiseConfirmation(props) {
    if (!props.open)
        return null;
    requireValid(validateConfirmation(props).problems);
    return _jsxs(Modal, { title: props.title, onDismiss: props.onCancel, description: _jsxs(_Fragment, { children: [_jsx("p", { children: props.consequence }), _jsx("p", { children: props.recovery })] }), children: [_jsx(PoiseButton, { onClick: props.onCancel, children: "Cancel" }), _jsx(PoiseButton, { tone: "destructive", onClick: props.onConfirm, children: props.confirmTitle })] });
}
/** One durable dismissal per app. A storage error stays observable to the host. */
export function usePoiseFirstRun(key) {
    if (!key.trim())
        throw new RangeError('Give the app a stable storage key.');
    const [presentation, set] = useState(null);
    const [storageError, setError] = useState(null);
    useEffect(() => {
        try {
            set(localStorage.getItem(key) === 'seen' ? null : 'firstLaunch');
            setError(null);
        }
        catch (error) {
            setError(error);
            set('firstLaunch');
        }
    }, [key]);
    return { presentation, storageError, reopen: () => set('reopened'), onDismiss: () => {
            try {
                localStorage.setItem(key, 'seen');
                setError(null);
            }
            catch (error) {
                setError(error);
            }
            set(null);
        } };
}
export function PoiseFirstRun(props) {
    if (!props.presentation)
        return null;
    requireValid(validateFirstRun(props).problems);
    return _jsx(Modal, { title: props.appName, onDismiss: props.onDismiss, description: _jsxs(_Fragment, { children: [_jsx("p", { children: props.summary }), _jsx("ol", { children: props.steps.map(step => _jsx("li", { children: step }, step)) })] }), children: _jsx(PoiseButton, { tone: "primary", onClick: props.onDismiss, children: props.presentation === 'firstLaunch' ? props.enterTitle ?? 'Start' : 'Done' }) });
}
export function PoiseEmptyState({ title, message, action }) {
    requireValid(validateEmptyState({ title, message, actionTitle: action?.label }).problems);
    return _jsxs("div", { className: "poise-empty-state", children: [_jsx("h2", { children: title }), _jsx("p", { children: message }), action && _jsx(PoiseButton, { tone: "primary", onClick: action.onPress, children: action.label })] });
}
export function PoiseNotice({ message, onDismiss, onUndo }) {
    requireValid(validateHint(message));
    const [focused, setFocused] = useState(false);
    const [hovering, setHovering] = useState(false);
    const dismiss = useRef(onDismiss);
    const remaining = useRef(poise.time.undo);
    useEffect(() => { remaining.current = poise.time.undo; }, [message]);
    useEffect(() => { dismiss.current = onDismiss; }, [onDismiss]);
    useEffect(() => {
        if (focused || hovering || !onUndo)
            return;
        const started = performance.now();
        const timer = window.setTimeout(() => dismiss.current(), remaining.current);
        return () => {
            window.clearTimeout(timer);
            remaining.current = Math.max(0, remaining.current - (performance.now() - started));
        };
    }, [message, focused, hovering, !!onUndo]);
    return _jsxs("div", { className: "poise-notice", onFocus: () => setFocused(true), onBlur: () => setFocused(false), onMouseEnter: () => setHovering(true), onMouseLeave: () => setHovering(false), children: [_jsx("span", { role: "status", children: message }), onUndo && _jsx(PoiseButton, { onClick: () => { onUndo(); onDismiss(); }, children: "Undo" }), _jsx(PoiseButton, { tone: "quiet", onClick: onDismiss, children: "Dismiss" })] });
}
export function PoiseCornerControl({ primary, secondary, hand = 'right' }) {
    if (!primary.length || primary.length > 4 || !secondary.length || secondary.length > 5)
        throw new RangeError('Use one to four primary actions and one to five secondary actions.');
    const [open, setOpen] = useState(false);
    const id = useId();
    const toggle = useRef(null);
    const group = useRef(null);
    const options = useRef(null);
    const start = useRef(null);
    useEffect(() => {
        if (!open)
            return;
        const outside = (event) => {
            if (event.target instanceof Node && !group.current?.contains(event.target))
                setOpen(false);
        };
        options.current?.querySelector('button:enabled')?.focus({ preventScroll: true });
        document.addEventListener('pointerdown', outside, true);
        document.addEventListener('focusin', outside);
        return () => {
            document.removeEventListener('pointerdown', outside, true);
            document.removeEventListener('focusin', outside);
        };
    }, [open]);
    const flick = useRef(false);
    const buttons = (items) => items.map(item => _jsx(PoiseButton, { className: "poise-glyph", "aria-label": item.label, disabled: item.disabled, onClick: () => { if (open) {
            setOpen(false);
            toggle.current?.focus();
        } item.onPress(); }, children: _jsx(PoiseMark, { name: item.mark }) }, item.label));
    return _jsxs("div", { ref: group, className: "poise-corner", role: "group", "aria-label": "Workspace actions", "data-hand": hand, onKeyDown: e => { if (e.key === 'Escape' && open) {
            e.stopPropagation();
            setOpen(false);
            toggle.current?.focus();
        } }, onPointerCancel: () => { start.current = null; }, onPointerDown: e => {
            if (!e.isPrimary || e.button !== 0)
                return;
            flick.current = false;
            // Capture on the button so a short tap still goes to its original target.
            e.target.closest('button')?.setPointerCapture(e.pointerId);
            start.current = { x: e.clientX, y: e.clientY, time: e.timeStamp, pointer: e.pointerId };
        }, onPointerUp: e => {
            const p = start.current;
            if (!p || p.pointer !== e.pointerId)
                return;
            start.current = null;
            const dy = e.clientY - p.y, dx = e.clientX - p.x, elapsed = e.timeStamp - p.time;
            const distance = Math.hypot(dx, dy);
            flick.current = distance >= 36;
            if (flick.current && Math.abs(dx) <= Math.abs(dy) * Math.tan(35 * Math.PI / 180) &&
                ((elapsed >= 0 && elapsed <= 220) || Math.abs(dy) >= 64)) {
                setOpen(dy < 0);
                if (dy > 0)
                    toggle.current?.focus();
            }
        }, onClickCapture: e => { if (flick.current && e.detail) {
            e.preventDefault();
            e.stopPropagation();
            flick.current = false;
        } }, children: [_jsx("div", { ref: options, id: id, hidden: !open, children: buttons(secondary) }), _jsxs("div", { children: [buttons(primary), !!secondary.length && _jsx("button", { type: "button", ref: toggle, className: "poise-glyph", "aria-expanded": open, "aria-controls": id, "aria-label": open ? 'Close actions' : 'Show actions', onClick: () => setOpen(!open), children: _jsx(PoiseMark, { name: open ? 'nav.close' : 'nav.levels' }) })] })] });
}
