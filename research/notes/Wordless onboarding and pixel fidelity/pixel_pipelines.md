# Code-only pixel art pipelines that read as hand-authored, and pixel-perfect presentation in Godot 4 (iPhone, iPad, Mac)

Research notes, 2 December 2026. Scope: research only. Baseline under review: SDF 3D models, soft lighting, 4×4 supersample box-average, brightness mapped to a 13-step grey ramp with 4×4 Bayer dither, 1-px outline, integer upscale, Godot vector UI (lines, arcs, rounded glass panels, system font) on top.

Evidence labels used below: **[shipped]** = described for a released game; **[tool/experiment]** = open tool, hobby reimplementation or paper; **[prior knowledge, not fetched]** = from the researcher's background knowledge and not re-verified this session; check before relying on it.

---

## 1. 3D-to-pixel pipelines in shipped games and by known technical artists

### Takeaway
Every credible 3D-to-pixel pipeline renders **directly at the target pixel resolution with anti-aliasing off**, quantises lighting into a few **toon bands** (not continuous shading plus dither), and gets its lines from **buffer-based edge detection** (depth for silhouettes, normals for interior creases, with a light-aware highlight on convex edges). The current pipeline's 4×4 box-average plus Bayer dither is the opposite of this: averaging creates the intermediate colours and soft edges that make a render read as "downsampled", and dithering continuous shading reads as a 1990s photo conversion, not authored pixel art.

### Cited Findings

**Dead Cells (Motion Twin) [shipped]**
- Characters are modelled and skinned in 3ds Max from a 2D pixel-art model sheet, exported as FBX; a homebrew tool renders the mesh "at a very small size without antialiasing" to get the pixelated look. — [Game Developer: Art Design Deep Dive, Dead Cells](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-)
- In-game characters are about 50 px tall. — same source
- Volume comes from "a basic toon shader and cell shading"; each frame is exported as a PNG **plus a normal map**, so in-game lighting (not hand-drawn shading) supplies shadows. — same source
- Animation is keyframed pose-to-pose; in-betweens are added only after keys are final ("never in-between"); attacks rely on VFX for impact. The 30 fps figure comes from the ScarKrow prototype. — same source
- Known unsolved issue: **flickering pixels** between frames; hand cleanup was rejected because it would slow the workflow. — same source
- The article does not describe an outline pass. — same source

