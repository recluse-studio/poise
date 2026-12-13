# Puzzle interaction grammar

## Status and base

This is a working, source-bound reference derived from Wordless UI `v0.1.0` and amended by `v0.1.1`. It is deliberately kept at the stable path `system/reference/` so later evidence can improve one shared artifact instead of producing another disconnected icon sheet.

Status: **implemented reference, product adoption unclaimed, human comprehension untested**.

## Stable syntax

The grammar is `object → relationship → anticipated consequence → deliberate commitment → durable consequence → recovery`.

1. **Inspect the object.** Pointer selection and keyboard focus identify the same peg, socket or lens. The focused element retains its programmatic name, role and state.
2. **Expose the relationship.** The reference draws the actual affected objects at usable size. Pegwell joins source, crossed peg and landing socket. Dimloom joins the pressed lens to its orthogonal neighbors. Color is reinforcement; boundary, line, position and shape carry the relation.
3. **Anticipate the consequence.** The decision dock presents two object-state cards. One preserves the current arrangement; one depicts the exact after-state. Neither card depends on an abstract confirm, cancel or arrow glyph.
4. **Commit deliberately.** Selecting the after-state card changes the puzzle. Inspecting an object or landing never commits by itself.
5. **Keep the consequence visible.** The affected relation remains traced after the change, the arrival or toggled states remain in the board, and the live region announces the result. The final state does not vanish to make room for a transition.
6. **Recover exactly.** The layered prior-state control restores the exact preceding mask. Recovery has a programmatic name and remains disabled until a committed state exists.

After recovery, the matched relation/consequence pair is reversed: it begins with the committed arrangement and ends with the actual restored arrangement. The reference never leaves the state being undone in the consequence position.

## Product expression

### Pegwell

- **Object identity:** a physical peg seated in a greenhouse tray socket.
- **Relationship:** a straight source–neighbor–landing line.
- **Preview:** the source and crossed peg fade while the landing remains ringed; the decision card shows `filled, filled, empty → empty, empty, filled`.
- **Commit:** the source and crossed peg leave the mask; the source peg occupies the landing; the peg count decreases by one.
- **Recovery:** undo restores the previous mask exactly.
- **Source fixture:** the existing `PW16` start mask and its first authored move, used only as a bounded reference fixture.

### Dimloom

- **Object identity:** a glass lens in a dark optical bench.
- **Relationship:** the selected lens and its orthogonal neighbors.
- **Preview:** every affected lens receives a dashed material boundary and a line to the selected lens; the after-state card renders the toggled footprint.
- **Commit:** the selected lens and in-bounds orthogonal neighbors toggle together.
- **Recovery:** undo restores the previous plate mask exactly.
- **Source fixture:** the existing first central-cross plate, which is solved by pressing the center lens.

The same syntax survives both mechanics, while the objects, relation geometry and consequences remain product-specific. This is the intended kind of reuse: grammar without a private pictogram alphabet.

## Input, focus and access

- Each puzzle uses roving keyboard focus. Arrow keys move through the spatial board, and pointer activation moves focus to the same object.
- Escape cancels a selection or preview without changing the puzzle.
- The explanation opens as a modal dialog. Background puzzle input is unavailable while it is open; closing returns focus to the folio control.
- Visible labels are optional in the reference wrapper and may be enabled from the help sheet. The ordinary puzzle surface remains wordless, but assistive names never disappear.
- Reduced motion removes settling animation without removing state boundaries or causal lines.
- The reference uses no sound or haptic cue, so no essential state depends on mute or unavailable hardware.
- The preview uses line, boundary, position and object-state change. Color is not the only carrier.
- The current browser reference exposes buttons and pressed states. Native product accessibility, Voice Control name overlays, switch operation and localized labels remain product-specific tests.

## Bounded browser check

On 2026-11-10 the reference was served locally and checked in the internal browser at `1280 × 900`, `390 × 844`, and boundary widths `441`, `561` and `840` pixels. At those exact sizes:

- Pegwell preview, commit and undo produced `18 → 17 → 18` pegs from the source-bound PW16 move;
- Dimloom preview showed a different before/after footprint, commit made the first plate dark and undo restored its central cross;
- the recovery consequence depicted the restored arrangement in both mechanics;
- modal help focused its close control and returned focus to the folio control on Escape;
- tested spatial moves followed row/column coordinates without wrapping;
- all rendered board controls were at least `57.42 × 57.42` pixels at desktop and at least `66.39 × 66.39` pixels at the compact fixture; the tested boundary-width minima were `70`, `74.78` and `79.92` pixels;
- the browser console contained no errors or warnings.

These are interaction and pixel checks at specific viewports, not a claim about every intermediate width, native product runtime, assistive technology, device, locale or human interpretation. Untested widths and input stacks remain adoption work.

## Pilot obligations carried forward

The reference directly answers the recorded pilot failures without claiming those products are repaired:

- visual selection and GUI focus are synchronized;
- help is modal and returns focus to its opener;
- object relations are drawn at the actual board size instead of in a tiny legend;
- commitment is distinct from inspection and preview;
- the changed relation persists after transition;
- undo is a durable visible recovery state;
- all explanatory marks are actual puzzle objects and relations rather than Unicode substitutions.

Save failure is not fabricated here because this reference has no persistence layer. Any product adopting the grammar must add a durable unsaved state and retry route owned by its actual save contract.

## Falsification and adoption gate

This reference is ready for product-owner review, not product adoption. An owner must still prove:

1. the actual product object, relation and consequence fit this grammar without discarding existing mechanics or accepted art;
2. every interactive object is reachable and correctly named through the product's real accessibility stack;
3. preview, cancel, commit, help and undo preserve focus in the real runtime;
4. compact and ordinary desktop/device layouts keep the complete relation and decision dock visible;
5. save, load, failure and retry states remain distinguishable;
6. unfamiliar people can predict the result before commitment and recover after a mistake.

Until that evidence exists, the visual meanings remain design hypotheses.
