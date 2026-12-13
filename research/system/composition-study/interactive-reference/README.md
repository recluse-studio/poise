# Interactive retention reference specimen

14 November 2026, America/Chicago. Existing REC-319 work. This is a self-contained local reference, not a product, deployed site or persistence implementation.

Deliverable: [specimen.html](specimen.html). It embeds the preserved candidate model, reference fixture values, original construction renderer, event controller and browser UI in one file. There are no network requests, module fetches, storage writes, framework dependencies or timers. Build with `node build.mjs`; check deterministic events with `node check-events.mjs`.

## Implemented behavior

- Four fixtures: source-bound Pegwell PW16 jump fragment, Dimloom center press, conceptual task-card move and copy. A second fixture edit alternates back to the initial arrangement; it is explicitly a fixture edit, not an invented production command.
- Preview shows the proposed arrangement. Commit applies one edit and starts a mock save if no attempt is active. A newer edit during an active save does not change that attempt's captured snapshot.
- Cancel and Back from preview discard only the preview and request focus at its opener. Back from the state view changes the local view without cancelling persistence or discarding work. Return exposes the latest outcome. These are in-page controls; the specimen does not override browser history navigation.
- Failed state places the native Retry save button over the parked current snapshot. Retry preserves the working revision and action count, starts a fresh attempt and requests focus at the stable state region before hiding the failed-state button. A failure returns focus to retry only if focus was still at that region; outcomes do not steal focus from other controls or help.
- Help uses a native modal dialog with a separate return-focus identity. The controller blocks background edits during help. Pending responses can update the data without closing help or redirecting its focus. Native modal containment still needs a live-browser check.
- A polite atomic status region exposes exact attempt/working/retained revision information and actual object arrangements. The preview also has an explicit description. Semantic strings are supplied, not proof of screen-reader or speech-client behavior.
- Deterministic service controls deliver failure, active acknowledgement and prior acknowledgement. “Fail next request immediately” is a one-shot fixture response, consumed only when a new attempt is actually created. Nothing simulates elapsed network progress or promises a storage outcome.

The labelled harness is intentionally visible. It is not counted as a successful wordless product conversion. The actual-object construction remains a hypothesis; exact help and access language are preserved. The retention wrapper is hypothetical for the existing in-memory game reference.

## Finite checks performed

`EVENT_CHECKS.json` reports four fixtures × twelve grouped obligations:

1. Cancel restores the preview opener without mutating working/retained state.
2. Back within preview cancels only that preview.
3. Commit requires preview; repeated commit cannot replay the edit. Cancel with no preview does not cancel a pending attempt.
4. Failure preserves work and requests recoverable focus from the state region.
5. Retry starts one new attempt without replay; repeated retry cannot duplicate it.
6. Stale acknowledgement does not advance the retained revision.
7. Late acknowledgement of the active captured revision does not certify newer working changes.
8. Back preserves an in-flight save; a response may arrive while the view is closed; Return reveals it.
9. Help blocks background mutation and returns to its opener.
10. A terminal response under help cannot steal modal focus.
11. Failure does not steal focus from another control.
12. Nested help preserves the preview's separate return target.

Two source-level corrections arose during construction: modal help needed a different return-focus field from preview; and the one-shot failure control must detect a newly created attempt instead of failing an already-active attempt after a later edit.

JavaScript syntax, HTML ID/control bindings, preserved source hashes and self-contained packaging are also checked. These checks exercise the actual event controller, but requested focus effects are **not actual DOM focus proof**. No fabricated browser screenshot or interaction receipt is included.

## Browser blocker — denied, not uncertain

The internal browser accepted creation of an empty background tab. Navigation to:

`file://../kafka/research/wordless-ui/system/composition-study/interactive-reference/specimen.html`

was rejected by its security policy: the requested protocol is not allowed; only HTTP and HTTPS are allowed. The response expressly prohibited workarounds or alternate browser surfaces. The file was not opened. The task-owned empty tab was closed. No alternate protocol, server, raw browser command, native GUI or other renderer was attempted for this outcome.

The required user-message check found no materially new authority resolving that restriction. The dependency-locator tool separately reported that it only supports local threads; no packages were installed. Neither result prevented the self-contained source or deterministic event checks.

Live rendering, pointer/keyboard input, DOM focus restoration, native dialog containment, responsive layout, actual hit targets and assistive-client behavior remain **pending**. A later live check needs an explicitly admitted route that respects the browser restriction; this specimen is not evidence that such a route already exists.

## Bounded handoff

When a permitted preview route is available, perform these finite journeys on the delivered file:

- Cancel a preview; verify the actual opener receives focus and no revision changes.
- Commit, fail, activate the parked retry object and acknowledge. Verify one edit, a new attempt, unchanged retained revision until acknowledgement, and stable focus.
- Fail attempt 1, retry as attempt 2, deliver prior acknowledgement, then acknowledge attempt 2. Verify the stale response never advances retained state.
- During a pending attempt, commit another fixture edit, then acknowledge. Verify the retained revision matches the captured attempt and the newer revision remains unsaved.
- Open help from a preview, traverse the modal using the keyboard, close it and cancel. Verify both return targets and no background activation.
- Back out with a pending attempt, deliver its response, return and inspect the result.

Then test actual assistive announcements and speech discovery, and separately test novice, cultural and cross-situation interpretation. Controller assertions do not satisfy those gates. Consumer ownership and released contracts are unchanged; no Enterprise, F11, Cassette, article, schedule, worktree or shared blog output is involved.

Source and unique receipts are retained project-locally on verified LaCie storage. No server, native app, engine or browser tab remains owned/running. No reclaimed-space amount is claimed.
