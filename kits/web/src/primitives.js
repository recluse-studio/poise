/* Poise · Self-validating UI/UX contracts matching PoiseKit SwiftUI primitives. */

const GENERIC_BUTTONS = new Set([
  'ok', 'okay', 'yes', 'no', 'submit', 'continue', 'confirm', 'click here', 'got it',
]);
const VAGUE_DISCLOSURES = new Set([
  'more', 'more info', 'more information', 'advanced', 'options', 'details', 'misc', 'miscellaneous', 'other',
]);
const JARGON_TERMS = [
  'telemetry', 'serialization', 'deserialization', 'daemon', 'webhook', 'json', 'regex',
  'stdin', 'stdout', 'debounce', 'throttle', 'cache invalidation', 'mutex', 'polyfill',
];
const HYPE_WORDS = new Set([
  'amazing', 'awesome', 'powerful', 'revolutionary', 'seamless', 'seamlessly',
  'magical', 'magic', 'incredible', 'ultimate', 'effortless', 'effortlessly',
  'best-in-class', 'game-changing', 'supercharge', 'unleash', 'delightful',
]);
const OS_ACCESSIBILITY = [
  'reduce motion', 'reduced motion', 'high contrast', 'increase contrast',
  'dynamic type', 'voiceover', 'bold text', 'invert colors', 'grayscale',
];
const FORBIDDEN_BURIED = [
  'help', 'getting started', 'how it works', 'support', 'settings', 'preferences',
];

export const POISE_LIMITS = Object.freeze({
  maxSettingsSections: 5,
  maxControlsPerSection: 6,
  maxTotalSettingsControls: 15,
  settingsResetThreshold: 3,
  maxMenuItems: 8,
  maxHintLength: 140,
});

export function validateButtonLabel(label) {
  const problems = [];
  const trimmed = String(label ?? '').trim();
  if (!trimmed) return ['Button label is empty.'];
  if (GENERIC_BUTTONS.has(trimmed.toLowerCase())) {
    problems.push(`Generic button label '${trimmed}' — use an exact verb and object.`);
  }
  if (trimmed.includes('!')) {
    problems.push(`Button label '${trimmed}' uses an exclamation mark.`);
  }
  return problems;
}

export function validateDisclosureLabel(label) {
  const problems = [];
  const trimmed = String(label ?? '').trim();
  if (!trimmed) return ['Disclosure label is empty.'];
  const low = trimmed.toLowerCase();
  if (VAGUE_DISCLOSURES.has(low)) {
    problems.push(`Vague disclosure label '${trimmed}' — name the specific topic it reveals.`);
  }
  for (const term of JARGON_TERMS) {
    if (low.includes(term)) {
      problems.push(`Disclosure label '${trimmed}' uses implementation jargon ('${term}').`);
    }
  }
  return problems;
}

export function validateHint(text, maxCharacters = POISE_LIMITS.maxHintLength) {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) return [];
  const problems = [];
  if (trimmed.length > maxCharacters) {
    problems.push(`Hint exceeds ${maxCharacters} characters (${trimmed.length}) — tighten or cut.`);
  }
  if (trimmed.includes('!')) {
    problems.push('Hint uses an exclamation mark.');
  }
  if (trimmed.split('. ').length - 1 >= 2) {
    problems.push('Hint is a multi-sentence prose wall — keep guidance to one plain sentence.');
  }
  const words = trimmed.toLowerCase().split(/[^a-z-]+/).filter(Boolean);
  const hype = words.find(w => HYPE_WORDS.has(w));
  if (hype) {
    problems.push(`Hint uses marketing language ('${hype}').`);
  }
  return problems;
}

