# Poise

Recluse Studio’s interaction and design system for games and productivity tools.

[Open the local book](book/index.html) · [Read the standard](UNIFIED_SPEC.md) · [Inspect the marks](docs/REFERENCE.md) · [Get the private release](https://github.com/recluse-studio/poise/releases/latest)

## Try it

Open `book/index.html` in a browser. The opening has one tile and a small book in the corner. Try the tile, put the diamond in its tray, then undo the placement. Pause between moves to see the hints. The corner book opens the readable edition at any point. Tab, Enter, Space and Escape work from the first frame.

The reader runs offline. On GitHub, download **Poise-Book.zip**, unpack it and open the HTML locally. The [book guide](book/README.md) lists 20 chapters and their exercises. Try a landing, a circuit puzzle, a first-person room or a spreadsheet selection. The [activity guide](book/index.html#guide) holds 32 game and 16 productivity examples. Start from the decision that matters to the person using your product.

## Bring Poise into a project

Unpack **Poise-Tools.zip** and put `poise` on your path. It carries the kits and the [agent skill](skill/SKILL.md). Python 3.11 or newer is enough for the standard commands. In a source checkout, use `bin/poise` or install it with `python3 -m pip install .` inside a virtual environment.

```sh
poise sync . --runtime web --dry-run
poise sync . --runtime web
poise check .
poise check --profile wordless path/to/wordless-opening.html --json
```

Choose `web`, `swift`, `godot` or `all`. Keep the generated lock with the application. The [CLI guide](docs/CLI.md) covers native inventories, existing app profiles and conflict handling. Point the strict check at the actual wordless surface. Real work may need words for quantities, consent, recovery, accessibility and content.

| Kit | Entry |
| --- | --- |
| [SwiftUI](kits/swift/README.md) | Add the local `PoiseKit` package. Present `PoiseOrientation()` or use `PoiseSurface` and `PoiseMark`. |
| [Godot 4](kits/godot/addons/poise/README.md) | Instance `addons/poise/Orientation.tscn` or build with `PoiseTile`. |
| [Web and Electron](kits/web/README.md) | Install `poise-ui` as `@recluse/poise`. Import the CSS and use `orientation`, `mark` and `attention`. |

## Build an edition

On macOS, use Python 3.11+, Node 22+ with npm, Google Chrome, the Swift toolchain with macOS and iOS Simulator SDKs and Godot 4 with accessibility support on the path. Set `GODOT` to the engine executable if needed. The first release installs the locked browser dependencies and the matching Playwright WebKit if they are missing. Keep the Playwright browser cache on the Mac’s internal drive. Chrome and WebKit must each open the book directly from disk, with network access blocked. The release stays local until you publish it.

```sh
make release
```

The command rebuilds the reader, checks the two controls on all three opening screens, tests the macOS and Godot views, compiles for iOS Simulator, runs both browsers and exports the print edition. It compares the drawing ZIP from both browsers, runs the bundled command in an empty project, repeats the sync and verifies every archived file. The result is [releases/3.0.1](releases/3.0.1/).

| Delivery | Contents |
| --- | --- |
| `Poise-Book.zip` | Offline HTML, workbench, cover, 76-page book, seven print and SVG specimens, downloadable drawings and verification record |
| `Poise-Kits.zip` | Swift package, Godot project with addon, web package and specification |
| `Poise-Tools.zip` | Portable executable with embedded kits, coding-agent skill and command guide |
| `HUB_MANIFEST.json`, `POISE_MANIFEST.json`, `SHA256SUMS` and `CHANGELOG.md` | Matching inventories, archive and member hashes, release notes and edition date |

Use `make build` for an offline rebuild of the generated files and reader. `make check` compares the projections and checks the wordless entry. `make test` adds the full browser matrix. `make verify` checks the installed release against its source and checksums. Run `make reproduce` to build twice and compare every byte of the seven release files and both test reports. The comparison is recorded in `.qa/reports/repeat.json`. Repeated builds on the same print toolchain use the edition date, a fixed print origin, sorted files and fixed archive permissions. A change to Chrome, its font environment or the compression library can change the output. The [verification record](evidence/VERIFICATION.json) identifies the tested versions.

## Change a rule

Edit [spec/poise.json](spec/poise.json) for surfaces, luminance, curves, timing, marks, accessibility or the opening. Change the authored explanations in [spec/templates](spec/templates/). The builder projects these into the reader, reference, platform values, SVGs, manifests and package metadata. Run the release again and review the changes before shipping a new edition.

The [handoff](HANDOFF.md) distinguishes verified behaviour from human review and records runtime checks and simulation evidence. The [editorial website guide](docs/WEBSITE.md) adapts Poise to multi-page studio and static websites. The [writer’s guide](docs/WRITING.md) sets the calm computing standard for UI and UX text, the [information and settings budget](docs/COMPLEXITY.md) sets the structural standard for menus, disclosures, and preferences, and the [orientation and in-app support guide](docs/ORIENTATION.md) sets the standard for first-run entry, contextual help, and safe diagnostics. The [migration](MIGRATION.md) records the earlier studies and the [publication plan](docs/PUBLICATION.md) separates internal use from a possible public edition. Keep the repository and release private under the [current terms](LICENSE) and [third-party notices](NOTICE.md).
