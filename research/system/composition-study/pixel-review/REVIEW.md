# Composition study: pixel review, revision 1

14 November 2026, America/Chicago. This is a rendered design review, not a new source-research pass, released contract or product implementation. The previous study source and its manifest remain unchanged. The original sheet's “source/XML checked only” caption is preserved as historical evidence; this record supplies the later raster review.

## Inspected artifacts

- [Original sheet](original-sheet.png), 1120 × 720; [original size atlas](original-size-atlas.png), 1000 × 740.
- [Revised size atlas](revised-size-atlas.png), 1000 × 740. All seven families appear at 24, 32 and 48 raster pixels. Grayscale columns include 24 and 48; the original atlas also includes 32 grayscale.
- [Desktop action comparison](combinations-desktop.png) and [neutral-palette comparison](combinations-grayscale.png), 1230 × 950.
- [Initial compact comparison](combinations-compact-initial.png), 390 × 1310; [revised compact comparison](combinations-compact.png), 390 × 1470.
- [Action/state study](phase-study.png), 1160 × 650.

All eight PNGs were opened and inspected. Rendering used installed `rsvg-convert 2.62.3` with Cairo 1.18.4 and Pango 1.58.0, locally and sequentially. No browser, engine, server, foreground session or GPU lease was started. The parent explicitly authorized this bounded render. This is a static CPU rasterization route, not a retry of a previously denied product launch or server bind.

## Findings and bounded changes

| Observation in the rendered artifact | Change or decision | Limit |
|---|---|---|
| CF01's entering stroke intersects the upright contour, producing a visible plus-like crossing. | Revision 1 places the entry above the upright endpoint and retains a visible opening. | Removes that crossing; does not establish “receive” as its interpreted meaning. |
| Scaled source strokes are under one raster pixel at 24 px in several families: e.g. CF02 is 5 × 24 / 164 = 0.73 px. Fine joins/gaps become faint. | Normalize revision 1 to a 24-unit grid with a 1.7-unit stroke. Retain explicit gaps; compare at 24/32/48. | This improves visible weight in these renders, not a universal minimum or device guarantee. |
| CF02 and CF03 both resemble joined footprints; CF03 remains visually dense around its stepped link at 24 px. | Keep CF03 as a paired-state relation beside actual content, not a standalone copy/restore command. | Thickening does not remove semantic collision. No accepted isolated symbol vocabulary. |
| CF05's notches and CF06's nested objects are crowded in the original 24 px samples. | Open CF05's central gap; simplify the generic CF06 seed to two placeholders. | Scope must draw the actual affected set; the two placeholders never mean “exactly two.” Further tiny-detail tests remain open. |
| The isolated CF02 is identical for task-card move and copy, and omits Pegwell's jumped-peg removal. | Preserve actual before/after object occupancy in the composed candidate. Pegwell keeps all three affected holes; copying retains the source card. | Observed differences are available to inspect. Correct novice interpretation is untested. |
| The initial compact C panel reduces Dimloom to a 48 px 5×5 board; the lit-lens centers and scope become minute. | Increase compact C boards to 86 px and enlarge the panel from 70 to 110 px. Keep the failed initial render for comparison. | Compact sheet is static and vertically scroll-sized; this is not proof of a usable live viewport or input targets. |
| Original and neutral-palette action sheets retain occupied/empty holes, lit/dark lens structure and remaining source-card count. | Keep these distinctions in shape, fill and actual state rather than hue. | Reviewer inspection of these pixels only; not color-vision simulation or participant testing. |
| The same isolated action mark appears under preview, accepted-unsaved, retained and failed states. Pending and failed share the same working/retained arrangements. | Show proposed state separately and maintain explicit working/retained snapshots. Do not promote dashed/hatched stops to accepted status semantics. | State meaning still relies on the sheet's explanatory labels. Pending-versus-failed remains unresolved; exact accessible/help language remains required. |

The revised forms are original source geometry. No proprietary project mark, Unicode pictograph or stock command icon was imported. Seven construction families remain seven; this review has not earned new action coverage merely by drawing combinations.

## Source-bound comparison

`render-study.mjs` imports the unchanged `system/reference/reference-core.mjs`. Pegwell PW16 applies `11 → 10 → 9`, changing the displayed `[9,10,11]` fragment from empty/occupied/occupied to occupied/empty/empty; the full masks are retained in `FIXTURES.json`. Dimloom uses its actual center-press rule: mask `145536 → 0`. These are fresh diagram renderings of the existing reference's mechanics, not screenshots of the running reference or new product acceptance tests. The reference's own implementation, accepted art and prior browser receipts are preserved.

Task-card move/copy is a conceptual productivity fixture: move changes `[present,absent] → [absent,present]`; copy changes it to `[present,present]`. It is not an Enterprise implementation. The phase sheet also uses this conceptual fixture and simulates no actual storage contract.

A supplies actual arrangements; B exposes the collision in an isolated compact form; C keeps the arrangements alongside a compact relation. C does not yet demonstrate a space or learning advantage over A. The paired relation may be redundant. Test whether it earns its space rather than assuming visual consistency makes it useful.

## Adoption delta and remaining proof

1. Use the revised normalized geometry only as the next proposal, not a shipping symbol set. Original revision 0 stays intact for comparison.
2. Never shrink the actual consequence until the removed/retained objects are no longer inspectable. For these specimens the 48 px lens board was rejected; 86 px is a review candidate, not a universal rule.
3. Do not map move/copy or action/state to an identical standalone mark. Bind the relevant actual effect, scope and phase, and expand or use exact language if the distinction still fails.
4. Before any consumer adoption, implement one bounded interactive comparison with synchronized focus, inspection/preview/commit/cancel/recovery and real semantic names. Test live play and explanatory-diagram reading separately, then cross-situation transfer. No consumer checkout or pending F11 patch is modified here.

Not performed: live interaction, browser layout, keyboard/switch/voice or screen-reader clients, device scaling, motion/mute/haptics operation, native storage, novice/participant or cross-cultural studies. SVG titles do not establish accessibility of a future interface. Reviewer labels and explanatory copy are not counted as wordless success. Public publication and shared blog outputs remain held.

## Reproduction and retention

`node render-study.mjs` regenerates the final SVG sheets and fixture record from retained source. Render each SVG with `rsvg-convert -o <name>.png <name>.svg`. The initial compact SVG is retained separately and is not overwritten by the generator. Render the original parent `FORM_STUDY.svg` to reproduce `original-sheet.png`.

The project-local files are on verified LaCie `/dev/disk7s1`. These eight renders have distinct comparison or failure-evidence roles; there are no unowned intermediate renders to retire. The file claim ends at handoff; no process is left running. Source, manifest and unique evidence are retained for the next bounded comparison. No system-volume recovery or reclaimed-storage amount is claimed.
