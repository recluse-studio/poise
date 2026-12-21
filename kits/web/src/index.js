import {poise} from './values.js';
import {hintLevel, markSVG, mountOpening} from './orientation.js';
import {PoiseAttention} from './attention.js';
export {Poise as environment} from './environment.js';
export {poise, PoiseAttention};
export {
  POISE_LIMITS,
  validateButtonLabel,
  validateDisclosureLabel,
  validateHint,
  validateSettingsBudget,
  validateMenuBudget,
  validateConfirmation,
  validateEmptyState,
  validateFirstRun,
} from './primitives.js';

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

// A session retains the first cue time when misses trigger it ahead of the clock.
export function lessonSession() {
  let chosen = false, elapsed = 0, misses = 0, wins = 0, firstShownAt = null;
  const retired = () => wins >= poise.lesson.mastery;
  const level = () => lessonHint(elapsed, misses, chosen && !retired(), firstShownAt);
  function reset() {
    elapsed = misses = 0;
    firstShownAt = null;
  }
  return {
    choose() { reset(); chosen = true; },
    advance(ms) {
      if (!Number.isFinite(ms) || ms < 0) throw new RangeError('Invalid lesson interval');
      if (chosen && !retired()) elapsed += ms;
    },
    miss(relevant = true) {
      if (!chosen || retired() || !relevant || level()) return;
      if (++misses === poise.lesson.misses) firstShownAt = elapsed;
    },
    success(aided = false) {
      if (chosen && !aided && !level()) wins++;
      reset();
    },
    act: reset,
    level,
    retired
  };
}
