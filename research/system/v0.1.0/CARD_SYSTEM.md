# Wordless action and consequence cards

Version: `0.1.0`  
Status: production contract; visuals remain product-specific hypotheses until tested

A card is a bounded interactive scene made from the actual object, its legal destination and its consequence. It is not a rectangle with an unlabeled icon in the middle.

## Card anatomy

Every actionable card has five coupled layers:

1. **Object layer** — the real ledger, map, tower, socket, spell, enemy, treasure heap, task card, puzzle piece or strategy piece.
2. **Relation layer** — the destination, path, containment, influence, split or before/after arrangement that makes the action legible.
3. **Consequence layer** — a non-durable preview of the exact stable state that commitment will create.
4. **State layer** — focus, selected, blocked, armed, committing, committed and disabled forms that survive grayscale and Reduced Motion.
5. **Semantic layer** — exact accessible name, role, value, state, description, actions and announcements owned by the same component.

The card has one hit region and one state owner. Do not place a transparent semantic button over unrelated art, and do not let animation infer or mutate product state.

## Infini-Wizard card set

| Card ID | Object composition | Interaction | Consequence preview | Required semantic content | Existing safe material |
|---|---|---|---|---|---|
| IW-C01 New ledger | Closed empty ledger, unbroken seal, first-page edge | Inspect, then commit | Ledger opens into world choice | Start new ledger; ready/busy | `ui/route/main-menu` may frame the surface; new control art must depict the ledger itself |
| IW-C02 Continue ledger | Worn ledger, bookmark, current-world miniature | Inspect, then commit | Saved map/wave appears and reopens | Continue saved run; chapter, wave, save state | Current durable save state and admitted chapter art |
| IW-C03 World/map | Actual miniature with home, origins, paths, sockets, hazards and destination | Select, preview one traversal, commit | Exact recipe expands into play | World name for AT, topology, hazard and difficulty description | Generated from the same accepted recipe and world assets used in play |
| IW-C04 Tower role | Actual admitted tower actor above grouped ink receptacle | Select; move/place through IW-C05 | Tower appears as a ghost in compatible sockets; available ink previews reduction | Role, cost, selected state, place action | Existing tower actors, masks and role semantics |
| IW-C05 Socket | Actual socket/base silhouette in map context | Inspect; accept tower; commit | Chosen tower settles; illegal fit rejects without mutation | Socket location/index, occupancy, role/level, build/upgrade/replace actions | Existing dungeon geometry and socket positions |
| IW-C06 Begin defense | Prepared threshold/home seal with first path visible | Inspect path preview; commit opening | First enemy approach appears without running the clock | Begin defense; ready state; first-wave description | Existing home, path and enemy art |
| IW-C07 Spell | Actual spell effect held at wizard with discrete charge stones | Arm; choose target; reselect to cancel | Legal relation to enemy/socket and exact post-cast object state | Spell name, charges, armed state, legal targets | Existing spell effects, wizard actor and haptic/audio intents |
| IW-C08 Enemy target | Actual enemy in battlefield context | Inspect/focus or receive armed spell | Focus relation or post-cast health/armor state | Enemy family, lane, health, armor, focused/targeted state | Existing enemy and boss actors |
| IW-C09 Ward destination | Actual home circle and lane path | Available only when Ward armed; commit at circle | Shielded circle and affected lane persist | Cast Ward on lane; charge result | Existing home-circle geometry and Ward effect |
| IW-C10 Account split | Actual treasure heap between home/family and carried-power destinations | Inspect each split; commit one | Tokens settle and both family/power consequences appear | Exact amounts and consequence of each choice | Existing treasure, ledger and ending-state art; new grouped-token presentation as needed |
| IW-C11 Pause/resume | Same live scene held under a stable frame | Toggle held state | Same scene and focus resume | Pause, Resume, paused state | Existing route/focus/persistence owner |
| IW-C12 Save/exit | Current ledger closes around the retained run | Commit after checkpoint result | Closed saved ledger or retained open scene on failure | Saving, saved, failed, retry, exit | Existing checkpoint and persistence messages |
| IW-C13 Help | Same object/relation shown in a bounded before/action/after composition | User initiated | No product mutation | Exact optional guidance and dismiss action | Actual product objects; never a separate icon glossary |
| IW-C14 Retry map | Failed route remains visible with last safe origin and hazard relation | Retry same recipe or return to world choice | Restored safe state or new map-choice surface | Failure cause, retry and choose another map | Current map recipe, checkpoint and hazard state |

