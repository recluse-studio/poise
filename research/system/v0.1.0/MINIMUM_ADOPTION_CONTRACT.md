# Infini-Wizard minimum adoption contract

Contract ID: `IW-WUI-MIN-01`  
Effective: 10 November 2026  
Owner: Infini-Wizard thread `01a1bb5f-a3cf-76e4-a953-56c53bf18017`  
Status: ready for product implementation; no old-campaign pass required

This is the smallest implementable contract. It arrives before the larger source inventory so the product owner can replace obsolete work cards without waiting for research polish.

## Product correction

Stop testing and polishing the rejected all-text, effectively single-map experience. Preserve reusable rules, persistence, accepted art/audio, accessibility facts and source provenance, but do not let an old completion gate select the new work. Record the stopped campaign, reconcile live edits, then create the following product cards in order.

## Revised product cards

### IW-WUI-01 — Semantic visual action primitive

Build one control that accepts visual content and semantic content separately. It must render an actual product object or state composition with no interface label while retaining exact accessibility name, role, value, state, description and action. It owns visible focus, selected, preview, blocked, armed, committed and disabled states; keeps a 44-point target; supports keyboard, controller, switch and non-drag activation; and has Reduced Motion, grayscale and mute-safe forms.

Reject completion if visible text was merely cleared, accessibility naming became empty, a transparent button floats over unrelated art, or a different input route uses different game state.

### IW-WUI-02 — Validated world/map system

Replace the effectively single-map experience with a validated pool of at least 150 distinct map recipes—ten times the 15 combinations declared in the inspected specification—or a generator that deterministically yields at least that many accepted signatures. The stretch target is 300 recipes.

Each accepted map records:

- chapter/world identity carried by architecture and material, not a caption or hue;
- home and enemy origins;
- destinations and all traversable paths;
- intersections, branches, chokepoints and socket positions;
- traversal hazards and their visible effect on routes or timing;
- a topology signature, visual signature, seed and source asset/provenance record;
- legal gameplay bounds and reachability;
- minimum perceptual distance from the recently shown maps; and
- a compact map-card rendering made from the actual recipe.

At a world-choice moment, present at least three real map cards from the accepted pool. Each card shows the actual miniature topology and one bounded path/hazard preview. The chosen card must produce the same map in play. A chapter badge, random prop swap or palette change does not count as a distinct map.

### IW-WUI-03 — Onboarding through play

Teach the first run inside the actual first map, with actual objects and legal commands:

1. The new ledger reveals three world cards.
2. One card demonstrates its enemy-to-home path once, then waits for choice.
3. The chosen map opens with one tower object adjacent to a compatible socket.
4. A silent rehearsal moves the tower only to preview; the player must commit.
5. The first enemy enters slowly enough for direct focus and one spell action.
6. The first account uses a small treasure heap and previews both allocations.
7. The next wave begins through the same action grammar without a tutorial overlay.

Optional written or spoken help may rescue a stuck player, but use of that help records a wordless-task miss. Reduced Motion uses stable before/action/after compositions. No hand cursor, arrow animation or tutorial sentence may be the sole explanation.

### IW-WUI-04 — One complete wordless core loop

Implement the normal route:

`new or continue → choose map → place tower → begin → focus/cast → allocate account → descend → next wave`

Use the exact mappings in `INFINI_WIZARD_HANDOFF.md` and the behavior vocabulary in `VOCABULARY.json`. All gameplay mutation remains with the product's rule owner; card animation and preview never determine legal state.

Narrative writing, Manuscript prose and Counsel conversation remain content. Privacy, credits, licence, reset, safety and exact save/recovery language remain visible where required. They are not a reason to leave the gameplay controls textual.

### IW-WUI-05 — Complete player-facing state conversion

Use `INFINI_WIZARD_UI_INVENTORY.json` as the source inventory. Every route/state must be marked `wordless`, `content_text`, `required_text`, `mixed` or `not_yet_ready`, with an exact owner, card, semantic route and recovery. No player-facing state may disappear because it is inconvenient to convert.

### IW-WUI-06 — Product acceptance

Prove the new normal route, not an isolated card or the stopped campaign:

- the selected miniature and played map match;
- at least 150 deterministic recipes pass topology, reachability, hazard, asset and perceptual-diversity validation;
- three offered maps are materially different in route or hazard decisions, not merely decoration;
- a cold player predicts unfamiliar actions before commit and completes the loop without written help;
- preview, commit, blocked, armed, failed and recovered states remain distinct in grayscale, Reduced Motion and mute;
- keyboard, controller, switch and non-drag routes reach the same objects and commands;
- required text and assistive semantics remain complete; and
- a failed card regains visible writing rather than shipping an ambiguous mark.

The first pilot uses the provisional thresholds in `CONTRACT.md`. It establishes this product slice only, not universal comprehension.

## Immediate product-owner handoff

1. Reconcile the current dirty checkout and record the old campaign as stopped without a pass.
2. Replace obsolete execution cards with IW-WUI-01 through IW-WUI-06.
3. Implement IW-WUI-01 and the map recipe/card schema before converting screens.
4. Ship no screenshot-only or icon-only substitute as completion.
5. Preserve current source, provenance and recovery while the new slice is built.

Kafka's wordless-ui tree supplies the system and inventories. The Infini-Wizard owner alone changes the product checkout.
