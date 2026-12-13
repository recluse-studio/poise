# Five apps against the baseline: onboarding and art plans

Version 1, 2 December 2026. Applies `BASELINE.md` to each app. Each plan gives the lesson script (the first lessons in full), the symbol vocabulary with the lesson that introduces each symbol, the order in which controls appear, the hint-ladder targets, and the art changes. Games keep their existing rules, story and content; what changes is how a newcomer meets them and how they are drawn.

---

## Dimloom (lights-out puzzle, iPhone and iPad)

**What failed.** The game opened on a full 5×5 board with six controls and no sign of what to press or what "done" looks like.

**Lesson script.** The tray itself grows; the owl sets down a bigger tray between stages (a 3-second scene, skippable by tap).

| # | Tray | Setup | New element | Unsolvable without it | Graduate |
|---|---|---|---|---|---|
| 1 | 1 lens | One lit lens | Pressing a lens turns it dark; the goal is a dark tray | Only one thing exists to press | 1 success |
| 2 | 1×3 | All three lit | A press also flips its neighbours (preview shows the plus as you touch) | Pressing an end leaves lenses lit; only the middle finishes in one | 1 success |
| 3 | 1×3 | Two ends lit | A press can light a dark lens | Any single press leaves light; two end presses are needed | 1 success |
| 4 | 1×3 | Left two lit | Same rule, applied to a new pattern | One left-end press | 1 success |
| 5 | 3×3 | Plus shape lit | The plus footprint in two dimensions | Only the centre clears it | 1 success |
| 6 | 3×3 | Corner L lit | The frame cuts the footprint short | Only the corner clears it | 1 success |
| 7 | 3×3 | Two presses' worth | Undo appears here (first plate that can be spoiled) | Needs two presses; a wrong press shows undo | 2 successes across 7 and 8 |
| 8 | 3×3 | Two overlapping pluses | Overlap cancels | Two presses | — |
| 9 on | 5×5 | The 45 authored plates in their 8 bands | One band idea at a time | As authored | Band complete |

**Vocabulary (6).** Lit lens, dark lens (lesson 1); the touch preview (lesson 2); undo (lesson 7); restart (plate 9, first 5×5); plate grid (after plate 9 is solved). The view switch and "show a move" are removed from the bar: the hint ladder replaces "show a move", and the diagram view moves into the plate grid as a setting for later, out of the first hour.

**Hint ladder.** Target is the next lens of a shortest solution. Step 1 pulses that lens; step 2 dims the tray except that lens and shows a small "after" tray (all dark) above it; step 3 the ghost hand presses and holds so the preview shows, then lifts and hands back without committing.

**Wrong press.** Commits as normal (it is a legal move), with a soft glass clink; after 3 presses that move away from every solution, undo glows once.

**Art.** Lenses, rings and tray seats are drawn on the grid (24 px lens, 3 light bands, a hand-placed specular). The bench is re-rendered at native resolution with the label renderer: wood in 3 bands with grain as clusters, no dither. The lit glow is a 3-step copper halo drawn on the grid, not a dither cloud. The owl is re-rendered through the new pipeline. The bar, plate number and rack use the pixel font and 9-slice panels.

---

## Wiretinker (logic-gate wiring, iPhone and iPad)

**What failed.** The first screen asked the player to wire gates before they knew what a switch, a lamp or a gate did. The isometric bench was wider than an upright iPhone and slid under the finger, and a dozen icons were in view.

