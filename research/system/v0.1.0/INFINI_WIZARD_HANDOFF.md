# Infini-Wizard adoption handoff

System: Wordless UI `0.1.0`  
Handoff ID: `IW-WUI-S01`  
Status: minimum adoption contract ready; old campaign stopped without a pass  
Owning thread: `01a1bb5f-a3cf-76e4-a953-56c53bf18017`  
Infini-Wizard checkout: `~/Infini-Wizard` — read only during this contract pass

## Standing and observed base

This handoff is a proposal derived from live source, the current product specification and Wordless UI research. It does not modify Infini-Wizard and does not supersede `IMPLEMENTATION.md` or `docs/FINAL_APP_STORE_SPEC.md`.

Observed 10 November 2026:

- repository HEAD: `f61fe98aef2413cc18584896c5339daf5eff0381`;
- the former G08 campaign was `BLOCKED`; Drew stopped that campaign without a pass on 10 November 2026 because the all-text, effectively single-map product was not fit for purpose;
- the checkout contains active owner edits across G08/G09-related source and evidence;
- current source already supplies stable routes, focus restoration, 44-point controls, accessibility names, Reduced Motion, grayscale, persistence and direct battlefield activation;
- the owner added an initial `InterfacePage.wordless_action()` during this contract pass. It wraps an empty visible button with a required nonempty accessibility name/description and a noninteractive visual child. Preserve and extend that active work rather than creating a competing primitive; it still needs the complete preview/blocked/armed/committed state contract and product proof;
- current gameplay routes are `read`, `prepare`, `defend`, `account`, `descend`, `ending` and `game-over`; surrounding routes include main menu, settings, privacy, credits, local ledger, prologue, afterledger, pause, Manuscript, Counsel and socket action.

Observed source hashes:

| Path | SHA-256 |
|---|---|
| `IMPLEMENTATION.md` | `f30a9aeb8125ee6777794488a26283e278b9577686d1b15a82b83ea4e52c6b30` |
| `docs/FINAL_APP_STORE_SPEC.md` | `7059141c6574046557bd929a5d399bf6f93c612567ad6952c4d1c88db14657fa` |
| `godot/ui/interface_page.gd` | `9c9dcb0506faf1679c5a6a5a0c32ce26569469c795e57359205d12b046aaef6f` |
| `godot/ui/interface_routes.gd` | `7282db02d1a8889b46757b762c98d36b9c2b402d2fdf9e5fd0f4af15a9259a65` |
| `godot/ui/battle_interface.gd` | `3f69668b9854cb1d3ba9a0e36b6e44cdf3bf2bcb05069bd1374f4359516d7131` |
| `godot/ui/writing_interface.gd` | `7ea447daf9ac25e0e67ac2cd4d4ce2b04c8204ded72fbf4f29fbb1ee26f1241e` |
| `godot/scenes/entry.gd` | `03e97a8d6fde5043ad1828b6056039a80ea1fa041ec05eae323b5fb6b9395dfb` |
| `godot/ui/battle_actors.gd` | `9c3452137d8e2f6fc90c6fe4fe85fc292b5535c30ab969649a42689e900a6846` |

Current source outranks these observations if any hash changes before adoption.

## Immediate owner start condition

The prior instruction to wait for G08 completion is superseded. Do not rerun or polish the stopped all-text campaign. The sole Infini-Wizard owner may begin the rebuild after reconciling the checkout's current live edits and recording the stopped campaign in its own authority and worklog. Re-read current hashes before each product mutation; preserve source and accepted assets; do not create a worktree for this handoff.

Old interface and campaign receipts are historical inputs only where their underlying rules, art, audio, persistence or accessibility facts remain applicable. They are not a gate on the new wordless product. The owner should replace the obsolete execution cards with bounded cards for the semantic visual-control primitive, real map choice/variation, onboarding through play, the core wordless loop, remaining player-facing states and new product acceptance. Do not spend another run proving the rejected surface.

## Bounded first slice

Build one complete Wave One path through the normal product:

`main menu → new or continue → choose a visibly distinct world/map → learn by acting → read → prepare → place/inspect tower → begin → defend → focus or cast → account choice → descend`

The slice ends when the next wave reaches its stable `read` state. It must use the new map-card contract and actual map variety, not the current effectively single-map presentation. It does not convert settings, privacy, credits, local ledger, reset confirmation, prologue narrative, Manuscript prose, Counsel conversation, legal/licence text, save failures or other exact recovery explanations. Those remain visible text and are explicitly outside the first wordless claim.

