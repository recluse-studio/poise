# The Poise command

The portable executable contains the checker, skill, reference, live gallery, and all four runtime kits (Web/React, SwiftUI, Godot, and Rust GUI/TUI). It needs Python 3.11 or newer. Use `python3 poise --version` on a system that does not preserve executable permissions. In a source checkout run `python3 tools/install_local.py` to link `poise` into `~/.local/bin/poise` and install the agent skill globally, use `bin/poise`, or install the checkout with `python3 -m pip install .` in a virtual environment.

## Install a kit

```sh
poise sync . --runtime web --dry-run
poise sync . --runtime web
poise check .
```

Choose `--runtime web`, `swift`, `godot`, `rust`, or `all`. The default installs all four. Pass `--version` to require an exact edition. The command uses its own embedded bytes and never fetches a different edition. The target directory must already exist.

| Delivered material | Location in the receiving project |
| --- | --- |
| Web & React package | `poise-ui/` |
| Local Swift package | `PoiseKit/` |
| Godot addon | `addons/poise/` |
| Rust GUI & TUI crate | `poise-rust/` |
| Reference, gallery, design book and terms | `poise/` |
| Portable agent instructions | `.agents/skills/poise/SKILL.md` |
| Version, selection and file digests | `.poise-lock.json` |

Keep the lock in source control. A later sync adds to the selected kits. It preflights every destination, skips identical files, refuses symlinks and reports conflicting local edits before it writes. Use `--force` only to replace those edits deliberately. No unrelated files are removed. Optional `--include-pixels`, `--include-hints` and `--include-retention` carry the original study materials into `poise/assets/`. A deployed app should include only the portions its license and product require.

## Check a screen

```sh
poise check --profile wordless path/to/opening.html --json
poise check --profile wordless path/to/intro --output report.json
poise check --profile general path/to/activity
poise check --brief path/to/brief.json
poise check --profile microapp --platform ios path/to/study
```

Check the exact wordless surface in CI. A directory check verifies the installed lock and scans supported unmanaged sources. Keep the wordless screen in its own directory when the product includes prose. On a mixed page mark the wordless section with `data-poise-wordless`. The Poise book additionally checks its embedded opening against the published JavaScript, CSS, tokens, vectors and spoken states. The default directory check permits prose outside declared wordless scopes.

The explicit wordless profile checks HTML, SVG, local scripts and style sheets, common native and web source patterns and native control inventories. It follows relative JavaScript imports and CSS imports within the selected directory. A file check uses that file’s parent as the boundary. Keep local dependencies inside it or select a directory that contains them. Bundler aliases and computed paths need a separate check on the built screen.

The report counts the controls it can identify in HTML, JSX, SwiftUI, Godot scenes and supported code. It also checks common JSX styles, literal changes to a web control and CSS shorthand such as a background or an outline. Name each control where it is declared or configured. An accessible name on one button cannot supply the name for its neighbour. It reports unexpected hue, text and tooltips, movement, timing, looping, drawing weights and missing names. The general profile checks the structure of a game or work decision brief. The reader exports the current version. The checker also accepts earlier 2.0 and 3.0.0 briefs. The microapp profile retains the stricter small-study rules. Its optional pixel inspection needs Pillow. Run `python3 -m pip install '.[pixels]'` in a virtual environment for those checks.

For a native view add `poise.ui.json` beside the source. The generated [JSON Schema](../spec/poise.ui.schema.json) lists the supported names, stroke widths, timings and waiting states. List every control and every spoken change. Use the installed version.

```json
{
  "version": "3.1.0",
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

Exit 0 means the selected checks passed. Violations exit 1. Invalid arguments or a refused sync exit 2. A lock-only pass establishes file integrity. It does not test consumer behaviour. The checker reads source and declarations without executing arbitrary app code. Use instrumented runs for layout, the accessibility tree, settings and simulated first use.

## Unified app audit, staged checklist, copy, complexity, support, and UI congruence

```sh
poise sweep path/to/app --output poise-sweep
poise sweep --capture poise-sweep --url http://127.0.0.1:4173 --states states.json
poise sweep --capture poise-sweep --native path/to/native-captures
poise sweep path/to/tui --interface tui --output poise-sweep
poise sweep --capture poise-sweep --terminal path/to/frames
poise sweep path/to/app --init-tests
poise sweep --verify poise-sweep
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