**Lesson script.** Observe before build (Turing Complete's opener).

| # | Bench | New element | Unsolvable without it | Graduate |
|---|---|---|---|---|
| 1 | One switch wired to one lamp | Tapping a switch sends a signal; the lamp lights | Only the switch is live | Lamp lit once |
| 2 | Two switches → pre-wired AND → lamp | The lamp needs both | One switch alone does nothing visible at the lamp | Lamp lit |
| 3 | Two switches → pre-wired OR → lamp | Either switch is enough; goal picture shows the lamp lit with only one switch up | The goal picture asks for one switch | Lamp lit that way |
| 4 | One switch, a lamp, a gap in the wire | **Drag** a plug to a socket (ghost hand demonstrates on the first idle) | The gap breaks the circuit | Wire seated, lamp lit |
| 5 | Switch, NOT block loose, lamp | Placing a gate; NOT inverts | Lamp must be lit while the switch is down | Lit |
| 6 | Two switches, AND and OR in a tray | Choosing between two gates; the case strip appears (each row a pair of switch states and the wanted lamp) | Only AND satisfies all four rows | All rows match |
| 7 on | The catalogue, one gate type or activity at a time | Predict, trace a fault, choose a rival: each first appears alone in its own lesson | As authored | — |

**Vocabulary (8, over the whole game).** Switch and lamp (1), signal colour in the wire (1), AND (2), OR (3), plug and socket (4), NOT (5), case strip and its match mark (6). XOR and the junction each wait until the shelf that needs them and replace nothing; the cabinet appears after the first shelf is kept. Gate drawings show their behaviour (AND as two doors in a row, OR as two doors side by side) as well as the conventional outline.

**Layout.** Portrait benches run top to bottom: switches at the top, gates in the middle, lamp at the bottom, at most 5 sockets across at 60-pixel spacing in a 360-pixel-wide canvas. No sliding bench. Landscape runs the same flow left to right. The schematic view becomes a later setting, not a first-hour choice.

**Hint ladder.** Target is the next missing wire or the switch that reveals the failing case. Step 3 drags a ghost plug along the exact route.

**Wrong attempt.** A plug dropped on the wrong socket springs back with a rubber twang. A failing case makes the scene object misbehave (the door stays shut) and its row shakes once.

**Art.** Switches, gates, plugs, sockets and lamps are grid-drawn templates; cables are drawn as pixel splines (regular steps, 2 px thick, 3 tones). The machine scenes are re-rendered through the label renderer at native size. The beetle keeper is re-rendered through the new pipeline.

---

## Wellroads (wordless rescue story, iPhone and iPad)

**What failed.** The opening asked the player to find their own way around a crossroads full of objects and signs. It never said what the goal was or what to touch, and the road signs ran under the bar in landscape.

**Lesson script.** The opening court has only what the first lesson needs.

| # | Scene | New element | Unsolvable without it | Graduate |
|---|---|---|---|---|
| 1 | The beggar, the dragon with its tail pinned under the slab. The dragon's thought bubble shows its tail free. Nothing else touchable. | Tap the dragon to see the goal again; tap the ground to walk | The only live things are the dragon and the ground | The beggar reaches the slab |
| 2 | One flat stone, lit by a shaft of moonlight | Tap an object to pick it up; it goes to the pouch | The stone is the only thing that glows | Stone in pouch |
| 3 | The slab edge glows | Drag from the pouch to a place: the trial shows the outcome while held (the stone sinks a little: a "no"); release commits, slide away cancels | Only the slab edge accepts a trial | One trial seen |
| 4 | Still the court | A trial that holds | The stone under the near edge holds | Slab lifted a finger's width |
| 5 on | The roads open one at a time, each holding one object or idea | One verb or object per road | As in the story data | — |

**Vocabulary (6).** Walk target (1), the thought bubble (1), the pouch (2), the trial shimmer and its yes or no (3), the warmth meter (after the first milestone), undo of the last placement (first reversible mistake). The diagram view moves to a later setting.

**Losses.** Each loss shows its cause in the next beat, then the vigil, then the return to the step before with the wrong object back in the pouch.

**Hint ladder.** Target is the next object or place. Step 2 is the dragon's thought bubble again with the target lit; step 3 the ghost hand drags the object to its place and hands back.

**Art.** The court, dragon and beggar are re-rendered through the label renderer: stone and burlap in 3 bands, sludge as the one green accent ramp. The signs use the pixel font and sit inside the safe area. Items in the pouch are grid-drawn.

---

## Reedpost (wordless letter journey, iPhone and iPad)

**What failed.** The opening dropped the player on a shore with several objects and no goal in sight. Choices about the kit came before the player knew what the journey was.

**Lesson script.**

| # | Scene | New element | Unsolvable without it | Graduate |
|---|---|---|---|---|
| 1 | Oren hands Fen the sealed letter (4 seconds, tap to skip). Fen's thought bubble shows Ada's coral house across the water. Only the paper boat glows. | Tap the boat: Fen boards | Only the boat is live | On board |
| 2 | Open water ahead, one waypoint glowing | Tap a point on the water to sail there | One waypoint | Arrived |
| 3 | A floating letter beside the route | Tap it to collect | The only glowing thing | Letter in the tray |
| 4 | The reed stair: a letter caught high up | Drag the kit item to the stair: the trial shows the result while held | The letter is out of reach without the kit | Letter recovered |
| 5 on | Net, waterline, Ada's house, supper | One problem per site, as in the story data | As authored | — |

The kit choice (twine or cloth) moves to just before the reed stair, where both are shown with the problem they would solve.

**Vocabulary (6).** Glow on the next thing (1), the thought bubble (1), sailing target (2), the letter tray (3), the kit and its trial (4), undo of the last spend (first reversible spend). Spoken lines stay few and recallable; none is needed to act.

**Hint ladder.** Same three steps; step 2 re-shows Fen's thought bubble with the target lit.

**Art.** The inlet, boat and characters are re-rendered through the label renderer; water uses 3 bands with hand-shaped wave clusters, not stripes; the scarf blue is the one accent ramp. Letters and kit items are grid-drawn. The ten spoken lines use the pixel font in a 9-slice speech panel.

---

## Veilmote (Mac redaction utility)

**What failed.** For adults rather than children, but the same two faults: an empty window with a dense three-panel diagram, and a bottom bar of eleven icons from the start.

**First minute.**
1. The empty window is one large drop target, with a picture of a screenshot being dropped and a **sample picture** beside it (a made-up support ticket). Clicking the sample opens it. Nothing else is on screen.
2. With a picture open, only one control is visible besides the picture: none is needed to start, because dragging on the picture draws a black box (direct manipulation). If nothing happens for 10 seconds, a ghost pointer drags a box over the sample's email address.
3. After the first box, undo and save appear. After the first save, the inspect-and-return view appears. Zoom, numeric position and next-rectangle stay in a menu and keyboard shortcuts.

**Modeless.** Dragging on empty picture draws; dragging on a box moves it; dragging a corner resizes. No tool switching.

**Vocabulary (5).** Drop target (empty state), box (first drag), undo, save, inspect and return.

**Art.** The empty-state scene is re-rendered through the label renderer and the instruction pictures are grid-drawn. The bar's icons are pixel icons drawn at an integer scale of the window's backing scale. The photograph itself is shown at full resolution and never pixelated. Help and error text stay in the system font because adults need to read them and VoiceOver uses them; the visible chrome holds as few words as possible.

---

## Order of work

1. Shared components: label renderer, grid kit, fidelity checker, pixel font, Godot pixel kit with the hint ladder.
2. Dimloom as the reference, judged against the baseline and Drew's next play.
3. Wiretinker, Wellroads, Reedpost and Veilmote in parallel, each against its plan.
4. Each app: tests that walk its lesson script, the fidelity check on every image and on captured frames, captures in both orientations looked at enlarged, a new TestFlight build.
