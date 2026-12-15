---
name: poise
description: Use when designing, implementing or reviewing interfaces, wordless lessons, controls, accessibility and calm attention in games, tools and productivity apps with Recluse Studio’s Poise kits.
---

# Poise

Find `poise/spec/poise.json` or `spec/poise.json`. Read the companion `UNIFIED_SPEC.md` and `docs/REFERENCE.md`. Check the installed edition with `poise --version` and `.poise-lock.json`. Use the matching release. Keep project art, product language and input bindings with the host.

## Start with the decision

Name the object, what the person can change, the result they can inspect and the way back. Decide who sets the pace. Preserve aim and timing in live play, authorship in shared work, precision in a tool and position in a long document. A platformer can offer a safe landing and immediate retry. A puzzle can leave the piece selected after a miss. A first-person game can let the player look at a lamp and try its switch in a quiet room. A sheet can preview the actual cells and preserve the original values for Undo.

Build the first attempt, a miss, a recovery and a second arrangement. Teach one new relation at a time. Place the sign beside the object. Let an early action work. For a wordless opening, remove all visible instructions, labels, titles and tooltips. Keep the book control available. In the rest of a product, preserve the content, bindings, names, units, counts, captions, uncertainty and consent the person needs. Make irreversible consequences explicit before commitment.

## Use the kit

- Preview with `poise sync . --runtime web --dry-run`. Substitute `swift` or `godot` for a native host. Run again without `--dry-run`. Fail on conflicting edits. Keep the lock with the project.
- On the web import `@recluse/poise/index.css` and use `mark`, `brightness`, `attention` and `orientation`. Use real buttons. A decorative SVG inside a named button stays hidden from assistive technology. An independent mark needs a spoken name.
- In SwiftUI use `PoiseSurface`, `PoiseTileStyle`, `PoiseMark` and `PoiseOrientation` from `PoiseKit`. In Godot use `addons/poise/tile.gd` and `Orientation.tscn`. Connect the returned action, current state and outcome to the host. Preserve keyboard, controller and screen-reader focus through replacement.
- Use `--poise-ground` for charcoal, `--poise-bone` for the clearest ink and `--poise-wash` for the borderless rounded tile. Brightness runs from `--poise-disabled` through `--poise-quiet` and `--poise-rest` to `--poise-active`. Keep one primary action. Never encode a state in hue. Keep focus visible, including in forced colours.
- Use the 29 named vectors on the 24 × 24 grid. Keep round joins and caps, 1.5-unit strokes and 1-unit details. Keep contact dots where drawn. Give a mark a 44-unit control or 60 for touch. Check the smallest target over the busiest real frame.
- Set `--poise-answer` to the kit’s 140 ms response and `--poise-settle` to its 600 ms fade. No slides, bounces, spinners or celebratory loops. Reduced motion leaves the result visible. Announce each outcome once with a deterministic name, role and value. Always provide a direct alternative to drag or hold.
- Only the oldest visible unanswered choice may use `--poise-breath`, a 4 s change in brightness after 2 s of quiet. The opening starts with that single choice already waiting. Stop on input, concealment or resolution. Suppress motion during capture and protected play. Background work never breathes.
- A chosen lesson can show one steady hint at 10 s or three misses, then the result and route at successive 8 s intervals. Clear the hints on action. Pausing to think, type or read never starts a lesson. Keep Undo reachable. When a write reply is lost, keep the draft and reconcile the original operation before retrying.

## Verify the implementation

Run `poise check .` on the synced project and `poise check --profile wordless path/to/scene --json` on the actual wordless screen. In mixed HTML, mark its root with `data-poise-wordless`. For a native view, include the control and state inventory in `poise.ui.json` next to the implementation. Compare the control count with the live screen. Check the first hint while the tile has keyboard focus and again after a committed change. The brightness must rise in both cases. Fix violations at their source. Do not suppress failures with an empty fixture, an accessibility-only copy of the scene or an exception list.

Replay keyboard, touch, skip, reduced motion, high contrast, grayscale, interruption and recovery with input bots. Assert names and announcements against the platform accessibility tree. Measure first-use transfer with a second arrangement and record untested inputs separately.
