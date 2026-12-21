---
name: poise
description: Use when designing, implementing or reviewing interfaces, wordless lessons, controls, accessibility, calm attention, user-facing UI text and notifications, menu and settings complexity, or orientation and in-app support in games, tools and productivity apps with Recluse Studio’s Poise kits.
---

# Poise

Find `poise/spec/poise.json` or `spec/poise.json`. Read the companion `UNIFIED_SPEC.md`, `docs/REFERENCE.md`, `docs/WRITING.md`, `docs/COMPLEXITY.md`, `docs/ORIENTATION.md`, `docs/WEBSITE.md` (for editorial websites), and `docs/AUDIT_CHECKLIST.md`. Check the installed edition with `poise --version` and `.poise-lock.json`. Use the matching release. Keep project art, product language and input bindings with the host.

## Start with the decision

Name the object, what the person can change, the result they can inspect and the way back. Decide who sets the pace. Preserve aim and timing in live play, authorship in shared work, precision in a tool and position in a long document. A platformer can offer a safe landing and immediate retry. A puzzle can leave the piece selected after a miss. A first-person game can let the player look at a lamp and try its switch in a quiet room. A sheet can preview the actual cells and preserve the original values for Undo.

Build the first attempt, a miss, a recovery and a second arrangement. Teach one new relation at a time. Place the sign beside the object. Let an early action work. For a wordless opening, remove all visible instructions, labels, titles and tooltips. Keep the book control available. In the rest of a product, preserve the content, bindings, names, units, counts, captions, uncertainty and consent the person needs. Make irreversible consequences explicit before commitment.

## Use the kit

- Preview with `poise sync . --runtime web --dry-run`. Substitute `swift`, `godot`, or `rust` for a native or terminal host. Run again without `--dry-run`. Fail on conflicting edits. Keep the lock with the project.
- On the web import `@recluse/poise/index.css` and compose the real React components from `@recluse/poise/react` (`PoiseRoom`, `PoiseRail`, `PoiseSidebarRow`, `PoiseToolbar`, `PoisePanel`, `PoiseSectionHeader`, `PoiseButton`, `PoiseField`, `PoiseDisclosure`, `PoiseSettingsPage`, `PoiseSettingsSection`, `PoiseToggleRow`, `PoisePickerRow`, `PoiseSliderRow`, `PoiseActionRow`, `PoiseResetBar`, `PoiseMenu`, `PoiseConfirmation`, `PoiseNotice`, `PoiseEmptyState`, `PoiseHelpEntry`, `PoiseCornerControl`, `PoiseFirstRun`) with built-in ARIA, focus trapping, and keyboard handling. For non-React web apps, use the matching `.poise-*` classes from `@recluse/poise/primitives.css` and validators from `@recluse/poise/primitives`. Open `gallery/index.html` to see every primitive at standard, narrow, and large-text sizes. Use real buttons. A decorative SVG inside a named button stays hidden from assistive technology. An independent mark needs a spoken name.
- **Compose PoiseKit primitives first in SwiftUI — never hand-roll raw settings, sidebars, menus, or dialogs.** Use `PoiseRoomLayout`, `PoisePanel`, `PoiseSectionHeader`, `PoiseButtonStyle`, `PoiseField`, `PoiseDisclosure`, `PoiseSettingsPage` / `PoiseSettingsSection` / `PoiseToggleRow` / `PoisePickerRow` / `PoiseSliderRow` / `PoiseActionRow` / `PoiseResetBar`, `PoiseRail` / `PoiseSidebarRow` / `PoiseToolbar` / `PoiseMenu`, and `PoiseConfirmation` / `PoiseNotice` / `PoiseEmptyState` / `PoiseHelpEntry`, plus `PoiseSurface`, `PoiseTileStyle`, `PoiseMark`, `PoiseOrientation`, `PoiseCornerControl`, and `poiseFirstRun`. Assert `PoiseSettingsBudget`, `PoiseMenuContract`, `PoiseConfirmationContent`, `PoiseEmptyStateContent`, and `PoiseFirstRunContent` have empty `.problems` in host tests.
- In Godot use `addons/poise/room_layout.gd`, `settings_page.gd`, `menu.gd`, `notice.gd`, `corner_control.gd`, `app.gd`, `tile.gd`, and `Orientation.tscn`.
- In Rust use `poise-ui` (`kits/rust`, `--runtime rust`) with `--features gui` (`egui` desktop) or `--features tui` (`ratatui` terminal) for matching settings, menu, confirmation, notice, orientation, and focus contracts. Connect the returned action, current state and outcome to the host. Preserve keyboard, controller and screen-reader focus through replacement.
- Use `--poise-ground` for charcoal, `--poise-bone` for the clearest ink and `--poise-wash` for the borderless rounded tile. Brightness runs from `--poise-disabled` through `--poise-quiet` and `--poise-rest` to `--poise-active`. Keep one primary action. Never encode a state in hue. Keep focus visible, including in forced colours.
- Use the 29 named vectors on the 24 × 24 grid. Keep round joins and caps, 1.5-unit strokes and 1-unit details. Keep contact dots where drawn. Give a mark a 44-unit control or 60 for touch. Check the smallest target over the busiest real frame.
- Set `--poise-answer` to the kit’s 140 ms response and `--poise-settle` to its 600 ms fade. No slides, bounces, spinners or celebratory loops. Reduced motion leaves the result visible. Announce each outcome once with a deterministic name, role and value. Always provide a direct alternative to drag or hold.
- Only the oldest visible unanswered choice may use `--poise-breath`, a 4 s change in brightness after 2 s of quiet. The opening starts with that single choice already waiting. Stop on input, concealment or resolution. Suppress motion during capture and protected play. Background work never breathes.
- A chosen lesson can show one steady hint at 10 s or three misses, then the result and route at successive 8 s intervals. Clear the hints on action. Pausing to think, type or read never starts a lesson. Keep Undo reachable. When a write reply is lost, keep the draft and reconcile the original operation before retrying.