/** @param {{sections?: {title: string, controls: {label: string, hint?: string}[]}[], hasResetToDefaults?: boolean}} [content] */
export function validateSettingsBudget({sections = [], hasResetToDefaults = false} = {}) {
  const problems = [];
  if (sections.length > POISE_LIMITS.maxSettingsSections) {
    problems.push(`Settings has ${sections.length} sections (limit ${POISE_LIMITS.maxSettingsSections}).`);
  }
  const totalControls = sections.reduce((sum, s) => sum + (s.controls?.length ?? 0), 0);
  if (totalControls > POISE_LIMITS.maxTotalSettingsControls) {
    problems.push(`Settings has ${totalControls} total controls (limit ${POISE_LIMITS.maxTotalSettingsControls}).`);
  }
  if (totalControls >= POISE_LIMITS.settingsResetThreshold && !hasResetToDefaults) {
    problems.push(`Settings with ${totalControls} controls requires a one-step Reset to Defaults action.`);
  }
  for (const section of sections) {
    problems.push(...validateDisclosureLabel(section.title));
    const controls = section.controls ?? [];
    if (controls.length > POISE_LIMITS.maxControlsPerSection) {
      problems.push(`Section '${section.title}' has ${controls.length} controls (limit ${POISE_LIMITS.maxControlsPerSection}).`);
    }
    for (const control of controls) {
      const low = String(control.label ?? '').trim().toLowerCase();
      if (!low) problems.push('Give each settings control a name.');
      if (OS_ACCESSIBILITY.some(term => low.includes(term))) {
        problems.push(`Control '${control.label}' duplicates an OS accessibility preference — inherit it from the system.`);
      }
      for (const term of JARGON_TERMS) {
        if (low.includes(term)) {
          problems.push(`Control '${control.label}' uses implementation jargon ('${term}').`);
        }
      }
      if (control.hint) {
        problems.push(...validateHint(control.hint));
      }
    }
  }
  return {valid: problems.length === 0, problems};
}

/** @param {{items?: {title: string}[], hasNestedSubmenus?: boolean}} [content] */
export function validateMenuBudget({items = [], hasNestedSubmenus = false} = {}) {
  const problems = [];
  if (items.length > POISE_LIMITS.maxMenuItems) {
    problems.push(`Menu has ${items.length} items (limit ${POISE_LIMITS.maxMenuItems}) — promote primary actions or prune low-value options.`);
  }
  if (hasNestedSubmenus) {
    problems.push('Menu contains nested submenus — flatten navigation to two layers.');
  }
  for (const item of items) {
    problems.push(...validateButtonLabel(item.title));
    const low = String(item.title ?? '').trim().toLowerCase();
    if (FORBIDDEN_BURIED.some(term => low === term || low.startsWith(`${term} `))) {
      problems.push(`'${item.title}' should not be buried inside an overflow menu — give Help and Settings direct placement.`);
    }
  }
  return {valid: problems.length === 0, problems};
}

export function validateConfirmation({title = '', consequence = '', recovery = '', confirmTitle = ''} = {}) {
  const problems = [];
  const t = String(title).trim();
  if (!t) {
    problems.push('Confirmation title is empty.');
  } else if (t.toLowerCase().includes('are you sure')) {
    problems.push(`Vague confirmation title '${t}' — name the exact object and action.`);
  }
  if (!String(consequence).trim()) {
    problems.push('Confirmation must state the exact consequence before commitment.');
  }
  if (!String(recovery).trim()) {
    problems.push('Confirmation must state whether there is a way back or that the action cannot be undone.');
  }
  problems.push(...validateButtonLabel(confirmTitle));
  problems.push(...validateHint(consequence));
  problems.push(...validateHint(recovery));
  return {valid: problems.length === 0, problems};
}

/** @param {{title?: string, message?: string, actionTitle?: string | null}} [content] */
export function validateEmptyState({title = '', message = '', actionTitle = null} = {}) {
  const problems = [];
  const t = String(title).trim();
  if (!t) problems.push('Empty state title is empty.');
  if (t.includes('!')) problems.push('Empty state title uses an exclamation mark.');
  problems.push(...validateHint(message));
  if (actionTitle != null) problems.push(...validateButtonLabel(actionTitle));
  return {valid: problems.length === 0, problems};
}

/** @param {{appName?: string, summary?: string, steps?: string[], enterTitle?: string}} [content] */
export function validateFirstRun({appName = '', summary = '', steps = [], enterTitle = 'Start'} = {}) {
  const problems = validateButtonLabel(enterTitle);
  if (!String(appName).trim()) problems.push('Give the app a name.');
  if (steps.length < 2 || steps.length > 3) problems.push('Use two or three steps.');
  for (const line of [summary, ...steps]) {
    if (!String(line ?? '').trim()) problems.push('Give each step and the summary a plain sentence.');
    if (/[.?!]\s+\S/.test(line)) problems.push('Use one sentence per step and summary.');
    problems.push(...validateHint(line, 160));
  }
  return {valid: problems.length === 0, problems};
}
