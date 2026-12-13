# Recluse microapp baseline: wordless onboarding and pixel fidelity

Version 1, 2 December 2026. Binding for Dimloom, Wiretinker, Wellroads, Reedpost and Veilmote, and for every later Recluse microapp.

Drew tested the five first-principles builds on 2 December 2026 and found two failures:
1. **Fidelity:** the art still reads as crude and not as 2D pixel art, even where premade Woodland sprites were used.
2. **Onboarding:** there is none. It is not obvious how to start the app or play it.

The evidence and the reasoning behind each rule are in `../reports/Wordless onboarding and pixel fidelity.md`, with raw notes in `../research_notes/Wordless onboarding and pixel fidelity/`. Rule numbers here match that report's 40 rules. Tags: **[M]** measured evidence, **[D]** designer or platform practice, **[I]** inference to be calibrated by testing.

## Why both failures happened

The art left every pixel to a brightness threshold: continuous lighting, a 4×4 average, a 13-step grey ramp and screen-space Bayer dither. That produces pillow shading, banding, orphan pixels, muddy automatic anti-aliasing and a dither that swims, all of which pixel artists name as the marks of unauthored work. Vector lines, rounded glass panels and a system font drawn at device resolution then sat on top, so two pixel sizes shared the screen.

The onboarding left every element available at once. Each app opened onto its full surface, with every control in the bar and every object live, and asked a newcomer to work out the rule. The evidence says to do the opposite: a 10-year-old holds about two new things at a time, and the best wordless games give exactly one thing to do, block progress until it is done, and add one element at a time.

## Part A: the child's budget

These limits apply to every screen a new player meets. A "novel item" is any symbol, rule, goal or gesture the player has not yet used successfully.

| Rule | Limit |
|---|---|
| A1 (rule 1) [M→I] | At most **2 novel items** on screen at once; never 3. Basis: children of 10–11 hold about 2.4 visual items, adults 3.6. |
| A2 (rule 2) [D] | **One new element per lesson**, in a space where it is the only new thing. |
| A3 (rule 3) [I] | A new element is used successfully and independently **2 to 3 times** before the next appears, and it recurs later. Progress is gated on success, never on time. |
| A4 (rule 4) [I] | **One goal plus at most one interacting constraint** for a new player. |
| A5 (rule 5) [I] | The whole app's symbol vocabulary is **at most 8**, reached gradually. Each app lists its vocabulary in its plan with the lesson that introduces each symbol. |
| A6 (rule 6) [M→D] | Icons show **the result on the object**, or use conventions children already know (undo arrow, restart loop, a grid for "all levels"). |
| A7 (rule 7) [I] | Required gestures are **tap and drag only**. No required long-press, double-tap or pinch. |
| A8 (rule 8) [D→I] | Touch targets at least **60 pt drawn on iPhone**, hit areas larger than the drawing. 44 pt minimum on Mac. |
| A9 (rule 9) [M→I] | Everything actionable differs from the background by **one salient feature**, used consistently. Decoration never uses that feature. |
| A10 (rule 10) [M→I] | **Modeless.** The same gesture never means two things. |
| A11 (rule 11) [I] | Layouts stay put from level to level. |

## Part B: the first minute and beyond

