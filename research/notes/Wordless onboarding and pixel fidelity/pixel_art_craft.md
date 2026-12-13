# Pixel art craft: what reads as hand-made and what reads as crude

Context: the current pipeline renders 3D SDF models with lighting, downsamples, maps brightness to a 13-step grey ramp with 4x4 Bayer dithering, then adds a uniform one-pixel outline. These notes collect sourced craft rules and named faults, written so each fault can be detected in an image and each rule can be implemented. Research only. No design or build decisions are made here.

Source-quality note: Derek Yu, Arne Niklas Jansson (androidarts), Raymond Schlitter (Slynyrd), Pixel Parmesan, Lucas Pope (via the PlayStation Blog) and Thomas Vasseur (Motion Twin, via Game Developer) are primary or practitioner sources. Material on 3D-to-pixel critique and mixed pixel sizes comes mostly from developer forums and is labelled as such. TIGSource (Pope's original devlog) and the Medium article by Elliot Bentine (ProPixelizer) returned HTTP 403 and could not be read directly.

## 1. Core craft rules and named faults

### Takeaway
Skilled pixel art is defined by deliberate placement: clean lines with regular step lengths, few colours with distinct identities and hue-shifted ramps, one consistent light source that sculpts form rather than following the outline, clusters instead of single stray pixels, sparing dither, hand-placed anti-aliasing kept inside the sprite, and selective outlines that are lightened on lit sides and dropped at ground contact. Nearly every named fault comes from applying a rule uniformly or automatically, which is what a brightness-threshold pipeline does.

### Cited Findings

**Lines and jaggies**
- Jaggies are single pixels or short broken segments that disrupt a line. On curves, segment lengths must grow or shrink consistently, and irregular lengths create jaggies. On straight lines the stepping must be regular. Outlines should be one pixel thick, with stray pixels removed. — [Derek Yu, Pixel Art Tutorial](https://www.derekyu.com/makegames/pixelart.html#jaggies)
- Curve step patterns such as 1,1,2,3 or 2,1,2 are recommended. Long arbitrary slopes should be avoided; Arne broke them into steps of 90 and 45 degrees. — [Arne Niklas Jansson, androidarts pixel art tutorial](https://www.androidarts.com/pixtut/pixelart.htm)
- In isometric work a true 30-degree line produces "a jaggy rhythm", so artists use 2-step (2:1) lines of about 26.5 degrees. — [Slynyrd Pixelblog 41](https://www.slynyrd.com/blog/2022/11/28/pixelblog-41-isometric-pixel-art)
- Detection: along any edge, list the run lengths of each step. Clean lines have constant runs (1:1, 2:1, 3:1) or monotonic sequences on curves (1,1,2,3). Random sequences such as 2,1,3,1,2 are jaggies. This is an inference from the rules above.

**Shading and light**
- Pillow shading is shading that radiates inward from the outline, so the object looks puffy, blurry and indistinct. The fix is to shade by 3D volume, simplifying forms into basic solids (for example, a treetop made of a few spheres). — [Derek Yu, Common Mistakes](https://www.derekyu.com/makegames/pixelart2.html)
- Pick one light source and apply it consistently; the tutorial's example puts it above and slightly in front. Check the shading by flipping the image horizontally and by desaturating it. Squinting should still reveal large clusters of light and dark. — [Derek Yu](https://www.derekyu.com/makegames/pixelart.html#form)
- Arne prefers front-side-top light because it describes form well. With top light, the lower outlines carry the shadow. Highlights go on a few chosen spots only; glossy materials get a few pixels, metals a longer ramp, and dull materials rarely any. Too many highlights push a red toward pink. — [androidarts](https://www.androidarts.com/pixtut/pixelart.htm)
- Banding is when parallel segments of the same length sit next to each other. It reinforces the grid, creates parallel tangents and can produce pillow shading. — [Pixel Parmesan, Anti-Aliasing Fundamentals](https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists)
- Thick, uniform bands of colour make the eye fix on the boundaries rather than the colours. Reducing a smooth gradient to a few colours causes banding. — [Derek Yu](https://www.derekyu.com/makegames/pixelart.html)
- Arne gives four fixes for banding: dither the transition, compress the value change so the band edge is quick, put the banded edge at a natural terminator (where shadow begins), or break the gradient into smaller clumps. — [androidarts](https://www.androidarts.com/pixtut/pixelart.htm)

**Noise, clusters and readable shapes**
- Stray orphan pixels read as noise, even when intended, and should be pruned. Pixels should be grouped into clusters. Large areas such as grass and water should have little single-pixel noise so the eye can rest. Make each pixel do double duty, as "a large blotch of paint". Avoid patterns and symmetries the grid invites. — [androidarts](https://www.androidarts.com/pixtut/pixelart.htm)
- Never draw a protrusion (arm, leg, branch) only one pixel thick (the "Chunky Pixels Rule"). One-pixel parts are hard to shade and look flat and flimsy. — [Derek Yu, Common Mistakes](https://www.derekyu.com/makegames/pixelart2.html)
- "Cardboard" designs are rigid, made of straight lines because the grid invites them, and look stiff. — [Derek Yu, Common Mistakes](https://www.derekyu.com/makegames/pixelart2.html)
- On small sprites, block in with colour shapes rather than outlines. — [Derek Yu](https://www.derekyu.com/makegames/pixelart.html#small_sprite)
- The local pixel-art-craft skill, based on Adam C. Younis's public Pixel Art Class, works silhouette first: block a solid silhouette, separate subject from background with posture, negative space and value masses rather than outlines, and resolve the largest clusters before detail. — local skill `~/.claude/skills/pixel-art-craft/SKILL.md` (not a web source; see its `references/sources.md` for provenance)

**Dithering**
- Use dithering sparingly, on large areas of one colour or rough textures such as dirt, and to reduce banding. — [Derek Yu](https://www.derekyu.com/makegames/pixelart.html#dithering)
- Dithering works best when it does double duty as gradient and texture at once. It can look wonky on surfaces that should be smooth. — [androidarts](https://www.androidarts.com/pixtut/pixelart.htm)
- Lucas Pope, on a 1-bit game: "the most important part of using dithering was to use it as little as possible." — [PlayStation Blog, Pope on Obra Dinn's art style](https://blog.playstation.com/archive/2019/10/17/lucas-pope-on-return-of-the-obra-dinns-art-style)

**Anti-aliasing (AA)**
- Place AA pixels where segments meet. Longer segments get longer AA runs. Do not AA the outer edge when the background colour is unknown. — [Derek Yu](https://www.derekyu.com/makegames/pixelart.html#aa)
- Place AA by hand, because automatic AA produces unwanted patterns. Match value to coverage: a square about half covered takes a value about halfway between the two colours. For long segments use two or more shades in runs of different lengths, with more of the shade nearest the line. Do not simply average the two colours, which turns muddy, especially for complementary pairs. Omit AA on very small sprites, where it reads as noise, and on outer edges. Over-AA blurs and muddies. Check at 100% zoom. — [Pixel Parmesan](https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists)
- Excessive AA makes a piece look blurry; every pixel should earn its place. — [androidarts](https://www.androidarts.com/pixtut/pixelart.htm)

**Outlines: selective vs uniform black**
- A pure black outline everywhere looks cartoony and segments the sprite harshly. Replace outline pixels with lighter colours where light hits (the top). Remove the outline against negative space where that helps. Use darker shadow colours, not black, for internal lines. — [Derek Yu, selout](https://www.derekyu.com/makegames/pixelart.html#selout)
- Internal black lines waste pixel space and grey the colours next to them. Lighten top outlines and keep black for lower, shadowed edges. Remove outlines at ground contact, or the figure looks like it floats. Shiny objects such as suns and plasma get coloured outlines. Avoid outlines around outlines. Implied ("lost") lines are acceptable. Separate details with contrast rather than black lines. — [androidarts](https://www.androidarts.com/pixtut/pixelart.htm)
- Thoughtless sel-out (darkening corners without purpose) weakens a sprite. A broken outline can suggest a soft edge or two forms meeting without adding colours. — [Pixel Parmesan](https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists)

**Colour: palette size, contrast, ramps and hue shift**
- Constrain the palette; 16 and 32 colours are common. Build short ramps (for example three greens for skin) with a darker shade used for sel-out and AA. — [Derek Yu](https://www.derekyu.com/makegames/pixelart.html#palette)
- "Too many similar colours" is a named mistake: neighbouring colours are so close that pixels blend and objects get lost. Fix by giving each colour a distinct identity, reducing the palette and increasing contrast. "Naive colouring" (leaves pure green, rocks pure grey) looks flat. — [Derek Yu, Common Mistakes](https://www.derekyu.com/makegames/pixelart2.html)
- Do not build ramp ends by mixing in black or white; shift hue instead. Outdoors, shadows get cool grey (sky) and lights get yellow (sun). Very small palettes work: Arne's example characters use 4 colours each, a Game Boy sprite has 3 usable colours, and "3 values can go a long way". Another artist cited on the page used 36 to 43 colours with sub-palettes per tile. — [androidarts](https://www.androidarts.com/pixtut/pixelart.htm)
- Slynyrd's ramp recipe: shift hue +20 degrees between adjacent swatches (about the maximum he uses), warming as colours brighten. Brightness rises steadily with smaller steps near 100%. Saturation peaks mid-ramp and never reaches 0 or 100%. Avoid high saturation plus high brightness. His example uses 9 swatches per ramp. A "straight ramp" (value only, no hue shift) produces colours that "lack interest" and are hard to harmonise; it is only appropriate for a deliberately monochrome look built on a single ramp. — [Slynyrd Pixelblog 1, Color Palettes](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes)

**Readability at 1x and file handling**
- Check work at 100% zoom. — [Pixel Parmesan](https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists)
- Save as PNG; JPEG blurs crisp pixels. — [Derek Yu](https://www.derekyu.com/makegames/pixelart.html#file_formats)
- A TU Delft research project formalises banding and pillow shading as detectable artefacts and describes semi-automated correction ("Pixel Fixer"). — [TU Delft repository file](https://repository.tudelft.nl/file/File_65d43acd-9779-4eab-999b-9bcd4f0a96a9); [project poster](https://cse3000-research-project.github.io/static/38fffaaa7e934fdd5d9b8416b1ee386e/poster.pdf). The PDF could not be text-extracted here, so its detection algorithms are not summarised.

### Inferences
- A brightness-to-ramp mapping applied per pixel almost guarantees several named faults: banding (iso-brightness contours become parallel same-length runs), pillow-like gradients on spheres and rounded SDF shapes, orphan pixels where the threshold flickers between two steps, and too many similar colours (13 grey steps with small value gaps).
- 13 grey steps is well above what the sources treat as normal for one material. Sources describe 3 to 4 colours per character and ramps of a few shades per material. Fewer, wider-spaced values per object would likely read as more authored.
- A uniform one-pixel outline is the case Derek Yu and Arne both describe as a beginner's look. The authored version varies outline colour by light side, drops it at ground contact and against negative space, and uses no internal black lines.
- Image checks that can be automated: (1) count pixels with no same-colour 4-neighbour (orphans); (2) measure edge step-run sequences for irregularity (jaggies); (3) find runs of parallel colour boundaries with equal lengths (banding); (4) check whether shade contours are concentric with the silhouette (pillow); (5) count distinct colours per object and minimum value difference between adjacent ramp steps; (6) measure the fraction of the area covered by checkerboard or Bayer patterns (over-dither); (7) check that the outline has more than one colour and is absent at ground contact.

### Gaps
- Pixel Logic (Michafrar), Saint11 (Pedro Medeiros), Lospec tutorials and Brandon James Greer were not fetched within the call budget. Their content likely overlaps the above but is not cited here.
- No source gave a numeric threshold for acceptable orphan count or dither coverage; these are judgments.
- The TU Delft paper's formal definitions could not be extracted (the PDF renderer was unavailable).

## 2. Isometric pixel art conventions

### Takeaway
Iso pixel art uses 2:1 lines (about 26.5 degrees), even tile dimensions, the three faces lit at three distinct values (top brightest, one side partly lit, one in shadow), and minimal or light-shaded outlines because outlined blocks create tangents when tiled.

### Cited Findings
- Use 2:1 "2-step" lines (about 26.5 degrees) rather than true 30-degree lines, which jag. Schlitter's tiles were 36x36 to match his sprites, and he advises "even dimensions are your friend". Wide-corner cubes look better but need overlap to tile; sharp-corner cubes follow the 2:1 grid and tile perfectly. Each visible face's texture must loop seamlessly. Keep a single 2:1 ruler line on its own layer and count pixels rather than trusting the eye. — [Slynyrd Pixelblog 41](https://www.slynyrd.com/blog/2022/11/28/pixelblog-41-isometric-pixel-art)
- Build boxes by duplicating a base rhombus, sliding it up and connecting corners with vertical lines. Duplicated shapes shift 2 pixels right and 1 up. A 1:2 line is an acceptable alternative when needed. Blocks without outlines tile most cleanly; outlined blocks almost always create pixel tangents when tiled. Remove interior construction lines, which break the sense of volume. Lighter or absent outlines where an object meets the ground make it sit flush; darker outlines make it read as solid or interactable. Shade outlines according to the light. — [Pixel Parmesan, Fundamentals of Isometric Pixel Art](https://pixelparmesan.com/fundamentals-of-isometric-pixel-art/)
- Lighting: the most effective light hits the top face fully and one side face partly, so each face has a different value. A cast shadow running horizontally aligns well to the grid; a higher light gives a shorter shadow. Cast shadows are built by projecting equal-length lines from the bottom edges at a consistent angle. Named mistakes: unaligned elements, too many small repeated details (slats, planks), tangents where shapes overlap, overly rigid shapes, ignoring the minimum pixel count of each element. — [Pixel Parmesan, Fundamentals of Isometric Pixel Art](https://pixelparmesan.com/fundamentals-of-isometric-pixel-art/)
- A later Slynyrd post continues the topic. — [Slynyrd Pixelblog 54, More Isometric Pixels](https://www.slynyrd.com/blog/2025/1/23/pixelblog-54-isometric-pixel-art) (not read in detail)

### Inferences
- A 3D render under an isometric camera will not produce exact 2:1 edges unless the camera is a true dimetric projection (arctan(0.5), about 26.57 degrees) and the render grid aligns to object vertices. Otherwise edges come out as irregular 2,2,1,2,3 runs, which read as jaggies. Iso edges should be checked for exact 2-1-2-1 or 2-2-2 stepping.
- Three flat face values per block, rather than a brightness gradient across each face, is the convention. Per-pixel lighting plus dither across a flat face reads as render noise.

### Gaps
- The 32x16 vs 32x17 tile convention and the treatment of doubled pixels at the top and side corners were not confirmed in fetched sources; the Northlake guide that covers lighting and outlines returned only a table of contents ([The Complete Guide to Isometric Pixel Art](https://students.northlake.wa.edu.au/StudentHTML/IsoPixArt/index.html)).

## 3. Mixels and scale consistency

### Takeaway
Pixel art reads as one world only when every pixel on screen is the same size and on the same grid. Non-integer scaling, free rotation, sub-pixel motion, mixed asset scales and smooth or anti-aliased UI and fonts all break that, and the evidence for this comes mainly from engine documentation and developer forums.

### Cited Findings
- Upscaling by a non-integer factor makes rows and columns of pixels different sizes and interrupts staircases; the fix is rounding the scale to an integer. Rendering low-resolution and scaling by an integer still fails on screens that are not an integer multiple. — forum and engine sources collected in search: [Godot forum, pixel perfect scaling](https://forum.godotengine.org/t/pixel-perfect-scaling/16173); [Godot forum, funky pixel scaling](https://forum.godotengine.org/t/how-to-fix-funky-pixel-scaling/134587); [Construct forum](https://www.construct.net/en/forum/construct-3/general-discussion-7/pixels-arent-consistent-weird-186639)
- Rotation not based on quarter turns supersamples the art. — [Phaser 4 Pixel Art Guide](https://cdn.jsdelivr.net/npm/phaser@4.2.0/docs/Phaser%204%20Pixel%20Art%20Guide/Phaser%204%20Pixel%20Art%20Guide.md)
- Once rotation or scaling is applied, the exact texel-to-pixel mapping is lost. — [Esoteric Software (Spine) forum](https://ko.esotericsoftware.com/forum/d/10063)
- Sub-pixel motion of an object rasterises it differently each frame, producing flicker artefacts. — [ProPixelizer docs, artefacts](https://propixelizer.github.io/docs/tips_and_tricks/artefacts)
- A developer who scaled NPCs and items by whole numbers found their borders looked doubled next to unscaled sprites, i.e. mixed pixel sizes. — [itch.io devlog, "confronting the elephant pixels in the room"](https://itch.io/blog/1026541/day-16-confronting-the-elephant-pixels-in-the-room)
- One commenter argues that for a modern look it is enough that all pixels are a consistent size. — search result summary, [itch.io post](https://itch.io/post/12132956)
- UI: one developer found UI scaled with the game looked too large and instead kept UI at 1:1 art and used 9-slice panels. — [itch.io thread](https://itch.io/post/11504687). 9-slicing stretches or tiles the edges and centre so corners keep their detail. — [Unity manual, 9-slicing](https://docs.unity3d.com/6000.1/Documentation/Manual/sprite/9-slice/9-slicing.html); a pixel 9-slice tool advertises 1x/2x/3x integer scale "without blurriness" — [9slice-pixel-art-4css](https://alanrobinsondev.itch.io/9slice-pixel-art-4css)

### Inferences
- In an app or game: every sprite, tile, icon, panel and font glyph should be authored at the same base resolution and displayed at the same integer multiple, with nearest-neighbour sampling, and positions snapped to whole art pixels. Visible faults to check: pixels of two different sizes on screen; diagonal edges with blurred or doubled steps on rotated sprites; soft vector UI or system fonts beside hard pixel art; outline thickness that changes between assets.
- A one-pixel outline added after downsampling is in art pixels only if the downsample and display scale are integer; any resampling after that point would thicken or blur it.

### Gaps
- No authoritative source (tutorial author or studio) on "mixels" as a term or on anti-aliased fonts in pixel games was found within budget; the above is mostly forum evidence. Pixel-font sizing conventions (for example fixed glyph heights at 1x) were not sourced.

## 4. Dithered 3D render vs authored pixel art

### Takeaway
3D-to-pixel pipelines can work commercially (Dead Cells), but the practitioners who use them say they keep the pipeline simple and flat (no anti-aliasing, toon/cel shading, small render size), hand-author the key poses and everything else, and still admit two costs: flickering pixels and reduced detail. Pope's 1-bit Obra Dinn shows that dither must be minimised, stabilised against camera motion and subordinated to legibility and outlines.

### Cited Findings
- Dead Cells: Vasseur drew a 2D pixel model sheet first, then built a basic 3D model and skeleton in 3DS Max. A homebrew tool renders characters at their in-game size of about 50 pixels tall without anti-aliasing. Each frame is exported as PNG with a normal map and lit with a basic toon/cel shader so shadows need not be drawn per frame. Vasseur sets key poses and timing by hand. He admits the team "still haven't found any solution for flickering pixels", that hand cleanup would defeat the speed goal, and that they accepted a "disappointing level of details". — [Game Developer, Art Design Deep Dive: Using a 3D pipeline for 2D animation in Dead Cells](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-)
- Dead Cells' environments and colour are covered in a separate deep dive. — [Game Developer, Giving back colors to cryptic worlds in Dead Cells](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-) (not read)
- Obra Dinn: two colours, 640x360 originally and later 800x450. Pope: Bayer patterns "reproduce a range more accurately", while blue noise patterns "feel more organic". The low resolution "conflicted badly with the mechanisms that make dithering work". He tied a new dither technique to the 3D camera, making output "less flickery". "I decided to prioritise legibility above all else", and "Clear outlines on the geometry like this make understanding the 3D space much easier". Fullscreen 1-bit was "too uncomfortable for long periods of play". — [PlayStation Blog](https://blog.playstation.com/archive/2019/10/17/lucas-pope-on-return-of-the-obra-dinns-art-style)
- Secondary accounts of Pope's devlog say he used Bayer for characters and objects and blue noise for environments, and stabilised dither by mapping it onto a sphere around the camera rather than to the screen. — [Alan Zucconi, Shader Showcase: Obra Dinn](https://www.alanzucconi.com/?p=10365); [setsideb summary of the forum post](https://setsideb.com/?p=5672). The original TIGSource devlog returned 403 and was not verified.
- Forum critique: a Doom-modding critic said a weapon looked like "3D model animation frames downscaled and palettized in an image editor", not pixel art; another said what makes a good 3D model does not necessarily make a good 2D sprite. At about 50 pixels tall, renders lose so much detail they look worse than hand-made sprites. Common fixes are hand touch-up and palette limiting. — [ZDoom forum thread](https://forum.zdoom.org/viewtopic.php?p=1180192); [Daz3D forum, Making better small sprites](https://forum.daz3d.com/forums/discussion/625391/making-better-small-sprites); [Polycount discussion](https://polycount.com/discussion/comment/819307). These are opinions, not controlled comparisons.
- A Blender add-on vendor claims most Blender pixel renders are "just a blurry image scaled down", which is a sales claim. — [Superhive Pixel Kit](https://superhivemarket.com/products/pixel-kit---one-click-pixel-art-renderer)

### Inferences
- The current pipeline differs from Dead Cells' in ways that matter. Dead Cells uses cel shading (a few flat bands) with no AA; the current pipeline maps continuous lighting to 13 steps plus Bayer dither, which reproduces a photographic gradient rather than authored clusters. Downsampling a high-resolution render averages edge pixels (an automatic AA), which Pixel Parmesan warns produces patterns and mud.
- Screen-space 4x4 Bayer is the pattern Pope moved away from for anything that moves, because it stays fixed to the screen while objects move under it, so the texture "swims". If objects or the camera move, the dither should be anchored to the object or world, or removed from moving sprites.
- Telltale signs of a dithered render, usable as a checklist: smooth radial gradients on every rounded form; Bayer cross-hatch visible across most surfaces including small sprites; many grey levels with small steps; uniform black outline of constant thickness; edge pixels with in-between values on the silhouette; irregular step runs on straight edges; specular or rim highlights as speckles rather than a few placed pixels; the same pattern scale on every object regardless of material.
- The authored equivalent: 2 to 4 values per material with a hard terminator; flat fills with dither only in deliberate transition zones or rough materials; selective, light-aware outlines; hand-placed highlights; silhouettes designed at the target resolution.

### Gaps
- Donkey Kong Country's pre-rendered sprite process (Rare's SGI pipeline and palette reduction) was not found in fetched sources within budget.
- The Bentine (ProPixelizer) article on pixelizing 3D objects returned 403.

## 5. How respected games achieve their look and how much colour they use

### Takeaway
Within the call budget, no primary developer sources were found for the colour counts of Celeste, Hyper Light Drifter, Eastward, Owlboy, Blasphemous, Octopath Traveler, Into the Breach, Stardew Valley, Sea of Stars, Loop Hero, Signalis, Minit or World of Horror. Only the Dead Cells and Obra Dinn sources above are primary.

### Cited Findings
- Hyper Light Drifter is described by secondary sources as using saturated pinks and teals against deep purples, with a dominant palette per zone. — [Wayline blog, limited colour palettes](https://www.wayline.io/blog/limited-color-palettes-game-art) (secondary, low authority)
- Celeste is described in a user forum as using a limited, flattened palette without black outlines or heavy shading. — [Bungie.org forum thread](https://destiny.bungie.org/forum/index.php?id=171892) (user commentary)
- Heart Machine interview exists but the excerpt does not cover palette. — [Game Developer, Road to the IGF: Hyper Light Drifter](https://gamedeveloper.com/design/road-to-the-igf-heart-machine-s-i-hyper-light-drifter-i-)

### Inferences
- The common thread in the primary sources is restraint: small palettes, flat value groups, outlines that serve legibility, and dither only where it earns its place.

### Gaps
- Exact colour counts and interviews for the listed games need a further pass (Pedro Medeiros/Saint11 on Celeste and TowerFall, Into the Breach art talks, Square Enix HD-2D material, Eastward and Sea of Stars art posts, Minit and World of Horror for 1-bit). None is claimed here.

## 6. Monochrome and very limited palettes

### Takeaway
In 1 to 4 tone art, form is carried by silhouette, outlines and a few flat value regions. Dither is used for a small number of mid-tones, kept stable in motion and kept off small objects, and ordered (Bayer) dither suits objects while blue noise suits large organic areas.

### Cited Findings
- Three values can go a long way; Game Boy sprites had 3 usable colours. — [androidarts](https://www.androidarts.com/pixtut/pixelart.htm)
- Use as little dithering as possible, put legibility first, and rely on clear geometric outlines in 1-bit. Low resolution conflicts with dithering. Bayer is more accurate in tone; blue noise is more organic. — [PlayStation Blog, Pope](https://blog.playstation.com/archive/2019/10/17/lucas-pope-on-return-of-the-obra-dinns-art-style)
- Dither is best where it doubles as texture and looks wrong on surfaces meant to be smooth. — [androidarts](https://www.androidarts.com/pixtut/pixelart.htm)
- Straight (value-only) ramps are appropriate only for a deliberately monochrome style built on one ramp. — [Slynyrd](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes)

### Inferences
- A grey-only style is a legitimate choice, but then readability depends on value grouping rather than hue. Using 13 steps undercuts that: a monochrome piece usually reads better with 3 to 5 well-separated values plus at most one or two dither mixes between specific pairs.
- Error-diffusion dither (Floyd-Steinberg) produces worm-like, unstable patterns that are not usually hand-authored; authored art uses fixed checkerboard or 25/50/75% patterns in bounded zones. This is inference, not sourced here.

### Gaps
- Minit and World of Horror production notes were not found within budget.

## 7. UI in pixel-art games

### Takeaway
The UI should obey the same pixel grid as the art: same base scale, integer display, 9-slice panels drawn at 1x, pixel fonts at their native size, icons aligned to the art grid. Direct sourcing found here is limited to 9-slicing and integer UI scale.

### Cited Findings
- Keep UI art at 1:1 with the game's pixel ratio and use 9-slice panels for resizing. — [itch.io thread](https://itch.io/post/11504687); [Unity 9-slicing manual](https://docs.unity3d.com/6000.1/Documentation/Manual/sprite/9-slice/9-slicing.html); [GameMaker 9-slice blog](https://gamemaker.io/en/blog/slick-interfaces-with-9-slice)

### Inferences
- Visible faults: system or vector fonts with sub-pixel anti-aliasing next to pixel art; icons drawn at a different pixel density; panels whose borders stretch (thick or blurred corners) instead of 9-slicing; HUD elements placed at fractional art-pixel positions.

### Gaps
- No authoritative source on pixel-font conventions or on anti-aliased fonts in pixel games was fetched.
