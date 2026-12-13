# Pegwell · First use

[Shared standard](../../UNIFIED_SPEC.md) · [Playbook](../playbook-puzzle-games.md) · Microapp profile

Use eight marks across the activity, including the optional lesson. Keep the studio door available for help and exit. These are points of need. The person can skip help and optional steps.

## When each mark appears

1. **Open on a three-hole fragment.** `nav.door` · `state.target`. Put the moving peg and the empty landing hole in the same sight line. Both drag and two taps work from the start.
2. **Select a peg or request a demonstration.** `act.tap` · `act.drag`. Mark the available landing. A second tap or key places the peg. Show both ends of the drag on request. A miss keeps the peg selected.
3. **Complete a legal jump and check the fragment.** `sys.undo` · `state.valid`. Restore both pegs with one undo. Show the solved mark only when the goal is met.
4. **Solve the first fragment.** `nav.levels`. Leave the board available for inspection and offer the next fragment.
5. **Make two jumps or reach a dead end.** `sys.restart`. Offer a deliberate restart of this board with a safe exit.

## Optional lesson

Ordinary use has no idle prompt. Start the clock only on request. Keep the surface usable through the first 1.8 seconds. Show one still cue at a time. Input clears the cue. Retire the lesson after two unaided successes and leave replay available.

- **Start.** Keep the real surface in view. `trig.first_look` · `nav.door` · `move.still` · `aura.ambient`
- **After 10 seconds or three relevant mistakes.** Frame the legal source peg. `trig.invite_primary` · `state.target` · `move.still` · `aura.inviting`
- **Eight seconds later.** Show its landing across the middle peg. `trig.show_goal` · `state.target` · `move.still` · `aura.inviting`
- **After another eight seconds.** Show both ends of the jump and the two selections. `trig.demo_gesture` · `act.drag` · `move.still` · `aura.inviting`

## Second attempt

Reverse the gap. Observe the first landing and whether the player can recover from a miss.
