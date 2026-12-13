# Baseline part J: orientation before and around the first lesson

Version 1, 3 December 2026. Binding for Dimloom, Wiretinker, Wellroads, Reedpost and Veilmote, and for every later Recluse microapp. It sits beside BASELINE.md (parts A–F), ATMOSPHERE.md (G), SOUND-AND-LIGHT.md (H) and CALM.md (I).

Drew played the round-3 builds and said: "I feel like you still have not paid any attention to actual orientation onboarding screens and processes." Evidence and sources are in `../research_notes/Orientation onboarding screens/notes.md`. Tags follow the baseline: **[M]** measured, **[D]** designer or platform practice, **[I]** inference to be calibrated by the cold-start test.

## Why the builds have no orientation

Rule B1 said launch opens "straight onto the playable surface", with no splash or menu. Every build read that as "open on lesson 1". Dimloom removed its opening scene, and Wiretinker moved its keeper scene to after lesson 6. The player is therefore dropped into a puzzle with:
- no place;
- no self;
- no goal;
- no sign of where sound, stillness or help live.

The evidence never asked for that. Apple bans *delay* (menus, agreements, long splashes) but describes a brief establishing graphic at the start of onboarding as legitimate [D]. Acclaimed wordless games open on **the world posed as a title**. In Inside, "the menu text fades away and leaves us with a scene set in the woods". Alto's Adventure "fus[es] its title screen with the opening of play". Journey shows the mountain, its goal, from the first frame of control [D]. Part J adds that missing layer, which the notes call **place, self, want, hand**. Teaching (parts A–C) is unchanged and begins where part J ends.

Constraint from the coordinator, 3 December. The look is Woodland's isometric board and Enterprise's gloom, **all drawn in code**: the label renderer `pixel.py`, the grid kit `grid.py`, the Godot pixel kit and the atmosphere system. Every picture part J calls for (title frames, establishing moves, goal pictures, help cards, the door glyph) is made with those tools. No image generation is used or proposed.

---

## J1. Games: the first-run sequence, screen by screen

Five stages, always in this order. Durations are the untouched maximum. Times are from the first rendered frame.

### G0. System launch screen (0 to about 1 s, owned by iOS) [D]
- A solid colour equal to the darkest background colour of the G1 frame, with no text or logo (HIG Launching: "nearly identical to the first screen"; "avoid including text").
- G1's first frame must appear within **2 s** of tapping the icon on the slowest supported device.

### G1. Title frame, the threshold (waits for the player; no time limit) [D/I]

