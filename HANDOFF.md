# 6.3-hand-off · Poise 3.0.1

December 13, 2026 · Recluse Studio · Private edition

[Try the opening](book/index.html) · [Go straight to the book](book/index.html#cover) · [Read the technical standard](UNIFIED_SPEC.md) · [Get the release](https://github.com/recluse-studio/poise/releases/tag/v3.0.1)

The shared system now lives in this repository. Open `book/index.html` locally. The centre tile takes three presses. The book in the corner works at every step. A person who pauses after choosing to try the lesson gets a little more information. A person who has yet to begin can wait indefinitely.

![Four phone captures. A tap mark gives way to a diamond above a tray. The diamond settles in the tray and Undo appears underneath. The final view restores the diamond to its starting position.](evidence/Opening.png)

This patch keeps the [first private release](releases/3.0.0/) available. Focus and hover used to hide the first hint. Now the tile brightens after ten seconds, even after placement or with reduced motion. The next two hints show what will change at 18 and 26 seconds. The checker also looks at individual control names and changes made through scripts or styles. Printed links start from a fixed page position.

## Ready for internal use

- [x] **One design standard.** The [source](spec/poise.json) holds surfaces, brightness, 140 ms response, 600 ms settle, the four-second waiting cue, hint timing, drawings and spoken results. The [crosswalk](spec/crosswalk.json) accounts for all 45 baseline rules. One question can ask for attention. Active play, typing and recording take priority.
- [x] **Games and productivity.** The [48 briefs](spec/contexts.json) cover 32 game situations and 16 work situations. Eight playable lessons include a platformer, circuit puzzle, first-person room, tactics, rhythm, spreadsheet, audio edit and file transfer. The host owns content, stakes, input and the user's work.
- [x] **Art and research.** All 508 former hub files have a [record](evidence/MIGRATION.json). The 97 study assets retain their original hashes. The atlas includes 56 Woodland and 89 Understory entries. Character art stays out of the shared interface. The [film and its sources](assets/explainer/README.md) stay in the private archive here.
- [x] **Book and downloads.** The [20 chapters](book/README.md) run offline. The [print edition](book/Poise.pdf) has 76 pages. There are [seven specimens](book/Poise-Marks.pdf) and [278 drawing files](book/Poise-Drawings.zip). Each of the 29 core SVGs matches its runtime file.
- [x] **Runtime kits.** [PoiseKit](kits/swift/README.md), the [Godot addon](kits/godot/addons/poise/README.md) and [web package](kits/web/README.md) share the lesson and the same offline reader. The Mac accessibility order starts on the tile. Earlier Godot 4 hosts without native accessibility properties need an assistive adapter.
- [x] **Adoption.** The [command](docs/CLI.md) and [agent skill](skill/SKILL.md) ship together. A clean sync installed 115 managed files. A second sync changed none. With all optional study assets the count was 153. The [migration guide](MIGRATION.md) covers the older hub. Its inventory and seven edition tests passed. Existing applications retain their earlier imports.
- [x] **Delivery.** `make release` rebuilds, tests and packages [the private edition](releases/3.0.1/). The three archives hold 116 entries. The fourth deliverable records the inventory, changelog and checksums. `make verify` compares the installed edition with its sources. The [verification record](evidence/VERIFICATION.json) carries the exact versions and hashes.

## Checks on this edition

| Check | Result |
| --- | --- |
| `bin/poise check book --json` | Pass with zero violations and no exceptions. Two controls, four transition labels and 29 kit labels. The SwiftUI and Godot openings each passed with both controls counted. |
| Chrome 158.0.8127.109 and WebKit 27.2 | Seven complete flows and 38 axe scans per engine. Each checked 56 button names, the 29 marks, all three hints, the first hint before and after placement in two display modes and the shortcut from three stages. No violations, script errors or network requests. |
| Reader and exercises | 14 suites in Chrome and 13 in WebKit. Each covered 229 layouts, 59 additional axe scans, 240 scene measurements and 12 independent launches. No overflow or reported violations. |
| Contrast and artwork | Axe left 19 Chrome and 18 WebKit contrast cases for follow-up. Sampling 425 and 422 rendered targets respectively found no unreadable or low-contrast cases. Both downloads matched byte for byte, including 165,888 pixels checked per browser. |
| Commands and web | 37 Python tests and eight web tests passed. The installed wheel and packed npm module worked in fresh projects. The packaged checker rejected 12 deliberately broken screens and scripts. It agreed with an independent validator on 30 valid and 12 invalid control inventories. |
| SwiftUI | 16 tests passed. The Mac accessibility tests pressed the real controls and checked 29 drawings and three off states. The iOS 17 simulator target compiled with SDK 27.0. |
| [iPhone 16e simulator](evidence/PoiseKit.png) | On iOS 27.0, both button names and the spoken value matched at all four steps. Three accessibility presses completed the lesson. A separate press on the book opened it immediately. Both routes loaded the local book. |
| Godot 4.7.2 | Editor import and scene launch passed. All 116 checks passed. |
| Print | Apple PDFKit opened all 83 pages and found 246 links. No blank pages, missing destinations or local file links. The print check also verified 27 internal destinations and 102 crosslinks. |
| Rebuild | `make reproduce` ran two complete releases. All seven files matched byte for byte and both test reports agreed. All six checksums verified. A third run from the LaCie checkout matched both. |
| Upgrade from 3.0.0 | The first attempt protected a local edit. A dry run made no changes. With the conflict resolved, the upgrade refreshed 28 of 153 managed files. A separate project note survived and a repeat changed nothing. |

Both browsers opened the local file directly with network access blocked. Apple’s WKWebView also loaded the Swift package resource from disk and completed the lesson. The browser runs included keyboard, pointer, reduced motion, high contrast, grayscale, phone and combined settings.

## Human review and publication

- [ ] **Observe first use.** Let someone unfamiliar with the system try a game and a work example. Record what they expected to change, what they thought Undo would do and whether they found the book. The automated runs establish behaviour. They cannot establish comprehension.
- [ ] **Listen on the target devices.** Check VoiceOver phrasing and focus with a real keyboard, touch and controller. Confirm the host’s Godot accessibility route and how the book opens on each platform.
- [ ] **Choose public terms before any public release.** The [publication plan](docs/PUBLICATION.md) recommends a separate demonstration with a clean history, a name and rights review, and distinct terms for code, drawings, writing and studio identity. Keep this full edition private.
