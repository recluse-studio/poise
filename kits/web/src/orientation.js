/* The reader inlines this module and uses the same scene as consumers. */
export function hintLevel(spec, elapsed, misses = 0, chosen = false, firstShownAt = null) {
  if (!chosen) return 0;
  const {firstHint, nextHint, misses: threshold} = spec.lesson;
  if (firstShownAt !== null) {
    return Math.min(3, 1 + Math.floor(Math.max(0, elapsed - firstShownAt) / nextHint));
  }
  if (elapsed < firstHint) return misses >= threshold ? 1 : 0;
  return Math.min(3, 1 + Math.floor((elapsed - firstHint) / nextHint));
}

export function markSVG(spec, name, {off = false, decorative = false} = {}) {
  const vector = spec.art[name + (off ? '-off' : '')];
  if (!vector || !Object.hasOwn(spec.labels, name)) throw new RangeError('Unknown Poise mark ' + name);
  const label = (spec.labels[name] + (off ? ', ' + spec.access.off : ''))
    .replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  const a11y = decorative ? 'aria-hidden="true"' : 'role="img" aria-label="' + label + '"';
  return '<svg viewBox="0 0 24 24" width="24" height="24" ' + a11y + '>' + vector + '</svg>';
}

// Use a real button throughout. Changing its contents keeps the keyboard and
// assistive focus on the action the person just performed.
export function mountOpening(root, spec, read, options = {}) {
  const {opening, time, access, lesson} = spec;
  const button = root.querySelector('[data-poise-tile]');
  const index = root.querySelector('[data-poise-index]');
  const hint = root.querySelector('[data-poise-hint]');
  const status = root.querySelector('[role="status"]');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => media.matches || !!options.still?.();
  const draw = id => markSVG(spec, id, {decorative: true});
  let position = 0, closed = false, phaseTimer, hintTimer, readTimer;
  let lastAction = performance.now(), suspendedAt = 0;
  const current = () => opening[position];
  const events = new AbortController();
  const listen = (el, type, fn) => el.addEventListener(type, fn, {signal: events.signal});

  function stop() {
    closed = true;
    events.abort();
    clearTimeout(hintTimer);
    clearTimeout(phaseTimer);
    clearTimeout(readTimer);
  }
  function finish() {
    if (closed) return;
    stop();
    read();
  }
  function cue() {
    clearTimeout(hintTimer);
    const step = current();
    const elapsed = performance.now() - lastAction;
    const chosen = step.id === 'preview' || step.id === 'committed';
    const level = hintLevel(spec, elapsed, 0, chosen);
    if (document.hidden || closed) return;
    if (String(level) !== root.dataset.hint) {
      root.dataset.hint = String(level);
      const end = step.effect || opening.find(s => s.id === step.next)?.effect || 'act.place';
      const after = step.id === 'committed' ? opening[1].mark : end;
      hint.innerHTML = level < 2 ? '' :
        (level === 3 ? draw(step.mark) + draw('state.flow') : '') + draw(after);
      if (level) status.textContent = access.hints[level];
    }
    if (chosen && level < 3) {
      hintTimer = setTimeout(cue, Math.max(1, lesson.firstHint + level * lesson.nextHint - elapsed));
    }
  }
  function preference() {
    root.dataset.still = String(still() || document.hidden);
    if (still()) {
      clearTimeout(phaseTimer);
      root.dataset.phase = 'rest';
    }
  }
  function render() {
    const step = current();
    root.dataset.step = step.id;
    button.setAttribute('aria-label', step.label);
    button.innerHTML = (step.effect ? draw(step.effect) : '') + draw(step.mark);
    if (position) status.textContent = step.result;
    cue();
  }
  function advance() {
    if (closed) return;
    if (current().id === 'recovered') return finish();
    position += 1;
    lastAction = performance.now();
    clearTimeout(phaseTimer);
    render();
    if (!still()) {
      root.dataset.phase = 'answer';
      phaseTimer = setTimeout(() => {
        root.dataset.phase = 'settle';
        phaseTimer = setTimeout(() => { root.dataset.phase = 'rest'; }, time.settle);
      }, time.answer);
    }
    if (current().id === 'recovered') {
      readTimer = setTimeout(finish, spec.motion.recoveryHold);
    }
  }
  function visibility() {
    preference();
    if (document.hidden) {
      suspendedAt = performance.now();
      clearTimeout(hintTimer);
      clearTimeout(readTimer);
    } else {
      lastAction += performance.now() - suspendedAt;
      if (current().id === 'recovered') readTimer = setTimeout(finish, spec.motion.recoveryHold);
      cue();
    }
  }
  index.setAttribute('aria-label', access.skip);
  index.innerHTML = draw('index');
  root.setAttribute('aria-label', access.landmark);
  root.dataset.phase = 'rest';
  root.dataset.hint = '0';
  status.textContent = '';
  hint.replaceChildren();
  preference();
  render();
  listen(button, 'click', advance);
  listen(index, 'click', event => { event.preventDefault(); finish(); });
  listen(index, 'keydown', event => {
    if (event.key === ' ' && !event.repeat) { event.preventDefault(); finish(); }
  });
  listen(media, 'change', preference);
  listen(document, 'visibilitychange', visibility);
  listen(document, 'bookpref', preference);
  // macOS can skip buttons when tabbing. Give the two stops an explicit
  // order here. Let Tab at either outside edge leave for browser chrome.
  listen(document, 'keydown', e => {
    if (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Tab') {
      const from = document.activeElement;
      const entry = from === document.body || from === root;
      const to = e.shiftKey ? (entry ? index : from === index ? button : null)
                            : (entry ? button : from === button ? index : null);
      if (to) { e.preventDefault(); to.focus({preventScroll:true}); }
    }
    if (e.key === 'Escape') { e.preventDefault(); finish(); }
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
  });
  return stop;
}
