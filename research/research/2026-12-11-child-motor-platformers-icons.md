# When the child reaches for the right thing and misses

11 December 2026 · Wordless UI research · Additional research pass · WUI-Q021–WUI-Q026

A child drags a piece all the way to its socket. The fingertip covers the rim. On release the piece goes home. If we animate the entire lesson again, we may be explaining a relationship the child already understood. Start by finding out where the finger landed and what the child expected to happen.

The strongest candidate for a first encounter is a single movable piece whose destination remains visible. Let the socket respond before release. Preserve the work around it on a miss. Then move the same relationship to a new layout and see whether the child can use it unaided. This is a proposed experiment. No child tried this interface during the review.

## Where age ten appears separately

| Evidence inspected | What the authors observed | What this lets us ask |
|---|---|---|
| [German Motor Test, table 2 and adjusted analysis](https://publikationen.bibliothek.kit.edu/1000193075/180871860) | Separate nine- and ten-year groups performed tasks including backward balance, lateral jumps and sprinting. At nine the mean totals were 882 for girls and 877.5 for boys. At ten they were 854.1 for girls and 855.1 for boys, with standard deviations of 51.8 and 47.7 respectively. In the combined model adjusting for age and BMI, boys scored higher. | Report the task, sample and adjustment with any comparison. The adjusted result is pooled. Neither result predicts a particular child's drag accuracy. |

### The nearest age bands

[Anthony and colleagues, figures 5–7](https://lisa-anthony.com/wp-content/uploads/2013/04/anthony-et-al-jpuc2013.pdf) counted first-attempt misses separately from lingering contacts. Everyone struggled with the smallest targets. The seven-to-ten group also had more trouble on the next size up. Nearly all misses on inset edge targets fell in the gap toward the screen edge. Retain breathing room between neighboring actions and measure the dead strip at the outer edge separately. Check system gestures before extending a hit area. The paper does not authorize capturing a neighboring control.

For a simple Fitts comparison use [MacKenzie’s Shannon formulation](https://www.yorku.ca/mack/hci1992.html), log₂(1 + D/W), where D is travel distance and W is available width along the approach. At D = 180 and W = 60 the index is 2 bits. At W = 90 it falls to about 1.58. This illustrative calculation predicts a change in difficulty under the model. It supplies no seconds, miss probability or fitted coefficients. Vary distance and width independently. Test pickup and release separately because a carried piece can hide the endpoint.

[Smits-Engelsman and colleagues, MABC-2, section 3.2](https://www.mdpi.com/2227-9067/10/7/1159) analyzed 7,654 children aged 3–16, half boys. In the combined seven-to-ten band girls did better on manual dexterity and balance items. Boys did better on aiming and catching. A timed hand task, balancing and intercepting a ball put different demands on a child. In the African subset the authors found no reliable difference on nonpreferred-hand peg placement, tracing a trail or walking heel to toe. Recruit boys and girls across device experience and motor ability. Keep the same control options available to everyone. Neither study identifies an innate cause or supports assigning controls by sex.

[Rodriguez-Andres and colleagues, Table 3](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.00451/full) tested 52 right-handed children aged five to twelve. Ten-year-olds share a band with eleven- and twelve-year-olds. The study reports a gender difference in average navigation speed (p = .04), while the object-location score comparison gave p = .57. Gaming experience also varied with speed. These separate tests cannot disentangle experience from gender or prove equal memory. Time the trip to a shelf separately from choosing the correct shelf. A time limit could turn a slow, accurate choice into a recorded failure.

## What a child can infer while moving

In [Chen and colleagues’ second experiment](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2022.918048/full), 72 Taiwanese eleven-year-olds held positions in mind while solving interleaved spatial problems. More complex processing and larger sets reduced recall. This is adjacent-age evidence. During a drag the player may have to remember a destination while steering around a barrier. Compare a persistent socket with one shown only during the demonstration. Neither the study nor a count of kit symbols tells us how many actions a child can remember.

For concrete-operational reasoning, narrow the claim to what children actually did. In [Of Blickets, Butterflies, and Baby Dinosaurs, experiment 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7477103/), the oldest group, roughly eight to ten, distinguished possible causes above chance in two matched settings. The younger groups performed around chance. In experiment 3 no age group exceeded chance on the dinosaur classification problem. Keeping the logical structure while changing the subject could undo the advantage. This supports testing a visible causal relation. It cannot assign every ten-year-old a uniform developmental stage. If a press opens a gate, allow a second press to reverse it. Move the gate in the next room. Repeating the action there is stronger evidence than repeating a tap at the same coordinates.

[Crone and colleagues, sorting task, pp. 99–116](https://pure.eur.nl/ws/portalfiles/portal/46732580/PSY-2006-005.pdf) found that eight-to-ten-year-olds registered feedback about a rule change, yet persisted with obsolete rules more often than sixteen-to-eighteen-year-olds. The physiological response to performance errors also differed. In a game, distinguish contact from acceptance. Let the piece visibly engage on pickup and let the receiver change shape when release will work. After a miss, leave enough of the scene intact to try a different approach.

In [a separate impossible-puzzle study](https://pmc.ncbi.nlm.nih.gov/articles/PMC3529205/), 100 children aged about seven to fourteen included 65 at elevated familial risk for depression. Self-blame and slower subsequent solving were associated with rumination. This was correlational and the sample was selected. A still hand could belong to a child planning the next move. Never infer frustration from a timer. Record requests for help and voluntary stops separately from stillness.

## Three decisions from platformer designers

These are accounts of design intent. The sources cover particular mechanics, not the literacy requirements of entire games. None measured ten-year-olds using this kit.

**Where should the eye go?** In [The Lighting of INSIDE](https://blog.playdead.com/articles/the_lighting_of_inside/lighting_of_inside.html), Marek Bogdan explains how known camera positions let Playdead place lighting detail according to gameplay and narrative focus. Pair this with the location task above. Keep a visible path between the part and its destination. Pull competing highlights off the backdrop. Test every camera crop and a still grayscale frame. A scene can look beautifully lit while the brightest thing in it is a useless window.

**What can I do here?** [Yacht Club Games describes the first Grapps room in Specter of Torment](https://www.yachtclubgames.com/blog/specter-of-torment-level-design-deep-dive-2-5/). Pink tentacles enter against blue scenery during a camera transition. Their position blocks progress. The designers explain how a slower entrance could accidentally teach that the player should run underneath. Players already know their movement abilities. For a novice, start one step earlier. Give the movable piece a visible seam and a matching recess. Let the recess react to approach. With motion disabled, the seam and recess must still explain the relationship. Compare the first object touched with the predicted result of touching it. That separates salience from causal inference.

**How close counts?** [Maddy Thorson's Celeste & Forgiveness](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html) describes accepting jumps shortly after a ledge and buffering an early jump until landing. Transfer the principle to space. With a single unambiguous receiver, test a wider capture region around the rim. Compare near misses with accidental commitments. Where two receivers compete, show the candidate before release and keep cancellation easy. A jump buffer gives no basis for queueing taps on an irreversible control.

## Can the player tell the marks apart and predict what they do?

Earlier hub evidence WUI-S030/C020 separates search from matching an icon to its function. WUI-S035/C024 concerns ratings of health signs. A concrete picture can score well on recognition and still have a large semantic distance, the gap between the picture and the action it is supposed to convey. A child can correctly name a door and still expect it to open a room when the drawing means leave the game. Ask what happens next before supplying an action name. Score object naming, action prediction and later lookup separately.

Use [IBM's construction guidance](https://www.ibm.com/design/language/iconography/ui-icons/design/) as a craft reference and [W3C's non-text contrast explanation](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) as a benchmark. Neither proves a specific shape will be understood.

1. Sketch from the action and the object's working parts. Set a common live area and baseline. Check the raster at each shipping scale for soft edges. Align straight runs to the pixel grid with stroke centering in mind. Compare a ring with a square at equal nominal bounds, then adjust apparent mass and position by eye.
2. Keep one stroke family. Examine the smallest opening between strokes at actual size. If a joint fills in, simplify the detail before thickening everything. Use a consistent radius where the object permits it. Preserve the sharp feature that distinguishes a tip from a loop.
3. Cover internal marks and compare outer contours pairwise. Restore the holes and compare again, including mirrored neighbors. A pair that collapses under masking deserves a confusion test. Some meanings depend on negative space, so the mask alone cannot veto a drawing.
4. Check required active boundaries and state cues against adjacent colors at 3:1 or better without rounding up. Sample both light and dark scenery and difficult frames during motion. Inspect thin antialiased lines on hardware. A passing color calculation can coexist with a disappearing line. Retain a shape change in grayscale.
5. Keep the drawn footprint separate from its hit area. A larger hit area can fix a miss while leaving an ambiguous metaphor untouched.

### Commercially usable references, chosen by design question

| Reference and first-party terms | Strongest use for this review | What to watch |
|---|---|---|
| [Tabler Icons](https://tabler.io/icons) · [MIT](https://raw.githubusercontent.com/tabler/tabler-icons/main/LICENSE) | Best starting point for monoline consistency. Compare the stated 24-unit grid and two-unit stroke across sparse and dense concepts. | Equal widths can look unequal where several strokes meet. |
| [Heroicons](https://github.com/tailwindlabs/heroicons) · [MIT](https://raw.githubusercontent.com/tailwindlabs/heroicons/master/LICENSE) | Compare 24-unit outline and solid families with 20- and 16-unit solids to study what survives small sizes. | A filled silhouette may hide an opening that gives the line drawing its meaning. |
| [Phosphor Core](https://github.com/phosphor-icons/core) · [MIT](https://raw.githubusercontent.com/phosphor-icons/core/main/LICENSE) | Weight families make a useful reference for comparing visual mass and interior space. | Do not encode an essential state solely in a subtle weight difference. |
| [Material Symbols](https://developers.google.com/fonts/docs/material_symbols) · [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0) | Best optical-size reference. The documented 20–48 dp axis adjusts stroke with size. Compare weight, grade and fill separately. | The range describes a font axis. It says nothing about a child's target size. |

These are editorial choices for four problems. No head-to-head child study established a clarity winner. The three MIT grants allow sale and require copyright and permission notices with copies or substantial portions. Apache 2.0 permits commercial use. Redistribution requires the license, marking changes to modified files, retaining applicable source notices and handling any relevant NOTICE content under section 4. Section 6 reserves trademark rights with limited exceptions. Exclude brand marks. Terms cover the named open projects, without assuming paid bundles or unrelated site art share them.

Recluse draws from a blank canvas. Record the design question, close the reference, sketch several independent solutions from the intended action, then review for resemblance. No paths, tracing, screenshots, fonts or third-party artwork belong in the kit.

## A first test for the hub

The live UNIFIED_SPEC.md (§§2–3 and core grammar) and kit/vocabulary.json define 29 primitives, at most eight symbols per app, two novel items at once and drawn targets of at least 60 pt on iPhone and 44 pt on macOS. Keep those drawn sizes when testing extra capture space. Required gestures stay within tap and drag. After 1.8 seconds of stillness, step 0 permits a single Lesson 1 invitation. Step 1 begins at ten seconds idle or three errors. Steps 2 and 3 add the goal and gesture demonstration at successive eight-second idle intervals. Input cancels the cue and two unaided performances retire it for that skill. These are studio decisions. Record which cue was present when a child acted.

Start with an approved, voluntary session with caregiver permission and child assent. Include ten-year-old boys and girls with different input experience and access needs. Allow stopping at any point. Keep accessible names and assistive paths available. Record device, input method and prior familiarity without identifying the child. Analyze touch and pointer sessions separately.

| Trial | Change one thing | Record and decide |
|---|---|---|
| First sight | Show an unfamiliar original mark in context before training. Use a separate cohort or counterbalanced novel items for prediction prompts so the prompt cannot teach the unaided task. | Record predicted outcome and wrong-action pairs. If the child names the object but predicts the wrong action, redraw the metaphor. |
| Acquisition | Compare the platform floor with a larger invisible target at matched distance. Repeat near the edge. | Report first misses per attempt, neighboring activations and acquisition times including failures separately. Inspect release offsets before changing hint timing. |
| Transfer | Change positions after one success while keeping the causal relationship. Counterbalance layouts. | Separate unaided success from success after each hint step. Check whether children follow the relationship or repeat the old location. |
| Recovery | Offer a harmless reversible mismatch. Record any scheduled cue that coincides with planning. | Count self-corrections, interrupted attempts, help requests and stops. Ask whether the cue helped. A pause alone cannot diagnose distress. |
| Access | Repeat with reduced motion, sound off and grayscale, one change at a time, then together. | If the goal disappears in any condition, restore a persistent visual distinction and verify equivalent access with the relevant assistive input. |

Report children and attempts as separate denominators. Keep first exposure apart from repeats. Show uncertainty and individual trajectories before interpreting group averages. Reject a wider receiver if it trades fewer misses for unintended commitments. If players can reach the right object and still predict the wrong consequence, return to the drawing.

## What would change in a small app?

For the gate trial, keep the hinge and the switch visible in the same frame. A seam opens while the switch is down. In the next room swap the gate with a harmless window. Ask a separate prediction group to point to the part that will change. If players tap the switch and point to the window, the light did its job and the lesson failed. Hold brightness constant while changing the connection. Then hold the connection constant while changing brightness. A visible link has to survive the still frame.

For a card sorter, a selected card leaves an empty outline at its origin. The candidate shelf shows the card before release. Cancel restores the original card. Completion leaves one card on the chosen shelf. A copy would leave two, the distinction raised by WUI-Q018. Compare the preview with a compact arrow and ask where both cards would be after the action. Include a trial in which the nearest shelf is wrong. A faster drop on the wrong shelf counts as a failure.

Apply WUI-S034/C023 to every move. Allow tap on the object followed by tap on the destination. Give each a named button, announce selection and valid destinations, expose the gate switch value and report completion or rejection without moving focus away from the task. Keyboard and switch users can traverse the same choices, activate, cancel and undo. Voice users can invoke the same stable names. Keep Help and Exit available. Replace movement with persistent before and candidate outlines when motion is reduced. Test each route independently. A missing destination, trapped focus or silent rejection blocks adoption.

For the original glyph review start on the kit’s 24-unit grid with 1.5-unit strokes and round caps and joins. Leave the Tabler stroke on the reference sheet. At actual size compare sys.undo with sys.restart after three placements. Ask which pieces would remain. Compare nav.back with nav.close in a room with an unfinished puzzle. Ask where the player will land and what will be saved. Use disposable examples for destructive choices. Build a confusion table with intended actions down the side and predicted actions across the top, including uncertainty. Compare each drawing against the actual object and its predicted state. If the object preview wins on first exposure, keep it visible. Count learned exceptions against the benefit of a smaller symbol set.

## Ledger index

| Proposed comparison | Sources | Claim | Case | Impact | Open question |
|---|---|---|---|---|---|
| A missed release after a correct prediction | WUI-S040, WUI-S041, WUI-S051 | WUI-C029 | WUI-K023 | WUI-I022 | WUI-Q021 |
| A slower route to the correct shelf | WUI-S042, WUI-S043, WUI-S044 | WUI-C030 | WUI-K024 | WUI-I023 | WUI-Q022 |
| Move the gate after the first success | WUI-S045, WUI-S046, WUI-S049, WUI-S050 | WUI-C031 | WUI-K025 | WUI-I024 | WUI-Q023 |
| Retry a rejected placement | WUI-S047, WUI-S048 | WUI-C032 | WUI-K026 | WUI-I025 | WUI-Q024 |
| Separate undo from restart | WUI-S052, WUI-S053, WUI-S054, WUI-S055, WUI-S056, WUI-S057 | WUI-C033 | WUI-K027 | WUI-I026 | WUI-Q025 |
| Draw an original return control | WUI-S057, WUI-S058, WUI-S059, WUI-S060, WUI-S061 | WUI-C034 | WUI-K028 | WUI-I027 | WUI-Q026 |

WUI-G018 defines capture region and WUI-G019 defines optical sizing. Full-text access records identify the passages inspected. Developer accounts describe intended mechanics. The predictions and revision rules belong to Recluse. No participant sessions, product changes or new glyphs were part of this pass.

## Leads kept outside the claims

The following abstracts and session description need full methods, results or a talk record before use. Some PMC mirrors presented browser checks. The publisher texts for Chen, Rodriguez-Andres and Smits-Engelsman were accessible directly.

- [Lambert and Bard on mouse pointing](https://pubmed.ncbi.nlm.nih.gov/15722176/)
- [Uttal et al. on room maps](https://onlinelibrary.wiley.com/doi/abs/10.1111/j.1467-7687.2006.00481.x)
- [Alloway et al. on working memory](https://onlinelibrary.wiley.com/doi/10.1111/j.1467-8624.2006.00968.x)
- [Zhou et al. on attention and persistence](https://pubmed.ncbi.nlm.nih.gov/17352545/)
- [Shouldice on optional mysteries in TUNIC](https://www.gdcvault.com/play/1029384/-TUNIC-This-Was-Here)
- [McDougall and Isherwood on semantic distance](https://pubmed.ncbi.nlm.nih.gov/19363173/)
