# Poise · Information & Settings Budget

Edition 3.0.1 · 2026-12-15 · Recluse Studio

An application can pass every check on its opening screen and still exhaust the person using it one click deeper. When menus open into submenus filled with toggles, flags, and walls of explanatory text, the calm surface becomes a facade. This standard governs how much information, configuration, and choice an application built with Poise may carry across its entire structure, joining the [Poise design standard](../UNIFIED_SPEC.md), the [writer’s guide](WRITING.md), and the [agent skill](../skill/SKILL.md). The supporting literature review and primary citations live in the repository’s research dossier (`research/research/2026-12-15-information-and-settings-complexity.md`).

## 1. What the evidence actually supports

Calm computing does not mean inventing arbitrary numeric quotas. Empirical research rules out blanket rules like "never show more than seven menu items":

- **Working memory is about what people must hold in their heads, not what they can scan.** Nelson Cowan’s central short-term memory estimate is roughly three to five chunks when rehearsal is blocked, and George Miller’s famous "seven plus or minus two" was never a menu limit. Hiding choices inside deeper nested menus to make a screen look sparse often increases errors and search time compared with clearer, well-grouped shallow structures.
- **Choice overload comes from difficulty and uncertainty, not raw count.** Large meta-analyses show that extra options harm people most when items are hard to compare, consequences are unclear, or the person is unsure what they want yet.
- **Feature fatigue hurts real use.** Adding capabilities makes a product look impressive before use, yet degrades usability and satisfaction once someone actually lives inside it.
- **Calm technology trims total attention, not just the home screen.** Mark Weiser, John Seely Brown, and Amber Case emphasize reducing the total attention a tool demands—including configuration and setup—rather than sweeping complexity behind a tidy landing view.
- **Necessary complexity belongs to the system before the user.** Complex work (like orchestrating coding agents or editing large projects) has real inherent complexity. Good design absorbs avoidable decisions into sensible defaults instead of handing unresolved engineering choices to the user as checkboxes.

## 2. Six structural rules

Every menu, popover, dialog, onboarding flow, and settings screen in a Poise application must satisfy six structural rules.

### 1. Default first, setting last
Before adding any toggle, option, or preference, prove that a sensible default, automatic detection, or a direct control beside the affected object cannot solve the problem. Never add a setting to paper over broken default behaviour or an unresolved design decision.

### 2. Stop at two layers of depth
Keep everyday controls on the primary surface and infrequent controls at most one secondary layer deeper. Do not nest submenus inside submenus or accordions inside accordions beyond two disclosure levels. If a settings area requires a third layer of nesting, the feature set is too wide or the grouping is wrong.

### 3. Move frequent controls out of Settings
If someone has to open Settings during ordinary work, the control is in the wrong place. Put task-specific options beside the object they affect, and reserve Settings for genuinely infrequent application-wide behaviour.

### 4. No silent remote effects
Never let a buried toggle quietly alter how the main surface behaves without making its scope unmistakable (this project versus the whole application), stating what changes when it is flipped, and providing a plain one-step reset to defaults when a settings screen carries multiple options.

### 5. Every feature pays rent in real use
Inherited, speculative, or "nice-to-have" options do not survive by default. Audit settings and menus against real recurring tasks: if an option rarely changes, duplicates another path, or confuses people who stumble across it, cut it or fold it into the default.

### 6. Preserve real accessibility and autonomy
Trimming bloat never means removing controls people genuinely rely on for comfort, privacy, or access—such as text size, contrast, reduced motion, keyboard remapping, or telemetry opt-outs. Inherit operating-system accessibility settings automatically instead of recreating them as redundant in-app toggles.

## 3. Automated validation

Poise includes a built-in CLI command, `poise budget`, that scans web (`html`, `js`, `ts`, `jsx`, `tsx`), SwiftUI (`swift`), and Godot (`gd`, `tscn`) applications for structural complexity signals:

- Disclosure or menu nesting deeper than two levels (`DEEP_DISCLOSURE`)
- Whole-application settings sprawl across routes and cumulative option controls (`APP_SETTINGS_SPRAWL`)
- Data-driven context menus, action menus, or command menus packing superfluous commands (`MENU_FEATURE_DENSITY`)
- Settings surfaces accumulating dense or ungrouped toggles (`SETTINGS_TOGGLE_SPRAWL`)
- Multi-option settings surfaces missing a reset-to-defaults path (`SETTINGS_NO_RESET`)
- Settings views manually recreating OS accessibility toggles without inheriting system preferences (`DUPLICATE_OS_ACCESSIBILITY`)
- Menus, popovers, or dialogs carrying dense prose walls or long ungrouped item lists (`DENSE_MENU_OR_DIALOG`)
- Multi-step setup or onboarding gates lacking an explicit skip or exit path (`SETUP_GATE_WITHOUT_SKIP`)

```sh
bin/poise budget path/to/app            # Inspect complexity findings across an app
bin/poise budget path/to/app --check    # Exit 1 in CI when violations remain
bin/poise budget path/to/app --json     # Export a structured JSON report
```

Automated checks catch structural drift early, but they do not replace observing real people navigate menus and settings. Treat every finding as a prompt to ask whether the option belongs in the default, beside the work, or out of the product altogether.
