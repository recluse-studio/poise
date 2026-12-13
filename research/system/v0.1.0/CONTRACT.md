# Wordless UI System Contract

Version: `0.1.0`  
Status: implementation-ready proposal; comprehension unvalidated  
Applies to: small games, productivity tools, puzzle-inspired interfaces and classical-strategy products  
Does not claim: universal symbols, completed implementation, user testing or permission to remove required disclosures

## 1. System boundary

A Wordless UI surface lets a person perceive the available objects, try an action, predict its result, observe the result and recover without reading an interface label or memorizing a legend. Words remain available to assistive technology and may remain visible when they are the content being handled, a platform or legal disclosure, an exact safety explanation, or the only honest way to communicate a condition.

The system therefore does not succeed by setting button text to an empty string. It fails when the visible surface becomes a row of unexplained marks, when a tutorial supplies the missing dictionary, or when a screen-reader name carries meaning that the visual interaction does not.

### Content and disclosure boundary

The following do not count against a wordless interface when they are not being used to decode its controls:

- text authored or inspected as the product's content, such as a manuscript, note, document or conversation;
- privacy, licence, credits, consent, account, safety and platform-required disclosures;
- exact error or recovery information that cannot yet be expressed reliably without words; and
- programmatic names, roles, values, descriptions and announcements for assistive technology.

If visible written instruction is required to complete an otherwise designated wordless task, that task has not passed.

## 2. Evidence classes

Every rule is marked as one of these classes:

- `SOURCED`: directly follows an accepted or qualified research claim in this project.
- `SYSTEM DECISION`: a conservative implementation rule chosen to preserve evidence boundaries.
- `HYPOTHESIS`: a testable visual or interaction proposal. It may ship only after the named acceptance evidence exists.

| Evidence ID | Class | System consequence | Research basis |
|---|---|---|---|
| E01 | SOURCED | Every non-text control retains a programmatic name describing its purpose. | `WUI-C001`, `WUI-S001` |
| E02 | SOURCED | Color, motion, sound and haptics are never the sole carrier of essential state. | `WUI-C002`, `WUI-C003`, `WUI-C006`, `WUI-C012`; `WUI-S002`, `WUI-S003`, `WUI-S005`, `WUI-S006`, `WUI-S011`, `WUI-S012`, `WUI-S016` |
| E03 | SOURCED | Graphic consistency does not establish comprehension; meaning, intended action and observed task behavior need separate evaluation. | `WUI-C004`, `WUI-C010`, `WUI-C013`; `WUI-S007`, `WUI-S008`, `WUI-S010` |
| E04 | SOURCED | Bounded discrete controls benefit from compatible movement, immediate accepted-input feedback and perceptible endpoints. | qualified transfer `WUI-C015`, `WUI-S017` |
| E05 | SYSTEM DECISION | The visible grammar is made from product objects, their relations and their state changes before abstract icons are considered. | preserves E03 and the counterposition in `WUI-C010` |
| E06 | SYSTEM DECISION | New and consequential actions expose preview, commitment and recovery as different states. | `WUI-C003`, `WUI-C009`, `WUI-C013`; case `WUI-K004` |
| H01 | HYPOTHESIS | A short silent rehearsal using the actual object and target improves discovery without creating a separate symbol dictionary. | test under WUI-AT-04 |
| H02 | HYPOTHESIS | Stable object location and a persistent before/after state let the same action grammar transfer between a game and a productivity tool. | test separately in each product class |
| H03 | HYPOTHESIS | The provisional pilot thresholds in section 10 are strict enough to reject misleading first conversions. | calibrate after at least two product pilots |

## 3. Grammar: object, relation, consequence

Every visible action must answer three questions in the surface itself:

1. What object can I act on?
2. Where or on what can it act?
3. What stable change will occur if I commit?

Use the product's actual object whenever possible: a tower piece and its socket, a clip edge and its beat marker, a task card and its destination, a chess piece and its legal square. An abstract glyph is admissible only when the target population already demonstrates its meaning or the product directly tests it.

The visual system may use silhouette, boundary, position, scale, containment, connection, depletion and stable before/after composition. Color may reinforce those carriers. Chroma cannot replace them.

## 4. Action vocabulary

The canonical machine-readable inventory is `VOCABULARY.json`. These actions describe behavior, not a mandatory icon sheet.

