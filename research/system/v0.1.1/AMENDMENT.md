# Wordless UI System Amendment

Version: `0.1.1`  
Amends: `0.1.0`  
Status: implementation amendment grounded in first product pixels; human comprehension unvalidated  
Preserved base manifest SHA-256: `cfba3f00257cf67d4e958c13bcdbe77ca0734ffa40a996d788f606821ebb5013`

This amendment keeps the action/state grammar, accessibility contract and content/disclosure boundary from `0.1.0`. It adds rules revealed by the first readable Infini-Wizard captures and corrects the earlier map-count proposal.

## Evidence boundary

The evidence is one frozen-source scripted fixture, its assessment record and three 440 × 844 pixel captures. It proves that specific pixels were produced and permits implementation review of those frames. It does not prove physical interaction, live-wave behavior, human comprehension, native accessibility, iOS behavior or the unobserved routes.

The scripted fixture passed through map, save, build, focus, cast, account preview and next wave by programmatic semantic signals. That is wiring evidence, not evidence that a person can understand the visual interface.

The absence of an external participant study does not require retaining the rejected text-heavy interface. It permits implementation of a truly wordless prototype, provided every claim remains `prototype_unvalidated` until a person has been observed using it.

## New system rules

### WUI-R16 — Action context must fit the usable viewport

Class: `SYSTEM DECISION`, prompted by product evidence and consistent with `WUI-C013`.

At the moment of action, the acted-on object, its legal destinations, the resources that constrain it, and the preview/cancel/commit controls must be inspectable together in the actual usable viewport. A person must not scroll past a paragraph of instructions to find the battlefield or return upward to remember the resource state.

Instructional prose, headings and narrative content may scroll or collapse. The current action canvas may pin or recompose. A large source canvas that is technically present below the fold does not satisfy this rule.

Transfer:

- productivity: task card, destination column and capacity/error state remain visible together;
- puzzle: piece, legal region and violated constraint remain visible together;
- strategy: selected piece, legal destinations, turn/resource state and consequence preview remain visible together.

### WUI-R17 — Miniature and world must share one legible relation

Class: `SYSTEM DECISION`, strengthening `WUI-A02`, `WUI-S04` and the map-card contract.

A miniature must use the same topology and identity carriers as the playable world at a scale where origin, destination, path, branch, socket and hazard can be distinguished without explanatory prose. The selected miniature and played world must match by exact recipe identity and by visible structure.

When compression makes a required feature illegible, simplify the miniature while preserving decision-bearing geometry; do not shrink every line and mark until prose is needed to decode them. A chapter title, badge, palette or unfamiliar symbol cannot repair a miniature whose path structure is unreadable.

### WUI-R18 — Preview, commit and cancel require different visible states

Class: `SYSTEM DECISION`, applying `WUI-S04`, `WUI-S07`, `WUI-S08` and `WUI-A05`.

Preview is non-durable and must expose the result before commitment. Commit is a separate action with a stable accepted result. Cancel is present in the same context and restores the prior stable state. Selecting the same card a second time is not a sufficient commit grammar unless the second state visibly changes its consequence, affordance and semantic action.

At minimum:

- preview changes the object's relation without mutating the product record;
- commit has a distinct destination or action surface and announces the pending consequence;
- cancel remains visible and restores the prior focus; and
- the accepted state persists after motion ends.

### WUI-R19 — Instruction scaffolding cannot own the action

Class: `SYSTEM DECISION`, preserving the wordless-readiness gate.

Written scaffolding can rescue or disclose, but the product object must carry the primary action. If removing the paragraph makes paths, sockets, home, resources, selection or confirmation unintelligible, the wordless prototype is not ready.

Onboarding should move instruction into actual object behavior: one bounded path traversal, one tower-to-socket preview, one visible resource transfer. Text help remains optional recovery and is recorded as a cold-task miss.

### WUI-R20 — Resources need object-level identity and consequence

