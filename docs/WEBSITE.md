# Poise for editorial websites

Poise governs games and productivity tools first. When a Recluse Studio project is a multi-page
editorial or studio website rather than an application, keep Poise's interaction discipline and
drop the requirements that belong to installed software.

## What carries over directly

- **Motion and timing.** Use `--poise-answer` (140 ms) for direct control feedback and
  `--poise-settle` (600 ms) for quiet state changes. Avoid slides, bounces, spinners, and
  celebratory loops. Honor `prefers-reduced-motion: reduce` by leaving the final state visible.
- **Focus, contrast, and targets.** Keep a visible focus ring with a dark buffer on every
  interactive element, restore explicit outlines under `forced-colors: active`, and give controls
  at least 44 CSS pixels of hit area (60 CSS pixels where `pointer: coarse` applies). Never encode
  state in hue alone.
- **Explicit activation.** Open menus, disclosures, and help panels on click or keyboard activation
  rather than hover alone. Support Escape and return focus to the trigger.
- **Calm, truthful copy.** State what a visitor can actually use before offering setup or
  connection steps. Name the exact object and action on buttons and links instead of using generic
  labels such as `OK`, `Submit`, or `More information`.
- **Stable place and recovery.** Keep Support and Privacy in consistent header and footer places
  across ordinary pages. Preserve filter selections and archive state in the URL so browser Back
  and reload return the reader to the same list.

## Where websites differ from apps

- **No mandatory first-run modal.** `UNIFIED_SPEC.md` requires a single-screen first-run orientation
  primitive (`PoiseFirstRunView`) for apps. A website's opening page is already its entry surface.
  Do not block a first-time reader behind an overlay, carousel, or `Settings → How it works` flow.
- **Hairline rules instead of pill chrome.** `kits/web/src/surfaces.css` styles rounded app panels
  and pill buttons (`--poise-button: 999px`) with a serif default face. An editorial site such as
  `recluse.studio` may instead load `kits/web/src/editorial.css` on top of `tokens.css` to keep
  sharp 1 px rules, rectangular actions, and its own typographic scale (for example a light
  neo-grotesque with a four-size system) while preserving Poise focus, timing, and target rules.
- **Host canvas ground.** A studio site may keep its own near-black canvas (such as `#09090b`) and
  per-app brand ink accents when those accents identify distinct products rather than UI state.
- **Reading measure and progressive loading.** Keep long-form prose near 58–72 characters per line.
  Reserve vertical space for masonry or grid items before scripts run so lazy-loaded imagery does
  not trigger off-screen downloads on arrival.

## Auditing a website repository

Use the `website` profile to skip app-only checks such as `Settings` view congruence while keeping
motion grammar, calm copy, and orientation/support checks:

```sh
poise audit . --profile website
```

Place a `.poiseignore` file at the repository root (or pass repeatable `--exclude` flags) to skip
generated archives, documentation trees, and media directories that are not website UI chrome.
