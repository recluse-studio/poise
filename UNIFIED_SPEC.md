# Poise · One system for games and tools

Edition 3.1.0 · 2026-12-21 · Recluse Studio

**Give the person a place to act, let them see what changed and leave a way back.** Keep the work in the centre. Protect the next input. Make the first attempt safe enough to teach through use. Speak plainly before consequences the person cannot infer.

Poise is a calm-computing system. Software makes relevant information available while the person chooses when to attend to it. Poise grew out of Woodland and was first applied in Understory. It applies to the frame around an activity, to the way a person learns it, and to the handling of results. The activity supplies its own art, content, tempo and stakes. A racing line, a chord, a word puzzle and a spreadsheet have very different needs.

[Open the local reader](book/index.html) · [Values and event table](spec/poise.json) · [Examples](spec/contexts.json) · [Source record](evidence/DESIGN_SOURCES.json) · [Rule crosswalk](spec/crosswalk.json)

## Choose the conditions of the next action

Classify the next decision. A single product can use several rows. Combine obligations where they overlap. For a live collaborative performance, for example, protect timing **and** track authorship and missing replies.

| Condition | Who sets the pace | Preserve | Safe opportunity for unrelated news |
| --- | --- | --- | --- |
| `practice` | The player chooses each attempt | Place, selection, rule and restart point | Between attempts or on request |
| `live` | Play, playback, other people or a clock | Input, orientation, ownership, actual time and a route to rejoin | At a break, after a round, on user request |
| `local` | The person using a tool | Draft, selection, history and last retained version | Outside typing, reading, scrubbing, presenting or recording |
| `connected` | Several actors or a remote operation | Actor, destination, version, pending request and last verified result | At its owner when input has settled, subject to explicit notice preferences |

