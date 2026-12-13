# Baseline part K: the round-4 look, drawn in code

Version 1, 3 December 2026. Binding for Dimloom, Wiretinker, Wellroads, Reedpost and Veilmote. Part K overrides parts D and E wherever they disagree, and amends G and H as stated. Parts A–C (teaching), I (calm) and J (orientation) stand.

## What Drew asked for

After the round-3 builds, Drew said: "These apps do not look ok you are not following the pixel art aesthetic", "I know you can also add better environmental effects. Look at Enterprise", and "The isometric view and aesthetic in Woodland and the overall everything in Enterprise are the goal."

When image generation was started, he stopped it at once: "NO CODEX IMAGE GENERATION", "DO IT IN CODE", "I POINTED AT AESTHETICS", "Not something to copy wholesale".

He then approved the code-drawn Dimloom bench proof with "Yes, roll it out". That proof is `Dimloom/first-principles/art-source/round4/bench_proof.py`, and its enlarged render is `bench_proof@4x.png`. It is the quality bar for every app.

## Hard limits

- **All art is drawn in code.** Use numpy and PIL in Python for static art, and Godot shaders and nodes for live effects.
- **No image generation of any kind.**
  - No Codex.
  - No model images.
  - No downloaded or imported art.
  - No tracing.
- **Woodland and Enterprise are references for mood and look only.**
  - Copy none of their code, assets, scenes or signature objects.
  - Each app builds its own world.
  - Learn from how they look: the coarse isometric board, the near-black palette, the dithered ground, the lamp gloom, the haze, the dust.

## K1. Grid: 2 points per art pixel (amends E1)

**Why.** The round-3 builds drew one art pixel per point. At that size pixel art reads as smooth vector shapes. Round 4 doubles the art pixel.

**Kit settings.** Set the kit's `min_short_side` to 180 and `min_long_side` to 270, and the base viewport to 180 × 320. Typical game sizes are then:
- iPhone portrait (1170 × 2532): 195 × 422 at 6×;
- iPad Air 11-inch portrait: about 205 × 295;
- Mac default window: 180 × 320.

**Hits.** Hit areas are at least **30 game px** (60 pt). The kit's `MIN_HIT` becomes 30.

**Scaling art and UI.**
- Draw all art at the size it appears.
- Do not upscale round-3 art. Redraw it.
- Kit UI textures (buttons, bubble, ghost hand, bar, door) are redrawn at the new grid, not scaled.

**Text.** Text is rare: the app name on the title frame, Reedpost's optional spoken lines and Veilmote's chrome. It uses a pixel font with glyphs about 5–7 art px tall, drawn in code.

## K2. Palette: dark, small, ramp-built (amends D3)

**Size.** 16–24 colours per app, organised as named ramps (dark to light).

