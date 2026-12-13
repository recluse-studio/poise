# Dimloom · First use

[Shared standard](../../UNIFIED_SPEC.md) · [Playbook](../playbook-puzzle-games.md) · Microapp profile

Use eight marks across the activity, including the optional lesson. Keep the studio door available for help and exit. These are points of need. The person can skip help and optional steps.

## When each mark appears

1. **Open on the lit lens of Plate 1.** `nav.door` · `state.target`. The lit lens sits in a tray of dark lenses. Its rim and fill set it apart. Let it respond immediately.
2. **Select a lens or ask how it works.** `act.tap`. A tap or key toggles the lens. Show the contact point only on request. Moving focus alone changes nothing.
3. **Change a lens and check the tray.** `sys.undo` · `state.valid`. Make the first move reversible. Only a fully dark tray earns the solved mark.
4. **Complete Plate 1.** `nav.levels`. Open the plate map on request. Leave the result in view.
5. **Inspect the linked lenses on Plate 2.** `act.hold`. Preview the footprint before committing. Offer a named tap or keyboard preview alongside the hold.
6. **Make a second move on the same plate.** `sys.restart`. Name the plate before resetting it. A second deliberate action confirms the reset.

## Optional lesson

Ordinary use has no idle prompt. Start the clock only on request. Keep the surface usable through the first 1.8 seconds. Show one still cue at a time. Input clears the cue. Retire the lesson after two unaided successes and leave replay available.

- **Start.** Keep the real surface in view. `trig.first_look` · `nav.door` · `move.still` · `aura.ambient`
- **After 10 seconds or three relevant mistakes.** Frame one lit lens. `trig.invite_primary` · `state.target` · `move.still` · `aura.inviting`
- **Eight seconds later.** Show the same tray with its last light out. `trig.show_goal` · `state.target` · `move.still` · `aura.inviting`
- **After another eight seconds.** Show the footprint before and after a preview. Include the single-press alternative. `trig.demo_gesture` · `act.hold` · `move.still` · `aura.inviting`

## Second attempt

Move the linked lenses. Ask for a preview, a change and one undo.