The slice reuses approved Infini-Wizard objects and art where they already depict the task: ledger, route art, dungeon, sockets, tower actors, wizard, spell effects, enemies, home circles, treasure, family/home condition and doors. Decorative route art does not become a control unless the interaction makes its object, target and consequence legible.

## Required component boundary

Before removing any visible label, visual rendering and semantic identity must remain separate in the control helper. The current owner has begun this with `wordless_action()`; do not duplicate it.

The primitive must grow to the complete component contract equivalent to:

```text
wordless_action(
  id,
  visual_object_or_scene,
  accessible_name,
  accessible_description,
  state,
  action
)
```

It may use the existing `Button` internally, but visible text can be empty only when:

- `accessibility_name` remains exact;
- focus, selected, pressed, disabled and destructive-pending states are distinct without color;
- the visual child and semantic button share one state owner and one hit region;
- the target remains at least 44 by 44 logical points;
- keyboard/controller/switch activation reaches the same action; and
- the component has a reduced-motion static form.

Do not create a second interaction layer over the battlefield or infer legal state from animation. `GameRules.command` remains the only gameplay mutation route.

## Before and after mappings

All “after” rows are hypotheses until the acceptance rows pass.

| Flow | Current observed surface | First-slice mapping | Semantic route | Failure boundary |
|---|---|---|---|---|
| Start new run | `NEW LEDGER` text button | Empty closed ledger with an unbroken seal. Selection opens a non-durable first-page preview; second activation begins. | `Start new ledger`, button, ready/busy state. | If people read the object as load/open existing, restore the label. |
| Continue | `CONTINUE` appears only with a resumable run | Existing ledger with a bookmark and a small current-chapter scene visible at its edge. Selection previews the saved chapter; commit resumes. | `Continue saved run`, plus chapter/wave description. | The two ledger objects must remain distinguishable in grayscale and at compact size. |
| Choose world/map | Current specification declares chapter/layout combinations, but Drew reports the product experience as one map | Present at least three cards containing actual generated map miniatures: home, enemy origin, paths, sockets, intersections, hazards and destination. Selecting a card animates one bounded traversal preview on the miniature; commit chooses that exact validated recipe. | `Choose <world> map`, path count, hazard descriptions, destination, difficulty characteristics and selected state. | A badge, chapter name or icon cannot stand in for perceptible route/topology difference. |
| Read to prepare | Story, rule text and `PREPARE` button | Narrative content remains text. The battlefield beneath it becomes the next visible object; the page physically yields to the prepared battlefield after a bounded preview. | `Prepare defenses`, next-phase ready state. | Narrative text is content, not a control legend. If the battlefield relation is missed, keep `PREPARE`. |
| Select tower role | Role text buttons with ink cost | Reuse the actual admitted tower actors in a stable tray. Selecting one lifts it and highlights compatible sockets; the required ink appears as grouped physical tokens beside available tokens. | Tower role name, cost, selected state and `Choose <role> tower`. | Exact cost stays spoken; if grouped tokens are not read reliably, retain visible numerals. |
| Inspect/place socket | `SOCKET n · BUILD` buttons plus direct battlefield touch | Empty sockets share the tower base silhouette. Tap or keyboard selection previews the chosen tower in the socket; commit settles it. Existing towers expose upgrade/replace only after inspection. | Socket index/location, occupancy, tower role/level and place/inspect actions. | Disabled lanes need a physical barrier, not opacity. Illegal placement returns the tower without mutation. |
| Begin defense | `BEGIN DEFENSE` button | A prepared entrance seal or wave threshold becomes complete only when legal placement is ready. Selecting it previews the first enemy approach; committing opens the threshold. | `Begin defense`, ready/not-ready state. | The object must not start combat from incidental inspection. If its meaning is ambiguous, retain the label. |
| Focus enemy | Direct enemy tap plus text target list | Preserve direct enemy activation. Selected enemy gains a persistent boundary and visible relation to attacking towers; no charge is spent. | `Focus <enemy>`, focused state, lane, health and armor. | Battlefield-only access fails unless keyboard/switch users get the same target order. |
| Arm and cast | `CAST <spell>` button, then enemy/socket | The current spell is an actual charged object at the wizard. Activating it arms the mode; legal targets gain a connection field. Activating a target commits; reactivating the spell cancels. | Spell name, charges, armed state, legal targets and cancel action. | Chroma and animation may reinforce but cannot be the only armed-state evidence. |
| Ward home circle | `HOME CIRCLE · LANE n` buttons active only for Ward | When Ward is armed, the actual home circle at each legal lane becomes a compatible destination. | `Cast Ward on lane n home circle`. | Do not leave an invisible battlefield gesture as the only route. |
| Allocate account | `SEND HALF` and `KEEP ALL` text buttons with consequences | Show the actual treasure heap between home/family and carried-power destinations. Each choice previews the complete split and resulting home/family/power condition before commit. | Exact amounts and consequences for both actions. | If participants cannot predict either consequence, the choice remains text-required. |
| Descend | `DESCEND` after acknowledgement | The completed account settles into the ledger and the lower doorway opens to the next wave. | `Descend to next wave`; next wave identity when available. | Completion and next route must remain stable after animation. |

