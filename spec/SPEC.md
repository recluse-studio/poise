# Poise · The line kit

[The shared standard](../UNIFIED_SPEC.md) governs games and productivity tools. This guide describes edition 3.1.0. Use [poise.json](poise.json) for the drawings, timing and spoken names. [The reference](../docs/REFERENCE.md) shows the generated marks and the platform values.

## Put the object first

Keep the line legible over the actual content. A drawing can sit over a 3D world, an integer-scaled sprite, a document or an image at its original resolution. Preserve the artwork and scale the control independently. Keep the action, its result and the way back close together. A seated diamond can show that a placement worked even with every animation turned off.

## The 29 marks

Draw on a 24 × 24 grid. Main strokes are 1.5 units wide. A secondary hairline is 1 unit wide. Keep round caps and joins. Only the original contact dots carry solid fill.

| Family | Mark identifiers |
| --- | --- |
| Actions | `act.tap`, `act.hold`, `act.drag`, `act.connect`, `act.place`, `act.run`, `act.inspect` |
| States | `state.target`, `state.valid`, `state.blocked`, `state.locked`, `state.flow`, `state.pair`, `state.branch` |
| Navigation | `nav.door`, `nav.back`, `nav.next`, `nav.close`, `nav.levels`, `nav.pouch`, `nav.view` |
| System | `sys.undo`, `sys.restart`, `sys.hint`, `sys.replay`, `sys.sound`, `sys.motion`, `sys.open`, `sys.save` |

The off states of `sys.sound`, `sys.motion` and `sys.hint` add a slash to the drawing. Expose the toggle state through the platform. The book shortcut comes from the design atlas. The seated diamond reuses `act.place`. Neither introduces a new command in the core vocabulary.

## Light and time

Use bone ink over charcoal. Raise the light on focus, contact or selection. The object, the mark and the spoken result carry the meaning through grayscale and reduced motion. Preserve keyboard focus on the same control through a change.

| Treatment | Light | Opacity | Use |
| --- | --- | --- | --- |
| aura.dormant | disabled | 0.38 | Unavailable, disabled, or toggled off |
| aura.ambient | rest | 0.84 | Available at rest while pixel art stays primary |
| aura.inviting | active | 1.0 | Gentle onboarding or next-step call (at most one active) |
| aura.active | active | 1.0 | Direct touch, hover focus, drag, or active dwell |
| aura.confirmed | active | 1.0 | Valid resolution, solved state, delivery, or saved copy |
| aura.caution | rest | 0.84 | Blocked attempt, locked prerequisite, armed confirm, or unsaved change |

For a local response use 140 ms. Fade the result in place over 600 ms. The only repeating change is a 4000 ms variation in the brightness of one outstanding choice. Stop it on contact, loss of visibility or reduced motion. Never slide or bounce a control. Keep a static version of a gesture demonstration and a direct alternative to holding.

## Teaching and recovery

Make the corner book control available on the first frame. A first press chooses the lesson. A second places the diamond and a third undoes the placement. After 10000 ms the tile brightens to 0.18 opacity. That first hint remains distinct from focus, selection and high contrast. After another 8000 ms a small drawing shows the outcome. One more interval shows the relation between the two drawings. In ordinary play and work, time spent thinking leaves the screen alone.

| Step | Name | Spoken change |
| --- | --- | --- |
| waiting | Try the tile | Waiting for your first move. |
| preview | Place the diamond | A diamond is above the tray. |
| committed | Undo placing the diamond | The diamond is in the tray. |
| recovered | Continue to reading | Placement undone. The diamond is back above the tray. |

Keep names specific to the object. A generic Undo mark on a shared sheet should announce which edit it would reverse. Keep real labels for ambiguity, risk, filenames, permissions, recipients, units and consent. Preserve a draft if a remote result is unknown.

## Existing studies

The [compatibility vocabulary](vocabulary.json) preserves six light treatments, seven movement identifiers and fourteen triggers used by the original studies. They resolve to the same ink and time rules as the rest of the system. The legacy nudge and recoil are stationary. A hold gauge represents the person’s current input. A study that uses a 1800 ms opening beat must still respond on frame one. Keep the small-study limits separate from the controls needed in a full game or workspace.

| Trigger | Light | Movement |
| --- | --- | --- |
| trig.first_look | aura.ambient | move.still |
| trig.invite_primary | aura.inviting | move.still |
| trig.demo_gesture | aura.inviting | move.still |
| trig.show_goal | aura.inviting | move.still |
| trig.touch_ack | aura.active | move.press |
| trig.touch_miss | aura.caution | move.still |
| trig.hold_preview | aura.active | move.hold_ring |
| trig.drag_guide | aura.active | move.still |
| trig.confirm_arm | aura.caution | move.hold_ring |
| trig.success_settle | aura.confirmed | move.settle |
| trig.locked_hint | aura.caution | move.still |
| trig.control_reveal | aura.inviting | move.settle |
| trig.unsaved_dirty | aura.caution | move.still |
| trig.help_card | aura.active | move.still |