Start with a place, the thing under control, a visible relation, a safe action, the recovery and one changed arrangement. Then name the input alternatives, the interruption boundary and the information that must remain in words. When the pace changes, carry outstanding decisions into the next activity. A return to work after a round or a recording starts with the same draft and questions. Capture the decision in the [editable brief](book/index.html#guide). A genre name never decides those answers.

## 1. Put the work in a stable place

### A single room

- Give the live activity the centre. On a large display, put navigation or players at the left, details at the right, and commands where they act. A work log belongs beside its job. A tactical objective belongs beside the relevant part of the map. An active document stays attached to its title and location.
- Fold the inspector first below 1000 logical pixels. At 680 and below, use one place at a time. These are starting widths for the reference layout. Adapt to the available content area, text scale, orientation, split view and viewing distance. Preserve positions, focus owner, scroll anchor, selection and draft. Avoid system insets, the thumb, keyboard, captions and the next target.
- In a scene, give each person an identifiable focus and return point. Anchor split-screen controls to the relevant player. Choose a stable horizon, step turns, a seated reach alternative and a way to recenter in spatial views. Keep essential information within the safe field of view. Never require a camera swing to find Help.
- Use a landscape only where space is genuinely empty or where a location communicates something. Build it from the same line forms as the controls. A house can stand for a machine, a path for a sequence and a lit window for presence. A path that claims a connection must follow actual state. Keep a stable seed and crop the margins on resize. Leave the work clear. Offer cue only and no scenery. No character or particular theme is required.

### Depth, line and type

The palette comes from the two design references. These are studio choices. Adapt them to platform contrast settings, lighting and the actual content.

| Material | Use |
| --- | --- |
| Hollow `#070709` · ground `#0b0b0e` · shade `#111115` | Deep preview or terminal, open page, quiet table or code field |
| Lift `#15151a` · overlay `#1d1d23` · rise `#26262d` | Field or panel, floating menu, current or hovered choice |
| Faint `#4a4947` · dim `#7d7b78` | Receding scenery and nonessential marks only |
| Mid `#9a9893` · ink `#c9c7c1` · bone `#ecebe6` | Secondary text on ground, reading, chosen or waiting |

Use space before drawing a divider. Six treatments carry depth. A column seam fades into ground. A raised surface takes light near its upper left. A scrolling edge fades over 24 px only while more is available. A notice fades toward its end. A chosen row tapers and has a second marker. A menu or sheet darkens the ground below. Let grids, paths and boundaries carry information. Keep a visible focus ring with a dark buffer. In forced colours, restore explicit outlines.

Use a 4 px step with 12 and 20 px gutters. Start radii at 6 for keys and rows, 10 for fields, 14 for menus or panels, 18 for a composer and 20 for sheets. Use fully round buttons. A serif face carries writing and titles. Use a monospaced face for short controls, values and logs. Start readable prose at 16 px or more. Small labels have a 12 px floor and editable text a 16 px floor. Honour system size and preferred faces. Reflow without clipping. Retain full identifiers behind any middle truncation.

Keep one primary bone action per decision. Distinguish quiet, raised, selected, pressed, unavailable and focused states. Use a 24 × 24 drawing grid, 1.5-unit main strokes, round caps and joins, and a 1-unit secondary stroke only where it survives. Inspect the optical result at 16, 20 and 24. Give a line drawing over a moving world a stable dark backing or local halo. Check contrast on the actual brightest and darkest frames, at least 3∶1 for active shapes and 4.5∶1 for ordinary text in the studio checks. Repeat without colour.

Never use colour to encode a change in the interface. Raise or lower the light and give the state a persistent form. Mark additions and removals with plus and minus signs. Underline a search match. World and data fidelity belong to the product. Preserve original image detail, legible code, in-world signage and exact quantities. On the pixel studies only, keep their `360 × 640` integer grid, nearest filtering and small sprite rules on the world plane. Floating controls render crisply at device resolution. Do not resample a user photograph to match the surrounding art.

## 2. Ground each action in its object

Show which thing will change, what will stay and how many are affected. Depict the actual peg, destination, cells, camera view, audio passage or file. Give a new mark a visible relation before expecting anyone to remember it. Use shape, position, negative space and a persistent end state before motion. The same mark can mean different things in different places. Never overload it within a single decision.

The shared core contains 29 line primitives. The atlas adds 56 interface and landscape drawings from Woodland and 89 entries from Understory. Of those 89, Understory credits 31 to Woodland. Keep that lineage with the drawing. Count a use of a drawing separately from a new meaning. A control can use an object from the work or a platform convention. Inspect unfamiliar geometry against the active set. A large editor or strategy game can have as many controls as it needs. Group by task, keep learned placements and reveal complexity as the person needs it.

The **microapp profile** preserves baseline A1–A11 and B1–B8 for small screens, spatial puzzles, limited vocabularies and optional instruction. Keep up to 8 core marks per plan, including optional lessons. Introduce at most two unfamiliar items together and one new relation per lesson. A picture of the actual subject carries its own meaning. Do not quietly add a ninth control in Help. Existing evidence on motor control at age ten applies to that audience.

## 3. Teach through a safe attempt

| Step | What the person gets | What to observe |
| --- | --- | --- |
| Place | The real surface at usable scale, a stable way home and a skippable establishing view if needed | Can they locate themselves without a tour? |
| Control | An identifiable piece, binding, focus, cursor, grip or row | Which thing do they try first? |
| Relation | A reachable ledge, matching edge, spare slot, timeline interval or before and after preview | What do they predict? |
| Action | A first move or edit with prompt local feedback | Did they act without a hint? |
| Return | A retained result, another attempt or an exact route back | Can they find what changed, what survived and what can still be undone? |
| Transfer | A changed layout, direction, quantity, target or starting state with the teaching cue removed | Can they make the next decision independently? |

Start on a usable surface. If there must be setup, make it short, honest and reversible. A necessary permission, safety choice, controller assignment or account decision comes at the point of need. Never let the first experiment spend money, send a message, reveal private material or enter a ranked match. Use a rehearsal, sample document or preview for a risky first action. Leave Skip, replay, help and accessible names available from the start. On return, restore the closest truthful state.

### First-run orientation

Every Recluse Studio app shows a brand-new person one calm orientation screen on first launch, then never again on its own. It is a standard Poise primitive (`PoiseFirstRunView` and the `poiseFirstRun` modifier in [PoiseKit](kits/swift/README.md)), not a tour.

- Use one screen. No carousel, pages, progress dots, mascot or added animation. No marketing language, exclamation marks, sign-up, rating request or permission prompt.
- Show the app's name as the heading, then what the app does in one plain sentence.
- List two or three numbered core steps. Each is a short plain sentence that names the real control the person will use.
- Offer one primary button that enters the app (**Start** unless the host names its first place). Escape, the platform dismiss gesture and the VoiceOver escape gesture do the same. Record every dismissal so the screen never reappears automatically, including after an update.
- **Settings → How it works** reopens the same screen at any time. Reopened, its single button reads **Done**.
- Reflow at every Dynamic Type size inside a scroll view with the button always reachable, so nothing clips or truncates. Read the name as a header and each step as “Step n of N” followed by its text. Increase Contrast raises step text to full bone and outlines the button. Reduce Motion removes any added transition.
- It does not replace starting on a usable surface. The screen sits over the real first place, asks for nothing, and the first action behind it stays safe. Fixtures and UI tests may suppress automatic presentation; a shipped build may not.

Ordinary play, reading, planning, writing and live tasks stay still while someone thinks. Elapsed time by itself supplies no evidence of confusion. Distinguish a near miss, an intentional experiment, a wrong relation and an unavailable operation. Only the first usually calls for a larger or more forgiving target.

The **optional hint ladder** in Pegwell is a local study. After someone chooses a lesson, begin with the surface alone. The 1.8 s opening beat never blocks play. At 10 s of lesson time or three relevant mistaken attempts, a steady highlight can appear. At another 8 s, show the nearby goal. At another 8 s, demonstrate once in place or show both endpoints. Stop on input, preserve the real board and retire the lesson after two unaided successes. An explicit request can still step through it. A hint has no looping animation. Never run this clock during an ordinary task.

## 4. Show the consequence and protect the way back

For a reversible choice, let the person inspect the object, recognise a relation, preview the affected set, commit deliberately, see the consequence and recover. For a time-critical move, acknowledge it now. Move the explanation to practice or replay. Put confirmation before an actual loss. Never insert a confirmation between a player and an ordinary jump.

| Activity | Direct answer | Protect | Recovery |
| --- | --- | --- | --- |
| Platformer | Leave the ground on input, keep the landing readable | The next jump and the camera | Catch a short practice jump on a shelf. Show the actual restart rule before real stakes |
| Logic puzzle | Change one joint and let the path stop at the break | Everything outside the move | Undo one turn, no hint for thinking |
| First-person game or FPS | In shelter, turn toward a visible lamp and interact with it | Stable centre, current binding, directional and temporal cues | Recenter, step turn, try from another side. Hold service news for a round break |
| Rhythm, race or sport | Match the beat, line or current player | Live time and authored feedback | Offer an untimed teaching path. Make return to real time explicit |
| Strategy or shared play | Preview range and cost before committing a turn | Actor, turn owner and legal target | Cancel the plan. If committed actions stand, say so |
| Spreadsheet | Update a total as the range changes | Formula, units, precise values and source cells | Edit the range or undo the result |
| Audio or video | Answer each grip at its source time | Full take, channels, playhead and safety of recording | Undo the edit or reopen the source |
| Messages, shared files or jobs | Show object, actor, count, destination, scope and cost | Draft, last verified result and recipients | Cancel before sending. Reconcile uncertain results before retry |

**Drafts and replies.** Open an independent draft. The upper-right cross cancels that edit, with Escape and a named alternative. Put the deliberate action at the lower right in this layout. Use platform conventions and mirror directional layouts where appropriate. Keep safe exit first in keyboard order. Restore focus to the origin on close. A check by itself cannot approve spending, loss, sharing, capture or a permission. Name the object, who is affected, what will be lost and whether there is a way back. A timeout cannot supply consent.

For persistent work, follow `v0.1.2`, WUI-R23 through WUI-R26. Track the working and retained revisions separately. Bind each attempt to the object, the submitted revision and a unique request. While pending, permit edits and keep the attempt attached to its owner. A matching success advances only the submitted revision. Ignore a stale reply. Park a confirmed failure with the draft and a named recovery. Preserve a missing reply as **unconfirmed** until the original operation can be checked. Never replay a possibly completed send, purchase or export just because the connection came back. Persist identifiers across restarts before making any such promise. The examples simulate that boundary in memory.

**Cancel** drops a proposal. **Undo** reverses a committed change where supported. **Back** leaves a place. **Retry** repeats a confirmed failure after checking scope. **Check** reconciles an unknown attempt. **Restore** retrieves an earlier version. **Start over** resets the named activity. Show a reversible archive action near the owner for eight seconds, with a longer recovery route in history. Never present a fleeting undo as the only recovery for loss.

## 5. Give every route a name

Wordless orientation means a person can discover a safe first interaction without reading instructions. Keep language wherever its absence would impair understanding. Preserve words in content, dialogue, accessibility, captions, menus, bindings, measurements, formulas, identity, schedules, risk, privacy, uncertainty, consent, support, errors and recovery. Use a short label when the action or scope is still ambiguous. Help can be visible on request without resetting the attempt.

- Give every actionable element a localised name, role, current value and state. Keep speech names aligned with visible labels. Expose matched operations to VoiceOver, Voice Control, switch access and keyboard. Hide ornamental drawings from the accessibility tree. Give diagrams a reading order and text equivalent. Use one polite announcement per meaningful result. Never speak each frame of an animation.
- Offer tap or a named command for dragging, hovering, holding, pinching and simultaneous input. Cancel outside the target where possible. Preserve selection on a near miss. Use focus order, alternatives to analogue motion, remapping, device-specific prompts and an obvious way to retreat. Respect text input, composition and platform navigation. Test target reach with the intended device.
- Under Reduce Motion, retain the full end state. Keep genuine timing information available without forcing camera movement. Separate mute, haptics, captions, screen-reader speech and background notices. Start optional interface sound and vibration off. A direct touch may have a short, opted-in cue. Never repurpose haptics as a background call. Preserve essential sounds as part of authored play with an equivalent route.
- Use independent source, accessibility, runtime and simulated transfer checks. Replay the opening, a wrong action, recovery and a changed arrangement. Record first input latency, hint timing and unaided successes. A passing simulation establishes only the measured proxy.

## 6. Give attention one owner

This is a rule for the whole visible session. Multiple panes and workers share one queue. Essential play, the current input, the fact that a microphone is live, and consequences requiring consent are part of the work. A background job cannot claim their priority.

| Level | Trigger | Response |
| --- | --- | --- |
| On request | Detail, history, input or ordinary progress | Answer at the object. Keep details inspectable without a focus change |
| Settle in place | Routine start, retry, completion, availability or return of connection | One local fade, then rest. Keep the result reachable |
| Leave a sign | Loss of contact, slow work, blocked operation, failure or active capture | Hold the place, actual state, one readable line and a recovery path. Keep the last confirmed result |
| Wait for a choice | A person must decide | Attach the question to its owner. Only the oldest visible unanswered question can change brightness |
| Notify once | Opted-in work in the background, new question or a result the person asked to hear about | One grouped notice per absence. Count unresolved owners. Clear the background count on return and retain unresolved questions. No game notices |
| Ask before loss | A deliberate action risks loss or needs consent | Name the cost, offer a safe exit, wait for the person. Only the initiating action may open this decision |

One owner holds one outstanding decision or problem. Use separate keys for simultaneous facts such as a request and its connection. Retries, duplicate reports and unrelated progress cannot dismiss an unanswered question or an unseen failure. No score badges for activity, automatic steals of focus, routine sounds, streaks, spinning waits, sliding panels or success messages hovering over unrelated work. New arrivals never yank a reader away from an earlier passage. A hidden or paused view stops animation. Protect active input, camera control, capture, presentation and timed play. A busy session can leave a still sign. Suppress optional sound during recording.

| Interval | Meaning |
| --- | --- |
| First frame · 140 ms | Direct contact begins immediately. Up to 140 ms for the local ink change |
| 300 ms | Slow enough to show a still placeholder in the final bounds |
| 600 ms | Settle a background change in place, respecting Woodland’s half-second floor. Offer hover help after the same delay, with focus and touch alternatives |
| 1 s | A short confirmation can give way to the persistent result |
| 2 s | Minimum quiet after a new question, input or return before motion is eligible |
| 4 s | One brightness cycle, fixed geometry. Stop during activity, when hidden, on resolution and for reduced motion |
| 8 s | Immediate archive Undo. Retain later recovery |
| 10 s | If work is still pending, name the delay and offer inspection or appropriate recovery |

The wordless opening is itself a waiting choice, already eligible on arrival. Its only moving sign stops on the first action. One tile then shows a diamond above a tray, the diamond in the tray with Undo, and the diamond restored. The book control is available throughout. Only a chosen lesson offers a steady hint after 10 seconds or three misses, a result after 18 seconds and the route after 26 seconds. Stop on contact.

These numbers are design settings, independent of game tempo and the duration of an actual operation. The [attention exercise](book/index.html#attention) and [runtime reference](docs/REFERENCE.md) model eligibility. The host owns real storage, operating system permissions, notice delivery and capability checks.

## 7. Apply the same rules across the surface

| Part | Standard |
| --- | --- |
| Button, command, key, tab | One primary action. Touch and keyboard paths for commands. Keep tab close reachable outside hover. Pair an icon with a word in a menu. Give a shortcut its own small keycap |
| Menu, popover, command palette, search | Open near the source. Narrow by typing. Preserve the current choice, match count and return path. Never hide a required instruction in a tooltip |
| Checkbox, radio, switch, segments | Any subset, one choice, immediate setting, change of view. Show the selection by shape as well as tone. Keep the platform’s semantics |
| List, picker, calendar, table | Use a 4 px row gap. Distinguish today from the selected day. Keep time zones, units, sort, filtered counts and actual values clear. Align numbers. Offer a direct move command beside reordering |
| Field, composer, dialog | Keep labels for ambiguous entry. Preserve draft and validation beside the field. Separate send, stop and discard. A dismissed sheet applies nothing. Use the safe exit and named confirmation for real stakes |
| Reading, thread, log, inspector | Keep the reading anchor. Outline long work with foldable headings. Group routine activity by owner. One line can open the evidence. Preserve author, version, request and focus on return |
| Code, change list, chart, preview, media | Keep meaningful colour, signs, axes, text alternatives and exact scale. Give proofs their own place beside the source. Preserve precision and aspect. Provide zoom reset, captions, audition and an exact input alternative |
| Remote work, link, capture, access | Identify the actor, destination, scope, result and stop or revoke path. Keep secrets concealed. Pair a pairing code image with another entry method. An open panel alone grants no permission |
| Setup, pause, settings, empty state | Show one reachable first action with its object. Mark the current step on a short path. Let the person skip, go back or ask for words. State whether the simulation continues. Keep settings available after entry |

The [working notebook](book/index.html#parts) demonstrates the layout, draft, saved value and delayed response. The [eight wordless encounters](book/index.html#first) and [work examples](book/index.html#work) are small rehearsals. They exercise individual decisions. Each shipping product needs its own tests.

## 8. Scope and adoption

This edition takes precedence over contrary statements in the historical [pixel baseline](baseline/BASELINE.md), small-game calm and orientation notes, the original line kit and the historical research library. Preserve those sources as evidence of the decisions they addressed. Keep the `v0.1.0`–`v0.1.2` rules for object grounding, commitment, recovery and independent evidence. The [crosswalk](spec/crosswalk.json) assigns scope. The [kit guide](spec/SPEC.md) connects the values, optional native helpers and checks.

For each new decision, document the actual object and stakes. Build the first attempt, failure, recovery and second arrangement. Test the shortest supported screen, largest type, grayscale, no scenery, reduced motion, silence, keyboard and alternative input. Repeat under interruption, re-entry, abandoned input, lost connection and stale replies where applicable. Record the evidence and any remaining risks. A plan can be ready for implementation while input and simulated transfer remain untested.

## Session evidence

Live mode suppresses unrelated attention motion even during silence. Protect reading and composition through the busy flag until the activity ends. Track one visible owner, zero stolen focus changes, interruptions, unrequested sounds or haptics, hints outside chosen lessons, reduced-motion loops and lost decisions. Require 2000 ms of quiet and at most one grouped notice per opted-in absence.

The first chosen hint follows 10000 ms or three relevant misses. Count 8000 ms from each preceding hint, including one triggered early. An action stops the demonstration immediately. Two unaided successes retire automatic help. Compare each kit with the independent outcomes in spec/traces.json. Simulated hosts supply input, multiplayer state, document context, provenance and competing proposals.
