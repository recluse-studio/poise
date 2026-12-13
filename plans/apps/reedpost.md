# Reedpost · First use

[Shared standard](../../UNIFIED_SPEC.md) · [Playbook](../playbook-cozy-rpgs.md) · Microapp profile

Use eight marks across the activity, including the optional lesson. Keep the studio door available for help and exit. These are points of need. The person can skip help and optional steps.

## When each mark appears

1. **Open at the first pier.** `nav.door` · `state.target`. Match the parcel seal to the postbox. Keep both in view.
2. **Open the studio door by choice.** `sys.sound`. Sound starts off. Let the person try it and switch it off here. The seal and pier work in silence.
3. **Pick up the first parcel.** `act.place` · `state.flow`. Point out the current and the possible landing. Place the parcel by drag, two taps or keyboard. A miss leaves it in hand.
4. **Deliver the parcel to its matching pier.** `state.valid`. Keep the matching seal in view at the destination. No extra reward interrupts the next choice.
5. **Begin a commission with several parcels.** `nav.pouch` · `nav.levels`. Offer the satchel and the route map. Returning from either keeps the selected parcel.

## Optional lesson

Ordinary use has no idle prompt. Start the clock only on request. Keep the surface usable through the first 1.8 seconds. Show one still cue at a time. Input clears the cue. Retire the lesson after two unaided successes and leave replay available.

- **Start.** Keep the real surface in view. `trig.first_look` · `nav.door` · `move.still` · `aura.ambient`
- **After 10 seconds or three relevant mistakes.** Frame the matching pier. `trig.invite_primary` · `state.target` · `move.still` · `aura.inviting`
- **Eight seconds later.** Pair the seal with the dock emblem. `trig.show_goal` · `state.target` · `move.still` · `aura.inviting`
- **After another eight seconds.** Show the parcel in hand and then at the pier. `trig.demo_gesture` · `act.place` · `move.still` · `aura.inviting`

## Second attempt

Change the pier and the seal together. Watch what happens after a missed delivery.
