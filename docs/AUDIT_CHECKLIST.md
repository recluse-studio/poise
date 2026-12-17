# Poise Staged Application Audit Checklist

Static scripts catch structural violations, but they cannot judge visual alignment, spacing rhythm, navigation balance, or how a rendered screen feels to use. Every Poise adoption or review pass must combine both:

1. **The automated floor:** `poise audit <app-path> --check`
2. **This 8-stage surface-by-surface inspection:** generated for the target app with `poise checklist <app-path> --output poise-audit-checklist.md` and verified at completion with `poise checklist --verify poise-audit-checklist.md`

## Rules of execution

- **Check every centimeter of the app.** Every window, view, sidebar, rail, toolbar, menu, popover, sheet, modal, empty state, and settings pane in the inventory must be inspected in code and on the rendered screen.
- **No blank checkmarks.** Checking `[x]` without filling in the `Evidence:` block fails verification. Record the exact surfaces checked, what you observed in code and rendered output, and the exact changes made (or why the surface already met the standard).
- **Fix the cause, not a patch.** When a stage turns up a layout mismatch, buried Help entry, ellipsis sprawl, non-Poise surface, or prose wall, fix the underlying view before moving to the next stage.
- **Order matters.** Complete each stage in sequence so structural and automated fixes land before visual polish and final verification.

---

## Stage 1: Complete Surface Inventory

Account for every user-facing surface in the application so nothing can be overlooked.

- [ ] Generated the app-specific checklist with `poise checklist <app-path> --output poise-audit-checklist.md`
- [ ] Verified every Settings / Preferences view, tab, and sub-pane is listed
- [ ] Verified every Sidebar, Rail, Header, and Toolbar is listed
- [ ] Verified every Menu, Ellipsis (`...`), Popover, Context Menu, Sheet, and Modal is listed
- [ ] Verified every Onboarding, Empty State, Help, and Primary Workspace view is listed

Evidence:
> Replace this placeholder with the total surfaces inventoried, any manually added dynamic/modal surfaces not caught statically, and the runtime platform(s) inspected.

---

## Stage 2: Automated Floor (`poise audit --check`)

Clear every mechanical violation across all five Poise domains before doing visual inspection.

- [ ] Ran `poise audit <app-path> --check` and captured the baseline count across all five domains
- [ ] Applied safe deterministic copy rewrites with `poise copy <app-path> --apply` and resolved manual review items
- [ ] Fixed all `budget` findings (ellipsis overflow sprawl, settings density, deep disclosures, missing reset paths)
- [ ] Fixed all `support` findings (buried Help, hover-only `.help()`/`title` tooltips, unskippable onboarding, unsafe diagnostics)
- [ ] Fixed all `congruence` and `check --profile app` findings (non-Poise settings surfaces, sidebar chrome mismatch, undersized targets, motion)
- [ ] Re-ran `poise audit <app-path> --check` with exit code 0

Evidence:
> Replace this placeholder with the before/after `poise audit` finding counts and the key fixes made.

---

## Stage 3: First-Run, Orientation, Help & Recovery

Inspect how a new or returning person enters the app, finds Help, and recovers from mistakes.

- [ ] First launch lands on a calm, usable surface (or skippable Poise first-run orientation from frame one)
- [ ] No blocking multi-step product tours, auto-opening support modals, or forced setup walls
- [ ] Help / Getting Started lives in one consistent, directly reachable place — never buried inside an ellipsis (`...`) or More menu
- [ ] Opening Help or Settings never discards unsaved drafts, selection, or scroll position
- [ ] Returning users see guidance fade out; first-run orientation remains replayable from Settings → How it works
- [ ] Undo and recovery paths work cleanly after an accidental action or failed write

Evidence:
> Replace this placeholder with what you observed on first launch, where Help lives now, and how recovery was tested.

---

## Stage 4: Navigation Chrome, Visual Rhythm & Layout Alignment

Inspect rendered screenshots of every sidebar, rail, header, toolbar, and split pane.

