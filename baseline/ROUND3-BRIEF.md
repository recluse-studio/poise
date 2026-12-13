# Round 3: atmosphere, sound, living light and calm (2 December 2026)

Drew played the second rebuilds and said what all of them still miss: "shading and atmosphering fog clouds smoke haze moving living nature elements quietly drifting in a procedural way", "procedural soundtracks and calm sound effects and lighting effects", and a strong store of calm-computing research "baked into the games too, and the productivity apps". The shared systems now exist. Your job is to bring one app up to the new baseline parts G, H and I without losing anything from the second rebuild.

## Read first, in full

1. `BASELINE.md`, `ATMOSPHERE.md` (part G), `SOUND-AND-LIGHT.md` (part H) and `CALM.md` (part I) in this folder. CALM.md governs where it amends G, H or C.
2. `REBUILD-BRIEF.md` in this folder: its boundaries, run commands and proof requirements still apply.
3. `../reports/Calm computing for games and tools.md`, at least its sections on games or tools and its 47 rules.
4. `../godot-pixel-kit/README.md`, including the atmosphere and audio-system sections, and the code in `../godot-pixel-kit/atmosphere/` and `../godot-pixel-kit/audio-system/`. Look at the atmosphere evidence in `../godot-pixel-kit/atmosphere/evidence/review/`. Note the critique it went through: fog must read as drawn mist banks, never flat slabs or stripes; shafts are tapered, anchored to a source and broken; cloud shadows are one step only.
5. Your app's `first-principles/` folder: README, `docs/DESIGN.md`, `docs/REVIEW.md`, the project, tests and the latest captures.

## What done means

**Atmosphere (part G).**
- Install the kit's atmosphere system into your project and feed it your app's palette. `make_ramps.py` must pass for your palette; extend your palette ramps if it does not.
- Give **every scene** a light story, cast and contact shadows, light pools and depth recession, and a cast list of living nature that belongs there. Write the cast list per scene in DESIGN.md.
- Register live targets, the bar and hint activity with the masks. Atmosphere must never cover or light a target.
- Add the in-app **still** control to your settings or level-grid screen (CALM rule 24).
- Tune each scene until it reads as calm, alive and Gothic-but-cozy, never busy.

**Sound (parts H and I).**
- Install the kit's audio system with your app's preset.
- Wire game events to `progress()`, `struggle()`, `phrase(name)` (cut scenes), `set_scene()` (scene changes), `note_input()`, and effects for every action: correct, wrong, pick up, place, success and milestone. Hints are silent.
- One persistent all-sound-off control.
- Replace any older audio the app used, unless the app's own stems are better used as an ambience bed inside the new system.

**Living light (part H3 as amended by CALM).** Lamps, stoves, windows and the moon breathe within the flicker cap. Solved steps light their surroundings, with event light rising over at least 0.5 s.

**Calm (part I).**
- Apply every rule for your kind of app. For games: no pressure mechanics. Natural endings at the end of a session, with no autoplay into the next lesson. After mastery, hints come only on request. Under reduced motion or still, the wrong-attempt shake becomes a still mark.
- For Veilmote: a 0.25 s effects-only preset. No interruptions. The ghost pointer runs once, on the sample only. One completion confirmation that stays until the next action. No pixelation or blur as a redaction mode.
- Record each calm rule's status in REVIEW.md.

**App-specific corrections from my review of your last captures** are in your assignment message; do them too.

**Proof.**
- All existing tests pass (update them where behaviour changed). Add tests:
  - masks are respected;
  - still and reduced motion freeze the atmosphere;
  - hint thinning;
  - sound events fire;
  - hints are silent;
  - natural endings;
  - post-mastery hints only on request.
- Captures in all sizes, as before, plus an 8-frame sequence (0.25 s apart) of two scenes in portrait. `fidelity.py` passes on all art and on captured frames. Look at the frames enlarged at full size; fix what reads as flat, busy or crude.
- Render a 60-second listening file of your app's music and effects over a scripted play-through into `evidence/`.
- Package with the next free build number (`release preflight`, then `release build`). No upload.

## Report (under 350 words)

Report on:
- what changed;
- the cast list per scene, in short;
- test counts;
- fidelity on art and frames;
- what the captures and sequences show (paths);
- the listening file;
- package path and build number;
- remaining weaknesses.
