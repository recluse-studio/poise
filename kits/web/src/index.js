import {poise} from './values.js';
import {hintLevel, markSVG, mountOpening} from './orientation.js';
import {PoiseAttention} from './attention.js';
export {Poise as environment} from './environment.js';
export {poise, PoiseAttention};

export const mark = (id, options) => markSVG(poise, id, options);
export const lessonHint = (elapsed, misses, chosen, firstShownAt) => hintLevel(poise, elapsed, misses, chosen, firstShownAt);
export const attention = mode => PoiseAttention.create(poise, mode);
export const revisions = initial => PoiseAttention.revisions(initial);

export function orientation(root, onRead, options = {}) {
  if (typeof onRead !== 'function') throw new TypeError('Supply the reading destination');
  root.setAttribute('data-poise-wordless', '');
  root.innerHTML = '<button type="button" data-poise-tile></button>' +
    '<button type="button" data-poise-index></button>' +
    '<div data-poise-hint aria-hidden="true"></div>' +
    '<span role="status" aria-live="polite" aria-atomic="true"></span>';
  return mountOpening(root, poise, onRead, options);
}

// Each phase starts from the object's current brightness. Preserve the final
// state, including for people who prefer no motion.
export function brightness(element, state, {phase = 'answer', still = false} = {}) {
  if (!['disabled','quiet','rest','active'].includes(state)) throw new RangeError('Unknown brightness');
  if (!['answer','settle'].includes(phase)) throw new RangeError('Unknown phase');
  const reduced = still || element.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element.style.transition = reduced ? 'none' : 'opacity var(--poise-' + phase + ') var(--poise-' + phase + 'Curve)';
  element.style.opacity = String(poise.luminance[state]);
  element.dataset.state = state;
  return poise.access.states[state];
}

// Call with the policy snapshot for this entire workspace, including on
// visibility, input, mute and reduced-motion changes.
export function waiting(owners, snapshot) {
  for (const [key, element] of owners) {
    element.dataset.breathe = String(snapshot.breath === key);
  }
}