## Card states

Each card implements the corresponding entries in `VOCABULARY.json`.

- `available`: object and legal relation are present.
- `focused`: high-contrast outer boundary and semantic focus.
- `selected`: object remains lifted or connected to its active region.
- `preview`: consequence layer appears without product mutation.
- `blocked`: relation visibly fails to fit or resource receptacle remains short.
- `armed`: source and legal targets share a non-color relation.
- `committing`: local transition prevents double activation.
- `committed`: consequence becomes the new stable object arrangement.
- `failed`: original input and object remain with retry/cancel.
- `disabled`: physical/spatial barrier preserves identity without suggesting activation.

## World/map card contract

Map cards are rendered from the exact recipe that will play. They are not marketing thumbnails.

### Required miniature layers

- world architecture/material silhouette;
- home and enemy origins;
- all traversable paths and directionality;
- intersections, branches and chokepoints;
- tower sockets and unavailable regions;
- traversal hazards in their actual positions and extents;
- destination or chapter transition; and
- one short actual-object path preview, with a static before/path/end alternative.

### Variety contract

The current inspected specification declares five worlds and three arrangements each. The revised product needs 150 accepted recipes at minimum and 300 as the stretch target. A recipe counts only when it differs materially in at least one decision-bearing dimension:

- path topology or branch order;
- home/origin placement relation;
- chokepoint/intersection structure;
- legal socket distribution;
- traversal hazard type, location or timing effect; or
- destination route and recovery choice.

Prop swaps, captions, palette shifts, mirroring that preserves every decision, and a seed change with the same visible/strategic result do not count.

### Generator acceptance

For each seed/recipe:

- deterministic regeneration produces the same topology and visual signature;
- every required origin reaches its legal destination;
- no hazard makes the required route impossible unless the map is explicitly a recoverable challenge state;
- sockets and paths obey gameplay bounds and do not overlap essential controls;
- visual assets and masks have accepted provenance;
- the compact card and played map match;
- the map remains legible in grayscale and at the minimum supported size; and
- perceptual/strategic distance prevents the offered set and recent history from presenting near-duplicates.

Offer at least three materially different cards. Avoid recent repeats until the eligible pool is exhausted. Record the chosen recipe in the save so continue resumes the exact world.

## Onboarding cards in play

On first use, the card system teaches itself through reversible product state:

- World card IW-C03 previews one actual path and then waits.
- Tower card IW-C04 settles beside one compatible IW-C05 socket; a rehearsal stops before commit.
- Begin card IW-C06 previews the first approach without advancing the clock.
- Spell card IW-C07 arms one legal relation and waits for the target.
- Account card IW-C10 previews both allocations before either mutates state.

Each rehearsal runs once per unfamiliar relation, not on every play. The player can repeat it through IW-C13. Optional help is humane recovery, but it does not count as cold wordless comprehension.

## Rejection rules

Reject a card if:

- its central image is an arbitrary icon rather than the acted-on object;
- its consequence is described only by hidden text or accessibility output;
- it cannot show preview without mutating product state;
- disabled, blocked and selected states collapse into opacity or hue;
- the compact and assistive routes use a different action model;
- the map card does not reproduce the played recipe;
- a decorative difference is counted as a new map; or
- a written tutorial is required to tell the player what the card does.