`poise sweep` runs a complete, corner-to-corner alignment sweep on an application (GUI or TUI). `poise sweep path/to/app --output poise-sweep` discovers hidden secondary surfaces (context menus, menu bar commands, sheets, popovers, alerts, permission prompts, error banners, empty states, and raw non-Poise settings), emits a subtraction-first `SWEEP_PLAN.md`, generates `poise-audit-checklist.md`, and creates `sweep-manifest.json` with a required capture matrix (normal, narrow width, large text, empty state, settings, menus, overlays). `poise sweep --capture poise-sweep` automatically captures and measures rendered states—using Chromium for local web URLs (`--url` + `--states`), measured PNG/accessibility-tree pairs for native SwiftUI/Godot/egui runs (`--native`), or plain-text cell bounds and focus markers for terminal TUIs (`--interface tui --terminal`). It checks hit-target floors, text clipping, contrast, and named accessibility nodes, rejecting blank or repeated captures. `poise sweep path/to/app --init-tests` scaffolds a host-app regression gate (`SwiftUI`, `Web`, `Godot`, or `Rust`) that locks Poise budgets and `poise audit --check` into the app's own test suite. `poise sweep --verify poise-sweep` exits 0 only when every required capture is measured and clear, the 8-stage checklist passes verification, the sweep plan is checked off, the host regression test exists, and live `poise audit` reports 0 findings. `poise checklist` pairs with `poise audit` to enforce the [8-stage application audit checklist](AUDIT_CHECKLIST.md). Running `poise checklist path/to/app --output poise-audit-checklist.md` discovers every UI surface in the app (Settings, Sidebars/Rails/Toolbars, Menus/Popovers/Sheets, Orientation/Help, and Workspace views) and embeds the baseline `poise audit` summary so the agent checks every screen in code and on screen. `poise checklist --verify poise-audit-checklist.md` exits 1 if any stage is missing, any checkbox is unchecked, or any stage's `Evidence:` block is blank or still holds a placeholder. `poise audit` is the default whole-app command for agents and CI. It runs all five checks together — scoped wordless/motion (`check --profile app`), feature density and settings budget (`budget`), orientation and support (`support`), calm copy (`copy`), and UI congruence and alignment (`congruence`) — skips vendored libraries (such as MathJax or `vendor/`) and test-harness folders, and exits 1 with `--check` whenever any finding remains. `poise copy` scans user-facing text and notifications against the [writer’s guide](WRITING.md), rewrites clear anti-patterns safely with `--apply`, and flags vague disclosures, implementation jargon, and settings prose walls for review. `poise budget` audits web, SwiftUI, Godot, and Rust menus, ellipsis overflow menus, disclosures, onboarding flows, and settings views against the [information and settings budget](COMPLEXITY.md). `poise support` audits onboarding, buried Help entries, hover-only tooltips (including SwiftUI `.help()`), work preservation, and diagnostic exports against the [orientation and in-app support standard](ORIENTATION.md). `poise congruence` checks that settings views adopt Poise surfaces/tokens, sidebars do not split between bare icons and text-heavy ellipsis menus, and interactive controls keep Poise’s 44pt target alignment.

## Adopt an application

Run `poise adopt . --platform ios --profile text-first --profile connected` for a writing app, `poise adopt . --platform macos --profile productivity` for a desktop tool, `poise adopt . --platform godot --profile game --profile live --wordless 'opening/*.gd'` for a live game, or `poise adopt . --platform rust` / `--platform gui` / `--platform tui` for a Rust desktop or terminal app. Adoption installs the selected kit, creates `poise.app.json` and records existing findings separately from exceptions. A second adoption refuses to replace the baseline.

A mixed project can use this configuration.

```json
{
  "profiles": ["productivity", "text-first", "connected"],
  "decisions": "validation/decisions.json",
  "hostOwnedText": ["editor/*.swift"],
  "activities": [
    {"name": "play", "profiles": ["game", "live"],
     "surfaces": [{"path": "intro/*.html", "wordlessScopes": ["intro/*.html"]}]}
  ],
  "baseline": [],
  "exceptions": []
}
```

Paths are project-relative file patterns. Host text takes precedence over wordless scopes. Use the microapp profile for limited vocabulary and optional lessons. The pixel profile expects pixelClaims keyed by crosswalk ID with applies set to true and a nonempty evidence reference. Decision contexts accept objects or ordered arrays of mode, name, opening, action, feedback, recovery, breakpoint, language, input and transfer.

The budget object uses owners, focusChanges, interruptions, outsideHints, sounds, haptics, notices, quietMs, reducedLoops and lostDecisions. The defaults are 1 owner, 1 opted-in grouped notice, 2000 ms minimum quiet and zero for the other counts. Point observations at a JSON array of measured sessions with those same fields. Use traceResults for a JSON array of [scenario name, input sequence, recorded outcome] rows matching spec/traces.json. A simulation measures a proxy for comprehension. Missing evidence stays untested.

Use the fingerprint in JSON output to identify an exception. Each entry requires fingerprint, reason and expiry as an inclusive ISO calendar date. The regression count excludes matching inherited findings and active exceptions. A missing analyzer always fails. Use `poise check . --sarif --output results.sarif` for SARIF 2.1.0.

Run `make analyzer` in the source checkout or point POISE_ANALYZER at the compiled executable. Only the separate analyzer uses SwiftSyntax. Run `make ci-checker` for Python and web, `make ci-native` for native coverage or `make ci` for both. The optional hook is available via `git config core.hooksPath .githooks`.