| ID | Action | Required visible relation | Commit rule | Accessible semantics |
|---|---|---|---|---|
| WUI-A01 | Inspect or select | The actual object gains a persistent boundary, lift or connection to its details; nothing durable changes. | One activation. Repeating or leaving clears selection unless the task requires persistence. | Name the object and expose selected state. |
| WUI-A02 | Move or place | The object follows the pointer/focus or moves as a preview toward a visibly compatible destination. | Commit only at a legal destination; otherwise return without mutation. | Expose move/place actions and destination names. |
| WUI-A03 | Arm and target | A source object becomes visibly charged and a relation line, field or compatible target boundary appears. | Target activation commits; source activation again cancels. | Announce armed state, available targets and cancellation. |
| WUI-A04 | Advance or begin | The current bounded scene visibly opens into the prepared next state; an optional preview shows what will start. | Separate activation after readiness. Never start from incidental inspection. | Name the next phase and whether it is ready. |
| WUI-A05 | Back or cancel | The active object returns to its prior stable position or the previously occupied surface remains visibly available. | Immediate when no durable data changes. | Provide Back or Cancel action and restore focus. |
| WUI-A06 | Undo or redo | A visible earlier or later snapshot sits adjacent to the current state. | Selecting a snapshot previews; committing restores it. | Name Undo/Redo and the affected state or revision. |
| WUI-A07 | Allocate or split | The actual bounded quantity separates between visible destinations, with both resulting states previewed. | Commit the chosen distribution only after preview. | Expose exact amounts and consequences. |
| WUI-A08 | Pause or resume | Motion and progression settle into a stable held state; the same scene remains present. | Resume returns to the preserved focus and clock. | Name Pause/Resume and announce paused state. |
| WUI-A09 | Save or exit | The current work visibly settles into a retained container before the route closes. | Exit only after durable save succeeds; failure leaves work in place. | Announce saving, saved or failed and expose retry. |
| WUI-A10 | Reveal help or disclosure | Help is visibly secondary and never required to claim cold wordless comprehension. | User initiated; dismissal returns to the same state. | Use exact written or spoken guidance where needed. |

## 5. State vocabulary

Every actionable object has one stable resting state and visually distinguishable transitions. A state is not established by a hue change alone.

| ID | State | Required visual evidence | Forbidden shortcut |
|---|---|---|---|
| WUI-S01 | Available | Stable object, adequate target and a discoverable response to focus or touch exploration. | Hidden gesture or hover-only affordance. |
| WUI-S02 | Focused | High-contrast boundary or equivalent shape change that survives grayscale. | Browser/platform focus removed for style. |
| WUI-S03 | Selected | Persistent relation between the chosen object and the region it will affect. | Momentary flash that disappears before action. |
| WUI-S04 | Preview | Ghost, path, split, before/after pair or other non-durable result visible before commitment. | Optimistic mutation presented as preview. |
| WUI-S05 | Blocked or invalid | Destination rejects fit, boundary closes or required resource relation remains visibly short; state does not mutate. | Silent no-op or red-only error. |
| WUI-S06 | Armed | Source remains charged and legal targets become distinguishable by form or connection. | Mode that can only be discovered from a label. |
| WUI-S07 | Committing | Short local transition connects preview to accepted state; input cannot double-fire. | Indefinite spinner with no retained object. |
| WUI-S08 | Committed | A new stable arrangement remains visible and queryable. | Sound, toast or haptic as the only receipt. |
| WUI-S09 | Complete | The object or route reaches a terminal composition with the next legal route visible. | Celebration that hides the final state. |
| WUI-S10 | Locked or unavailable | A physical or spatial barrier distinguishes the unavailable object while preserving its identity where useful. | Lower opacity alone. |
| WUI-S11 | Failed but recoverable | The attempted object remains, the cause is represented where possible and retry/cancel is available. | Clearing input or moving focus to an unrelated screen. |
| WUI-S12 | Destructive pending | The selected object is visibly separated from its retained context and the permanent consequence is previewed. | Single-tap irreversible deletion. |

## 6. Discoverability without a dictionary

### First encounter

For the first unfamiliar action, show one bounded silent rehearsal using the exact object, destination and result that the person will use. The rehearsal stops at the preview state and waits for the person to reproduce or commit the action. It does not autoplay the task, alter durable state or use a detached hand animation as proof of comprehension.

Reduced Motion replaces movement with a stable before/action/after triptych using the same objects. Assistive technology receives a concise name, state and available action; that semantic route is required access, not evidence that the visual route succeeded.