**t3ssel8r (Unity, YouTube devlogs c. 2020) and Godot reimplementation [tool/experiment, widely imitated]**
- No primary written breakdown by t3ssel8r was found; his technique is documented through others' reimplementations and through citation in the "Texel Splatting" paper. — [arXiv 2603.14587](https://arxiv.org/abs/2603.14587)
- David Holland's Godot 4.3 reimplementation: outline pass reads screen-space **depth and normal textures**, samples only the 4 neighbours (up/down/left/right) so lines are exactly **1 px thick**; depth differences generate object outlines, normal differences generate edge highlights. — [David Holland, 3D pixel art rendering](https://davidholland.netlify.app/articles/3d-pixel-art-rendering)
- Convex edges are detected from the cross product of neighbouring normals plus heuristics; **only convex edges get highlights** (matching t3ssel8r's look). Thresholds are tuned per scene; no values published. — same source
- Camera: snap the camera to a view-aligned grid of one texel to remove "pixel creep" (shimmering as geometry slides across the pixel grid), then shift the final upscaled image back by the snap error in screen space to restore smooth motion. — same source
- Lighting: toon lighting (references CaptainProton42's Flexible Toon Shader); directional-light attenuation smoothed and noise added to normals to stop shadow popping on flat surfaces; line brightness is integrated with lighting. — same source
- Godot engine friction: reading depth/normals in Forward+ required forcing opaque objects into the transparent pass and modifying engine shader checks (custom 4.3 build). — same source
- General method in other write-ups: compute depth and normal differences between neighbouring low-res pixels to find edges. — [thecodecofficial, real-time pixel art](https://thecodecofficial.github.io/Blog/PixelArt/)
- Outline taxonomy: depth-agnostic vs depth-aware external outlines; internal edges from comparing normals of adjacent faces, placed as highlight or accent shadow. — [Pixel CAD notes](https://main--elegant-peony-4c828f.netlify.app/projects-and-tools/pixel-art/pixel-cad)

**ProPixelizer (commercial Unity package) — concrete parameter model [tool]**
- Silhouette outlines drawn where per-object/material **IDs** differ; giving several mesh parts the same ID outlines them as one silhouette (useful for equipment on a character). Depth testing prevents an outline appearing on the visible edge of a background object. — [ProPixelizer outlines docs](https://propixelizer.github.io/docs/usage/outlines)
- `Normal Edge Detection Threshold` controls interior crease sensitivity; optional `Use Depth Testing For Edge Outlines` adds depth-discontinuity edges on same-normal surfaces. — same source
- "Bevel edges": 1-px edges using averaged neighbouring normals so they **respond to light**; rear edges fold away from camera and give a rim-light effect. — same source
- Edge highlight is an additive/subtractive constant: values <0.5 darken, >0.5 lighten, 0.5 neutral; alpha = strength. — same source

**A Short Hike (Adam Robinson-Yu) [shipped, but only secondary sources found]**
- Main camera renders to a downscaled render texture, which is enlarged **without anti-aliasing** to the screen (creator discussed this in a GDC 2020 talk). — [Arcade flight sim write-up summarising GDC talk](https://j-red.github.io/arcadeflight)
- Models use reduced-palette textures and a post-process colour-grading pass further tightens the palette (forum comment, lower reliability). — [itch.io post](https://itch.io/post/4487212)

**Donkey Kong Country (Rare, 1994) [shipped]**
- 3D models rendered on Silicon Graphics workstations ("Advanced Computer Modelling"), then converted into SNES sprites/tiles on stock hardware. — [Wikipedia: Donkey Kong Country](https://en.wikipedia.org/wiki/Donkey_Kong_Country); [cheatcc](https://www.cheatcc.com/?p=211590)
- Renders had millions of colours but sprites had to fit a 16-colour format; Rare built an in-house automation tool for palette editing of rendered characters. — [Thread summary (secondary)](https://threadreaderapp.com/thread/1151506921754517506.html)

**Return of the Obra Dinn (Lucas Pope) [shipped] — relevant because the current pipeline dithers**
- Resolution raised from 640×360 to 960×540; 1-bit output; dithered faces at the lower resolution were hard to read, which hurt the core mechanic. — [Obra Dinn devlog TIG-18](https://dukope.com/devlogs/obra-dinn/tig-18/)
- Moved from Bayer to blue-noise thresholding, and explored the "Werness" hybrid (noise threshold + error absorption) for faces; error diffusion called "unsuited for shaders". Gradient extremes needed a brightness/contrast preprocess. — same source
- Screen-space dither flickered under camera motion; Pope mapped the dither pattern onto a sphere around the camera so it stays pinned under rotation (not translation). — [Hacker News discussion](https://hacker-news-nextjs.vercel.app/item/47406160); see also [Runevision, Surface-Stable Fractal Dithering](https://runevision.com/tech/dither3d) for a surface-stable alternative. (Secondary sources; the original TIGSource devlog was not opened.)

### Inferences
- The baseline's core defect is structural: **box-averaging 4×4 supersamples** manufactures in-between tones at every silhouette and shading boundary, then **Bayer dither** turns those tones into a checkerboard texture. Shipped 3D-to-pixel games avoid both: single-sample (point) rasterisation at target resolution, lighting quantised to 2–4 bands per material, and colour from a fixed ramp per material.
- Dither is defensible only as a deliberate style (Obra Dinn) and even there it needed stabilisation in world/sphere space, a higher resolution, and a non-Bayer threshold to stay readable. For small sprites (~16–64 px) it should be limited to large flat gradients (sky, fog) or removed.
- Outline lines should come from three buffers rendered at target resolution: object/material **ID** (silhouettes and part separation), **depth** (overlaps within one object), **normals** (interior creases), each one-sided (draw on the nearer/inside pixel only) to stay 1 px, and coloured by light side (darker ramp colour on shadow side, lighter on convex lit edges) rather than pure black everywhere ("selout"). The "selective outline by light side" step is not described in a shipped-game primary source found here; it is a pixel-art convention emulated by ProPixelizer's edge highlight and t3ssel8r's convex highlights.
- Octopath Traveler "HD-2D" is a different target (2D sprites in a high-res 3D world with depth of field and bloom), so its rendering is not a model for full pixel fidelity; it matters only as proof that hand-drawn sprites plus high-res effects can coexist.

### Gaps
- No primary t3ssel8r write-up with thresholds or shader code was retrieved (his videos and Patreon were not accessible to fetch).
- A Short Hike GDC 2020 talk itself was not retrieved; render-texture resolution numbers unverified.
- Octopath Traveler HD-2D technical details were not researched this session.
- Exact DKC palette counts and dithering decisions per sprite were not verified from a primary source (SNES 4bpp sprites conventionally allow 15 colours + transparency — [prior knowledge, not fetched]).

---

## 2. Algorithms: quantisation, downsampling, edges, palettes, cleanup, academic work

### Takeaway
Replace "continuous brightness → 13-step grey + Bayer" with: **point-sampled render → per-material lighting bands (2–4) → per-material hue-shifted ramp lookup → ID/depth/normal edges → cleanup passes (orphans, L-corners, line doubles)**. If any downsampling from supersamples is retained, use a **mode/majority (most frequent label) or nearest sample**, never a mean. Do palette matching in a perceptual space (CIELAB per Gerstner; OKLab is the modern equivalent).

### Cited Findings
- **Pixelated Image Abstraction (Gerstner et al., NPAR 2012)**: iterative method that simultaneously solves for a mapping of image regions to output pixels (modified **SLIC** superpixels) and a reduced palette (mass-constrained **deterministic annealing**, which converges deterministically), all in **CIELAB**. A journal version adds user constraints; source code is linked from the project page. — [Princeton PIXL page](https://pixl.cs.princeton.edu/pubs/Gerstner_2012_PIA/index.php); [paper PDF](https://pixl.cs.princeton.edu/pubs/Gerstner_2012_PIA/Gerstner_2012_PIA_small.pdf); [GMU CRAGL project + code](https://cragl.cs.gmu.edu/pixelate/)
- **Pixel-perfect stroke filter (Aseprite, GraphicsGale, Hexels)**: drop the middle pixel of any L-shaped corner so a stroke is exactly one pixel wide; a simple loop over the point list. — [Pixel Art Algorithm: Pixel Perfect](https://hacklines.com/en/editions/68569/click); Aseprite's implementation analysed in [Krita GSoC notes, week 2](https://planet.kde.org/ken-lo-2024-06-10-week-2-recap-aseprite-s-pixel-perfect); final algorithm in [week 10](https://planet.kde.org/ken-lo-2024-08-05-week-10-recap-final-algorithm/)
- Normal-map generation for pixel art has been surveyed (useful if sprites are drawn in 2D and lit at runtime, Dead Cells style). — [Analysis and Compilation of Normal Map Generation Techniques for Pixel Art (arXiv 2212.09692)](https://ar5iv.labs.arxiv.org/html/2212.09692)
- Pixel art filtering for upscaled textures at non-integer scales (relevant to rotating/scaled sprites) is surveyed by Gabriel Sassone. — [jorenjoestar: pixel art filtering](https://jorenjoestar.github.io/post/pixel_art_filtering)

### Inferences (algorithm outlines; not from a single cited source)
1. **Toon quantisation.** Per pixel: `L = saturate(dot(N, Ldir)) * shadow`; band index `b = step thresholds` e.g. thresholds at 0.15 / 0.5 / 0.85 for 4 bands, or 0.0 / 0.5 for 3 bands; add a fixed ambient band so the darkest band is never the outline colour. Use the **material's own ramp** (e.g. 4–6 colours), not a global grey ramp. Optional rim/specular as one extra band on convex edges only.
2. **Hue-shifted ramps.** Build each material ramp in OKLCh: step lightness L in even perceptual increments, rotate hue toward warm (yellow/orange) for highlights and toward cool (blue/purple) for shadows, and reduce chroma at both ends. This is standard pixel-art practice; with a greyscale art direction, a very small hue shift (e.g. warm lights, cool darks) still separates the result from a flat grey render.
3. **Downsampling.** If supersampling is kept for coverage decisions, decide each output pixel by **majority ID/band** among its 4×4 (16) samples, then colour it from the ramp; tie-break toward the nearer surface. Mean colour must not be used.
4. **Edges on IDs/depth/normals.** For each pixel p and 4-neighbour q: outline if `id(p)≠id(q)` and `depth(p) < depth(q)` (draw on the nearer object only); crease if `dot(n(p), n(q)) < cos(θ)` with θ≈30–45°; mark convex vs concave from the sign of the neighbour depth/normal change; convex lit → lighter ramp step, concave/shadow side → darker step.
5. **Cleanup passes** (run on the band/ID label map before colouring):
   - Orphan removal: a pixel whose 8 neighbours all differ from it adopts the majority neighbour label.
   - L-corner removal on outlines (Aseprite pixel-perfect rule above).
   - Line "doubles": a run where a diagonal line steps two pixels at once in both axes becomes a 2×2 block; delete the pixel that is not on the ideal line.
   - Even-ish slopes: prefer line segments with consistent run lengths (1:1, 2:1, 3:1); irregular steps (2,1,3,1) read as jaggies.
   - Banding control: ensure tone bands do not run exactly parallel to the outline one pixel inside it (the "pillow shading" look).
6. **Palette mapping.** Map to a fixed palette by nearest colour in OKLab (Euclidean distance), or better, map **labels** (material × band) to palette indices so no per-pixel nearest search is needed at all.
7. **Kopf & Lischinski "Depixelizing Pixel Art" (SIGGRAPH 2011)** converts pixel art to smooth vectors — the opposite direction — and is useful only as a reference for how pixel-art connectivity (diagonal ambiguity resolution) is judged [prior knowledge, not fetched].

### Gaps
- Kuo et al. and recent "pixel art generation" papers were not retrieved; no citable numbers.
- No primary source gives proven threshold values for normal-crease detection; ProPixelizer and Holland both tune per scene.
- OKLab primary source (Björn Ottosson, "A perceptual color space for image processing", 2020, bottosson.github.io) was not fetched this session [prior knowledge].

---

## 3. Procedural pixel sprites drawn directly on the grid

### Takeaway
For small, symbolic, or UI-scale sprites (≤32 px), drawing on the grid in code — templates with masks, symmetry, and rule-based outlining/shading — produces cleaner, more authored-looking results than rendering 3D, because every pixel decision is explicit. Rendering pays off for larger characters with many animation frames and rotations.

### Cited Findings
- Dave Bollinger's Pixel Spaceships: a 2D **mask/template** whose cell values are randomised and then **mirrored**; the result is rendered to canvas. Ports and generators credit Bollinger's archived write-up (davebollinger.com / davebollinger.us/pixelspaceships). — [maartengr/zfedoran ports via ecosyste.ms](https://awesome.ecosyste.ms/projects/github.com%2Fmaartengr%2Fsprite-generator); [zfedoran/pixel-sprite-generator](https://github.com/zfedoran/pixel-sprite-generator); [azlen sprite generator (template tool + X/Y mirroring)](https://azlen.github.io/projects/sprite_generator)
- Bollinger released "Pixel Spaceships Solos" (2024), still mask-based. — [raster.art listing](https://testfe.raster.art/artwork/pixel-spaceships-solos-by-dave-bollinger/about)

### Inferences
- Mask semantics in the zfedoran port (as commonly documented; not confirmed from the fetched README) are: `0` always empty, `1` randomly empty or body, `2` randomly body or border, `-1` always border; after mirroring, an outline is placed on any empty cell adjacent to body, and shading darkens by distance from centre with per-row hue/brightness variation [prior knowledge, not fetched].
- Rasterisation rules for code-drawn shapes: Bresenham lines followed by L-corner removal; circles via midpoint algorithm with hand-tuned small-radius lookup tables (radii 1–6 are usually better as stored bitmaps); no fractional coordinates; fills by label then shaded with the same ramp/band system as Section 2.
- "Template + procedural variation" is the reliable middle path: author a small number of keyed templates (body, head, prop sockets), vary palette, mask randomness, and attachments in code.

### Gaps
- Bollinger's original write-up was not fetched; mask semantics above are unverified.

---

## 4. Presenting it in Godot 4 on iPhone, iPad and Mac

### Takeaway
Render the whole game, **including UI and text**, into one low-resolution viewport (`stretch/mode = viewport`, `scale_mode = integer`, nearest filtering), and use `aspect = expand` so extra screen area becomes extra game pixels rather than black bars. Vector UI, rounded anti-aliased panels and a system font drawn at device resolution on top of the pixel layer are the most visible "not authored" tell; they must be replaced with pixel fonts and pixel-drawn 9-slice panels living in the same viewport.

### Cited Findings
- Godot docs (4.x) pixel-art recommendations: base size typically **256×224 to 640×480**; `Display > Window > Stretch > Mode = viewport`; `Scale Mode = integer` (added in **Godot 4.2**) to prevent uneven pixel sizes; `Aspect = keep` for one ratio with bars, or `expand` for multiple ratios; Stretch Scale divides viewport resolution in viewport mode. Example: 640×360 in 1366×768 gives 2× (1280×720) with bars rather than 2.133×. Prefer Exclusive Fullscreen on desktop because Fullscreen leaves a 1-px strip that can drop the integer factor. Anchor Controls appropriately when using `expand`. — [Godot docs: Multiple resolutions](https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html)
- The same page recommends `canvas_items` only when sub-pixel sprite movement or a high-res 3D viewport is wanted — i.e. not for strict pixel art. Mobile guidance there (1280×720 base, `canvas_items`, `expand`; portrait 720×1280; square 720×720 with `sensor` orientation for both orientations; 1280×960 for 4:3 tablets) is for non-pixel-art games. — same source
- `snap_2d_transforms_to_pixel` (and older `snap_2d_vertices_to_pixel`) are Viewport properties, settable at runtime via `get_viewport().snap_2d_transforms_to_pixel = true`; set them on the **SubViewport**, not the SubViewportContainer. — [Godot forum: SubViewport pixel art](https://forum.godotengine.org/t/how-to-adjust-subviewport-to-work-with-pixel-art-assets/51422); [Godot forum: difference between the two snaps](https://forum.godotengine.org/t/difference-between-snap-2d-vertices-to-pixel-and-snap-2d-transforms-to-pixel/78642)
- In Godot 4, texture filtering is not an import setting; set the default canvas item filter to Nearest (`Rendering > Textures > Canvas Textures > Default Texture Filter`, or `get_viewport().canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST`); SubViewports need their own filter setting. — [Godot forum: change default texture filter in code](https://forum.godotengine.org/t/how-to-change-default-texture-filter-with-code/77824); [Godot forum: nearest after shader](https://forum.godotengine.org/t/disable-texture-filtering-nearest-after-shader/85004)
- `DisplayServer.get_display_safe_area()` returns a `Rect2i` (method signature confirmed; description and platform notes not retrieved). — [Godot DisplayServer class](https://docs.godotengine.org/en/stable/classes/class_displayserver.html)
- Camera jitter cause and fix: snapping the camera to whole pixels causes stepped motion; built-in smoothing rounds after interpolation and discards the remainder. Fix: round the camera for the low-res viewport and pass the fractional remainder to the upscale shader as a sub-pixel offset. — [Pixel art smooth camera and anti-aliasing](https://apples-moonflowergames-com.pages.dev/articles/pixel-art-smooth-camera-anti-aliasing); [Godot forum: smooth camera in pixel-perfect game](https://forum.godotengine.org/t/smooth-camera-in-pixel-perfect-game/112586?page=2); [PixelPerfectSmoother asset](https://godotengine.org/asset-library/asset/4846)

### Inferences
- Integer scaling across Apple devices: choose a short-side base resolution and let `expand` grow the long side. Example arithmetic for a 180-px-tall landscape base (portrait: 180-px-wide): iPhone 15/16 (2556×1179 px, portrait) → width 1179/180 = 6.55 → scale 6 → 196.5 px wide game area; iPad 11" (2388×1668) → 1668/180 = 9.27 → 9; MacBook Air 13" (2560×1664 native) → 9. Leftover pixels become a small letterbox margin or are absorbed by `expand`. Pick the base so the integer factor's remainder is small on the most important device; compute per-device in a table before committing. (Device resolutions from prior knowledge.)
- Safe areas: read `DisplayServer.get_display_safe_area()` in device pixels, divide by the current integer scale, **floor/ceil to whole game pixels**, and inset HUD containers by those game-pixel margins; keep game-world art full-bleed under the notch/home indicator.
- UI and text: use a bitmap/pixel font (Godot `FontFile` from an image font, or a TTF pixel font with antialiasing off, hinting none, size equal to its design size or an integer multiple), `NinePatchRect`/`StyleBoxTexture` with pixel-drawn corners in place of `StyleBoxFlat` rounded corners, and pixel-drawn icons. Draw-API lines and arcs (`draw_line`, `draw_arc`) inside the low-res viewport with `antialiased=false` will at least be on-grid, but pre-rasterised arcs look better.
- macOS: windowed mode with resizable windows changes the integer factor live; lock window size to integer multiples or accept the border.

### Gaps
- Official Godot docs text for `snap_2d_*` and `get_display_safe_area` platform support (iOS supported is expected, unverified here).
- Whether Godot 4.x `scale_mode = integer` combined with `expand` fills edge remainders on iOS without visual seams was not tested.

---

## 5. Animation from code without sub-pixel jitter

### Takeaway
Animate on **held frames (pose-to-pose, low frame rate)** with all positions rounded to whole game pixels, snap the 3D camera to the texel grid when rendering, and accept that 3D-rendered frames flicker unless a cleanup or temporal-stability pass is added.

### Cited Findings
- Dead Cells keyframes pose-to-pose and adds in-betweens only at the end; residual pixel flicker between rendered frames was left unsolved. — [Game Developer: Dead Cells](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-)
- Texel-grid camera snapping plus screen-space compensation removes pixel creep for moving cameras. — [David Holland](https://davidholland.netlify.app/articles/3d-pixel-art-rendering)
- Noise on normals and smoothed light attenuation reduce shadow popping in banded lighting. — same source
- Dither patterns in screen space flicker under camera motion; Obra Dinn stabilised them in a sphere-mapped space. — [Hacker News discussion](https://hacker-news-nextjs.vercel.app/item/47406160); [Runevision](https://runevision.com/tech/dither3d)

### Inferences
- Render sprites with the model's root pinned to a whole-pixel origin and translate in-game by integer pixels only; otherwise identical poses rasterise differently frame to frame (the Dead Cells flicker).
- Typical hand-authored timing: 8–12 fps for idles/walks (each frame held 5–8 ticks at 60 Hz), with key impact frames held longer and anticipation frames shorter; smear frames are drawn as stretched silhouettes for one frame at the fastest point of an arc. These are pixel-art conventions, not sourced to a primary article in this session.
- Temporal cleanup idea for rendered frames: for each pixel, if its label differs from both previous and next frame while the two neighbours agree, adopt their label (a 1-frame median on labels). Untested.

### Gaps
- No primary source fetched for frame-count conventions (8–12 fps) or smear-frame practice; Adam C. Younis's Pixel Art Class (referenced by the local `pixel-art-craft` skill) would be the obvious citation.
- How Dead Cells or others clean up flicker in practice beyond accepting it was not found.