## Rewrite user-facing text

When asked to clean up, audit, or rewrite an app's notifications, alerts, errors, dialogs, buttons, empty states, or labels to Poise's calm standard:

1. Read `docs/WRITING.md` for the full tone, truthfulness, and accessibility standard.
2. Preview findings first with `poise copy <app-path>` (or `poise copy <app-path> --diff`).
3. Apply safe, deterministic rewrites with `poise copy <app-path> --apply`.
4. Resolve every `(review)` item manually in code using real application context: name the exact object, consequence, and undo/recovery path for vague confirmations (`Are you sure?`), replace generic button labels (`OK`, `Yes`, `Submit`) with exact verb-object labels, and never invent guarantees the code has not verified.
5. Re-run `poise copy <app-path> --check` to confirm no automated violations remain.

## Audit information and settings complexity

When asked to review, simplify, or validate an app's menus, dialogs, onboarding flows, or settings screens against Poise's information budget:

1. Read `docs/COMPLEXITY.md` for the six structural rules (default first, stop at two layers of depth, move frequent controls out of Settings, no silent remote effects, every feature pays rent, preserve real accessibility and inherit OS preferences).
2. Run `poise budget <app-path>` (or `poise budget <app-path> --json`) to detect whole-app feature density and settings sprawl (`APP_SETTINGS_SPRAWL`), overloaded data-driven menus (`MENU_FEATURE_DENSITY`), deep disclosure nesting, settings toggle sprawl, missing reset-to-defaults paths, duplicated OS accessibility toggles, dense menus/popovers, and unskippable setup flows.
3. For each finding, cut or fold low-value options into sensible defaults, move task-specific controls beside the work, flatten nesting to two layers, inherit OS accessibility preferences, and add a clear reset path where multiple settings remain.
4. Re-run `poise budget <app-path> --check` to confirm the structural audit passes.

## Design and audit orientation and in-app support

When asked to review, build, or validate an app's first-run orientation, onboarding, empty states, contextual help, or in-app support:

1. Read `docs/ORIENTATION.md` for the eight calm orientation and support rules (start on a usable surface, offer safe skippable practice, fade guidance for returning users, keep Help in one consistent place without discarding drafts, pull rather than push support, make help keyboard- and touch-reachable, keep diagnostics allowlisted and secret-free, and provide a clear escalation path).
2. Run `poise support <app-path>` (or `poise support <app-path> --json`) to detect blocking product tours, unsolicited auto-opening support popups, hover-only help, destructive help navigation, unsafe diagnostic exports, and missing Help entry points.
3. Replace modal tours with safe immediate entry or skippable interactive practice, move hover-only guidance into accessible disclosures, preserve unsaved drafts when opening Help, and sanitize diagnostic bundles.
4. Re-run `poise support <app-path> --check` to confirm the orientation and support audit passes.