### Stuck ladder

1. Restore the actionable objects to their stable positions.
2. Repeat the object-to-target relation once.
3. Increase the boundary or connection contrast without adding a new symbol.
4. Offer optional written or spoken help.

If a cold participant uses step 4, record the designated wordless task as incomplete. Help may save the person; it may not save the claim.

### Transfer

Reuse a relation only when the physical logic remains the same. Moving a tower into a socket can transfer to moving a card into a column. It does not automatically transfer to consent, deletion or financial commitment merely because the same mark fits.

## 7. Feedback and progression

- Give feedback at the object that changed, within 100 ms where the platform permits. Keep the accepted result stable after any animation ends.
- Use one event-linked haptic or sound as reinforcement. Essential state remains visible and programmatic when either channel is unavailable.
- Use compatible movement: rightward, upward or clockwise change may express increase only when the displayed quantity moves the same way and the range has perceptible endpoints.
- Show small bounded exact quantities as physical tokens, pips or occupied slots. Group larger quantities consistently. If a person must know an exact amount and the visual grouping is not reliably readable, retain a visible numeral or written value and mark that element outside the wordless claim.
- Progress changes the world, route or inventory itself. A decorative progress ring cannot be the sole evidence that a phase advanced.
- Reduced Motion shows the same start and end states without the moving path. Increase Contrast and grayscale preserve every distinction.

## 8. Error prevention and recovery

- Inspection and preview do not mutate durable state.
- Illegal placement returns the object to its origin and leaves the destination visibly incompatible.
- A resource shortage shows the available tokens beside the required receptacle; assistive output gives the exact shortage.
- Cancel restores the prior stable state and focus. Undo restores a named previous revision rather than merely reversing an animation.
- Destructive actions require a materially different pending state and a second commit. Platform-required written confirmation remains visible where necessary.
- Save failure retains the current work, provides retry and never presents exit as complete.
- When the cause or consequence cannot be expressed without writing, keep the written explanation. That flow remains `text-required`, not a failed imitation of wordlessness.

## 9. Input and accessibility contract

The visually wordless control and its semantic control are one component with one state owner.

Every action must provide:

- a programmatic name describing purpose, plus role, state and value when applicable;
- keyboard, controller and switch traversal in the same logical order as the visual route;
- Voice Control or equivalent activation through the semantic name;
- a minimum 44 by 44 point logical target where the platform requires it;
- visible focus and selection that do not rely on color alone;
- an alternative to dragging, multitouch, timing or path-dependent gestures;
- announcement of committed, failed, paused and destructive-pending states;
- reduced-motion and muted operation with the same task result; and
- focus restoration after cancel, back, save, failure and native overlays.

Do not expose an empty accessibility name because visible text is empty. Do not hide semantic text from assistive technology to make the implementation look pure.

## 10. Wordless-readiness gate

A surface is `wordless-ready` only when all structural checks pass and the applicable cold-task check passes without written help.

### Structural rejection rules

Reject the designation if any of these are true:

- an essential control is an arbitrary unlabeled icon whose meaning comes from a legend;
- the only discoverability route is hover, a gesture, color, sound, motion or a tutorial sentence;
- the person cannot distinguish preview from commitment or selected from committed;
- exact cost, risk, destination or destructive consequence is unavailable before commitment;
- a disabled object and a valid object differ only by opacity or hue;
- the final state disappears with a toast, animation or haptic;
- keyboard, switch, Voice Control or assistive semantics operate a different action model;
- required privacy, licence, safety or platform disclosures have been concealed;
- hidden written instruction is counted as a successful visual conversion; or
- the visual task cannot be explained by pointing to its object, relation and stable consequence.

### Provisional pilot gate — H03

This is a project acceptance hypothesis, not a universal research threshold.

- Test at least ten first-time participants from the intended audience for the pilot product.
- Ask open-endedly what each unfamiliar control will do before activation; do not provide choices.
- Require at least eight of ten to complete each low-risk task on the first independent attempt without written help.
- Require ten of ten to predict the result and recover correctly for destructive, privacy, purchase, account or irreversible tasks; otherwise retain visible writing.
- Allow no critical misinterpretation, accidental destructive commit or task path that becomes impossible with motion, sound, color or drag disabled.
- Record hesitation, wrong targets, cancellations, recovery and use of help. A polished screenshot is not a pass.