**Ramps:**
- a **shadow ramp** of 5 near-black violet-greys (the bench proof's runs from `#09080d` to `#2b2431`);
- one or two **material ramps** of 5–7 steps (wood, stone, water, reed, brass);
- a **cold light ramp** of 3–4 steps (moon, window, mist);
- a **warm accent ramp** of 2–3 steps. The accent is kept for light sources and for "this is next". Nothing else may use it.

**Value budget.**
- About **two thirds of every frame sits in the darkest third of values**.
- Light is scarce, so it means something.
- Measure this on each capture: report the share of pixels in the bottom third of luminance. The target is at least 60 %.

## K3. Texture: ordered dither on still surfaces (amends D4)

The round-3 dither ban is one reason the builds looked flat. Round 4 uses a 4 × 4 Bayer ordered dither, under these rules.

**Where it is used:**
- material texture: wood grain, stone, soil, water surface, plaster;
- the edges between light bands;
- haze, mist and fog edges;
- the vignette into the void.

**How it is anchored.**
- The pattern is **anchored to world coordinates**, so a still surface never crawls when the camera or atmosphere moves.
- `r4.Canvas` does this. In shaders, index the Bayer matrix by world pixel, not screen pixel.

**Where it is not used.** Nothing that moves is dithered: characters, critters, boats, held items, the ghost hand. These use flat steps with selective outlines (D5–D7 stand).

## K4. View and composition: the board as a diorama

- **The play surface is a 2:1 isometric board**, like Woodland's board view: a bench, a yard, a crossroads, an inlet.
- Behind or above it sits a back plane that gives depth: a wall and window, a treeline, a horizon or the sky.
- **Objects have volume:**
  - top faces and side faces in two values;
  - lips that catch light;
  - seams and occlusion where things meet;
  - contact shadows, so nothing floats.
- **Props at the edges tell the story** without competing with the target. They are smaller and darker, and are never in the accent.
- **The target sits in the light. The rest falls into gloom**, and a vignette steps the frame edges into the void.

## K5. Light: a stepped, organic, two-key story (amends D2 and G1)

**Two light sources.** Each scene has a warm source (lamp, lantern, window glow, embers) and a cold counter-light (moon, sky, window). The warm one lights the play.

**Light pools:**
- 3 bands up each colour's own ramp;
- their edges are **warped by noise and dithered**, so they read as light on a surface rather than a drawn ring. The round-3 Dimloom rings are the failure case.

**Shadow:**
- Occlusion darkens by one step under walls, rails and overhangs.
- Cast shadows fall in one direction.

**Lighting by ramp step only.** Light and shadow move colours along their own ramp in whole steps (`r4.Canvas.shade`, or the kit's LUT shader). Never multiply RGB and snap.

## K6. Living atmosphere in the engine (the Enterprise lesson; amends G2 and H3)

Enterprise's richness comes from live light and air over still art. That means:
- fixtures with pools;
- a charcoal ambient;
- haze with curling eddies and rolling banks;
- dust in the light;
- slow lamp variation;
- named moods.

Round 4 does the same, in each app's own way, palette-only.

**Moods.**
- Each scene has `atmosphere.json` with **at least 3 named moods**, for example dusk, deep night, rain and first light, or calm, draught and storm-passing.
- A mood sets the light levels, haze density, mist height, dust count and the music's scene key.
- Moods change slowly (over at least 20 s), driven by play and time: lesson progress, idle and session length.

**Live light.**
- Every light source has a runtime pool. It breathes by stepping one band at a time, within the CALM flicker cap.
- Event light (a solved step) rises in band steps over at least 0.5 s.
- Swinging lamps move their pool.

**Haze:**
- a world-anchored, quantised noise field with slow **curl or eddy motion**;
- rolling banks at different depths (parallax);
- dithered edges;
- it lightens by one step inside light cones and darkens by one step elsewhere.

**Mist banks:** drawn, wavy and broken, never slabs or stripes. They drift at 2–8 art px per second.

**Dust and motes:** 10–30 single-pixel motes drifting in each light cone, lit only inside it.

**Living nature (G3)** is redrawn at the new grid:
- moths at lamps;
- fireflies;
- reeds swaying in bands;
- ripples on water;
- distant birds;
- embers.

**Budget and calm:**
- All of this goes through the ramp-LUT atmosphere shader (copy the kit's into the app and extend it, for example by adding world-anchored dither at band edges).
- Every captured frame stays palette-only.
- Masks, hint thinning, still and reduced motion (G4, CALM 24) still apply.
- The budget is under 2 ms a frame on an A15.

## K7. Characters, creatures and small objects (amends D7 and D10)

- Design at the new grid, silhouette first: a figure is about 12–22 art px tall.
- Use flat steps, 3–4 values per material and a selective outline.
- Animate with 2–4 held poses at 8–12 fps.
- Eyes are 1–2 px placed with intent.
- Lenses, switches, gates, plugs, letters and icons are drawn directly on the grid with volume: a top, a side, a highlight pixel and a contact shadow.
- Do not reuse round-3 sprites by scaling. Redraw them.

## K8. Orientation (part J) is part of round 4

Every game builds part J fully:
- the G1 title frame (the world, with the name drawn into the scene);
- G2, the establishing move;
- G3, the goal bubble;
- G4, lesson 1 within 10 s;
- G5, the door and help card;
- the J2 returning-player flow;
- the J5 acceptance criteria as tests.

Veilmote builds J4 (V1–V4).

The title frame is each app's showpiece. Hold it to the bench proof's standard.

## K9. Veilmote

Veilmote is a Mac utility, so part K applies only to its own drawn surfaces:
- the empty-state strip and tray;
- the sample card;
- the toolbar glyphs;
- the help panel.

These surfaces use the dark palette, the 2 pt grid and dithered material, with a quiet, slow, living touch in the empty state only (a slow mote of dust, a lamp breath), and none while the person works.

**What does not change:**
- the photograph is never pixelated or tinted (E4);
- the calm rules for tools stand: effects-only 0.25 s, no interruptions.

## K10. Proof

1. Each app's tests pass, plus new tests:
   - for the new grid sizes;
   - for part J's criteria;
   - for mood changes being slow and palette-only;
   - for still and reduced motion freezing the haze, dust and breathing.
2. Captures at 1170 × 2532, 2532 × 1170 and 1640 × 2360 (Veilmote: its window sizes):
   - the title frame;
   - each part J stage;
   - the first five lessons;
   - a hint step;
   - a cut scene;
   - a later play state;
   - two moods of one scene.
   Add an 8-frame sequence (0.25 s apart) of the title frame and one play scene.
3. Every captured frame is palette-only at 1× (`r4.check_png` or the kit's check). Report colours used and the dark-value share (K2).
4. **Look at every capture enlarged next to `bench_proof@4x.png`.** Fix anything that reads as:
   - flat or vector-like;
   - too bright;
   - busy;
   - floating;
   - ringed;
   - copied.
   The question to answer is whether this frame belongs beside the bench proof.
