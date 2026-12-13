# How acclaimed games and apps teach play with no written instructions

Scope note: researched 2026-12-02 for Dimloom (5x5 lights-out), Wiretinker (logic gates, 10+), Wellroads and Reedpost (wordless illustrated try-an-action story games) and Veilmote (Mac image-redaction utility). Research only; nothing here is a design decision. Coverage was bounded (about 30 searches and fetches); many named titles could not be sourced in that budget and are listed under Gaps rather than described from memory. "Designer said" and "reviewer/analyst inferred" are labelled throughout.

## 1. What happens from launch to first success, and how each new mechanic is introduced (per game)

### Takeaway
The best-documented first minutes (Portal, Super Mario Bros. 1-1, Turing Complete, Machinarium, Threes) share one pattern: the first space contains exactly one thing to do, the space physically blocks progress until that thing is done, and each later room adds one element. Detailed, sourced first-minute accounts were obtainable for only a minority of the requested titles.

### Cited Findings

**Portal (Valve, 2007) — designer commentary, chamber by chamber**
- Designers (commentary) describe the whole game as "an extended player training exercise." — [Portal Wiki commentary transcript](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Chamber 00 (Kim Swift, designer): beginners thought portals led to other spaces or dimensions; fix was a visually distinct start room with familiar objects and a radio so players see they are still in the same place, and the first portal is placed so players see themselves through it, which made them grasp portals faster. — [Portal Wiki commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Chamber 01 (Robin Walker): early versions let players stumble through without understanding; fix was gating: the puzzle requires walking through at least five portals in a specific order, so aimless wandering dead-ends. — [Portal Wiki commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Chamber 02 (Jason Brashill): testers ran down stairs without noticing portals being created; fix was a mandatory pause gate plus a particle effect and loud noise drawing attention to the blue portal. — [Portal Wiki commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Chamber 03 (Kerry Davis): testers assumed orange portals were exit-only; fix was a puzzle that forces entering an orange portal. — [Portal Wiki commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Chamber 04 (Chet Faliszek): testers skipped the box by standing on the button and shooting a portal through the door; fix was a glass barrier blocking the shortcut (closes an unintended solution so the intended lesson is actually performed). — [Portal Wiki commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Chamber 05 (Nick Maggiore): cluttered, detailed environments "interfered with the portal training process"; fix was a simpler, cleaner art style. — [Portal Wiki commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Chamber 08 (Chris Chin): the first energy-ball redirection puzzle introduced too many concepts at once; two earlier chambers were inserted to make it gradual. — [Portal Wiki commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Chamber 09 (Paul Graham): in simplified rooms, visual "hot spots" (round objects against sharp background elements) steer attention. — [Portal Wiki commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Chamber 10: momentum ("flinging") was the hardest concept; introduced step by step; a repeated visual cue (pushed-out concrete block above a checkerboard pit) builds the association; testers "refused to look up" for exit portals, so portals were mounted on moving pistons starting where players would notice them. — [Portal Wiki commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Caveat: the commentary text is a fan transcription of in-game audio; wording may vary. — [Portal Wiki commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Process: Swift said they began playtesting the week they arrived at Valve, with a Friday playtest, Monday discussion, retest later that week cadence. — [MCV interview with Kim Swift](https://mcvuk.com/development-news/playtesting-was-crucial-to-portals-success/); [Game Developer, Still Alive: Swift and Wolpaw](https://www.gamedeveloper.com/business/still-alive-kim-swift-and-erik-wolpaw-talk-portal)

**Super Mario Bros. World 1-1 (Nintendo, 1985)**
- Designer said (Miyamoto, Eurogamer 2015 interview, via secondary coverage): 1-1 was designed as a tutorial containing everything needed for the player to "gradually and naturally understand what they're doing." — [Game Developer summary](https://gamedeveloper.com/design/how-miyamoto-built-i-super-mario-bros-i-legendary-world-1-1); [AV Club](https://www.avclub.com/shigeru-miyamoto-explains-the-making-of-super-mario-bro-1798284041)
- Designer said: a Koopa Troopa was originally the first enemy but was judged too hard to jump on and then kick; the Goomba was chosen because it stays on the ground and is easy to jump over or on. — [HotHardware summarizing Eurogamer](https://hothardware.com/news/gaming-legend-shigeru-miyamoto-explains-design-philosophy-behind-super-mario-bros-world-1-1); [BGR](https://bgr.com/general/super-mario-bros-world-1-1-design/)
- Analyst inferred (Alex Pine): the first Goomba is a "skill gate" — it blocks the path until you learn to jump; Mario's coins were chosen because they look like something players want to collect (affordance). — [Game Developer, Methods of creating invisible tutorials](https://gamedeveloper.com/design/methods-of-creating-invisible-tutorials)
- Note: these points came via secondary coverage; the original Eurogamer article/video was not opened.

**Monument Valley (ustwo, 2014)**
- Designer said (Ken Wong): "We only added a level if we had something new to say"; the team designed with "How is this going to appear to 'normal' people — to non-gamers" in mind; the game "is designed to show its hand from the get-go"; each level was built to function as a single standalone screen of graphic design. — [Game Developer, Designing the surprise hit Monument Valley](https://gamedeveloper.com/design/designing-the-surprise-mobile-game-hit-i-monument-valley-i-)
- Designer said (ustwo, Killscreen): the tutorial "doesn't really exist"; every feature goes through a user test, even a white-box level. — [Killscreen, A Monument to Experience](https://killscreen.com/lea-schonfelder) (as summarized in search results; page not opened)
- Analyst inferred: the first level is itself the tutorial, with only brief, unobtrusive messages. — [Medium Critical Play](https://medium.com/game-design-fundamentals/critical-play-monument-valley-1cbe4c6a0f81) (search snippet; full page returned 403)
- A GDC talk exists ("Designing Monument Valley: Less Game") but its content could not be retrieved. — [GDC Vault](https://gdcvault.com/play/1020878/Designing-Monument-Valley-Less-Game)

**Threes! (Sirvo, 2014)**
- Reviewers report new players are sent straight into a short mandatory tutorial (a couple of minutes), replayable from the menu, nearly text-free, recasting numbers as cute characters; it teaches controls and stops before strategy, which players discover themselves. — [Yahoo beginner's guide](https://www.yahoo.com/tech/a-beginners-guide-to-threes-the-numbers-game-you-77080683484.html); [Pocket Gamer review](https://www.pocketgamer.com/threes/review/)
- Designer said (Asher Vollmer, post-mortem excerpt via search): the tutorial is "pretty good" but the mental shift from 1+2 to multiples of three takes adjustment. — [Game Developer, Threes puzzle elegance](https://gamedeveloper.com/game-platforms/threes-puzzle-elegance) (snippet only)

**Baba Is You (Hempuli, 2019)**
- Reviewer/wiki: the first level hands the player a set of rules to experiment with; the second teaches that you won't always control Baba and the flag isn't always the goal; "X IS YOU" is the first concept learned. — [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/BaBaIsYou) (low-authority source; treat as descriptive)
- Designer said (Arvi Teikari): a solo designer becomes blind to a project's difficulty; he cut levels whose intended solutions needed too many supporting rules. — [MCV, When we made Baba Is You](https://mcvuk.com/when-we-made-baba-is-you/); [Game Developer, rule-writing system](https://www.gamedeveloper.com/design/designing-i-baba-is-you-i-s-delightfully-innovative-rule-writing-system) (from search summaries)

**The Witness (Thekla, 2016)**
- Blow wanted a game using non-verbal communication: rules are never explained in words; the panels teach them. Panels are clustered in sequences when a rule is being taught. — [Wikipedia, The Witness](https://en.wikipedia.org/wiki/The_Witness_(2016_video_game))
- Interview note: easy triangle panels exist because they are the only way the player learns what the hard triangle panels mean. — [Game Informer Afterwords](https://gameinformer.com/b/features/archive/2016/03/28/afterwords-160-the-elegant-challenge-of-jonthan-blow-39-s-the-witness.aspx)
- Reviewer inferred: the puzzles teach "a language, a grammar for solving problems." — [Kotaku](https://kotaku.com/two-hours-with-jonathan-blows-the-witness-an-abbreviat-5828705)

**Machinarium (Amanita Design, 2009)** — closest analogue for Wellroads/Reedpost
- No spoken or written dialogue; apart from a few tutorial prompts on the first screen, no understandable language; communication via animated thought bubbles. — [Wikipedia, Machinarium](https://en.wikipedia.com/wiki/Machinarium)
- Two-tier hints: once per scene a free hint shows, in a thought balloon from the robot Josef, a picture of the scene's goal (goal-state shown as an image); a locked book opens only after beating a deliberately tedious side-scrolling shooter mini-game, then shows a pencil comic walkthrough of the current room. — [Wurb review](https://wurb.com/stack/archives/1924); [Destructoid](https://www.destructoid.com/?p=58159)
- Reviewer views diverge: Wurb says the mini-game "speed bump" works better than rationing hint tokens; Destructoid found thought-bubble hints often too vague or too specific; another Wurb writer could not beat the mini-game and used online walkthroughs. — [Wurb](https://wurb.com/stack/archives/1924); [Destructoid](https://www.destructoid.com/?p=58159)

**Florence (Mountains, 2018)**
- Designer said (Ken Wong): mini-games are "metaphors" — "how can that make you feel something about the characters?"; feeling must come from interactions, not images, because there is no dialogue; early versions were all jigsaw puzzles; he prefers "interactions" to "puzzles" (e.g., assembling speech-bubble pieces on the first date; tooth-brushing signals routine). — [Game Developer, Designing Florence](https://gamedeveloper.com/audio/designing-i-florence-i-to-convey-the-ineffable-feeling-of-being-in-love); [Milanote](https://www.milanote.com/the-work/lead-designer-of-monument-valley-deconstructs-his-latest-game-florence); [GamesBeat](https://gamesbeat.com/florence-uses-clever-interactions-to-create-a-relatable-mobile-game-about-romance/)

**Gorogoa (Jason Roberts, 2017)**
- Designer said: he forbade direct manipulation of scenes because "there comes this temptation to create challenges that exist only within one tile"; "The handicapping of the player is part of what's interesting in design"; "The source of all your power is where you choose to look"; "All you're changing really is what you're looking at." — [Game Developer, rigid limitations](https://www.gamedeveloper.com/design/how-rigid-design-limitations-improved-i-gorogoa-i-s-puzzles)
- Designer said: "If you get stuck on a puzzle, you're almost always pretty close to the solution"; players often need to let go of a partial answer. — [GamesBeat interview](https://gamesbeat.com/jason-roberts-interview-creating-gorogoa-required-awkwardness-and-chaos/2) (from search summary)

**Unpacking (Witch Beam, 2021)**
- Designer talk (Brier and Dawson, GDC 2022): the childhood bedroom stage functions as the tutorial; the team practised "subtractive design." — [Game Developer GDC 2022 report](https://www.gamedeveloper.com/gdc2022/gdc-2022-unpacking-a-narrative-through-1-000-household-items); [Game Developer, design pillars](https://www.gamedeveloper.com/design/unpacking-the-design-pillars-of-a-chill-puzzle-game)

**Mini Metro (Dinosaur Polo Club, 2015)**
- Official setup: the city starts with three stations; you draw routes between them. — [IGF page](https://igf.com/mini-metro)
- Designer goal (Peter Curry): network performance readable at a glance, with no submenus or hidden statistics. — [Game Developer postmortem](https://www.gamedeveloper.com/audio/postmortem-dinosaur-polo-club-s-i-mini-metro-i-) (from search summary)
- Reviewer criticism: would have benefited from a more robust tutorial. — [Gaming Trend review](https://gamingtrend.com/feature/reviews/metro-mania-mini-metro-review)

**Other cited examples (from Alex Pine's survey)**
- Celeste prologue freezes time until you dash (skill gate); N++ places gold so the quickest route teaches the triple jump (accidental success); Half-Life 2 shows a barnacle eat a crow before it can eat you (demonstration); Hollow Knight shows a tutorial only if the player is stuck at a skill gate for about 5 seconds. — [Game Developer, Methods of creating invisible tutorials](https://gamedeveloper.com/design/methods-of-creating-invisible-tutorials)
- Toki Tori 2 developers removed all text, using interactive cutscenes instead of written tutorials. — [GamesBeat](https://gamesbeat.com/?p=43265)

### Inferences
- Portal's commentary is the single richest, designer-attributed record of wordless onboarding failures and fixes; nearly every fix is either (a) remove a shortcut so the lesson must be performed, (b) add an attention cue (sound, particles, round hot spot, motion), or (c) split one room into several so one concept arrives at a time.
- Machinarium's "show the goal as a picture in a thought bubble" is the most directly transferable hint form for Wellroads and Reedpost, since it stays wordless and reveals the goal without revealing the action.

### Gaps
- No sourced first-minute descriptions were obtained in this pass for: Braid, Cut the Rope, Where's My Water, Lara Croft GO / Hitman GO, Samorost, Botanicula, Inside/Limbo, A Little to the Left, Alto's Adventure, Two Dots, Journey, Hidden Folks, Old Man's Journey, Patterned, Lumino City, Shapez. These need a further pass (Apple App Store "Behind the scenes" stories, GDC Vault abstracts, Game Developer postmortems).
- Monument Valley's exact first-screen contents (cues, timings) could not be verified; the Medium analysis returned 403 and the GDC talk content was unavailable.
- Mini Metro's first-launch tutorial steps are not documented in sources found.

## 2. Designer accounts of the rules they followed

### Takeaway
Designer-attributed rules found: one new idea per level (Wong), surprise and a four-beat introduce/develop/twist/conclude stage structure (Hayashida, via secondary sources), constant early playtesting with fixes targeted at observed confusion (Valve), skill atoms as action-feedback-model loops that must be sequenced (Cook), and wordless rule-teaching through sequenced panels (Blow).

### Cited Findings
- Nintendo / kishōtenketsu: GMTK's analysis of Super Mario 3D World breaks Nintendo levels into introduction, development, twist and conclusion, attributing the model to director Koichi Hayashida's 2012 Gamasutra interview ("The secret to Mario level design"). — [MCV on GMTK video](https://www.mcvuk.com/development/video-nintendos-level-design-secrets-in-four-steps); [Nintendo Life](https://www.nintendolife.com/news/2012/04/super_mario_3d_land_director_shares_level_design_inspirations)
- Hayashida said surprise "is something that has always been very close to our philosophy of level design." — [Kotaku](https://kotaku.com/how-drawing-comics-helped-shigeru-miyamoto-make-great-m-5901805)
- Analysts note each 3D Land level is a self-contained set of challenges around one mechanic mostly unique to that level. — [Game Developer, Suzy Cube breakdown](https://gamedeveloper.com/design/lessons-from-suzy-cube-level-design-breakdown)
- Caveat: the original Gamasutra interview was not retrieved; the phrase "teach, test, twist" was not found attributed to Nintendo in any source checked and appears to be a community paraphrase.
- Ken Wong / Monument Valley: "We only added a level if we had something new to say"; design for non-gamers. — [Game Developer](https://gamedeveloper.com/design/designing-the-surprise-mobile-game-hit-i-monument-valley-i-)
- Valve / Portal: playtest from the first week; chambers split, shortcuts closed and art simplified in response to observed tester behaviour (see section 1). — [Portal Wiki commentary](https://theportalwiki.com/wiki/Portal_developer_commentary); [MCV](https://mcvuk.com/development-news/playtesting-was-crucial-to-portals-success/)
- Dan Cook, "The Chemistry of Game Design" (Gamasutra, July 2007): a skill atom is a loop of player action, simulation, feedback and the player's updated mental model; atoms form "skill chains" that build on each other; "burnout" when an atom stops teaching anything. — [Game Developer original](https://www.gamedeveloper.com/pc/feature-the-chemistry-of-game-design-); [Raph Koster, Cooking up Chemistry](https://www.raphkoster.com/2007/07/23/cooking-up-chemistry/)
- Follow-on research: for optimal learning a game should introduce skill atoms in the order of the skill chain; designers usually build chains from intent rather than observed player data; the Talin framework (UC Santa Cruz) tracks per-atom mastery to drive dynamic tutorials. — [AAAI paper](https://cdn.aaai.org/ojs/13040/13040-52-16557-1-2-20201228.pdf) (via search summary)
- Raph Koster: atoms are nestable — a skill atom decomposes into smaller atoms. — [raphkoster.com, An atomic theory of fun](https://www.raphkoster.com/?p=4090)
- Jonathan Blow: aimed for wordless communication; panels teach rules. — [Wikipedia](https://en.wikipedia.org/wiki/The_Witness_(2016_video_game))
- Teikari: cut levels needing too many supporting rules; a solo designer becomes blind to difficulty. — [MCV](https://mcvuk.com/when-we-made-baba-is-you/)

### Inferences
- Across sources, the common designer rule is "one new thing at a time, in a space with nothing else in it, then combine." Dimloom and Wiretinker map cleanly onto skill chains (toggle-self, toggle-neighbours, chains of toggles; wire, NOT, AND, combined).

### Gaps
- Mark Brown's GMTK tutorial episodes (e.g., on Half-Life 2, Super Mario 3D World, Baba Is You) were referenced but no transcript was retrieved; only the 3D World kishōtenketsu episode is cited via MCV.
- Don Norman's affordance/signifier definitions were not fetched; the affordance framing here comes from Alex Pine's game-specific article.
- Jonathan Blow's own spoken account of tutorial design (talks) was not retrieved.

## 3. Specific wordless onboarding techniques (catalogue)

### Takeaway
Every requested technique has at least one sourced game example, except the ghost-hand demonstration and pulsing target, which were not documented by designers in sources found.

### Cited Findings
- **Forced first move / skill gate (one thing to do):** Mario 1-1 Goomba; Celeste prologue freezes time until you dash; Portal 01 requires five portal transits in order. — [Pine](https://gamedeveloper.com/design/methods-of-creating-invisible-tutorials); [Portal commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- **First screen is the tutorial:** Monument Valley (analyst); Unpacking childhood room (designer talk); Machinarium has a few prompts only on the first screen. — [Game Developer GDC 2022](https://www.gamedeveloper.com/gdc2022/gdc-2022-unpacking-a-narrative-through-1-000-household-items); [Wikipedia Machinarium](https://en.wikipedia.com/wiki/Machinarium)
- **Attention cue (glow/sound/motion):** Portal 02 particle effect plus loud noise; Portal 10 portals on moving pistons; Portal 09 round "hot spots" against sharp backgrounds. — [Portal commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- **Demonstration before control:** Half-Life 2 barnacle eats a crow; Stealth Bastard Deluxe shows clones using abilities. — [Pine](https://gamedeveloper.com/design/methods-of-creating-invisible-tutorials)
- **Affordance:** "the most universal way" to teach without words but "very limited in the amount of information conveyed" (Pine); Rain World red=danger, green=safe. — [Pine](https://gamedeveloper.com/design/methods-of-creating-invisible-tutorials)
- **Reduce visual noise so signifiers read:** Portal 05 art simplification. — [Portal commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- **Failure that teaches:** Pine calls trial and error the riskiest method; use sparingly with nearby checkpoints and clear cause and effect. — [Pine](https://gamedeveloper.com/design/methods-of-creating-invisible-tutorials)
- **Accidental success:** N++ gold placement teaches the triple jump. — [Pine](https://gamedeveloper.com/design/methods-of-creating-invisible-tutorials)
- **One new element per level / isolate before combining:** Wong's "something new to say"; Portal 08 split into three chambers; Witness panel clusters; Hayashida's one-mechanic levels. — sources above
- **Close shortcuts so understanding is demonstrated:** Portal 01 ordered portals, Portal 04 glass barrier, Portal 03 forced orange entry, Portal 07 rails replaced with light beams. — [Portal commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- **Show the goal state:** Machinarium's free hint shows a picture of the scene's goal in a thought bubble. — [Wurb](https://wurb.com/stack/archives/1924)
- **Diegetic, effortful deep hint:** Machinarium's locked walkthrough book behind a mini-game. — [Destructoid](https://www.destructoid.com/?p=58159)
- **Context-sensitive (idle-triggered) help:** Hollow Knight shows a tutorial only after ~5 s stuck at a skill gate; Pine suggests 5-10 s of no movement at startup signals the player doesn't know the controls. — [Pine](https://gamedeveloper.com/design/methods-of-creating-invisible-tutorials)
- **Idle hints should be cancellable/optional:** a shipped mahjong game offers a setting to turn off hints that pop up when idle "for a few moments." — [Appynation help](https://appynation.helpshift.com/hc/en/9-world-s-biggest-mahjong/faq/95-how-do-i-turn-off-the-playing-tips-the-hints-that-pop-up-when-the-game-is-left-idle-for-a-few-moments)
- **Interaction as meaning (story games):** Florence's interactions carry the emotion because there is no dialogue. — [Game Developer, Florence](https://gamedeveloper.com/audio/designing-i-florence-i-to-convey-the-ineffable-feeling-of-being-in-love)
- **Make the player's point of view the tool:** Gorogoa limits manipulation to "where you choose to look." — [Game Developer, Gorogoa](https://www.gamedeveloper.com/design/how-rigid-design-limitations-improved-i-gorogoa-i-s-puzzles)

### Inferences
- For Wellroads/Reedpost, the strongest sourced pairing is Gorogoa's restraint (only a few interaction types) plus Machinarium's goal-picture hint; for Veilmote, the Portal pattern of "first action yields immediate visible result in a clean space" is the closest applicable evidence, though no utility-app source was found.

### Gaps
- No designer-attributed source was found on ghost-hand / looping demonstration-then-handover animations (common in casual mobile games), nor on optimal pulse/glow parameters.
- No published, evidence-based idle threshold beyond Hollow Knight's ~5 s (reported by Pine, not by Team Cherry) was found.

## 4. Evidence on tutorials (Andersen et al. 2012 and follow-ups)

### Takeaway
In a 45,000-player A/B study, tutorials only paid off in the most complex game (Foldit: up to +29% play time, up to +75% progress); in two simpler games (Refraction, Hello Worlds) they had negligible effect, and on-demand help actually harmed Refraction. Games whose mechanics can be found by experimenting may not justify tutorials.

### Cited Findings
- Andersen, O'Rourke, Liu, Snider, Lowdermilk, Truong, Cooper, Popović, "The Impact of Tutorials on Games of Varying Complexity," CHI 2012, pp. 59-68: eight tutorial designs, three games (Refraction, Hello Worlds, Foldit), 45,000+ players. — [UW GRAIL project page](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/)
- Tutorials increased play time by up to 29% in the most complex game; no significant engagement improvement in the two simpler games; authors: tutorial investment "may not be justified for games with mechanics that can be discovered through experimentation." — [UW GRAIL project page](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/)
- Foldit (most complex) also saw up to 75% more progress; on-demand help improved engagement in Foldit, had no effect in Hello Worlds, and had negative effects in Refraction. — [CHI 2012 paper PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf) (as summarized in search results)
- Dimensions tested (section headings in the paper): tutorial presence, context-sensitivity (in-context just before needed vs up-front manual), freedom, availability of help. Result headings: "Tutorials were only justified in the most complex game"; "Context-sensitivity can improve engagement"; "Tutorial freedom did not affect player behavior"; "On-demand help harmed and helped player retention." — [CHI 2012 paper PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- The authors cite Microsoft's Office Assistant as a warning that context-sensitive help can be more frustrating than helpful. — [CHI 2012 paper PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf) (via search summary)

### Inferences
- Dimloom (5x5 lights-out) is closer in complexity to Refraction than to Foldit; this evidence argues against a separate tutorial and for discovery plus contextual nudges. Wiretinker (multi-gate logic for 10+) sits nearer the complex end, where in-context teaching had measurable value.

### Gaps
- Exact effect sizes for context-sensitive vs up-front conditions per game could not be extracted (PDF text extraction failed in this environment; no poppler/pypdf available).
- Follow-up studies (e.g., Kao 2020 FDG, O'Rourke 2014 on growth-mindset hints) appeared in search results but were not read: [Kao 2020](https://people.csail.mit.edu/dkao/pdf/kao2020fdg.pdf), [O'Rourke 2014](https://grail.cs.washington.edu/wp-content/uploads/2015/08/orourke2014hsm.pdf).

## 5. How logic/wiring games and lights-out puzzles teach their rules

### Takeaway
Turing Complete teaches its first gate by observation before construction: the player toggles two inputs and watches a NAND's output, then builds NOT and AND from NAND. Human Resource Machine starts with two commands and grows to 11. No sourced account of how lights-out apps teach the toggle rule was found.

### Cited Findings
- Turing Complete: after the intro level ("Crude Awakening"), the NAND level asks the player to figure out the NAND gate's behaviour by clicking two inputs on and off and watching the output; it then unlocks NOT; AND is built from one NAND plus NOT; the game proceeds from a single NAND to adders and flip-flops. — [Turing Complete wiki, NAND level](https://turingcomplete.wiki/wiki/Level/NAND_Gate); [Gigazine walkthrough](https://gigazine.net/gsc_news/en/20240114-turing-complete); [StrategyWiki AND Gate](https://strategywiki.org/wiki/Turing_Complete/AND_Gate); [Hackaday](https://hackaday.com/2018/08/20/build-a-fun-cpu-in-your-browser)
- Turing Complete wiring: place a component from the palette and drag from a pin to wire. — [Gigazine](https://gigazine.net/gsc_news/en/20240114-turing-complete)
- Human Resource Machine: a drag-and-drop tiny assembly language; players start with two commands and end with 11. — [Wikipedia](https://en.wikipedia.org/wiki/Human_Resource_Machine); [Boing Boing](https://boingboing.net/2015/10/19/human-resource-machine-game.html)

### Inferences
- The "poke the inputs and watch the output" opener is a sandbox-before-stakes pattern that maps directly onto Wiretinker's first gate and onto Dimloom's first tap (tap one cell, see the plus-shaped neighbourhood flip).

### Gaps
- Not researched in budget: Zachtronics (TIS-100, SHENZHEN I/O, which notably ship a PDF manual), Logic World, Silicon Zeroes, children's circuit apps (e.g., Circuit Maze-type products), and any lights-out app's onboarding.
- Human Resource Machine's exact Year 1 steps were found only on a weak aggregator and are excluded.

## 6. Common failures of wordless onboarding and how designers detected and fixed them

### Takeaway
Documented failures cluster into: players not noticing the key event, players forming a wrong rule from too few examples, players bypassing the lesson through an unintended shortcut, visual clutter hiding signifiers, too many concepts at once, and hint systems that are too vague or too costly. The documented detection method is direct observation in frequent playtests.

### Cited Findings
- Not noticing the event (Portal 02 stairs; testers would not look up in 10) — fixed with sound, particles and motion. — [Portal commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Wrong mental model (portals lead to other dimensions; orange is exit-only) — fixed by letting players see themselves through a portal and by forcing entry through orange. — [Portal commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Bypassing the lesson (Portal 01, 04, 07) — fixed with ordered gating, a glass barrier and replacing rails with light beams; note that killing players on contact over-corrected and frustrated skilled players. — [Portal commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Clutter (Portal 05) — fixed by simpler art. — [Portal commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- Too many concepts (Portal 08; Baba Is You levels needing too many supporting rules) — fixed by inserting chambers or cutting levels. — [Portal commentary](https://theportalwiki.com/wiki/Portal_developer_commentary); [MCV Baba](https://mcvuk.com/when-we-made-baba-is-you/)
- Designer blindness to difficulty (Teikari) and Valve's stance that confusion is the designer's fault ("Playtesters Aren't Idiots, It's You", Faliszek). — [MCV](https://mcvuk.com/when-we-made-baba-is-you/); [Game Developer, Faliszek](https://www.gamedeveloper.com/game-platforms/valve-s-faliszek-playtesters-aren-t-idiots-it-s-you)
- Hint calibration failures: Machinarium thought-bubble hints judged too vague or too specific; a hint gate too hard for some players pushes them to external walkthroughs. — [Destructoid](https://www.destructoid.com/?p=58159); [Wurb](https://wurb.com/stack/archives/1924)
- Under-teaching depth: Mini Metro criticized for too thin a tutorial; Threes deliberately stops at controls. — [Gaming Trend](https://gamingtrend.com/feature/reviews/metro-mania-mini-metro-review); [Pocket Gamer](https://www.pocketgamer.com/threes/review/)
- Monument Valley tested every feature, even white-box levels, with users. — [Killscreen](https://killscreen.com/lea-schonfelder) (search summary)

### Inferences
- The Portal record suggests a concrete checklist for each first screen in the five microapps: is the key event noticeable, can a wrong rule fit the first examples, can the lesson be skipped, is anything competing for attention, is more than one new concept present.

### Gaps
- No sourced playtest accounts on hidden gestures (long-press, two-finger, swipe) or ambiguous icons in touch games were found in this pass; mobile-specific evidence (e.g., Apple HIG on gesture discoverability, Two Dots or Cut the Rope postmortems) remains to be gathered.
- No Mac utility (Veilmote analogue) onboarding evidence was gathered.
