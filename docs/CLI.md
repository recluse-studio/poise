# The Poise command

The portable executable contains the checker, skill, reference and all three runtime kits. It needs Python 3.11 or newer. Use `python3 poise --version` on a system that does not preserve executable permissions. In a source checkout use `bin/poise` or install the checkout with `python3 -m pip install .` in a virtual environment.

## Install a kit

```sh
poise sync . --runtime web --dry-run
poise sync . --runtime web
poise check .
```

Choose `--runtime web`, `swift`, `godot` or `all`. The default installs all three. Pass `--version` to require an exact edition. The command uses its own embedded bytes and never fetches a different edition. The target directory must already exist.

| Delivered material | Location in the receiving project |
| --- | --- |
| Web package | `poise-ui/` |
| Local Swift package | `PoiseKit/` |
| Godot addon | `addons/poise/` |
| Reference, design book and terms | `poise/` |
| Portable agent instructions | `.agents/skills/poise/SKILL.md` |
| Version, selection and file digests | `.poise-lock.json` |

Keep the lock in source control. A later sync adds to the selected kits. It preflights every destination, skips identical files, refuses symlinks and reports conflicting local edits before it writes. Use `--force` only to replace those edits deliberately. No unrelated files are removed. Optional `--include-pixels`, `--include-hints` and `--include-retention` carry the original study materials into `poise/assets/`. A deployed app should include only the portions its license and product require.

## Check a screen

```sh
poise check path/to/opening.html --json
poise check path/to/intro --output report.json
poise check --profile general path/to/activity
poise check --brief path/to/brief.json
poise check --profile microapp --platform ios path/to/study
```

Check the exact wordless surface in CI. A directory check verifies the installed lock and scans supported unmanaged sources. Keep the wordless screen in its own directory when the product includes prose. On a mixed page mark the wordless section with `data-poise-wordless`. The Poise book additionally checks its embedded opening against the published JavaScript, CSS, tokens, vectors and spoken states. No exception list is used.

The default profile checks HTML, SVG, local scripts and style sheets, common native and web source patterns and native control inventories. It follows relative JavaScript imports and CSS imports within the selected directory. A file check uses that file’s parent as the boundary. Keep local dependencies inside it or select a directory that contains them. Bundler aliases and computed paths need a separate check on the built screen.

The report counts the controls it can identify in HTML, JSX, SwiftUI, Godot scenes and supported code. It also checks common JSX styles, literal changes to a web control and CSS shorthand such as a background or an outline. Name each control where it is declared or configured. An accessible name on one button cannot supply the name for its neighbour. It reports unexpected hue, text and tooltips, movement, timing, looping, drawing weights and missing names. The general profile checks the structure of a game or work decision brief. The reader exports the current version. The checker also accepts earlier 2.0 and 3.0.0 briefs. The microapp profile retains the stricter small-study rules. Its optional pixel inspection needs Pillow. Run `python3 -m pip install '.[pixels]'` in a virtual environment for those checks.

For a native view add `poise.ui.json` beside the source. The generated [JSON Schema](../spec/poise.ui.schema.json) lists the supported names, stroke widths, timings and waiting states. List every control and every spoken change. Use the installed version.

```json
{
  "version": "3.0.1",
  "visible_ui_strings": [],
  "reduce_motion_fallback": true,
  "controls": [
    {
      "icon": "sys.undo",
      "role": "button",
      "accessible_name": "Undo placement",
      "stroke": 1.5,
      "state_channel": "brightness",
      "motion": "answer",
      "duration_ms": 140
    }
  ],
  "transitions": [{"announcement": "The diamond is above the tray again."}]
}
```

Exit 0 means the selected checks passed. Violations exit 1. Invalid arguments or a refused sync exit 2. A lock-only pass establishes file integrity. It does not test consumer behaviour. The checker reads source and declarations without executing arbitrary app code. Dynamic rendering, the final accessibility tree, device settings and first-use comprehension require live observation.

## Unified app audit, staged checklist, copy, complexity, support, and UI congruence

```sh
poise checklist path/to/app --output poise-audit-checklist.md
poise audit path/to/app --check
poise checklist --verify poise-audit-checklist.md
poise audit path/to/app --json --output report.json
poise check --profile app path/to/app --json
poise copy path/to/app --diff
poise copy path/to/app --apply
poise copy path/to/app --check
poise budget path/to/app --json
poise budget path/to/app --check
poise support path/to/app --json
poise support path/to/app --check
poise congruence path/to/app --json
poise congruence path/to/app --check
```

`poise checklist` pairs with `poise audit` to enforce the [8-stage application audit checklist](AUDIT_CHECKLIST.md). Running `poise checklist path/to/app --output poise-audit-checklist.md` discovers every UI surface in the app (Settings, Sidebars/Rails/Toolbars, Menus/Popovers/Sheets, Orientation/Help, and Workspace views) and embeds the baseline `poise audit` summary so the agent checks every screen in code and on screen. `poise checklist --verify poise-audit-checklist.md` exits 1 if any stage is missing, any checkbox is unchecked, or any stage's `Evidence:` block is blank or still holds a placeholder. `poise audit` is the default whole-app command for agents and CI. It runs all five checks together — scoped wordless/motion (`check --profile app`), feature density and settings budget (`budget`), orientation and support (`support`), calm copy (`copy`), and UI congruence and alignment (`congruence`) — skips vendored libraries (such as MathJax or `vendor/`), and exits 1 with `--check` whenever any finding remains. `poise copy` scans user-facing text and notifications against the [writer’s guide](WRITING.md), rewrites clear anti-patterns safely with `--apply`, and flags vague disclosures, implementation jargon, and settings prose walls for review. `poise budget` audits web, SwiftUI, and Godot menus, ellipsis overflow menus, disclosures, onboarding flows, and settings views against the [information and settings budget](COMPLEXITY.md). `poise support` audits onboarding, buried Help entries, hover-only tooltips (including SwiftUI `.help()`), work preservation, and diagnostic exports against the [orientation and in-app support standard](ORIENTATION.md). `poise congruence` checks that settings views adopt Poise surfaces/tokens, sidebars do not split between bare icons and text-heavy ellipsis menus, and interactive controls keep Poise’s 44pt target alignment.

