# Baseline addendum G: shading, atmosphere and living nature

2 December 2026. Drew, after playing the second rebuilds: "what all of them are missing is shading and atmosphering fog clouds smoke haze moving living nature elements quietly drifting in a procedural way."

This addendum adds part G to `BASELINE.md` and amends rule C7. Every rule in parts D and E still applies: atmosphere must be made of palette colours on the pixel grid, or it brings back the smooth-render look Drew rejected.

## G1. Shading: depth in the still picture

- Every scene has **one light story**: a key light (moon, lamp, window or sky), the surfaces it reaches, and the surfaces it does not.
- **Cast shadows** from tall things (trees, posts, figures, machines) fall on the ground in one consistent direction, in 1–2 flat bands.
- **Contact shadows** sit under every object and figure, so nothing floats.
- **Ambient occlusion** darkens creases and corners by one ramp step, where objects meet the ground or each other.
- **Light pools** fall where a light source is: 2–3 flat bands stepping up each colour's own ramp, never a gradient. Lamps, windows, embers and moonlit patches all have one.
- **Depth recession:** things further away step toward the scene's fog colour, by one ramp step per depth layer. Distance reads by value, not by blur.

## G2. Atmosphere: fog, cloud, smoke, haze

All atmosphere is **procedural, palette-stepped and grid-locked**.

- **Fog and mist** are low layers that drift slowly across the ground. They are built from world-anchored value noise, quantised to 2–3 bands. Where a band covers the scene, each colour steps one or two places along its own ramp toward the fog colour. No alpha blending into off-palette colours.
- **Cloud shadows** are large soft-edged shapes, banded into 1–2 steps, that slide slowly across the ground. They darken by one ramp step.
- **Smoke and steam** are particles built from grid-drawn puff clusters of 3–4 sizes. They rise, drift, grow one cluster size, thin out by stepping toward the background and vanish. They come from chimneys, lamps, stoves, the well and machines.
- **Haze and light shafts** are banded diagonal shapes from the key light. They step the colours under them one step lighter, with a slow breathing change of band width.
- **Motion:** noise fields scroll in world space at 2–8 game pixels per second. Positions snap to whole pixels. Layers at different depths move at different speeds (parallax). Nothing loops visibly in under 30 seconds.

## G3. Living nature

Small life drifts through every scene. Each element is a grid-drawn sprite of 2–4 frames, moved procedurally:

- **Insects:** moths near lamps, fireflies and gnats in damp places.
- **Plants:** drifting leaves and seeds, reeds and grass that sway in bands.
- **Birds and animals:** birds crossing high and far away, an occasional animal glimpsed at the edge of the forest.
- **Water:** ripples on water, rain or dripping in wet scenes.
- **Fire and dust:** embers above fires, dust motes in a lamp's light.

Behaviour is procedural: wander and flutter paths from noise, gusts that pass through all the swaying things together, a population that thins and gathers slowly. Each scene has a **cast list** in its app plan: which life, where, and how much.

## G4. Atmosphere must not compete with play (amends C7)

C7 said motion means only "this is next". Drew has now asked for ambient motion, so C7 becomes:

- **Ambient motion is slow, low-contrast and quiet.** It never uses the salient feature that marks a live target (A9). It stays out of the accent ramp where the accent marks something to touch, and it never pulses or blinks.
- **Hints remain the only fast or bright motion.** When the hint ladder is active, atmosphere around the target thins (fog bands withdraw from its area, critters steer away).
- **Live targets and the bottom bar are never covered** by fog, smoke or critters. A mask keeps a clear margin of at least 6 game pixels around each.
- **Reduced motion:** with motion off, atmosphere freezes into a still, composed state. Fog and shading stay; drifting and critters stop.
- **Budget:** atmosphere costs under 2 ms a frame on an A15 iPhone. Use the GPU for noise; keep particle counts in the tens.

## G5. Verification

- Captured frames with atmosphere running still pass `fidelity.py`. Every pixel is a palette colour, and the grid is intact.
- A short frame sequence (8 frames, 0.25 s apart) per scene shows drift without flicker: no pixel crawl on still objects and no single-frame noise.
- Tests confirm that targets and the bar stay unmasked, that hint activity thins the atmosphere, and that reduced motion freezes it.
- Captures are looked at enlarged and judged: does the scene feel alive and atmospheric while the next action stays obvious?