## Verify the implementation

Validation scripts are the floor, not the ceiling. Every Poise adoption or review pass requires **both** the unified automated audit and the 8-stage surface-by-surface Markdown checklist (`docs/AUDIT_CHECKLIST.md`):

```sh
poise sweep path/to/app --output poise-sweep
poise sweep --capture poise-sweep --url http://127.0.0.1:4173 --states states.json
# Or for native GUI / terminal TUI runs:
# poise sweep --capture poise-sweep --native path/to/native-captures
# poise sweep path/to/tui --interface tui --output poise-sweep
# poise sweep --capture poise-sweep --terminal path/to/frames
poise sweep path/to/app --init-tests
poise audit path/to/app --check
poise sweep --verify poise-sweep
```

1. **Generate and walk the full-app sweep (`poise sweep`):** `poise sweep path/to/app --output poise-sweep` discovers every primary and hidden secondary surface (context menus, menu bar commands, sheets, popovers, alerts, permission prompts, error banners, empty states, and raw settings), builds a subtraction-first `SWEEP_PLAN.md`, generates the 8-stage `poise-audit-checklist.md`, and defines the required visual or terminal capture matrix (`normal`, `narrow`, `large-text`, `empty`, `settings`, `menus`, `overlays`). Cut low-value options *before* styling, replace raw surfaces with Poise primitives, run `poise sweep --capture` to automatically capture screenshots and measure hit targets, text clipping, contrast, and accessibility trees (or plain-text cell bounds and focus for TUIs), and scaffold the host-app regression gate with `poise sweep path/to/app --init-tests` so future changes cannot drift back.
2. **Pass the automated floor (`poise audit --check`):** `poise audit` runs all five enforcement domains together — Wordless Surfaces & Motion (`check --profile app`), Feature Density, Menus & Settings Budget (`budget`), Orientation & In-App Support (`support`), Calm UI/UX Copy (`copy`), and UI Congruence & Alignment (`congruence`) — and prints a `fix:` action for every finding. Do not skip domains, dismiss warnings, or claim Poise passed while `poise audit --check` exits non-zero. Fix every finding at its source:

- **Density & settings:** cut superfluous options, flatten ellipsis/More overflow menus, and add one-step reset paths where multiple settings remain.
- **Orientation & support:** keep Help and Getting Started in one consistent, directly reachable place (never buried inside an ellipsis menu), replace long hover-only `.help()`/`title` tooltips, and keep onboarding skippable from frame one.
- **Calm copy:** apply safe rewrites with `poise copy path/to/app --apply`, then rewrite vague disclosures (`More information`, `Advanced`), implementation jargon in toggles, and multi-sentence settings prose walls into clear, self-evident controls.
- **UI congruence & alignment:** align settings views with Poise surfaces/tokens (`PoiseSurface`, `PoiseTileStyle`, `PoiseMark`, `--poise-*`), keep sidebar/rail chrome consistent instead of pairing bare icons with text-heavy ellipsis menus, and keep interactive targets at >= 44pt (60pt touch).
- **Wordless scenes:** run `poise check .` on the synced project and `poise check --profile wordless path/to/scene --json` on dedicated wordless screens. In mixed HTML, mark its root with `data-poise-wordless`. For a native view, include the control and state inventory in `poise.ui.json` next to the implementation.

3. **Verify the completed sweep and checklist before reporting done:**

```sh
poise sweep --verify poise-sweep
# Or standalone checklist verification:
poise checklist --verify poise-audit-checklist.md
```

Do not suppress failures with an empty fixture, an accessibility-only copy of the scene or an exception list. Replay keyboard, touch, skip and replay, reduced motion, high contrast, grayscale, a paused session, interruption and recovery (with input bots where available). Assert names and announcements against the platform accessibility tree and screen reader. Measure first-use transfer with a second arrangement and record untested inputs separately.
