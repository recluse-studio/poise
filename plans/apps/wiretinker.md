# Wiretinker · First use

[Shared standard](../../UNIFIED_SPEC.md) · [Playbook](../playbook-puzzle-games.md) · Microapp profile

Use eight marks across the activity, including the optional lesson. Keep the studio door available for help and exit. These are points of need. The person can skip help and optional steps.

## When each mark appears

1. **Open on a single switch and lamp.** `nav.door` · `state.target`. Place the switch beside the break. Show where the path ends while it is open.
2. **Complete the first circuit.** `state.valid`. Close the gap and light the lamp. The steady lamp holds the result.
3. **Open the second circuit.** `act.connect` · `act.run`. Choose two terminals with taps, keys or a drag. Let the person run the signal and inspect where it stops.
4. **Change a connection.** `sys.undo`. Undo the most recent wiring change in one step. Keep a selected terminal after a miss.
5. **Reach the first circuit with loose parts.** `nav.pouch`. Open the parts tray beside the board. Keep the current connection in view.
6. **Make two wiring edits.** `sys.restart`. Identify the affected circuit before resetting it.

## Optional lesson

Ordinary use has no idle prompt. Start the clock only on request. Keep the surface usable through the first 1.8 seconds. Show one still cue at a time. Input clears the cue. Retire the lesson after two unaided successes and leave replay available.

- **Start.** Keep the real surface in view. `trig.first_look` · `nav.door` · `move.still` · `aura.ambient`
- **After 10 seconds or three relevant mistakes.** Frame the open terminal. `trig.invite_primary` · `state.target` · `move.still` · `aura.inviting`
- **Eight seconds later.** Show the same circuit with the switch closed and the lamp lit. `trig.show_goal` · `state.target` · `move.still` · `aura.inviting`
- **After another eight seconds.** Show both ends of the wire and the order of selection. `trig.demo_gesture` · `act.connect` · `move.still` · `aura.inviting`

## Second attempt

Move the break to another branch. Check that the second connection works without dragging.
