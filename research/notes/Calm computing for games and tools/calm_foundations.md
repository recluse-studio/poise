# Calm computing and calm technology: foundations for small consumer apps and games

Scope: principles, evidence and testable rules intended as a binding baseline for five Recluse Studio apps (four wordless iPhone/iPad games for ages 10+, and a Mac image-redaction utility). Research only; no design.

Labelling used throughout:
- **[Principle]**: a normative claim by an author or standards body; not itself evidence.
- **[Measured]**: an empirical result with a stated method.
- **[Guideline]**: platform or accessibility standard (Apple HIG, W3C WCAG).
- **[Inference]**: my reasoning from the cited material; appears only in "Inferences" sections.
- "(not re-fetched)" marks a citation to a stable, well-known URL whose content I did not reopen in this session.

---

## 1. Weiser and Brown: what "calm" means, centre and periphery, locatedness

### Takeaway
Weiser and Brown never give a formal definition of calm. They define it operationally: technology is calm when it informs through the periphery of attention, moves easily to the centre when the person chooses, and returns to the periphery, producing "locatedness" (feeling at home in one's surroundings). Their examples are physical and ambient (Dangling String, office windows, multicast), not screen apps.

### Cited Findings
- [Principle] "Designing Calm Technology" (Weiser & Brown, Xerox PARC, Dec 1995) frames the goal as meeting two needs at once: "Designs that encalm and inform meet two human needs not usually met together." It argues much information technology is the "enemy of calm." — [calmtech.com mirror of the 1995 paper](https://calmtech.com/papers/designing-calm-technology.html)
- [Principle] Centre = what we attend to explicitly; periphery = what we are "attuned to without attending to explicitly." The periphery is not unimportant: items move to the centre when needed. — [Designing Calm Technology](https://calmtech.com/papers/designing-calm-technology.html)
- [Principle] Two benefits claimed for the periphery: (a) it lets people monitor many things without overload; (b) moving something from periphery to centre gives control over it. — [Designing Calm Technology](https://calmtech.com/papers/designing-calm-technology.html)
- [Principle] Locatedness: "We are connected effortlessly to a myriad of familiar details," called the fundamental gift of the periphery. — [Designing Calm Technology](https://calmtech.com/papers/designing-calm-technology.html)
- [Principle] The paper's heading promises "three signs" of calm technology, but the text gives two mechanisms and one outcome: (1) easy movement between centre and periphery under the individual's control; (2) enhanced peripheral reach (more detail in the periphery, e.g., video conveys body language a phone call does not); (3) locatedness as the result. — [Designing Calm Technology](https://calmtech.com/papers/designing-calm-technology.html)
- Example, Dangling String: a string on a motor twitches per network packet; a quiet network causes "only a small twitch every few seconds." It shifts from novelty to background and stays readable at a glance. — [Designing Calm Technology](https://calmtech.com/papers/designing-calm-technology.html)
- Example, inner office windows: hallway windows provide peripheral cues (people passing, a light left on) while keeping the occupant in control; open-plan offices "force too much to the center." — [Designing Calm Technology](https://calmtech.com/papers/designing-calm-technology.html)
- Example, Internet multicast (MBone): continuous connections as a "window of awareness"; a good tool should "offer, but not demand"; "Less is more" when less bandwidth gives more calm. — [Designing Calm Technology](https://calmtech.com/papers/designing-calm-technology.html)
- [Principle] "The Coming Age of Calm Technology" (1996; published in *Beyond Calculation*, 1997) sets calm in three eras: mainframe ("many people share a computer"), PC, and ubiquitous computing (UC), with UC expected to dominate around 2005–2020. When computers are everywhere they must "stay out of the way." — [calmtech.com mirror of the 1996 paper](https://calmtech.com/papers/coming-age-calm-technology.html)
- [Principle] Calm design is called "the most potentially interesting, challenging, and profound change" of the UC era; "Calm technology engages both the center and the periphery of our attention." The aim is to "put us at home, in a familiar place." — [Coming Age of Calm Technology](https://calmtech.com/papers/coming-age-calm-technology.html)
- [Principle] Core reversal: more information can be calming if it lives in the periphery and can be monitored without constant attention. — [Coming Age of Calm Technology](https://calmtech.com/papers/coming-age-calm-technology.html)

### Inferences
- [Inference] "Calm" in the original sense is not "low stimulation" or "no information"; it is about *where* information sits in attention and *who controls* its move to the centre. A puzzle that hides its state is not calm; one whose state is readable at a glance without demanding a look is.
- [Inference] For a game, the active puzzle *is* the centre. Calm applies to everything else: progress, hints, remaining moves, time, audio state, what happens if the player looks away. For the redaction utility, the centre is the image; periphery is export state, file status, undo history.
- [Inference] "Offer, but not demand" translates into a testable rule: no element may require a response to continue unless the player initiated it.

### Gaps
- The originals are essays without empirical data; no measured evidence that their examples produced calm.

---

## 2. Amber Case's Principles of Calm Technology and the Calm Tech Institute

### Takeaway
Case's eight principles (book, O'Reilly, Dec 2015) are the canonical modern restatement. Since May 2024 the Calm Tech Institute runs a "Calm Tech Certified" programme with six published categories (attention, periphery, durability, light, sound, materials) and an "81-point" review whose per-criterion thresholds are not public.

### Cited Findings
- [Principle] The eight principles as stated on calmtech.com:
  1. "Technology should require the smallest possible amount of attention"
  2. "Technology should inform and create calm"
  3. "Technology should make use of the periphery"
  4. "Technology should amplify the best of technology and the best of humanity"
  5. "Technology can communicate, but doesn't need to speak"
  6. "Technology should work even when it fails"
  7. "The right amount of technology is the minimum needed to solve the problem"
  8. "Technology should respect social norms"
  — [calmtech.com](https://calmtech.com/)
- Book: Amber Case, *Calm Technology: Principles and Patterns for Non-Intrusive Design*, O'Reilly, December 2015, about 150 pages, ISBN 9781491925874; covers peripheral attention, context, ambient awareness, calm communication patterns, exercises for improving existing products. — [O'Reilly catalogue](https://www.oreilly.com/library/view/calm-technology/9781491925874/); companion article [O'Reilly: "We are not bad at technology – technology is bad at us"](https://oreilly.com/content/principles-calm-technology-we-are-not-bad-at-technology-technology-is-bad-at-us)
- No evidence found of a second edition. — [O'Reilly catalogue](https://www.oreilly.com/library/view/calm-technology/9781491925874/)
- Calm Tech Institute: describes itself as "a standards body"; launched May 2024; "Calm Tech Certified®" is a registered trademark. — [calmtech.com](https://calmtech.com/); [calmtech.institute](https://www.calmtech.institute/)
- [Principle/standard] Certification categories, phrased as questions: CT1 Attention (does the product require unnecessary attention or alerts?); CT2 Periphery (how does it reduce cognitive load?); CT3 Durability (does it still work without an app?); CT4 Light (warm lights rather than bright blue LEDs?); CT5 Sound (does it have a silent mode?); CT6 Materials (sourcing and build). Review uses an "81-point framework"; no per-category points or pass threshold are published; takes 2–4 weeks; failing products get "a roadmap to certification." A Pre-Certified track exists for unreleased products. — [Calm Tech Institute: certification](https://www.calmtech.institute/calm-tech-certification); [pre-certification](https://www.calmtech.institute/calm-tech-pre-certification)
- The Institute states blue light emission is among the most common failure reasons, and that it prioritises interfaces operable through peripheral awareness and touch alone (as summarised by search over the Institute's pages). — [Calm Tech Institute: certified](https://www.calmtech.institute/calm-tech-certified); [Calm Tech Institute: tips](https://www.calmtech.institute/calm-tech-certified-tips)
- A January 2025 IEEE Spectrum report (via Slashdot) said the full criteria were not yet public. — [Slashdot summary of IEEE report](https://tech.slashdot.org/story/25/01/22/056208/calm-tech-certification-rewards-less-distracting-tech)

### Inferences
- [Inference] The certification targets physical/consumer hardware (LEDs, materials, "works without an app"). Only CT1, CT2, CT4 (as screen colour temperature/brightness), CT5 map directly onto apps; CT3 maps to "works offline / degrades gracefully"; CT6 has no app analogue.
- [Inference] Principle 5 ("communicate, but doesn't need to speak") is directly compatible with wordless games: state via tone, light, haptic, position.
- [Inference] Principle 6 ("work even when it fails") translates to: losing network, permissions, audio route, or iCloud must not block play or editing; the redaction tool must never silently produce an unredacted export on failure (fail closed, visibly).

### Gaps
- The 81 criteria and thresholds are not published; I could not verify any numeric light or sound limits from the Institute.
- No peer-reviewed validation of Case's principles or of the certification as predictive of user calm.

---

## 3. Ambient and peripheral displays: heuristics, taxonomy, glanceability evidence

### Takeaway
The ambient-display literature supplies the most testable criteria: Mankoff et al.'s modified heuristics (expert review), Matthews' five evaluation criteria (appeal, learnability, awareness, effects of breakdowns, distraction) and notification-level scale, Pousman & Stasko's four design dimensions, and Bakker et al.'s framing of peripheral interaction as a continuum. Measured glanceability effects on performance are small; effects on satisfaction are larger.

### Cited Findings
**Mankoff et al., "Heuristic Evaluation of Ambient Displays," CHI 2003 (pp. 169–176, doi 10.1145/642611.642642)**
- Definition used: ambient displays are "abstract and aesthetic peripheral displays portraying non-critical information on the periphery of a user's attention." — [paper PDF (MTU course copy)](https://cs4760.csl.mtu.edu/resources/HE2.pdf)
- [Measured] Evaluators using the modified heuristics found more, and more severe, problems than those using Nielsen's; 3–5 evaluators found 40–60% of known usability issues. — [paper PDF](https://cs4760.csl.mtu.edu/resources/HE2.pdf); [DOI](https://www.doi.org/10.1145/642611.642642)
- [Principle] Final ambient-specific heuristics (paraphrased from Table 1; average relevance from designer survey, 5 = most relevant, in brackets):
  - Useful and relevant information [4.5].
  - "Peripherality" of display: unobtrusive and remains so unless it requires attention; easy to monitor [4.8, highest].
  - Match between design of display and environment: notice the display because the data changed, not because its design clashes [4.6].
  - Sufficient information design: convey "just enough" information [4.4].
  - Consistent and intuitive mapping: minimal cognitive load; load rises when users must remember what states mean [4.7, as "recognition rather than recall"].
  - Easy transition to more in-depth information [4.4].
  - Visibility of state: states noticeable; transitions "easily perceptible" [4.4].
  - Aesthetic and pleasing design (added) — pleasing in the intended setting.
  - Display better than its replacement [4.2].
  — [paper PDF, Table 1](https://cs4760.csl.mtu.edu/resources/HE2.pdf)

**Matthews (Berkeley EECS-2007-56, "Designing and Evaluating Glanceable Peripheral Displays"; and earlier toolkit work)**
- [Principle] Toolkit work identified three key issues for peripheral displays: abstraction of data, selection of notification levels, and transitions between notification levels. — [Berkeley record](https://digicoll.lib.berkeley.edu/record/139977)
- [Principle] Notification levels (Matthews et al.): ignore, change blind, make aware, interrupt, demand attention. — as cited in [Pousman & Stasko 2006](https://faculty.cc.gatech.edu/~stasko/papers/avi06.pdf)
- [Principle] Five evaluation criteria for peripheral displays: appeal, learnability, awareness, effects of breakdowns, distraction. Low-criticality displays "should be aesthetically pleasing, minimally distracting." Notes that experience-sampling methods themselves call attention to the display (evaluation artefact). — [Matthews 2007 dissertation](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2007/EECS-2007-56.pdf)
- [Measured] Two lab experiments on glanceable renditions (set sizes 3 vs 7; n≈49 per study): simpler renditions gave faster reaction times (complexity main effect F(1,46)=30.6, p<.001); peripheral vision alone was used 39% of the time; colored squares were identified peripherally 80% of the time, simple black-and-white pictures 60%, complex cartoons 13%, text 1%. — [Matthews 2007](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2007/EECS-2007-56.pdf)
- [Measured] Low-symbolism colored squares performed similarly to high-symbolism pictures but were rated poorly (20 of 49 preferred high-symbolism pictures vs 6 of 49 colored squares); for larger sets, users liked more detailed renditions because they were easier to tell apart and "not as 'boring'". — [Matthews 2007](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2007/EECS-2007-56.pdf)
- [Measured] The performance benefit of the most glanceable rendition was small (e.g., about 12 seconds less primary-task distraction over a day of 49 emails) but the effect on satisfaction was significant; user interpretation and adoption ratings correlated strongly with glanceability, so ratings alone may predict it. — [Matthews 2007](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2007/EECS-2007-56.pdf)

**Pousman & Stasko, "A taxonomy of ambient information systems: four patterns of design," AVI 2006 (pp. 67–74)**
- [Principle] Four design dimensions: Information Capacity (number of discrete information sources), Notification Level ("the degree to which system alerts are meant to interrupt a user"), Representational Fidelity (how data is encoded into patterns, pictures, words, sounds; direct to abstract), Aesthetic Emphasis. They adopt Matthews' notification scale but replace "ignore" with "user poll." — [Pousman & Stasko 2006](https://faculty.cc.gatech.edu/~stasko/papers/avi06.pdf)
- [Principle] Four patterns: Symbolic Sculptural Display (very few pieces of information, often one; abstract; highly aesthetic; e.g., Ambient Orb, Dangling String), Multiple-Information Consolidators, Information Monitor Display, High Throughput Textual Display. — [Pousman & Stasko 2006](https://faculty.cc.gatech.edu/~stasko/papers/avi06.pdf)

**Bakker, van den Hoven & Eggen, "Peripheral Interaction: Characteristics and Considerations," Personal and Ubiquitous Computing 19 (2015) 239–254**
- [Principle] Extends calm technology from peripheral *perception* to peripheral *physical interaction*, derived from case studies. — [TU/e record](https://research.tue.nl/en/publications/peripheral-interaction-characteristics-and-considerations/); [DOI](https://doi.org/10.1007/s00779-014-0775-2)
- [Principle] Bakker & Niemantsverdriet (2016) argue calm/peripheral interaction is part of a continuum with focused and implicit interaction, not an alternative. — [IJDesign](https://ijdesign.org/index.php/IJDesign/article/download/2341/734)

### Inferences
- [Inference] For tiny apps, "information capacity" should be near 1–3 peripheral sources (Symbolic Sculptural pattern): e.g., one progress cue, one hint-availability cue.
- [Inference] Mankoff heuristics are a usable *expert* gate for a cold-start test: 3–5 reviewers, each heuristic rated pass/fail with severity.
- [Inference] Matthews' finding that preference diverges from speed means calm assessment must include ratings, not only task time.
- [Inference] Peripheral state changes should be "change blind" or "make aware" level by default; "interrupt" only for player-initiated outcomes (puzzle solved); "demand attention" never.

### Gaps
- Bakker et al. 2015 full list of considerations not retrieved (repository link 404); only abstract-level claims cited.
- No ambient-display study with children aged 10+ found.
- Mankoff's full 12-item list includes retained Nielsen items not fully extracted here.

---

## 4. Slow technology (Hallnäs & Redström 2001)

### Takeaway
Slow technology inverts usability's efficiency goal: design for reflection and "time presence," with technology that takes time to learn, understand, apply, see, and grasp consequences of. It is a design philosophy, not an evidence base.

### Cited Findings
- [Principle] Hallnäs & Redström, "Slow Technology – Designing for Reflection," *Personal and Ubiquitous Computing* 5(3):201–212, 2001; a design agenda for reflection and moments of mental rest rather than efficiency; instances discussed: soniture and informative art. — [DOI](https://doi.org/10.1007/PL00000019); [bibsonomy abstract](https://bibsonomy.org/bibtex/2206f11fabc33f365197f131732013661/yish)
- [Principle] Technology can be slow because it takes time to: "i) learn how it works, ii) understand why it works the way it works, iii) apply it, iv) see what it is, v) find out the consequences of using it." The fast/slow distinction is "metaphorical" and concerns "time presence," not perceived time; partly inspired by turning around Weiser and Brown's calm technology. — quoted in [Hallnäs, "On the philosophy of slow technology"](https://acta.sapientia.ro/content/docs/on-the-philosophy-of-slow-technology.pdf)

### Inferences
- [Inference] Slow technology fits the two illustrated story games directly (dwelling, reflection), and the puzzle games' "aha" moments. It conflicts with time pressure, streaks, and timers.
- [Inference] Slow ≠ sluggish: the redaction utility must be fast in response (feedback), while "slow" applies to absence of pressure, not latency.

### Gaps
- No measured outcomes; slow technology is a design stance with critical/art-led examples.

---

## 5. Humane technology, attention extraction, and dark patterns

### Takeaway
The Center for Humane Technology (CHT) offers seven high-level principles (not testable rules). Dark-pattern taxonomies (Gray et al. 2018; Mathur et al. 2019) give concrete prohibited patterns; Mathur et al. measured prevalence at scale. Experimental evidence shows notifications alone cost attention, and removing or batching them improves self-reported attention and stress, with trade-offs (anxiety, FOMO, felt disconnection).

### Cited Findings
**Principles**
- [Principle] CHT's seven "Principles of Humane Technology": approach tech through a complex-systems lens; sustain individual and collective systems; "Design for Genuine Thriving, Not Convenient Imposters" (engagement is a false signal); tech is never neutral, use values-based metrics; match power with responsibility; "Respect Human Psychology, Don't Exploit It"; unlock shared understanding. — [CHT: Humane product design](https://www.humanetech.com/humane-product-design)

**Dark-pattern taxonomies**
- [Principle/qualitative] Gray, Kou, Battles, Hoggatt & Toombs, "The Dark (Patterns) Side of UX Design," CHI 2018: from 118 practitioner-identified examples, five strategies: nagging ("a minor redirection of expected functionality that may persist over one or more interactions"), obstruction, sneaking, interface interference, forced action. — [NSF PAR copy](https://par.nsf.gov/servlets/purl/10057203); [deceptive.design summary](https://deceptive.design/articles/the-dark-patterns-side-of-ux-design)
- [Measured] Mathur et al., "Dark Patterns at Scale," CSCW 2019: crawl of ~53K product pages on ~11K shopping sites found 1,818 dark-pattern instances (15 types, 7 categories) on 1,254 sites (~11.1%); 183 sites deceptive; 22 third parties sell dark patterns as turnkey services. — [arXiv 1907.07032](https://arxiv.org/abs/1907.07032v2); [project page](https://webtransparency.cs.princeton.edu/dark-patterns)

**Evidence on notifications and attention**
- [Measured] Stothart, Mitchum & Yehnert 2015 (J Exp Psych: HPP 41(4):893–897), n=166: receiving a call or text notification *without responding* increased errors on an attention task, comparable in size to active phone use; mechanism proposed: task-irrelevant thought (mind-wandering). — [APA supplement](https://supp.apa.org/psycarticles/supplemental/xhp0000100/xhp0000100_supp.html); [ScienceDaily](https://www.sciencedaily.com/releases/2015/07/150709133044.htm)
- [Measured] Kushlev, Proulx & Dunn, CHI 2016, n=221, within-subjects week with alerts on vs off (order randomised): significantly higher self-reported inattention and hyperactivity with alerts on; inattention predicted lower productivity and well-being. Nonclinical; self-report. — [CHI 2016 PDF](https://www.interruptions.net/literature/Kushlev-CHI16.pdf); [UVA news](https://news.virginia.edu/node/213646)
- [Measured] Fitz et al. 2019, *Computers in Human Behavior* 101:84–94, field RCT n=237: batching notifications three times a day reduced stress (with more FOMO); hourly batching had few benefits. — [Duke Scholars](https://scholars.duke.edu/publication/1402953); [author PDF](https://static1.squarespace.com/static/57a40c19414fb54f51f8095f/t/614a55faa7b89e25f4e48ad1/1632261627146/2019+Fitz+Batching.pdf)
- [Measured] Pielot & Rello, MobileHCI 2017, n=30, 24 h with all notification alerts off: felt less distracted and more productive, but some felt anxious about responsiveness and less connected; one third planned to manage notifications more consciously. — [arXiv 1612.02314](https://arxiv.org/abs/1612.02314v3)
- [Measured] Gloria Mark's interruption research: interrupted work was resumed the same day 81.9% of the time, after an average of 23 min 15 s (large variance, SD ≈ 55 min per a secondary analysis); a lab study found interrupted participants reported more stress, frustration, effort, time pressure and workload, without more errors. The popular "23 minutes to refocus" overstates what was measured. — [Gallup interview](https://news.gallup.com/businessjournal/23146/too-many-interruptions-work.aspx); [Fast Company](https://www.fastcompany.com/944128/worker-interrupted-cost-task-switching)

**Children: autoplay and stopping**
- [Measured, qualitative] Hiniker et al., CHI 2016 diary study (families with children 1–5): parents identified autoplay and suggested videos as drivers of conflict; natural stopping points and routines eased transitions; two-minute warnings made transitions worse. — [UW News 2016](https://www.washington.edu/news/2016/05/05/two-minute-warnings-make-kids-screen-time-tantrums-worse/); [CHILL lab](https://depts.washington.edu/chilllab/?p=178)
- [Measured] Hiniker et al., CHI 2018 "Coco's Videos": autoplay frustrated parents and gave children fewer chances to decide to stop; apps with natural stopping points and transition support make self-regulation easier. — [paper PDF](https://faculty.washington.edu/alexisr/CocosVideos.pdf); [UW News 2018](https://washington.edu/news/2018/05/01/apps-for-children-should-emphasize-parent-and-child-choice-researchers-say)

### Inferences
- [Inference] The children's evidence is for ages 1–5 and video; extrapolation to 10+ puzzle/story games is plausible (natural endpoints aid stopping) but unmeasured.
- [Inference] Each Gray strategy maps to a prohibited behaviour: nagging (rate-me prompts, re-asking for notification permission), obstruction (hard-to-find quit/settings), sneaking (hidden data collection), interface interference (visually privileged "continue" over "stop"), forced action (required account).
- [Inference] Because a notification costs attention even when ignored (Stothart), the safest baseline for these apps is zero push notifications.

### Gaps
- No direct studies found of dark patterns specifically in children's premium (no-IAP) puzzle games.
- The Mark 2008 lab paper itself was not opened; claims rest on Gallup/Fast Company summaries.

---

## 6. Concrete UI implications with evidence

### Takeaway
Platform standards give hard numbers for motion (5 s auto-motion limit, user-disableable interaction motion, flash limits) and notification urgency semantics; evidence supports notification restraint. Evidence on colour/brightness "calm," sound and idle states for apps is thin; those rules rest on principle and inference.

### Cited Findings
**Notifications and badges**
- [Guideline] Apple HIG interruption levels: Passive ("information people can view at their leisure"), Active (default), Time Sensitive (only for events happening now or within an hour; breaks through Focus), Critical (health/safety, entitlement required). "Build trust by accurately representing the urgency of each notification." Permission is required before any notification. Marketing notifications need explicit opt-in, must never be Time Sensitive or break through Focus, and require an in-app setting. — [Apple HIG: Managing notifications](https://developer.apple.com/design/human-interface-guidelines/managing-notifications)
- Evidence for restraint: Stothart 2015; Kushlev 2016; Fitz 2019; Pielot & Rello 2017 (section 5).

**Motion and vestibular safety**
- [Guideline] Apple HIG Motion: "Add motion purposefully"; gratuitous animation "can distract people and may make them feel disconnected or physically uncomfortable"; don't rely on motion as the only way to convey important information (supplement with haptics/audio); "Aim for brevity and precision in feedback animations"; avoid motion on frequent UI interactions; "Let people cancel motion"; for games, let people customise the visual experience; visionOS: avoid sustained oscillation around 0.2 Hz. — [Apple HIG: Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- [Guideline] Reduce Motion is exposed in SwiftUI as `accessibilityReduceMotion` and in UIKit as `UIAccessibility.isReduceMotionEnabled`. — [Apple: accessibilityReduceMotion](https://developer.apple.com/documentation/swiftui/environmentvalues/accessibilityreducemotion) (not re-fetched)
- [Guideline] WCAG 2.3.3 Animation from Interactions (AAA): interaction-triggered motion animation can be disabled unless essential; intent: non-essential motion (e.g., parallax) can cause vestibular reactions (dizziness, nausea, headaches); example technique honours `prefers-reduced-motion`. — [W3C Understanding 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- [Guideline] WCAG 2.2.2 Pause, Stop, Hide (A): auto-starting moving/blinking/scrolling content lasting more than five seconds, shown alongside other content, must be pausable/stoppable/hideable unless essential; no five-second exemption for auto-updating content; "Certain groups, particularly those with attention deficit disorders, find blinking content distracting." — [W3C Understanding 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- [Guideline] WCAG 2.3.1 Three Flashes or Below Threshold (A): nothing flashes more than three times in any one-second period unless below general and red flash thresholds. — [W3C Understanding 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) (not re-fetched)

**Colour, brightness, contrast**
- [Standard/principle] Calm Tech Institute CT4 favours warm light over bright blue LEDs; blue light is a common certification failure. — [Calm Tech Institute: certification](https://www.calmtech.institute/calm-tech-certification)
- [Guideline] WCAG 1.4.3 Contrast (Minimum, AA): 4.5:1 for normal text, 3:1 for large text; WCAG 1.4.11 Non-text Contrast (AA): 3:1 for UI components and meaningful graphics. — [W3C 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html); [W3C 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (not re-fetched)
- [Measured] Colour can support peripheral identification when large and near focus, despite poor colour acuity in peripheral vision. — [Matthews 2007](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2007/EECS-2007-56.pdf)

**Sound and silence**
- [Standard/principle] Calm Tech Institute CT5: product should have a silent mode. — [Calm Tech Institute: certification](https://www.calmtech.institute/calm-tech-certification)
- [Principle] Case principle 5: "Technology can communicate, but doesn't need to speak." — [calmtech.com](https://calmtech.com/)
- [Guideline] Apple's `AVAudioSession.Category.ambient` is silenced by the Ring/Silent switch and mixes with other audio; `soloAmbient` (default) also respects the switch but interrupts other audio. — [Apple: AVAudioSession.Category](https://developer.apple.com/documentation/avfaudio/avaudiosession/category) (not re-fetched)
- [Guideline] Apple HIG: don't use motion as the sole carrier of meaning; pair with haptics and audio — i.e., redundancy across channels. — [Apple HIG: Motion](https://developer.apple.com/design/human-interface-guidelines/motion)

**Peripheral state, glanceable cues**
- [Principle] Visibility of state, consistent intuitive mapping, "just enough" information (Mankoff heuristics); Weiser's Dangling String's ambient pulse. — [Mankoff 2003](https://cs4760.csl.mtu.edu/resources/HE2.pdf); [Designing Calm Technology](https://calmtech.com/papers/designing-calm-technology.html)
- [Measured] Simple renditions are most identifiable peripherally (squares 80%, simple pictures 60%, cartoons 13%, text 1%). — [Matthews 2007](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2007/EECS-2007-56.pdf)

**Idle states and session endings**
- [Guideline] WCAG 2.2.2 applies to any auto-starting animation in an idle screen longer than 5 s. — [W3C 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- [Measured] Natural stopping points support children's self-regulation; autoplay undermines it; countdown warnings worsened transitions in young children. — [UW News 2016](https://www.washington.edu/news/2016/05/05/two-minute-warnings-make-kids-screen-time-tantrums-worse/); [Coco's Videos](https://faculty.washington.edu/alexisr/CocosVideos.pdf)

### Inferences (candidate testable rules; for adoption review, not yet design)
- [Inference] N1: No push or local notifications; no app-icon badge. Rationale: notification cost even when ignored; apps have no time-critical information.
- [Inference] N2: No system permission prompt on first launch; ask only when the user invokes the feature that needs it.
- [Inference] M1: With Reduce Motion on, no translation/scale/parallax/camera movement beyond crossfade; verify by toggling the setting.
- [Inference] M2: No auto-starting animation runs longer than 5 s without user action (idle screens settle to still or near-still).
- [Inference] M3: No flashing >3 per second anywhere; no sustained oscillation near 0.2 Hz for full-screen layers (extrapolated from visionOS guidance).
- [Inference] M4: Every animation that blocks input is interruptible; feedback animations ≤ roughly 300 ms (my threshold choice, not from a source).
- [Inference] C1: All text/UI meets WCAG 1.4.3/1.4.11 contrast; no meaning carried by colour alone (Matthews: colour works, but redundancy is safer for colour-vision deficiency).
- [Inference] S1: Audio uses the `ambient` category (respects silent switch, mixes with user's music); sound is never required to play; in-app mute persists.
- [Inference] P1: At most 1–3 peripheral state cues per screen; every state change perceptible without reading text.
- [Inference] I1: Left alone, the app does nothing that demands attention: no prompts, no sound escalation, no timers counting; the screen may auto-lock normally (don't disable the idle timer except during active animation playback the user started).
- [Inference] E1: Each level/chapter ends at a natural stopping point with a still, quiet frame; no autoplay into the next level; no "one more" countdown; no streaks, daily rewards or timers.
- [Inference] E2 (utility): after export, the tool returns to a calm completed state; no upsell, no rating prompt chained to completion.

### Gaps
- No peer-reviewed evidence found that specific colour temperatures or brightness levels in a game UI increase self-reported calm; blue-light claims (sleep/circadian) were not researched here.
- Apple HIG badge guidance was not found on the notifications page; badges are covered elsewhere (not retrieved).
- No evidence retrieved on haptics and calm; no evidence on optimal idle-state behaviour for games.

---

## 7. How "calm" has been measured; instruments for a small cold-start test

### Takeaway
There is no validated "calm technology" scale. Researchers measure proxies: self-reported affect (pictorial SAM suits wordless, child-inclusive tests), workload/stress self-report (NASA-TLX), symptom self-report (ADHD symptom scales in Kushlev), primary-task errors/reaction time under interruption (Stothart; Matthews), resumption time (Mark), and expert heuristic review (Mankoff). Physiological measures were not substantiated in this pass.

### Cited Findings
- [Measured instrument] Self-Assessment Manikin (SAM), Bradley & Lang 1994: non-verbal pictorial measure of pleasure, arousal and dominance; rows of figures (commonly 5-point; 9-point variants exist); high agreement with semantic differential for pleasure and arousal. — [PubMed 7962581](https://pubmed.ncbi.nlm.nih.gov/7962581/)
- [Measured] SAM is widely used with children; FANchild normed 908 children aged 7–13 with SAM and found age differences (younger children rate higher valence and arousal). Young children's self-assessment capacity is limited. — [PMC review](https://pmc.ncbi.nlm.nih.gov/articles/PMC6143991); [FANchild, Behavior Research Methods](https://link.springer.com/article/10.3758/s13428-016-0831-0)
- [Measured instrument] Children's Scales of Pleasure and Arousal: alternative pictorial instrument for children. — [J Nonverbal Behavior](https://link.springer.com/article/10.1007/s10919-016-0228-x)
- [Measured] Self-report stress, frustration, effort, time pressure, workload were the sensitive outcomes for interruption in Mark's lab work (errors were not). — [Fast Company summary](https://www.fastcompany.com/944128/worker-interrupted-cost-task-switching)
- [Instrument] NASA-TLX: six-subscale workload rating (mental, physical, temporal demand, performance, effort, frustration). — [NASA TLX](https://humansystems.arc.nasa.gov/groups/tlx/) (not re-fetched)
- [Measured method] Primary-task error rate when a notification arrives (Stothart); self-reported inattention/hyperactivity across alert-on/off weeks (Kushlev); stress and FOMO in RCT (Fitz). — sources in section 5.
- [Measured method] Glanceability: reaction time, primary-task distraction, peripheral-only identification rate, and user interpretation/adoption ratings (ratings correlated strongly with glanceability). Experience sampling itself draws attention to the display. — [Matthews 2007](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2007/EECS-2007-56.pdf)
- [Measured method] Expert heuristic review: 3–5 evaluators with ambient heuristics found 40–60% of known issues. — [Mankoff 2003](https://cs4760.csl.mtu.edu/resources/HE2.pdf)

### Inferences
- [Inference] For a small cold-start test (no prior users, few participants), the most practical combination is: (1) Mankoff-style heuristic review by 3–5 reviewers against the baseline rules; (2) SAM before and after a fixed session (wordless, suits ages 10+ and the no-text design); (3) a binary "stopped on own at a natural endpoint vs prompted" observation; (4) a peripheral-glance check (can the player report state after a 1–2 s look?); (5) automated checks for Reduce Motion, 5 s idle motion, flash rate, contrast, notification/badge absence.
- [Inference] SAM arousal decreasing or staying flat while valence stays positive would be a reasonable operational definition of "calm" for these apps; it is not validated as such.
- [Inference] Because experience sampling interrupts, measure at session boundaries, not mid-play.

### Gaps
- No validated "calm technology" questionnaire found.
- Physiological measures (heart-rate variability, electrodermal activity) are common in affect research but I found and verified no source in this pass; not recommended for a small cold-start test without further research.
- No study validating SAM for app-induced calm specifically.