**What the frame is**
- A wide, composed shot of the app's world, drawn in code at the house look: Woodland's isometric board under Enterprise's gloom.
- Atmosphere (part G) and the sound bed (part H, ambient category) are running.
- The frame must show three things:
  1. **Place.** The whole setting the first lessons happen in, framed wider than play.
  2. **Self.** The protagonist or the first object, small. It is the only thing in the warm accent (the **start cue**).
  3. **Want, where the world allows it.** The goal object visible in the distance (Journey's mountain): Ada's house across the water, the dragon pinned, a dark machine waiting.

**The name**
- The app's name appears **once, inside the world**, in the Recluse pixel font: carved, painted or hung on a sign that belongs there.
- It is the only word on the frame, and VoiceOver reads it.

**What the frame never holds**
- No buttons.
- No "tap to start" text.
- No menu, settings, version string, logo plate, agreement, permission prompt or account request (CALM 2, 12).

**Input**
- **Any tap anywhere begins.** The first correct action therefore cannot fail (B2).
- The tap answers at once with a soft sound and a one-pose squash on the start cue (C1).

**Left untouched**
- At **8 s** the start cue pulses once, silently (CALM 34). After that it holds a still highlight.
- Nothing else escalates. No demo plays, no sound rises, and the device may lock (CALM 16).
- The world keeps living, like the attract mode of an arcade game but without play.

### G2. Establishing move (at most 4 s; first run only) [D/I]
- The name fades out over 0.5 s.
- The camera eases from the G1 framing to the play framing, in held steps on whole pixels (D9, E2), and **one** story beat plays that sets up the want: a letter handed over, a tail tugged, a lamp that will not light.
- No input is live during the move except skip.
- Under Reduce Motion or the still control, G2 is a single crossfade to the play framing, plus the beat's final pose (CALM 7, 36).

### G3. Goal shown (at most 3 s untouched; first run only) [D]
- The goal appears as a picture in a thought bubble from the protagonist or keeper, using the existing C5 component. It shows the world *after* success: the tray dark, the lamp lit, the tail free, the coral house reached.
- After G3 the bubble **docks**. It shrinks to a small pinned bubble beside the protagonist or keeper for the whole of lesson 1, then retires.
- The goal is recallable at any time by tapping the protagonist or keeper. This counts as one novel item, which keeps lesson 1 within A1's budget of two: the target plus the goal.

### G4. First control (lesson 1 of the app's lesson script)
- Exactly as parts A–C already specify: one live target, hint ladder, tap feedback.
- The live target is the object that carried the start cue in G1. The player has already been looking at it.

### G5. First rest and the door (after lesson 1's first success)
- Lesson 1 ends on its resting frame (CALM 22).
- On that frame, **the door** rises into the top-leading corner of the safe area: 0.5 s, 4 held poses, one soft `reveal` sound, one pulse.
- The door stays on every play screen for the rest of the app's life. Details are in J3.
- Nothing forces the player to open it.

### Skip and timing rules [I]
1. **Untouched total.** G2 plus G3 is at most **7 s**. The first live target of G4 is live no later than **10 s** after the G1 tap.
2. **Skipping G2.** Any tap during G2 cuts to G3 in its final pose.
3. **Skipping G3.** G3 cannot be skipped for its first **1.0 s**, so the goal is always seen. After that any tap goes to G4. A tap during that first second is still answered with sound (C1) and is not lost: it is queued as the skip.
4. **Run once.** G2 and G3 run once per install. They replay only from the help card ("watch the opening") or after "start again".
5. **No auto-advance from G1.** Without a touch the title frame waits for ever (CALM 22).

---

## J2. Games: the returning-player flow

**R0. Launch screen,** as G0.

**R1. Title frame at the saved place [D/I]**
- This is the G1 composition reframed on **where the player left off**: the current plate on the bench, the current road, the boat at its last mooring. It is the world exactly as left (HIG "restore granular details"; CALM 13).
- The name sign is shown, and the start cue sits on the protagonist or the current target.
- After the authored ending, R1 shows the world at peace in its ending state.

**R2. Continue**
- Any tap fades the name (0.5 s), and play resumes in that state with no establishing move.
- There is **no "Continue / New Game" menu.** Continuing is the only thing a tap can do. "Start again" lives in the help card (J3).

**R3. Re-orientation after a long absence [I]**
- When more than **72 hours** have passed since the last input, R2 adds **one** goal picture for the current step: G3's bubble, at least 1.0 s and at most 2.5 s, with the same skip rule. The door pulses once.
- Graduated skills stay retired (CALM 35). The player gets the *what was I doing*, not a re-run of lessons. This applies the "pivot point" of Hammad et al. and Mark et al.'s resumption cues.

**Short absences**
- A return from the background, or a relaunch within **30 minutes** of the last input, skips R1. Play shows at once, exactly as left (HIG "continue where they left off").

**Start again**
- Start again restores the first-run sequence (G1 to G5) with lessons reset.
- The skill-retirement record is kept unless the player chooses "replay the first lesson", which resets lessons only.

---

## J3. Games: the door, the help card and where the chrome lives

**The door [D/I]**
- One glyph for the whole studio: a small arched door with a warm lit pane, drawn on the grid at 20 × 24 game pixels. Its hit area is at least 60 pt (A8).
- It sits in the **top-leading corner of the safe area**, in the same place in every Recluse game. That mirrors Woodland's persistent slim nav on the left. It is also away from the bottom edge, where children's resting wrists trigger edge controls (Sesame Workshop, extrapolated).
- It is never in the play bar and does not count against A5's play vocabulary or B8's growing bar. It is the CALM 24 placement, extended.
- Its VoiceOver name is "Settings and help".
- **This amends B8:** the door appears after the first success, not "when first needed". Settings are never needed by a puzzle, so under B8 they would never be found.

**The help card (opens from the door) [D]**
- One 9-slice pixel panel fades in over the dimmed world in held poses over 0.3 s, like Woodland's calm box. The world stays visible and dimmed, and play pauses beneath it.
- **Top: how to play.** At most **three looping picture panels**, each 3 to 6 s long and drawn in code:
  1. **Goal:** before turns to after, the same picture as G3.
  2. **Hand:** the ghost hand performing the core gesture on the core object (the C4 step-3 component, looped).
  3. **Second verb:** the app's second action, shown only once the player has met it in play.
- **Bottom: one row of picture toggles,** at most 7, each showing its result:
  - sound on or off (a speaker with or without waves);
  - still on or off (a moth in flight or at rest);
  - hints on or off (a lamp lit or dark);
  - the level or plate map (a grid), shown only once there is more than one place to go;
  - replay the first lesson (a looped arrow around the first lesson's object);
  - watch the opening (the name sign with a play mark);
  - start again (the world rewinding).
- **Start again** needs a second tap on its own control within 3 s, after it turns into the confirm picture. One mis-tap cannot erase progress (C3).
- **Closing:** tap outside the card, tap the door again, or press Escape on keyboard.
- **The card never opens by itself.** It is the only "how to play" there is: no slide deck and no carousel (NN/g, Andersen et al.).
- **Link out.** Any link out (recluse.studio) sits on this card behind the parental gate of CALM 37.

---

## J4. The Mac utility: first launch, empty state, returns

### V0. Launch [D]
- One document window appears within **1 s**. A returning user's window keeps its last frame and position.
- Nothing appears at launch:
  - no welcome window;
  - no "what's new" sheet;
  - no permission request (Veilmote opens files and needs no Screen Recording access);
  - no account;
  - no update prompt;
  - no rating prompt (CALM 2, 3, 38).
- Welcome windows suit tools with many starting paths. Pixelmator Pro has templates, recents and Photos. Veilmote has one path (NN/g; notes §6).

### V1. The empty window is the orientation [D/I]

It holds three things and nothing else:
1. **The establishing strip.** A small three-frame picture drawn on the grid: a screenshot, then the same screenshot with black boxes, then a *new* file beside the untouched original. It states the one job and the guarantee before anything is touched.
2. **The drop target.** The existing tray picture with the window-wide dashed frame. It is the direct pathway (NN/g: "Provide direct pathways").
3. **The sample card.** The existing made-up support ticket, which allows safe exploration (NN/g; Things' tutorial project; Bear's welcome note).

Beneath the tray sits **one line of system-font text, at most 8 words:** "Drop a screenshot here, or open the sample." VoiceOver reads the same line. This amends APP-PLANS ("no words") for the empty state only. Veilmote's users are adults, and NN/g's empty-state finding ("Tell the user what could be displayed, and how to populate the area") outweighs the wordless rule here.

The menu bar is the chrome. Nothing else appears until a picture is open.

### V2. First picture
The existing lesson script runs unchanged: draw, then save with undo, then inspect. The ghost pointer runs once, on the sample only (CALM amendment). The goal is already visible in V1's strip, so no separate goal step is needed.

### V3. Help
The **Help** menu holds:
- **How Veilmote Works.** One panel showing the establishing strip enlarged plus a looping ghost-pointer drag; it never opens by itself.
- Show Me Again (existing).
- Show Hints (existing).
- Sounds (existing).
- Open the Sample.

### V4. Returning
- Boxes are session-only by contract, so relaunch opens V1.
- **File › Open Recent** (system) lists recent files.
- After the person has saved **two** copies of their own pictures, the sample card and the strip shrink to a single small row under the tray. They are graduated but still present.
- No re-orientation runs after an absence, because the empty state is the orientation.

---

## J5. Acceptance criteria (testable)

Each criterion names how it is checked. "Capture" means the automated frame captures already required by F2 and G5.

### Games

| # | Criterion | Check |
|---|---|---|
| JA1 | The launch storyboard is a single colour equal to G1's darkest background colour (ΔE ≤ 2). It holds no text or image. | Inspect the storyboard; compare with the G1 capture |
| JA2 | G1's first frame renders within 2 s of process start on the slowest supported device. | Timed device launch, 5 runs, worst case |
| JA3 | G1 contains exactly one word (the app name, in the pixel font) and no button. The start cue is the only accent-ramp element. | Capture plus palette scan; scene-tree check for Button nodes |
| JA4 | A tap anywhere on G1, on 25 sampled points across the screen, starts G2. Each tap produces sound and visible feedback within 100 ms. | Automated tap grid |
| JA5 | Untouched, G1 never advances. The start cue pulses exactly once, at 8 s ± 0.5 s, with no sound. | 120 s idle run with frame and audio log |
| JA6 | Untouched, G2 plus G3 lasts at most 7 s, and lesson 1's target is live at most 10 s after the G1 tap. | Timed run |
| JA7 | A tap during G2 reaches G3 within 0.3 s. G3 is shown for at least 1.0 s whatever the input. A tap after 1.0 s reaches G4 within 0.3 s. | Scripted taps at 0.1 s steps |
| JA8 | G2 and G3 do not run on second launch, and do run after "start again" or "watch the opening". | Scripted relaunch |
| JA9 | The goal bubble docks for lesson 1 and retires after it. Tapping the protagonist or keeper re-shows it at any time. | Lesson walk test |
| JA10 | The door appears on lesson 1's resting frame, in the top-leading safe-area corner, at the same normalised position (± 2 game px) in all four games. It is never inside the play bar. | Captures from all four games |
| JA11 | From any play screen the help card is one tap away, and every toggle is two taps away. Sound, still and hints persist across relaunch. | UI test |
| JA12 | The help card never opens without a tap on the door. | Long idle run plus code search for automatic opening |
| JA13 | "Start again" needs two taps within 3 s. A single tap followed by 3 s of nothing leaves progress intact. | UI test |
| JA14 | Relaunch after a kill shows R1 framed on the saved state, and one tap restores it exactly. Return within 30 minutes skips R1. | Save, state diff, relaunch |
| JA15 | With the clock advanced by more than 72 h, R2 shows the goal bubble once, for 1.0 to 2.5 s. At 71 h it does not. | Clock-injected test |
| JA16 | Under Reduce Motion or the still control, G2 is a single crossfade, and every other J stage contains no camera move. | Capture with the setting on |
| JA17 | No permission, account, agreement, rating or notification call is reachable from G0 to G5. | Code search plus launch log |

### Cold-start test additions (F4)

Five children of about 10 and first-time adults. These targets are inferences to calibrate.
- At least 4 of 5 children, asked afterwards "what were you trying to do?", point to or describe the goal.
- At least 4 of 5, asked after 5 minutes to "turn the sound off", find the door unaided within 20 s.
- Median time from the G1 tap to the first correct action is at most 20 s.
- Record whether anyone skipped G3, and whether those players' time to first correct action was longer.

### Veilmote

| # | Criterion | Check |
|---|---|---|
| JV1 | The first window appears within 1 s. No sheet, panel, alert or permission request appears at launch. | Launch log plus UI test |
| JV2 | The empty window holds exactly the strip, the tray, the sample card and the one caption, and nothing else. | View-tree test |
| JV3 | Help › How Veilmote Works opens the card. Nothing else opens it. | UI test |
| JV4 | After two saves of non-sample pictures, the strip and the sample shrink to one row and stay reachable. | Scripted test |
| JV5 | Relaunch restores the window frame and opens V1. File › Open Recent lists the last files. | UI test |

---

## J6. What part J amends

| Rule | Amendment |
|---|---|
| BASELINE B1 | Launch opens on **the world as the title frame** (G1). The first tap is play. Menus, splashes, agreements and slide decks remain banned. A first-run establishing move of up to 4 s and a goal picture of up to 3 s (G2, G3) are required. |
| BASELINE B8 | The door is the one control that appears before it is needed, at lesson 1's first rest. |
| BASELINE C5, C6 | The goal bubble is shown before lesson 1 and docks during it. "How to play" lives on the help card as looping pictures plus "replay the first lesson". |
| CALM 24 | The still control lives on the help card, behind the door, in every game. |
| APP-PLANS Veilmote | The empty state gains the establishing strip and one caption line. |
| Each app's DESIGN.md | As proposed below. |

---

## J7. Per-app proposals

All pictures named below are drawn in code with the existing label renderer, grid kit and atmosphere system, in the house look: Woodland's isometric board and Enterprise's gloom. Times are untouched maximums.

### Dimloom (lights-out lens puzzle)

- **G1.** The night workroom in 2:1 isometric, wider than the bench framing:
  - the hanging lamp breathing;
  - the moth and dust motes;
  - the owl on its perch at the back;
  - moonlight through the window;
  - the name DIMLOOM carved into the front rail of the bench in the pixel font.
  - On the bench, one small tray holds one lit lens: the start cue.
  - The plate rack on the back wall, mostly empty, says that more is to come.
- **G2 (3 s).** The camera steps down from the room to the bench framing. The owl turns its head to the lit lens and blinks.
- **G3 (≤ 3 s).** The owl's thought bubble shows the same tray **dark**. It docks beside the owl during lesson 1.
- **G4.** Lesson 1 (press the one lens), as built.
- **G5.** On the dark tray's rest, the door rises in the top-leading corner. The owl's tray scenes between lessons are unchanged.
- **Help card panels:**
  1. A lit tray turns dark.
  2. The ghost hand presses and holds, showing the plus preview.
  3. Undo, shown from lesson 7.
- **Toggles:** sound, still, hints, plate grid (from the first 5 × 5 plate), the bench or diagram view, replay the first lesson, watch the opening, start again.
- **The plate grid's own bar moves into this card.** The plate grid becomes a map only.
- **R1.** The workroom framed on the bench with the current plate's tray in place. The owl is on its perch and the name is on the rail.

### Wiretinker (logic-gate wiring)

- **G1.** The workshop at night:
  - the walnut bench under the work lamp;
  - moonlight through the four-pane window;
  - the beetle keeper at the far end, beside a small **dark machine** (the first exhibit's door machine, shut);
  - the name WIRETINKER on a painted board hung from the pegboard;
  - the start cue is lesson 1's switch, in the warm accent, beside its unlit lamp.
- **G2 (4 s).** The keeper taps the dark machine, which stays shut, then looks at the switch. The camera settles on the lesson 1 bench. This beat replaces nothing: the keeper's full opening scene still plays after lesson 6 as a reward.
- **G3 (≤ 3 s).** The keeper's bubble shows the lamp **lit**, with signal blue in the wire.
- **G4.** Lesson 1 (tap the switch), as built.
- **G5.** The door at lesson 1's rest.
- **Help card panels:**
  1. A switch flips, the wire turns blue and the lamp lights.
  2. The ghost hand drags a plug into a socket, from lesson 4.
  3. A gate dropped into a gap, from lesson 5.
- **Toggles:** sound, still, hints, cabinet (once a shelf is kept), schematic view (once a shelf is kept), replay the first lesson, watch the opening, start again.
- **Settings move out of the cabinet's arrival** and into the door.
- **R1.** The bench framed on the current puzzle, with the keeper beside the current machine.

### Wellroads (wordless rescue story with a dragon)

- **G1.** The crossroads at night in isometric:
  - the drowned causeway;
  - the well;
  - the Gluz waystone lantern, with the name WELLROADS on the waystone's plate;
  - the court with the dragon, small, its tail under the slab;
  - mist in the ditch.
  - The beggar is a small figure on the Gluz road carrying the start cue, a warm lantern glow.
- **G2 (4 s).** The camera follows the beggar up the road into the court framing. **The dragon tugs, fails and looks at the beggar.** This is the existing story beat, moved here from after the lift.
- **G3 (≤ 3 s).** The dragon's bubble shows it on its feet with its tail free. This is the existing bubble, now introduced before play and docked for lesson 1.
- **G4.** Lesson 1 (tap the ground to walk), as built.
- **G5.** The door at the beggar's arrival by the slab. It **replaces the settings cog**, which currently appears only when the story begins.
- **The causeway cut scene.** The scene after the lift keeps its cause-and-effect role. It no longer carries the introduction of the dragon, so it shortens to the sludge taking the stone and the causeway drowning.
- **Help card panels:**
  1. The slab and the tail turning into the tail free.
  2. The ghost hand dragging a thing from the pouch to a place.
  3. A trial: a yes and a no, from lesson 3.
- **Toggles:** sound, still, hints, the map or diagram view, replay the first lesson (the court's stone), watch the opening, start again.
- **R1.** The beggar wherever the visit stands, with the dragon visible in the court.

### Reedpost (wordless letter-delivery boat journey)

- **G1.** The whole moonlit inlet, wide:
  - Oren's clay pot and Fen's garden beds on the near shore;
  - the paper boat at its peg;
  - the reed channel;
  - **Ada's coral house lit far across the water**, which is the goal, visible from the first frame as in Journey;
  - the name REEDPOST lettered on the mooring post's plate.
  - The start cue is on Fen.
- **G2 (4 s).** The camera glides **from Ada's lit window back across the water** to Oren's shore. The existing commission plays: Oren hands Fen the sealed letter. That is two beats inside 4 s, so the commission is cut to its two key poses.
- **G3 (≤ 3 s).** Fen's thought bubble shows Ada's coral house. It docks for lessons 1 and 2.
- **G4.** Lesson 1 (tap the boat), as built.
- **G5.** The door when Fen is on board.
- **The bar's menu moves into the door.** That menu currently holds sound, motion, spoken lines on screen and start again. The bar keeps view, recall and the pocket.
- **Help card panels:**
  1. The letter in Fen's hand reaches Ada.
  2. The ghost hand taps a point on the water and the boat sails there.
  3. Dragging a kit item to where it is used, with the trial, from the reed stair.
- **Toggles:** sound, still, hints, spoken lines on screen, view (isometric or diagram), replay the guided opening, watch the opening, start again (the existing confirmation is kept).
- **R1.** The inlet framed on Fen and the boat where they are moored, with Ada's window lit across the water.

### Veilmote (Mac screenshot redaction)

- **V1.** Three elements:
  1. The establishing strip above the tray: 3 frames, each about 96 × 64 game px, drawn on the grid. It shows a ticket screenshot, the same screenshot with two black boxes, and a second file beside the untouched original.
  2. The existing tray (drop target) and sample card.
  3. The caption "Drop a screenshot here, or open the sample."
- No welcome window and no permissions.
- **V2.** Unchanged: draw, then undo and save, then inspect. The ghost pointer runs on the sample once.
- **V3.** Help › How Veilmote Works shows the strip enlarged plus a looping drag on the sample.
- **V4.** Relaunch opens V1 at the last window frame. After two saves of the person's own pictures, the strip and sample collapse to one small row.

---

## Order of work

1. Build the shared pieces once, in `godot-pixel-kit`:
   - a `TitleFrame` node (name sign, start cue, single idle pulse, tap-anywhere);
   - an `OpeningSequence` driver for G2 and G3 (timings, skip rules, run-once flag, Reduce Motion path);
   - the `Door` glyph and `HelpCard` (looping picture panels, toggle row, two-tap start again);
   - the `ReturnFlow` logic (30-minute and 72-hour thresholds, injectable clock).
2. Dimloom first, as the reference, then the other three games in parallel.
3. Veilmote's strip, caption and Help card in Swift.
4. Each app adds tests JA1–JA17 (or JV1–JV5), records its G1, G2 and G3 captures in both orientations, and updates its DESIGN.md with its orientation sequence.
