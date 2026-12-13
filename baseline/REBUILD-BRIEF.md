# Second rebuild: the common brief (2 December 2026)

Drew played the first-principles builds of Dimloom, Wiretinker, Wellroads, Reedpost and Veilmote and rejected them on two counts: the art reads as crude rather than as 2D pixel art, and there is no onboarding, so it is not obvious how to start or play. Research followed; the result is a binding baseline and a plan per app. Your job is to bring one app up to that baseline completely.

## Read first, in full

1. `BASELINE.md` and `APP-PLANS.md` in this folder. Your app's section of APP-PLANS is your specification; the baseline overrides anything older.
2. `../reports/Wordless onboarding and pixel fidelity.md` (the evidence; at least the sections for your kind of app and rules 1–40).
3. `../code-first-art/README-PIXEL.md` and `../code-first-art/proof/` (the new label renderer `pixel.py`, grid kit `grid.py`, palette `palette.py`, fidelity checker `fidelity.py`, and accepted reference renders).
4. `../godot-pixel-kit/README.md` (the one-pixel-grid settings, `PixelKit` autoload, pixel fonts, `IconButton`, `BottomBar`, `ThoughtBubble`, `HintLadder`, `TapFeedback`). Its demo captures are in `../godot-pixel-kit/evidence/`.
5. Your app's current `first-principles/` folder: README, docs/DESIGN.md, docs/REVIEW.md, the project, its tests and captures. Keep its rules, story, content, data, save format and tests; change how a newcomer meets it and how it is drawn.
6. Skills: `~/.claude/skills/recluse-aesthetic/SKILL.md`, `~/.claude/skills/recluse-voice/SKILL.md`, `~/.claude/skills/pixel-art-craft/SKILL.md`, `~/.claude/skills/digital-hygiene/SKILL.md`; for the two story games also `~/.claude/skills/recluse-cozy-rpg/SKILL.md`.

## What done means

**Onboarding**
- The app opens straight onto its first lesson. The lesson script in APP-PLANS is implemented as data (a `lessons` list: id, the one new element, setup, the target, the action kind tap/hold/drag, graduation count), so tests can walk it.
- Each lesson has exactly one new element; only its target is live; it cannot be solved without its principle; every shortcut is closed.
- Controls appear only when first needed (BottomBar progressive disclosure). The vocabulary stays within the plan's count.
- The kit's `HintLadder` runs on every lesson with the plan's targets: pulse at 10 s or 3 wrong attempts, then dim and goal picture, then the ghost hand performing the exact action. Make the ghost hand large enough to read clearly as a hand at the app's scale (the kit's is small; scale it by a whole number or redraw it larger on the grid).
- Every tap on the play surface gets a visible and audible response (TapFeedback). Wrong attempts are plainly and harmlessly wrong and reversible.
- Story games: the goal as a picture in a thought bubble; only the lesson's object is present and lit at first.

**Art**
- All art is regenerated with `pixel.py` (larger scenes and figures) and `grid.py` (anything about 32 px and under: lenses, switches, gates, plugs, items, icons, letters), at the size it appears on the game canvas, one art pixel per game pixel, never enlarged in game.
- No Bayer dither on anything that moves; no continuous gradients; selective light-aware outlines; 16–32 colour palette per app built from `palette.py` with the app's one accent ramp.
- Woodland characters used by the app are re-rendered from their models through `pixel.py`; small eyes are stamped from grid templates so they do not read as "C" shapes.
- Every image in the build passes `fidelity.py` (use `--ui` for icons and panels). Captured game frames are checked too.

**One pixel grid**
- Install the kit (`res://pixelkit/`), use its project settings (360×540 minimum, integer scale, expand, nearest filter, pixel snapping). Lay out from 360×540 upward for portrait and the equivalent for landscape; extra length is extra game pixels.
- Replace every anti-aliased `draw_line`, `draw_arc`, `draw_circle`, `StyleBoxFlat` and system-font text in the play UI with kit nodes, pixel fonts and grid-drawn textures.

**Proof**
- Tests: keep the existing tests passing (update them where onboarding changed the opening), and add tests that walk the lesson script as a newcomer (only the target is live, wrong taps respond, the hint ladder fires at its timings with a fake clock and retires).
- Captures in both orientations at 1170×2532 and 2532×1170 (and an iPad size 1640×2360) for: the first frame after launch, each of the first five lessons, each hint-ladder step on lesson 1, a wrong attempt, the bar growing, a cut scene, and a later ordinary play state. Look at them enlarged and fix what reads badly. Run `fidelity.py` on the frames.
- Update `docs/DESIGN.md` and `docs/REVIEW.md`: what changed, the lesson script, the vocabulary, the checks and their results, and an honest list of what is still weak or unverified.
- Package: run `release preflight <app>` and `release build <app> --build N` with the next free build number from preflight (`../kafka/microapps/_shared/app-store-pipeline/release`). The pipeline holds the shared compiler lock; if it reports COMPILER_BUSY, wait and retry.

## Boundaries

- Do not upload, validate, change TestFlight, submit, release or pass any `--confirm` token. Do not commit, push, create worktrees or switch branches. Do not install software or download anything beyond uv's numpy, pillow and scipy.
- Do not edit `_shared/code-first-art/`, `_shared/godot-pixel-kit/` or `_shared/app-store-pipeline/lib/` in place; copy what you need into your app. If you find a real defect in a shared component, describe it in your report.
- Work on LaCie. Scratch goes in `../codex-runtime/`; remove your own scratch when done. Delete nothing you did not create. Do not boot a simulator.
- Run Python as `export UV_CACHE_DIR=../codex-runtime/uv-cache PYTHONDONTWRITEBYTECODE=1; uv run --no-project --with numpy --with pillow python ...`. Godot: `../film-tools/apps/Godot.app/Contents/MacOS/Godot`.

## Report (under 400 words)

What changed; the lesson script as built; vocabulary count; test counts; fidelity results for art and captured frames; what the first-launch and lesson captures show (paths); the package path and build number or the exact blocker; every remaining weakness.
