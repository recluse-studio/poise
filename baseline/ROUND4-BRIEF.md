# Round 4: the brief for each app (3 December 2026)

Drew approved the code-drawn Dimloom bench proof with "Yes, roll it out". Your job is to rebuild one app to part K (the round-4 look) and part J (orientation), keeping everything that works from rounds 2 and 3.

## Read first, in full

1. `ROUND4.md` (part K) and `ORIENTATION.md` (part J) in this folder, including part J's section for your app.
2. Background, still binding where part K does not override it:
   - `BASELINE.md`;
   - `ATMOSPHERE.md`;
   - `SOUND-AND-LIGHT.md`;
   - `CALM.md`;
   - `REBUILD-BRIEF.md` (its boundaries, run commands and packaging steps).
3. The quality bar:
   - `../../Dimloom/first-principles/art-source/round4/bench_proof.py`;
   - its `bench_proof@4x.png` (look at it).
4. The kit: `../code-first-art/round4/r4.py`, which provides the canvas, ramps, world-anchored dither, noise, light pools, mist banks, haze, vignette, iso helpers and the palette check.
5. Your app's `first-principles/` folder:
   - the README;
   - `docs/DESIGN.md` and `docs/REVIEW.md`;
   - the project and its tests;
   - the latest captures.
6. Skills:
   - `~/.claude/skills/pixel-art-craft/SKILL.md`;
   - `~/.claude/skills/recluse-aesthetic/SKILL.md` (aesthetic only; its image-generation routes do not apply);
   - `~/.claude/skills/digital-hygiene/SKILL.md`.

## Absolute rule

**Draw everything in code.**
- Never use Codex, any image model, downloaded art or tracing.
- Woodland (`../jeffries`) and Enterprise (`../enterprise`) may be looked at for mood only. Copy nothing from them: no code, no assets, no scenes.

If you cannot reach the look in code, say so in your report. Do not reach for another route.

## Unfinished edits you inherit

Three fix agents were stopped part-way on the morning of 3 December, between 05:30 and 05:45. Their edits are in:

- **Dimloom:**
  - `godot/scripts/main.gd`;
  - `godot/pixelkit/atmosphere/atmosphere.gd`, `atmosphere.gdshader` and `atmosphere_layer.gd`;
  - `art-source/dimloom_pool_light.py`;
  - `godot/data/bench_light.png`.
- **Wellroads:**
  - `art-source/wr_px.py` and `wr_cut.py`;
  - `godot/scripts/main.gd` and `atmos_scenes.gd`;
  - the app's atmosphere shader and layer.
- **Reedpost:**
  - `art-source/reedpost_world.py`;
  - `godot/scripts/main.gd`;
  - the app's atmosphere shader, layer and `drifters.gd`;
  - the plates and atmos art for the shore;
  - a stray `godot/tests/probe_scale_tmp.gd.uid`, which you may delete.

Start by running your app's tests. Keep what helps, and repair or undo what is broken. Round 4 replaces most of the art anyway.

## What done means

1. **Grid (K1).**
   - Apply the 2 pt grid: min 180 × 270, MIN_HIT 30.
   - Re-lay out the play UI for it.
   - Redraw the kit UI textures your app uses at the new size, in your app's copy of the kit.
2. **Palette (K2).**
   - Build your app's dark, ramp-built palette with `r4.Palette`.
   - Feed it to the atmosphere LUT.
   - Record it in DESIGN.md.
3. **Art (K3–K5, K7).**
   - Redraw every scene, board, object, character and UI glyph with `r4.py` at the new grid.
   - Each scene has an isometric board with volume, two keys of light, stepped organic pools, world-anchored dither on still materials, occlusion, contact shadows and a vignette.
   - Moving things use flat steps.
4. **Living atmosphere (K6).**
   - Each scene gets moods in `atmosphere.json` (at least 3), runtime breathing light pools, eddying haze, mist banks, dust in light cones and your living nature, all palette-only through the LUT shader.
   - Extend your copy of the shader for world-anchored dither at band edges.
   - Masks, hint thinning, still and reduced motion still apply.
5. **Orientation (K8, part J).**
   - Build your app's part J sequence exactly as J7 proposes:
     - the title frame with the name drawn in the world;
     - the establishing move;
     - the goal bubble;
     - lesson 1 within 10 s;
     - the door and help card (which absorbs the settings, as J7 says);
     - the returning flow.
   - Write J5's criteria as tests with a fake clock.
6. **Sound.** Keep the round-3 audio system. Add cues for the title frame, the door and the moods. Mood changes move the music's scene key slowly.
7. **Proof (K10).**
   - Tests: all pass, with counts.
   - Captures and sequences, palette-only on every frame.
   - Colours used and the dark-value share per capture.
   - Look at every capture enlarged beside `bench_proof@4x.png` and fix what does not belong beside it. Do at least two critique passes and say what each one changed.
   - Update DESIGN.md and REVIEW.md, with an honest list of what is weak.
8. **Package.**
   - Run `release preflight <app>`, then `release build <app> --build N` with the next free build number.
   - The pipeline is `../kafka/microapps/_shared/app-store-pipeline/release`. It holds a compiler lock: on COMPILER_BUSY, wait and retry.

## Boundaries (unchanged)

**Releases and repositories:**
- No upload, validate, TestFlight change, submission, release or `--confirm` token.
- No commits, pushes, worktrees or branch switches.

**Software:**
- No installs or downloads beyond uv's numpy, pillow and scipy.

**Shared folders:** do not edit `_shared/code-first-art/`, `_shared/godot-pixel-kit/` or `_shared/app-store-pipeline/lib/` in place. Copy what you need into your app, and report shared defects.

**Files and disk:**
- Work on LaCie.
- Scratch goes in `../codex-runtime/`. Remove yours when done.
- Delete nothing you did not create, except superseded round-3 art inside your own app folder, which you may move to `archive/round3/` rather than delete.
- Do not boot a simulator.

**Commands:**
- Python: `export UV_CACHE_DIR=../codex-runtime/uv-cache PYTHONDONTWRITEBYTECODE=1; uv run --no-project --with numpy --with pillow python ...`
- Godot: `../film-tools/apps/Godot.app/Contents/MacOS/Godot`

## Report (under 400 words)

Report on:
- what changed;
- the palette (colour count and ramps);
- the part J sequence as built;
- moods per scene;
- test counts;
- per-capture palette and dark-share results;
- capture paths, with the title frame first;
- what each critique pass fixed;
- the package path and build number, or the exact blocker;
- every remaining weakness.
