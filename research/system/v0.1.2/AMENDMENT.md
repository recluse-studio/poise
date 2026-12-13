# Action and retention are separate states

Version: `0.1.2`. Additive contract after `0.1.1`. Status: source-grounded design contract; product adoption and human comprehension unvalidated.

Preserve the existing object → relationship → anticipated consequence → deliberate commitment → consequence → recovery grammar. This amendment makes its result precise when persistence exists. It changes no released file, mechanic, accepted art, product owner or acceptance gate.

## WUI-R23 — Keep two truths about the same object

**System decision**, informed by WUI-C018 and the retained Enterprise save evidence.

An action can be accepted by the working model before its save succeeds. Track the working revision and retained revision separately. Here, “retained” means confirmed through the product's declared persistence boundary; it does not promise immunity to power loss or remote synchronization. A disk write, server acknowledgement and cross-device replication are different boundaries. Name only the one the product proves.

The reference's existing “durable consequence” means persistently inspectable on its current page. It must not be advertised as persistence across restart. A product without storage uses `not_applicable` and shows no invented save affordance.

## WUI-R24 — Display the relation, not a badge dictionary

**Design hypothesis**, not a sourced visual meaning.

Keep the actual working object and, when useful, its last retained arrangement adjacent at usable size. Preview temporarily depicts the proposed change; the unchanged object remains the cancel destination. After commit, the real object occupies the changed arrangement. If writing fails, keep that arrangement and its relation to the previous retained one visible. A retry acts on that relation, without repeating the gameplay or document action.

A peg tray uses pegs and sockets. A document board uses the same identifiable card in its source and destination columns. Their appearance differs; object identity and state ownership do not. Do not add a generic disk, checkmark, unfamiliar seal or colored dot and claim the save is explained. If two arrangements are too similar or too small, the proposed comparison fails and needs redesign or explicit language.

## WUI-R25 — Announce the outcome without stealing ordinary focus

**Accessibility constraint plus system decision.** WUI-S024 supplies the status-message boundary; native products must prove the equivalent API behavior. Routine completion retains focus. The accessible state identifies the object, action result, retention result and recovery action in concise localized language. State updates must not drown out navigation. Test actual announcements and speech discovery, not just property strings.

Example semantic progression, not a mandatory wording template: “Task moved to Friday. Saving.” → “Task saved.” or “Task moved to Friday. Save failed. Previous saved version unchanged. Retry save.” Use the last statement only when storage evidence proves it. If the retained state is uncertain, say so and disable unsafe replacement.

A modal recovery decision may take focus intentionally; background actions then stop and dismissal restores the exact prior focus. Keyboard, switch and speech routes reach the same recovery without dragging. Reduced motion and mute preserve every state. Exact error explanations may remain visible when necessary for safe use.

## WUI-R26 — Recovery must name what it restores

**System decision**, with WUI-S025 as a boundary against unnecessary confirmation.

Cancel is pre-commit. Undo changes the working model after commit. Retry requests persistence. Restore loads a retained revision. Start over creates a new history. These are different operations even when their controls share a location. A retained older revision cannot be relabeled as the latest merely because it exists.

Do not require a separate confirmation for every harmless puzzle move or ordinary save. Preserve deliberate commitment where the existing grammar needs prediction; add a consequence review where the product's irreversible boundary actually requires it. Never let a held input cross both review and confirmation states.

## State ownership contract

| Condition | Working model | Retained model | Permitted UI claim |
|---|---|---|---|
| Inspect / preview | unchanged | unchanged | proposed result only |
| Cancel preview | unchanged | unchanged | returned to prior arrangement |
| Commit accepted | new revision | last confirmed revision | action completed; retention pending if applicable |
| Save pending | new revision preserved | last confirmed revision | saving that revision |
| Save fails | preserve or roll back only by declared product policy | known old revision, or explicitly uncertain | failed/unsaved; exact available recovery |
| Save acknowledged | current working revision may be newer | acknowledged revision | saved only for the acknowledged revision |
| Retry save | no replay of action | changes only on success | retrying persistence |
| Undo | exact prior working state becomes a new revision | unchanged until its own successful save | restored working arrangement; retention stated separately |
| Load unreadable | no silent substitute history | preserved unknown record | unavailable or damaged; never “no save” |
| No persistence feature | ordinary reference state | not applicable | no save or resume promise |

Bind asynchronous responses to revision identity. A late acknowledgement for revision A cannot mark later revision B saved. If a product serializes writes instead, verify its ordering guarantee. This is an implementation obligation, not a claim that any current consumer has this behavior.

## Acceptance delta

Owners record these independently: state-transition assertions, actual viewport pixels, runtime input/focus/accessibility, persistence fault evidence, and participant interpretation. A successful save assertion cannot pass the visual or comprehension rows. Start with one existing action and one disposable failure fixture, then return the evidence to this shared contract. Do not add unrelated product scope.

See [consumer handoffs](ADOPTION_HANDOFF.md) and the [daily evidence](../../research/2026-11-14-save-state.md). Earlier frozen manifests remain authoritative for their original scopes.