The sample supports a product pilot only. It does not establish universal comprehension.

## 11. Cross-product transfer profiles

These profiles reuse relations, not decorative symbols. Each remains subject to its own cold test.

| Product class | Actual objects | Wordless task slice | Stable consequence | Text that may remain |
|---|---|---|---|---|
| Productivity — task board | Task card, column, due-state boundary, archive tray | Select a card, preview a legal destination, place it, undo placement and recover a blocked move. | Card remains in its new column; counts and due state update at the affected objects. | Task title and authored note are content; exact dates or errors remain when a purely visual encoding is unreliable. |
| Productivity — interval timer | Dial, bounded arc, interval blocks, start/hold surface | Set a duration through digital detents, start, pause, resume and stop at non-wrapping endpoints. | Dial and remaining blocks persist; accepted steps have visual and optional haptic feedback. | Exact spoken value is required; a visible numeral remains if grouped blocks do not support the task. |
| Puzzle setter | Tile, rule relation, grid cell, conflict boundary, version snapshot | Place a clue or piece, preview constraint propagation, reject a conflict, compare a prior version and test the puzzle. | Legal relations persist in the grid; conflicting relations remain recoverable without silent mutation. | Authored clue language is content. A textual contradiction explanation remains until the relation can be understood without it. |
| Puzzle player | Piece, legal region, goal state, attempt history | Inspect a piece, preview destinations, commit a move, see a constraint fail and restore the previous attempt. | Board composition and attempt history remain visible after animation. | Narrative clue text and accessibility descriptions remain; no icon legend may supply move rules. |
| Classical strategy | Piece, square or intersection, influence/attack relation, captured-piece area, turn marker | Select a piece, inspect legal destinations, preview the move and consequence, commit, then observe turn transfer and any capture. | Piece position, capture and next-turn ownership persist in the board itself. | Piece names, coordinates, notation and historical commentary may remain content or assistive output. |
| Classical strategy setup | Army pieces, starting zones, side ownership and readiness boundary | Place or choose a formation, identify illegal overlap, preview first turn and commit the setup. | Starting formation and side-to-move remain stable before play begins. | Variant rules stay visible until the target population demonstrates the setup without them. |

The puzzle and strategy profiles deliberately avoid fantasy-RPG metaphors. A chess piece moves because its legal destinations are shown on the board, not because a spell-shaped icon was borrowed from another product. A task card moves because the destination column accepts it, not because the same arrow appears in every app.

## 12. Product adoption sequence

1. Name the bounded task and the exact user-visible route.
2. Mark every visible string as `interface instruction`, `content`, `exact value`, `error/recovery`, `legal/disclosure` or `assistive-only`.
3. Convert only `interface instruction` candidates. Preserve the others until their own evidence supports a change.
4. Identify the actual objects, destinations and durable state owner.
5. Choose vocabulary entries by behavior, not by pictorial resemblance.
6. Specify preview, commit, cancel, failure and recovery before drawing assets.
7. Bind visible state and accessibility semantics to the same component.
8. Reuse product art only when it already depicts the actual object or consequence. Do not press decorative art into service as a control.
9. Build one complete task slice behind the product's normal entry path.
10. Run structural, alternate-input, reduced-mode and cold comprehension checks.
11. Keep or restore visible writing wherever the surface fails.
12. Record the source revision, assets, hypotheses, results and product-specific exceptions.

## 13. Adoption checklist

- [ ] The task has one named start, useful result and recovery path.
- [ ] Every action identifies its object, destination and consequence.
- [ ] No required control depends on a private icon legend.
- [ ] Preview and commit are distinct for unfamiliar or consequential actions.
- [ ] Selected, armed, blocked, committed and complete states survive grayscale.
- [ ] Essential feedback survives mute and Reduced Motion.
- [ ] Exact values remain available when the visual grouping cannot carry them.
- [ ] Written content and required disclosures remain intact.
- [ ] Programmatic name, role, state, value and action are complete.
- [ ] Keyboard, controller, switch and non-drag alternatives reach the same result.
- [ ] Cancel, undo, retry and destructive confirmation preserve the right state and focus.
- [ ] The normal product path, not a fixture, proves the task.
- [ ] Cold participants can act without written help; help use is recorded as a wordless-task miss.
- [ ] The product records which rules are sourced, which are system decisions and which remain hypotheses.
- [ ] A failed conversion restores visible writing rather than shipping ambiguity.