| Rule | Requirement |
|---|---|
| B1 (rule 12) [D] | Launch opens **straight onto the playable surface**. No splash, menu, slide deck or agreement first. |
| B2 (rule 13) [D] | The first screen has **exactly one obvious action**, and its first correct use **cannot fail**. |
| B3 (rule 14) [D] | **Every teaching level is unsolvable without its principle**, and every shortcut around the lesson is closed (Voinov's test). |
| B4 (rule 15) [D] | Logic content: **observe before build.** |
| B5 (rule 17) [D] | In story scenes the first object stands out by **light or motion**, and other objects are **absent** until the current lesson is understood. |
| B6 (rule 18) [D] | A second verb arrives **only after the first has succeeded**. |
| B7 (rule 19) [M→I] | Characters, objects and colours look the same in every scene. Cause and effect appear in adjacent beats. |
| B8 [I] | **Controls appear when first needed** (progressive disclosure). A control the player cannot yet use is not shown. The bottom bar grows as the player learns; it never starts full. |

## Part C: feedback, hints and failure

| Rule | Requirement |
|---|---|
| C1 (rule 20) [M→I] | **Every tap on the play surface gets a visible and audible response**, wrong taps included. |
| C2 (rule 21) [D] | A wrong attempt is **unmistakably and harmlessly wrong**, ideally comic (bounce back, shake, huff). Never a partial effect that looks almost right. |
| C3 (rule 22) [D] | **Every action is reversible**; undo and restart are pictures; no dead ends and no error dialogs in play. |
| C4 (rule 23) [I] | **The hint ladder**, one shared component in every app: (0) nothing; (1) after **10 s** without a correct action, or after **3 wrong attempts**, a single pulse on the one next target; (2) after a further 8 s, the background dims around that target and a goal picture appears; (3) after a further 8 s, a **ghost hand** performs the exact action in the player's own view, then hands back. Any input stops the current step. A step is retired for good once the player has used that skill unaided twice. |
| C5 (rule 24) [D] | Story games show **the goal as a picture in a thought bubble**. A full walkthrough of the current scene only sits behind a small gate a 10-year-old can clear. |
| C6 (rule 25) [M→D] | Guidance fades after mastery; hints can be switched off; "how to play" (the first lesson) is replayable from the level grid. |
| C7 (rule 26) [D] | Motion means only "this is next". No perpetual pulsing; nothing animates at the screen edge for decoration. |

## Part D: art fidelity

| Rule | Requirement |
|---|---|
| D1 (rule 27) [D] | Art is produced **at final resolution, one sample per pixel, no anti-aliasing**. If supersamples are used, each pixel takes the **majority label, never the mean**. |
| D2 (rule 28) [D/I] | Light is quantised into **2 to 4 flat bands per material** from one light (upper left). No continuous gradients; no shading concentric with the outline. |
| D3 (rule 29) [D] | Each material has a **3 to 5 step ramp** with clearly separated values; darks lean cool and lights lean warm (the existing Recluse greys already do). The app's whole palette is fixed at **16 to 32 colours**, including one accent ramp of 3 to 5 steps. |
| D4 (rule 30) [D] | **No screen-space Bayer dither** on sprites or anything that moves. Dither only as deliberate texture on large still areas, anchored to the object. |
| D5 (rule 31) [D] | Outlines are **1 art pixel, selective and light-aware**: from object, depth and surface-angle edges, on the nearer pixel only, darker on the shadow side, lightened or dropped on the lit side, absent where things meet the ground. No black lines inside a shape. |
| D6 (rule 32) [D] | Every generated sprite gets **cleanup passes**: remove orphan pixels, remove L-corners, regularise step runs, no 1-pixel protrusions. |
| D7 (rule 33) [I] | Small symbolic things (lenses, switches, gates, wires, icons, items, about 32 px and under) are **drawn directly on the pixel grid** from authored templates, not rendered from 3D. Larger figures are designed silhouette-first at target size, then rendered with the label pipeline. |
| D8 (rule 34) [I] | Every image passes the **automated fidelity check** (orphans, step-run irregularity, banding, pillow contours, colours per object, dither coverage, outline variation) against thresholds set from reference sprites. A failing image is not shipped. |
| D9 (rule 35) [D/I] | Animation uses **held poses at 8 to 12 fps** on whole-pixel positions. |
| D10 [I] | **Woodland sprites are not used as they are.** Their sheets came from the old dithered pipeline. Characters that stay (the owl, the beetle) are re-rendered from their own models through the new pipeline. |

## Part E: one pixel grid on screen

| Rule | Requirement |
|---|---|
| E1 (rule 36) [D] | Everything, **UI and text included**, renders in one low-resolution viewport: `window/stretch/mode="viewport"`, `window/stretch/scale_mode="integer"`, `window/stretch/aspect="expand"`, base size **360 × 640** game pixels. On these devices that gives 3× on iPhone (393 pt wide), 4× on iPad Air and 11-inch iPad Pro, 5× on 13-inch iPad Pro, with the extra length becoming extra game pixels. |
| E2 (rule 37) [D] | Nearest filtering everywhere, `snap_2d_transforms_to_pixel` and `snap_2d_vertices_to_pixel` on, whole-pixel positions, no free rotation of sprites. |
| E3 (rule 38) [I] | **No anti-aliased vector UI and no system font.** Text uses the shared Recluse pixel font; panels are 9-slice with pixel-drawn corners; icons are drawn on the grid. Every `draw_line`, `draw_arc` and `StyleBoxFlat` in the play UI is replaced. |
| E4 (rule 39) [I] | HUD insets come from the safe area converted to whole game pixels; world art runs full-bleed. **Veilmote's photograph is never pixelated**; only its chrome, empty state and instructions follow the grid. |

## Part F: verification

| Rule | Requirement |
|---|---|
| F1 | Every app ships with a **lesson script**: an ordered list of lessons, each naming its one new element, the setup that makes it unsolvable without that element, the graduation count, and its hint-ladder target and demonstration. |
| F2 | Automated tests walk the lesson script as a newcomer would: only the next lesson's target is live, wrong taps get a response, the hint ladder fires at its timings and retires. |
| F3 | The fidelity check (D8) runs on every image in the build and on frames captured from the running game. |
| F4 (rule 40) | **Cold-start test before submission.** Rounds of about five 10-year-olds individually plus first-time adults, no briefing. Record time to first correct action, unaided completion of the first loop, failed taps before success, recovery from a deliberate error, and what each icon means to them afterwards. Drew's play-through is the first round. |
| F5 | Every icon-only control keeps a VoiceOver label stating its meaning. |

## Shared components to build once

1. **Label pixel renderer** (`_shared/code-first-art/pixel.py`). Replaces the brightness-to-ramp back end of `sculpt.py`: one sample per pixel (or majority label), material ID, 2 to 4 light bands, fixed per-material ramps, selective light-aware outline, cleanup passes. Same scene description, so existing models carry over.
2. **Grid drawing kit** (`_shared/code-first-art/grid.py`). Bresenham lines with L-corner removal, stored pixel circles and ellipses, templates for icons and small sprites, 9-slice panel generator.
3. **Fidelity checker** (`_shared/code-first-art/fidelity.py`). The seven checks of D8, run over a folder of PNGs or captured frames; exits non-zero on failure.
4. **Recluse pixel font.** Digits, capitals and the few lower-case letters needed, drawn on the grid at 5×7 and 7×9, exported as a Godot font resource. Only for the rare text the apps keep (road signs, VoiceOver is separate).
5. **Godot pixel kit** (`_shared/godot-pixel-kit/`, copied into each project). Viewport settings, safe-area to game pixels, 9-slice panel, icon button, tap feedback (squash plus sound), and the **hint ladder** node driven by each app's lesson script.