Class: `SYSTEM DECISION`, extending the exact-value boundary in `0.1.0`.

Resource marks must identify what they are, how much is available, what an action costs and what remains afterward. Unexplained dots, bars and small glyphs do not become meaningful because a text row names the values elsewhere.

Use the actual resource object or a consistent grouped unit adjacent to both source and cost. Preserve exact programmatic values. Retain visible numerals when the grouped form has not been shown to support the task.

### WUI-R21 — Visual proof and comprehension proof are different gates

Class: `SYSTEM DECISION`, applying the proof boundary.

Use this evidence ladder:

1. `fixture_wiring`: commands and state transitions execute.
2. `pixel_observed`: the actual viewport shows the intended object/state.
3. `interaction_observed`: physical or equivalent user input reaches the state and recovery path.
4. `human_comprehension_observed`: a cold participant predicts and completes the task without written help.

A lower level may authorize the next implementation iteration. It may not claim a higher level. A prototype can be called `visually_wordless_unvalidated` after levels 1–2 when its pixels meet the contract; it cannot be called understandable until level 4.

### WUI-R22 — Map variety is decision variety, not recipe count

Class: `CORRECTION` to the `0.1.0` 150-minimum/300-stretch proposal.

Drew's requirement is ten-to-twenty-times more maps or meaningful generation. The inspected old specification declared five chapter identities and three visual arrangements, but those arrangements retained unchanged tactical geometry. They are fifteen visual combinations, not demonstrated meaningful playable maps. The user also experienced the product as one map. Therefore multiplying fifteen by ten did not establish a required minimum of 150.

Required proof now is:

- define the observed baseline in terms of materially different playable decisions, not filenames, chapters, seeds or cosmetic arrangements;
- produce ten-to-twenty times that meaningful baseline, or a generator whose accepted outputs demonstrate equivalent breadth;
- count a layout only when path topology, branch/chokepoint order, origin/destination relation, legal placement distribution, traversal hazard or recovery decision changes materially;
- show that offered maps are distinguishable in the card and remain recognizably the same maps in play; and
- prevent cosmetic swaps, mirrors with identical decisions and seed counts from inflating the result.

For a generator, the implementation team must declare a finite validation sample before review. A recommended first audit is at least thirty deterministic outputs stratified across world identities, topology families and hazard families. Thirty is a review sample hypothesis, not a promised map count and not evidence of complete generator breadth.

## Product findings from the first captures

### Map choice

The three choices are readable as framed panels, but their topology is compressed into thin white lines with small square marks. The introductory paragraph is doing the semantic work: it explains enemy paths, home, sockets, preview and confirm. Without that paragraph, origin, destination and the meaning of most marks are not directly inspectable.

### Map preview

The selected frame gains a heavier boundary and a small runner appears on the miniature. The viewport does not present a distinct commit object, a visible cancel relation or a stable preview of the consequence. The instruction to select again remains the effective commit grammar.

### Selected map / preparation

The route contains readable phase, pause, resource and instruction text, followed by a small resource display whose marks are not self-explanatory. The battlefield begins well below that scaffolding, and only its upper portion is visible before scrolling. The first tower cards begin at the bottom edge. The acted-on world, its resource constraints and available placements are therefore not inspectable together.

These findings are product implementation observations. They are not participant comprehension results.

## Revised acceptance additions

- Capture the actual minimum supported viewport with no test-only crop.
- At every primary action, prove object, target, resource constraint and consequence fit together.
- Remove instructional prose for one review capture; if the action becomes undecodable, the prototype remains `not_wordless_ready`.
- Compare the selected miniature and played world by recipe identity and visible path/hazard structure.
- Capture preview, commit-pending, cancelled and committed states separately.
- Verify the battlefield/action context appears before secondary prose and is not below the fold.
- Record fixture, pixel, interaction and human-comprehension evidence as separate levels.
- Do not block prototype iteration solely because level 4 is not yet available.
