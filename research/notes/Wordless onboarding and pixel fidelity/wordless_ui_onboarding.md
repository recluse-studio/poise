# Wordless UI and onboarding for small touch and desktop apps (evidence notes)

Scope: how an app with no visible words makes its first action obvious, teaches controls, signals state and recovers from errors; emphasis on children around 10 and first-time adults. Target apps: a Mac image-redaction utility (open picture, draw black boxes, save clean copy) and four games with a bottom bar of icons. Research only; no design recommendations beyond inferences marked as such.

Evidence labels used below: **[Measured]** = controlled study or quantitative data; **[Guidance]** = platform or expert guidance without reported data; **[Practice]** = practitioner or developer report; **[Inference]** = my reasoning from cited sources.

Collected 2026-12-02. 17 tool calls; several primary papers were reachable only through abstracts or secondary summaries, which is stated where it applies.

## Onboarding patterns and their measured effect

### Takeaway
The best measured result says that a deck-of-cards tutorial adds nothing for simple apps: it does not improve task success or speed, and it makes tasks *feel* harder. Apple, NN/g and Roblox all prefer teaching through the first real action, plus context-specific, just-in-time hints, over an up-front walkthrough.

### Cited Findings
- **[Measured]** NN/g ran a remote, unmoderated between-subjects test. It had 70 participants (35 per group) and used four iOS apps: Movesum, Brainsparker, LaunchCenter Pro and Sketch.Book. One group always viewed the deck-of-cards tutorial and the other always skipped it. Task success was 91% for tutorial viewers and 94% for skippers (p = 0.443, not significant). Single Ease Question ratings were worse for tutorial viewers, 4.92 vs 5.49 on a 1–7 scale (p = 0.047). Geometric mean task time was 93.49 s vs 85.17 s (not significant), and that figure excludes the time spent reading the tutorial. — [NN/g, Mobile tutorials](https://www.nngroup.com/articles/mobile-tutorials/)
- **[Practice/opinion]** NN/g says it saw a similar effect with coach marks and instructional overlays: tutorials can make simple or "intuitive" apps seem more complicated. No separate data on overlays was reported. NN/g recommends investing in usability instead of tutorials for simple apps, and prefers contextual help where some teaching is needed. — [NN/g, Mobile tutorials](https://www.nngroup.com/articles/mobile-tutorials/)
- **[Guidance]** NN/g's broader position is to avoid app onboarding whenever possible. It says onboarding is justified in only a few cases, such as when user information is needed to start. It attributes tutorial skipping to the "paradox of the active user", who wants to start right away. — [NN/g, Mobile app onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/); [NN/g video, Onboarding: skip it when possible](https://www.nngroup.com/videos/onboarding-skip-it-when-possible/); [NN/g, Onboarding tutorial examples](https://www.nngroup.com/articles/onboarding-tutorials/)
- **[Guidance]** Apple HIG, Onboarding (last changed 10 June 2024):
  - "Ideally, people can understand your app or game simply by experiencing it, but if onboarding is necessary, design a flow that's fast, fun, and optional."
  - "Teach through interactivity": people retain information better when they perform the task. Provide an experience where people can "safely test an action, discover a feature, or try out a game mechanic."
  - Prefer "a collection of context-specific tips instead of a single onboarding flow". A context-specific tip lets people concentrate on a single action before new information arrives, and tips should appear near the area of the interface they refer to. TipKit is the developer API for this.
  - If onboarding is required, keep it brief and do not require people to memorize much. "If you try to teach too much, people can feel overwhelmed and may be less likely to remember."
  - Make any tutorial optional. Do not re-present it after a skip, and keep it findable in help or settings.
  - Postpone nonessential setup and provide reasonable defaults.
  - [Apple HIG, Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding)
- **[Guidance]** Apple's separate "Onboarding for Games" guidance says to give players an active role during onboarding and let them reach self-directed play as soon as possible. Only search-result summaries were reviewed; the page itself was not fetched. — [Apple, Onboarding for Games](https://developer.apple.com/app-store/onboarding-for-games/)
- **[Guidance/Practice]** Roblox's creator documentation names three families of technique:
  1. Wordless visual cues: arrows, particle effects, glowing trails, a spotlight that dims the rest of the screen (for example, a pink outline plus an arrow on the backpack button), bouncing arrows on UI buttons, persistent hints such as footprints, and directional trails. Roblox says these suit "younger players who are still learning to read".
  2. Contextual just-in-time tutorials triggered by natural play. Roblox claims they give better retention, faster access to fun and lower first-session cognitive load, but presents no data.
  3. Timed idle or struggle hints, shown once per task and only to players who need them.
  - [Roblox, Onboarding techniques](https://create.roblox.com/docs/en-us/production/game-design/onboarding-techniques)
- **[Practice]** Shopify's partner blog says users want to start the moment they launch the app but are made to scan "seven or eight screens". It advises a skip option and a minimal card count. This source is secondary. — [Shopify partners, Mobile app onboarding](https://www.shopify.com/partners/blog/mobile-app-onboarding)

### Inferences
- **[Inference]** Combined, the measured NN/g result and the Apple and Roblox guidance point the same way for microapps. The first screen should be the working surface, and the first real action should double as the lesson. Any hint should appear only at the point of need, near the control it concerns, and once.
- **[Inference]** The redaction utility's empty state ("no picture yet") is the single place where an up-front cue is justified. A visible drop target or open affordance is the whole first lesson.

### Gaps
- I found no published A/B result that compares coach-mark overlays, just-in-time tips and pure learning-by-doing on *retention or completion* in small apps. The NN/g overlay remark is observational.
- I found no Google Material page with measured onboarding data in this pass; Material's guidance was not fetched.
- NN/g reports no figure for how many users skip tutorials.

## Icon comprehension

### Takeaway
Icon-only controls are measurably worse for learning than labelled ones. Only a few icons are close to universal: home, print, magnifier for search, and media controls. Early learning depends most on how closely the picture matches its function (semantic distance). Later use depends on familiarity. Every new icon therefore has a learning cost that must be paid by demonstration or by direct feedback when words are absent.

### Cited Findings
- **[Measured]** Wiedenbeck (1999), *Behaviour & Information Technology*, "The use of icons and labels in an end user application program: an empirical study of learning and retention". Per secondary summaries, 60 undergraduates with little computer experience used an email program whose buttons had icons only, labels only, or both. Labels and icon-plus-label performed about equally and both beat icons alone, and icon-plus-label was rated easiest to use. The full text was not retrieved, so these figures should be checked against the original. — [Scilit record](https://scilit.com/publications/69a8ee4f1d6cf726a650945daf8a929a); [UBC reading-group summary PDF](https://cs.ubc.ca/wiki/core/pub/Imager/InteractionDesignReadingGroupCHI2008PaperSubmissionPage/IconUsability_Aug28IDRG.pdf); [AHFE 2023 paper citing it](https://openaccess-api.cms-conferences.org/articles/download/978-1-958651-90-2_44)
- **[Measured, secondary]** A UserTesting study reports that people predicted correctly what a tap would do 88% of the time with labelled icons and 60% with unlabelled icons. Methodology was not reviewed. — [UserTesting blog](https://www.usertesting.com/blog/user-friendly-ui-icons/)
- **[Measured]** McDougall & Isherwood (2009): semantic distance, meaning how closely the graphic relates to its function, was the strongest predictor of identification early in learning and accounted for up to 55% of variance in early trials. Familiarity with the function mattered more in later trials, and concreteness mattered less than often assumed. — [Behavior Research Methods 41(2), 2009](https://link.springer.com/content/pdf/10.3758/BRM.41.2.325.pdf)
- **[Measured norms]** McDougall, Curry & de Bruijn (1999) rated 239 symbols on concreteness, complexity, meaningfulness, familiarity and semantic distance. They report that experience with a symbol reduces the effects of concreteness on comprehension. — [Bournemouth eprint PDF](https://eprints.bournemouth.ac.uk/10165/1/Measuring_symbol_and_icon_characteristics_mcdougall__curry_%26_debruijn_1999.pdf)
- **[Guidance + observation]** NN/g, Icon usability:
  - Only a few icons enjoy mostly universal recognition (home, print, magnifying glass for search). The hamburger is "striving" toward universality, and heart and star are inconsistent between sites.
  - Labels should be visible at all times; NN/g calls them "particularly critical" for navigation icons. Do not rely on hover, which costs extra interaction and fails on touch.
  - Its "5-second rule": if it takes more than five seconds to think of an icon for a concept, the icon is unlikely to communicate it.
  - In one study "not a single test participant clicked" a clock icon used for history.
  - Test recognizability out of context first, then in context, and re-test memorability with the same users a couple of weeks later.
  - [NN/g, Icon usability](https://www.nngroup.com/articles/icon-usability/); [NN/g, How to test icons](https://www.nngroup.com/articles/how-to-test-digital-icons/); [NN/g video, Yes, icons need text labels](https://www.nngroup.com/videos/icon-text-labels/)
- **[Guidance]** NN/g's classification article says resemblance icons, which picture the object, usually have the highest usability, though they can cause problems for international users. — [NN/g, Classifying icons](https://www.nngroup.com/articles/classifying-icons/)
- **[Observation, children]** In NN/g's child studies, children as young as 3 easily recognized video player controls (play, pause, volume, full screen) and used the device Home button. — [NN/g, Children's websites usability issues](https://www.nngroup.com/articles/childrens-websites-usability-issues/)

### Inferences
- **[Inference]** For a bottom bar with no text, the safest icons are those mapped to conventions children already know from media players and system UI, such as play, pause, restart or undo arrows, and home. Each bespoke game-verb icon should be treated as a new term that must be taught by one immediate, visible consequence on first press.
- **[Inference]** Because semantic distance dominates early learning, icons that depict the *result on the object* will be learned faster than abstract symbols. For example, the redaction tool's icon could be a black bar over a picture.
- **[Inference]** Wiedenbeck's result means icon-only is a deliberate cost accepted for the wordless constraint. The cost is offset by direct manipulation, undo and immediate feedback, not by the icon itself.

### Gaps
- I found no study that gives a maximum number of icons users can learn in a bar. NN/g states no limit. A ceiling such as "4–5" would be opinion unless a source is found.
- I found no McDougall-line study with children around 10. Child icon-comprehension data found in this pass are mostly for preschoolers. "Hidden Symbols" (University of Washington) tested 34 preschool children in an RCT on symbol interpretation in tablet apps, but its icon findings were not retrieved. — [Hidden Symbols PDF](https://faculty.washington.edu/alexisr/HiddenSymbols.pdf)

## Signifiers, motion cues and hint timing

### Takeaway
Motion captures attention reliably, especially sliding and peripheral motion, but it also distracts. NN/g and Apple both advise restraint. No published standard idle threshold was found. The best concrete data point is a Roblox example in which most players acted within 10 seconds, and a highlight was shown at 11 seconds to those who had not. Roblox recommends A/B testing 5 s against 10 s.

### Cited Findings
- **[Guidance/Practice]** Roblox, Onboarding techniques:
  - Timed hints appear after a predetermined delay. Struggling players are identified by how long they take to follow instructions or finish a task, and hints are shown once per task, only to those who need them.
  - Example: in *Plant*, most players press the seed button within 10 seconds, and the remaining players get a highlight at 11 seconds.
  - Example experiment: an A/B test of a 5-second against a 10-second hint delay.
  - Persistent visual hints stay until the step is complete.
  - [Roblox, Onboarding techniques](https://create.roblox.com/docs/en-us/production/game-design/onboarding-techniques)
- **[Practice]** Developer forums describe the common implementation: an idle timer that any input resets, and a hint suppressed if the user acts first. One puzzle-game write-up surfaces a hint only after 5 failures. A pulse is used as a lighter prompt before a full hint. None of these reports measured data. — [Adobe eLearning, Hint with delay](https://elearning.adobe.com/2019/04/hint-with-delay/); [Contra, gentle guidance for frustrated players](https://contra.com/p/LXFPlXsr-okay-designing-gentle-guidance-for-frustrated-players)
- **[Guidance]** NN/g's video on distracting animations says moving elements are a powerful attention tool but draw attention away from the main goal. Match an animation's intensity to its context, and weigh its goal, frequency and mechanics. — [NN/g, Distracting animations (video)](https://www.nngroup.com/videos/distracting-animations/)
- **[Guidance]** NN/g's animation-usability article asks first what the user is attending to. No animation is least distracting. Per a secondary summary, elements that shift position attract attention faster than slow fades. — [NN/g, Animation usability](https://www.nngroup.com/articles/animation-usability/)
- **[Guidance]** Apple HIG advises avoiding motion at the edges of a person's field of view as much as possible. — [Apple HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- **[Observation, children]** Children expect characters and pictures to respond to taps, with sound and animation. Two 8-year-olds spent several minutes trying to make a page play sound and animate. Children under 6 failed to notice subtle feedback in Panda Restaurant 3. — [NN/g, Children's websites usability issues](https://www.nngroup.com/articles/childrens-websites-usability-issues/); [NN/g, Kids' cognition](https://www.nngroup.com/articles/kids-cognition/)

### Inferences
- **[Inference]** An escalating ladder fits the evidence: a static signifier at first, a gentle pulse or glow on the single next control after a short idle, then a demonstration such as a ghost hand or a dimmed-background spotlight if the user is still idle or repeatedly fails. Each step should stop as soon as the user acts and should not repeat once learned. The 10 s/11 s Roblox data point is a reasonable starting value to tune by testing, not a standard.
- **[Inference]** A perpetual pulse on a bottom-bar icon falls under NN/g's distraction warning. Motion should be tied to "this is the next thing to do", not used as decoration.
- **[Inference]** Children around 10 will tap the picture itself, so the play surface must respond to taps even when the tap is not the right action, for example with a small bounce or sound. Silence reads as broken.

### Gaps
- I found no peer-reviewed study that measures optimal idle-hint delay or compares a ghost-hand demonstration with an arrow or pulse in apps. Annoyance from repeated motion cues is supported only by guidance, not by measured data found here.

## Direct manipulation

### Takeaway
Shneiderman's three principles can largely replace written instructions. They are continuous visibility of objects and actions, physical actions instead of syntax, and rapid, incremental, reversible actions with immediately visible effects. Learning then happens through safe, observable trial and error.

### Cited Findings
- **[Principle, foundational]** Shneiderman (1982/1983, *IEEE Computer*):
  1. Continuous representation of the objects and actions of interest, with meaningful visual metaphors.
  2. Physical actions or presses of labelled buttons instead of complex syntax.
  3. Rapid, incremental, reversible actions whose effects on the objects of interest are visible immediately.
  - [Shneiderman 1983 PDF (Cambridge mirror)](https://www.cl.cam.ac.uk/~pr10/iui/shneiderman83.pdf); [Shneiderman 1997 PDF](https://www.cs.umd.edu/~ben/papers/Shneiderman1997Direct.pdf)
- **[Guidance]** NN/g notes the cost of continuous representation: users can act only on the small number of objects visible at once. — [NN/g, Direct manipulation](https://www.nngroup.com/articles/direct-manipulation/)
- **[Theory]** Hutchins, Hollan & Norman analyse why direct manipulation feels direct: it shrinks the "gulfs" of execution and evaluation. Only the reading list was found; the full text was not fetched. — [Hutchins et al. PDF](https://vis.csail.mit.edu/classes/6.859/readings/pdfs/Hutchins-DirectManipulationInterfaces.pdf)

### Inferences
- **[Inference]** For the redaction utility: the picture is the object, dragging a box is the physical action, the black box appears as the finger or cursor moves, and undo or removing a box makes each action reversible. A visible after-state, such as a clean exported copy shown next to or in place of the original, signals the result without words.
- **[Inference]** Reversibility is the wordless substitute for error messages. If every action can be undone visibly, "error recovery" becomes "try again".

### Gaps
- I found no quantitative study in this pass that compares direct-manipulation learnability with instruction-led learnability for children.

## Children's interaction design (around age 10)

### Takeaway
Children explore by "mine-sweeping", trying many options. They skip long instructions, expect everything to respond, tolerate glitches, and try quick fixes (back, restart). They give up by leaving for something else when quick fixes fail, and they cannot diagnose error messages. Ages 9–12 are the most capable group and dislike being treated as younger.

### Cited Findings
- **[Measured/observational]** NN/g ran three child studies: 2001 (27 sites, 55 children aged 6–11, about a third in Israel), 2010 (29 sites, 35 children aged 3–12, U.S.) and 2018 (39 sites and 36 apps, 35 children aged 3–12, about half in Beijing). Findings:
  - Children like to try many options by "mine-sweeping" the screen, whereas adults stick to the main path.
  - Children skipped long instruction paragraphs, for example on U.S. Mint Kids and Roblox. Older children scan rather than read, and the youngest do not read.
  - Children were less bothered than adults when something failed. They shrugged it off as a bug and picked something else.
  - Children gained quick fixes with experience (refresh, close and reopen, Back) but were poor troubleshooters and struggled to interpret error messages. If quick fixes failed, they closed the tab or app or pressed Home.
  - Children reacted negatively to content one school grade off; a 6-year-old called a site "for babies".
  - Older children use Back, search, some scrolling and standard gestures comfortably.
  - NN/g recommends separate design targets for ages 3–5, 6–8 and 9–12.
  - [NN/g, Children's websites usability issues](https://www.nngroup.com/articles/childrens-websites-usability-issues/)
- **[Guidance]** NN/g, Kids' cognition: design for the child's cognitive-development stage, and refer to children's existing knowledge to reduce the effort of understanding an app. — [NN/g, Kids' cognition](https://www.nngroup.com/articles/kids-cognition/)
- **[Measured]** Woodward et al. (CHI 2016) studied children aged 5–10 on touchscreens. Interface complexity affected some touch interactions, mainly through visual salience, but not gesture recognition. — [Woodward et al. CHI 2016 PDF](https://init.cise.ufl.edu/wp-content/uploads/sites/378/2017/05/Woodward-et-al-CHI2016_0.pdf)
- **[Measured]** Anthony et al. (IJHCS 2019) synthesise six studies with more than 180 people, 116 of them children, on how children touch targets and make gestures, and give design recommendations. — [Anthony et al. 2019 preprint](https://init.cise.ufl.edu/wp-content/uploads/sites/378/2019/03/anthony-et-al-IJHCS2019-MTAGIC-final-preprint.pdf)
- **[Measured, younger children]** Hiniker et al. (IDC 2016) tested whether children aged 1–5 learn novel touchscreen gestures best from verbal, visual, symbolic or adult prompts. Per the search summary, adults remain about 30% more successful at gestures than children aged 3–6. — [Hidden Symbols / Hiniker PDF](https://faculty.washington.edu/alexisr/HiddenSymbols.pdf)
- **[Reference]** Hourcade's "Child-Computer Interaction" monograph exists in an open copy; its specific findings were not extracted in this pass. — [Hourcade PDF (UIC mirror)](https://www.cs.uic.edu/~i523/hourcade.pdf)

### Inferences
- **[Inference]** Mine-sweeping is an asset for a wordless UI. A 10-year-old will tap every bottom-bar icon, so each icon's *first* tap should produce a distinctive, harmless and immediately reversible result that teaches what it does. Disabled or no-response icons waste that exploration.
- **[Inference]** Because children give up by leaving rather than reading errors, error states must be shown as recoverable pictures, such as a shake, a return to the previous state, or a pulse on the undo or restart icon. Dead ends should not exist.
- **[Inference]** Visual style that looks "for babies" risks rejection by 9–12-year-olds, so wordless does not have to mean toddler-like.

### Gaps
- Specific IDC findings on age-10 trial-and-error tolerance (number of failed attempts before quitting) were not found. Hourcade's monograph was not read in full.

## Pictorial (wordless) instruction research: IKEA, LEGO, assembly diagrams

### Takeaway
Wordless step-by-step instructions work best when each step is small and shows the action, not just the start and end states, and when new parts are highlighted. Instructions built on cognitive design principles cut assembly time by about 35% and errors by about 50%. Children aged 6 and 9 have been studied specifically with pictorial toy instructions, but the detailed findings were not retrieved.

### Cited Findings
- **[Measured]** Heiser, Phan, Agrawala, Tversky & Hanrahan (2004) identified principles from production, preference and comprehension studies of furniture assembly instructions. Computer-generated instructions built on them "significantly reduce assembly time an average of 35% and error by 50%" compared with factory and top-rated hand-designed instructions. In the TV-stand study, mean times (units not stated on the page) were 10.2 for generated, 18.9 for top-rated hand-drawn and 16.04 for factory instructions. — [Stanford, Identification and validation of cognitive design principles](https://graphics.stanford.edu/papers/assembly_instructions_study/)
- **[Principles, secondary summary]** Agrawala et al. (2003), "Designing Effective Step-By-Step Assembly Instructions", *ACM TOG* 22(3):828–837. A secondary source describes its principles as covering step granularity, highlighting of the parts being added, action arrows or diagrams, and viewpoint selection that keeps the parts being attached visible. The exact principle wording was not extracted because the PDF text could not be read in this pass. — [Stanford project page](https://graphics.stanford.edu/papers/assembly_instructions); [arXiv 2026 summary](https://arxiv.org/pdf/2610.09781)
- **[Measured, secondary]** Novick & Morse (2000): step-by-step diagrams were more effective than diagrams showing only the initial and final states. This comes from a search-result summary of citing work, not the original. — [Tversky lab procedural-learning PDF citing it](https://www.tc.columbia.edu/faculty/bt2158/faculty-profile/files/ringinformationinterfacesforprocedurallearning.pdf)
- **[Measured, details not retrieved]** Martin & Smith-Jackson (2008), "Evaluation of Pictorial Assembly Instructions for Young Children", *Human Factors*. It evaluated common formats of pictorial toy assembly instructions with 6- and 9-year-olds; the specific results were not retrieved. Note: the assignment's "Martin/Novick" probably conflates Cortney V. Martin (with Smith-Jackson) and Laura Novick (with Morse). — [Crossref DOI 10.1518/001872008X288592](https://api.crossref.org/works/10.1518%2F001872008X288592)
- **[Reference]** A design-pattern language for pictorial assembly instructions exists (University of Adelaide thesis) and was not read. — [Adelaide, Pattern language for PAIs](https://digital.library.adelaide.edu.au/items/6cbdc552-325e-41c2-a00f-e6513350bb24/full)

### Inferences
- **[Inference]** For a first-run demonstration, LEGO and IKEA practice and the Agrawala and Heiser work suggest these choices:
  - Show one action per step, the action itself rather than the before-and-after alone. For example, an animated hand dragging a box rather than a still of a finished black box.
  - Highlight the one control or object involved in the current step.
  - Keep the viewpoint identical to the real screen, so the demonstration is the user's own interface.
- **[Inference]** A shown action that is then immediately performed by the user follows both Apple's "teach through interactivity" and the step-by-step finding.

### Gaps
- The LEGO Group's own published account of how it designs its building instructions (step size, callouts, new-part highlighting) was not found in this pass. The IKEA instruction-design team's methods were likewise not sourced. Claims about either company's internal rules should be treated as unsourced.
- Sequential-art comprehension research (for example, Cohn's visual narrative grammar) was not covered.

## Verifying a wordless UI

### Takeaway
Iterative small-sample testing (about 5 comparable users per round, repeated) is NN/g's standard advice for finding problems. The model behind it is contested, and distinct groups such as children and adults need separate samples. Children aged 6–8 test best in pairs. Success criteria should be behavioural: time to first correct action, unaided completion and recovery without help.

### Cited Findings
- **[Model + guidance]** Nielsen and Landauer's model says about 5 users find about 85% of problems, assuming a per-user detection probability of about 0.31. Nielsen argues that three tests of 5 users beat one test of 15, and that distinct user groups each need their own users. — [NN/g, Why you only need to test with 5 users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)
- **[Measured critique]** If the detection probability is 20%, 9 users are needed to reach 85%, and at 10%, 18 users. — [NN/g, 5 test users: qual vs quant](https://www.nngroup.com/articles/5-test-users-qual-quant/)
- Critics argue the formula makes unwarranted assumptions about individual differences. One 15-participant dataset found about 50% of problems (76 of 145) detected only once. — ["Why and when five test users aren't enough"](https://core.ac.uk/works/16907959); [CACM commentary](https://cacm.acm.org/?p=43164)
- **[Practice]** NN/g ran 60-minute child sessions. Paired testing is more effective for ages 6–8, while individual sessions work as well for younger and older children. — [NN/g, Children's websites usability issues](https://www.nngroup.com/articles/childrens-websites-usability-issues/); [NN/g, Usability testing with minors](https://www.nngroup.com/articles/usability-testing-minors/)
- **[Guidance]** Test icons out of context for recognizability and in context for usability. Re-test memorability with the same people after about two weeks. — [NN/g, Icon usability](https://www.nngroup.com/articles/icon-usability/)
- **[Practice]** Roblox measures struggle by the time taken to follow instructions or complete a task, and A/B tests hint timings. — [Roblox, Onboarding techniques](https://create.roblox.com/docs/en-us/production/game-design/onboarding-techniques)

### Accessibility note (wordless does not mean nameless)
- **[Standard]** Under W3C ACT rule "Button has non-empty accessible name", every button needs an accessible name. Icon-only buttons get it from `aria-label` or the platform equivalent, such as `accessibilityLabel` in SwiftUI or UIKit. SC 2.5.3 Label in Name applies when visible text exists. — [W3C ACT rule 97a4e1](https://www.w3.org/WAI/standards-guidelines/act/rules/button-non-empty-accessible-name-97a4e1/); [W3C Understanding SC 2.5.3](https://www.w3.org/WAI/WCAG21/Understanding/label-in-name)
- **[Practice]** Do not rely on an SVG `<title>` to name its parent button; use a label on the button and hide the graphic. — [Sara Soueidan, Accessible icon buttons](https://sarasoueidan.com/blog/accessible-icon-buttons/)

### Inferences
- **[Inference]** Cold first-use protocol for these apps:
  - Recruit separate groups: children around 10, tested individually since they are past the pair-testing band, and first-time adults.
  - Give no verbal briefing about controls.
  - Measure time to first correct action, unaided completion of the core loop, number of failed taps before success, whether each bottom-bar icon's meaning is correctly stated afterward, and whether users recover from a deliberate error without help.
  - Run several rounds of about 5 per group rather than one large round.
- **[Inference]** On Apple platforms, wordless visible UI should still carry VoiceOver labels. Those labels double as a hidden spec of what each icon is supposed to mean, useful for icon-recognition testing.

### Gaps
- I found no published benchmark for acceptable "time to first action" in wordless apps. Any threshold, such as under 10 s, would have to come from the project's own testing, using the Roblox 10 s observation only as a reference point.
- Methods specific to think-aloud with children around 10 (for example, its known weaknesses with children, or retrospective alternatives) were not sourced in this pass.