## State and recovery matrix

| State | Visual behavior | Input | Semantic output | Recovery |
|---|---|---|---|---|
| normal | Actual objects rest in stable locations. | Pointer, touch, keyboard, controller and switch share order. | Names and current values are queryable. | Not applicable. |
| selected | Object boundary and relation persist. | Repeat or Cancel clears. | Selected state announced. | Focus returns to object. |
| preview | Ghost placement, path, split or first-enemy approach; no rules mutation. | Commit or Cancel. | Preview description and exact consequences. | Cancel restores source and focus. |
| blocked | Socket/barrier rejects fit or resource receptacle remains short. | Cancel, different destination or different object. | Exact reason and shortage. | No mutation; source returns. |
| armed | Spell object and legal targets share a non-color relation. | Target commits; source/Cancel disarms. | Armed state, charges and legal targets. | Prior focus restored. |
| committing | Short local transition; duplicate activation disabled. | No second commit. | `Committing` only when delay is perceptible. | Failure returns to preview or selected state. |
| committed | Tower, spell result or allocation remains visibly changed. | Next legal action. | New value/state announced. | Undo only where game rules permit it. |
| paused/backgrounded | Same scene settles and progression stops. | Resume. | Paused and saved state as applicable. | Existing focus and clock restoration remain authoritative. |
| save failed | Current scene and work remain present; written error may remain. | Retry or cancel. | Exact failure. | Do not quit or clear state. |

## Data and state ownership

| Visible action or value | Current owner | Required operation | UI must not infer |
|---|---|---|---|
| New/continue availability | `PlayerMemory` and save store | existing `start_run` / `continue_run` | Do not show a resumable ledger from decorative state. |
| Phase and readiness | `GameRules.state.phase` | existing commands such as `skipRead`, `begin`, `acknowledgeAccount` | Animation never advances the phase. |
| Tower role, placement, upgrade, replace | `GameRules` | `selectTower`, `build`, `upgrade`, `replace` | Socket art never establishes legality or cost. |
| Focus and cast | `GameRules` | `focus`, `openCast`, `cast`, `castWard` | Visual targeting never consumes a charge. |
| Account allocation | `GameRules` | `choose` with existing legal choice | Preview does not change treasure or family state. |
| Save and exit | `PlayerMemory.checkpoint` | existing `save_and_quit` | An exit animation cannot stand in for durable save success. |
| Accessibility and focus | current route/control owner plus later Apple adapter | existing accessibility properties and protocol events | Desktop proof cannot claim iOS VoiceOver/Voice Control/Switch Control. |

## Likely affected files after the checkpoint

This is an ownership map for the sole Infini-Wizard owner; Kafka's wordless-ui work does not edit the product checkout.

- `godot/ui/interface_page.gd`: extend the owner's initial `wordless_action()` so visual action content, accessible name/description, focus/size and all required card states remain synchronized.
- `godot/ui/interface_routes.gd`: convert only the new/continue controls in the first slice; leave disclosures and records textual.
- `godot/ui/battle_interface.gd`: render object tray, socket preview, begin threshold, spell arming, account allocation and next-wave progression while keeping rules mutations unchanged.
- `godot/ui/battle_actors.gd`: expose persistent focus/armed/compatible-target relations through the existing battlefield transform.
- `godot/scenes/entry.gd`: change only if shared selected/preview state or focus restoration cannot remain within the UI owners.
- `godot/ui/writing_interface.gd`: no first-slice change. Manuscript and Counsel text remain product content.
- admitted art and art-source paths: reuse first; create new control art only for a named missing object/state and carry its existing provenance and review obligations.

