# Wellroads · First use

[Shared standard](../../UNIFIED_SPEC.md) · [Playbook](../playbook-cozy-rpgs.md) · Microapp profile

Use eight marks across the activity, including the optional lesson. Keep the studio door available for help and exit. These are points of need. The person can skip help and optional steps.

## When each mark appears

1. **Arrive beside the first well.** `nav.door` · `state.target`. Keep the well visible as a landmark. Show which path leaves this stop.
2. **Reach the first fork.** `state.branch` · `act.drag`. Trace a branch or select its destination by tap or key. Preview the route and let the traveller cancel.
3. **Collect the first keepsake.** `nav.pouch` · `act.inspect`. Open the satchel and inspect the object with a tap, key or hold. Return to the same branch.
4. **Complete the first stop.** `nav.levels` · `nav.back`. Open the map or step back one scene. Preserve the keepsake and the chosen route.

## Optional lesson

Ordinary use has no idle prompt. Start the clock only on request. Keep the surface usable through the first 1.8 seconds. Show one still cue at a time. Input clears the cue. Retire the lesson after two unaided successes and leave replay available.

- **Start.** Keep the real surface in view. `trig.first_look` · `nav.door` · `move.still` · `aura.ambient`
- **After 10 seconds or three relevant mistakes.** Frame the current fork. `trig.invite_primary` · `state.branch` · `move.still` · `aura.inviting`
- **Eight seconds later.** Show the landmark at the end of one branch. `trig.show_goal` · `state.target` · `move.still` · `aura.inviting`
- **After another eight seconds.** Mark the path and its tappable destination. `trig.demo_gesture` · `act.drag` · `move.still` · `aura.inviting`

## Second attempt

Move the fork. Let the traveller inspect another destination and return.