- [ ] Every sidebar and rail uses one coherent visual grammar (no bare icon strip paired with a catch-all ellipsis hiding a dozen text commands)
- [ ] Adjacent controls share consistent baselines, padding, corner radius, stroke weight (1.5pt / 1pt detail), and visual hierarchy
- [ ] Interactive targets meet Poise minimums (>= 44pt pointer, >= 60pt touch) with generous breathing room
- [ ] Layout adapts cleanly across window widths, compact/split sizes, and portrait/landscape orientations without clipping or awkward swaps
- [ ] Only one primary action stands out per surface; state is conveyed by brightness (`--poise-*` / `PoiseKit`), never hue alone

Evidence:
> Replace this placeholder with the navigation surfaces inspected on screen, any alignment or chrome mismatches found, and the layout fixes applied.

---

## Stage 5: Menus, Popovers, Overflow & Feature Density

Open every menu, context menu, toolbar popover, and overflow trigger in the running app.

- [ ] No ellipsis (`...`) or More menu hides primary workflows, settings, or more than 8 items
- [ ] No nested submenus inside overflow menus; navigation depth stops at two layers
- [ ] Every frequent task control lives beside the work it affects rather than inside Settings or an overflow list
- [ ] Low-value, redundant, or rarely used options have been cut or folded into sensible defaults
- [ ] Every remaining menu item is scannable, grouped cleanly, and pays its rent

Evidence:
> Replace this placeholder with the menus and popovers opened, item counts before/after, and what was cut, promoted, or flattened.

---

## Stage 6: Settings & Preferences Congruence

Inspect every settings pane, tab, sheet, and preference control in code and on screen.

- [ ] Every settings view adopts Poise surfaces, spacing, and tokens (`PoiseSurface`, `PoiseTileStyle`, `PoiseMark`, `--poise-*`) so Settings looks and feels like the rest of the app
- [ ] Control rows (toggles, pickers, sliders, color swatches, reset buttons) align cleanly on consistent columns and baselines
- [ ] No OS accessibility preferences (Reduce Motion, High Contrast, Dynamic Type, VoiceOver) are duplicated as custom app toggles
- [ ] No multi-sentence instructional prose walls explain controls that should be self-evident
- [ ] A clear one-step Reset to Defaults action exists wherever multiple settings remain

Evidence:
> Replace this placeholder with every settings pane inspected, surface/alignment changes made, and controls cut or simplified.

---

## Stage 7: Calm Copy, Alerts, Tooltips & Edge States

Review every user-facing string across alerts, dialogs, empty states, errors, disclosures, and tooltips.

- [ ] Zero generic button labels (`OK`, `Yes`, `No`, `Submit`); every action names the exact verb and object
- [ ] Every destructive confirmation names the object, exact consequence, and undo/recovery path
- [ ] Zero vague disclosure labels (`More information`, `Advanced`, `Options`, `Details`) and zero implementation jargon in user-facing labels
- [ ] Zero essential guidance hidden exclusively in hover-only tooltips (`.help()`, `title=`)
- [ ] Empty states, loading states, offline/error states, and notifications are calm, truthful, and free of hype or filler

Evidence:
> Replace this placeholder with the alerts, disclosures, empty states, and copy reviewed and rewritten.

---

## Stage 8: Final Live Verification & Proof

Prove the finished application passes both automated and human-level checks.

- [ ] Re-ran `poise audit <app-path> --check` and confirmed exit code 0 across all five domains
- [ ] Captured after-screenshots of every modified surface and verified visual alignment and calm hierarchy
- [ ] Exercised keyboard navigation, focus visibility, touch targets (where applicable), Reduced Motion, High Contrast, and grayscale
- [ ] Checked accessible names and announcements with the platform screen reader (VoiceOver / Narrator / screen reader)
- [ ] Verified this checklist passes `poise checklist --verify poise-audit-checklist.md` with exit code 0

Evidence:
> Replace this placeholder with the final command outputs, screenshots reviewed, accessibility checks run, and any remaining non-blocking observations.