## Acceptance evidence

The owner will place these proofs in the revised product work cards. Do not rerun the stopped old campaign as a prerequisite. Reuse low-level evidence only when its exact inputs remain unchanged; prove the new normal route and its map variety directly.

| Proof ID | Claim | Required path | Adjacent false pass | Discriminating observation |
|---|---|---|---|---|
| IW-WUI-P01 | Visual controls and accessibility semantics remain separate but synchronized. | Normal main-menu and Wave One route. | Empty `Button.text` with empty or stale accessible name. | Every control exposes exact name/state/value while rendering no interface label. |
| IW-WUI-P02 | A cold user distinguishes new from continue. | Main menu with and without a saved run. | Two decorative ledgers look different but do not predict actions. | Open-ended answer predicts each result before activation. |
| IW-WUI-P02A | World cards communicate materially different playable maps. | At least three choices from the validated pool, then the selected map in play. | Thumbnails differ cosmetically while routes, hazards and decisions remain the same. | Participant identifies destination, compares route/hazard differences and recognizes the chosen map when play begins. |
| IW-WUI-P03 | Tower placement is discoverable and reversible before commit. | Prepare phase, tower tray to legal and blocked sockets. | Test script tells the participant to drag or tap. | Participant previews, cancels, commits and explains blocked placement without help. |
| IW-WUI-P04 | Focus and cast are different states. | Defend phase with at least two enemies and Ward target. | Color or animation alone distinguishes armed mode. | Grayscale, Reduced Motion and mute preserve focus, armed targets, cancel and charge result. |
| IW-WUI-P05 | Account consequence is understood before commitment. | Both `sendHalf` and `keepAll` previews. | Attractive split animation hides family/power cost. | Participant predicts exact direction of treasure and family/power consequence; state changes only after commit. |
| IW-WUI-P06 | Alternate inputs preserve the same task. | Entire first slice. | Touch journey passes while keyboard/switch route uses a textual list with different state. | Same objects, order, preview, commit and recovery are reachable without drag. |
| IW-WUI-P07 | Writing and disclosure boundaries remain honest. | Manuscript, Counsel, privacy, credits, reset and save failure. | Text is hidden to improve a screenshot metric. | Product content and required/exact language remain visible and operable. |
| IW-WUI-P08 | The whole slice survives actual product progression. | New or continue through next wave `read`. | Fixture or isolated component proves only appearance. | Normal route reaches the next stable wave with legal rule, save and focus state. |

### Cold comprehension pilot

After structural proof, run the provisional H03 pilot from the system contract with at least ten intended players. Do not teach the gestures or supply action names. Record open-ended predictions, first attempts, wrong targets, cancellations, recovery and help use. A participant who needs the written fallback completes the product task but does not pass the wordless task.

## Owner adoption checklist

- [ ] The owner records that the old campaign stopped without a pass and reconciles current source hashes.
- [ ] Obsolete all-text campaign testing is not resumed.
- [ ] Revised product cards cover semantic visual controls, map variety, onboarding, the core loop, all player-facing states and acceptance.
- [ ] Current source and worklog are reread; no active file is overwritten.
- [ ] `InterfacePage.button()` is not stripped of text until visual and semantic inputs are separated.
- [ ] The first slice remains one complete Wave One journey.
- [ ] Manuscript, Counsel, narrative content, privacy, credits and exact failures remain textual where required.
- [ ] All mutations still pass through existing `GameRules` or persistence owners.
- [ ] Product objects and admitted assets are reused before new control art is proposed.
- [ ] Preview, cancel, blocked, armed, committed and complete states are implemented before visual polish.
- [ ] Grayscale, Reduced Motion, mute, keyboard, controller and switch routes are exercised.
- [ ] Desktop accessibility evidence is not relabelled as iOS proof.
- [ ] Old evidence is reused only for unchanged low-level inputs; the new normal wordless route and map variety receive direct proof.
- [ ] Cold comprehension is measured without instructions; failed elements regain visible writing.
- [ ] No worktree, new gate, new schedule, parallel runtime or side project is created.

## Handoff completion condition

The owner can adopt this handoff immediately after reconciling current live edits and recording the stopped campaign. The first slice is complete only when its normal journey, real map choice and variation, state/recovery matrix, alternate-input route and cold comprehension pilot pass. Until then, Wordless UI `0.1.0` is an implementation contract and testable hypothesis set, not evidence that Infini-Wizard has been converted.
