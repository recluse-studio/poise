# Orientation onboarding: research notes

3 December 2026. Research behind `../../wordless-pixel-baseline/ORIENTATION.md` (baseline part J).

## Why this research was needed

Drew played the round-3 builds and said: "I feel like you still have not paid any attention to actual orientation onboarding screens and processes."

The existing baseline covers *teaching*: one new element per lesson, the three-step hint ladder, and progressive controls (BASELINE parts A–C; `../../reports/Wordless onboarding and pixel fidelity.md`). It does not cover *orientation*, meaning the moments before and around the first lesson that tell a newcomer:

- what this place is;
- who they are in it;
- what they are trying to bring about;
- where their hands go;
- where sound, stillness, help and the level map live;
- how to come back.

The gap came from rule B1, "launch opens straight onto the playable surface. No splash, menu, slide deck or agreement first". Every build read that rule as "open on lesson 1". Dimloom's DESIGN.md records that "the opening cut scene of the first rebuild is gone (BASELINE B1)". Wiretinker moved its keeper scene to after lesson 6. The result is a cold drop into a puzzle with no world, no goal and no frame.

The evidence below shows that B1 was right about *menus and slide decks* and wrong about *establishing*. The acclaimed wordless games do not open on a menu, and they do not open on a bare puzzle either. They open on **the world, posed as a title**, and the first touch turns that frame into play.

Evidence labels follow the earlier reports:
- **[M]** measured;
- **[D]** designer or platform practice;
- **[I]** inference;
- **[S]** a claim taken from a search-engine summary or a secondary write-up that I could not open and read in full. Treat [S] claims as leads, not facts.

## 1. What Apple actually says (read in full from the HIG JSON)

**Launching** ([HIG, Launching](https://developer.apple.com/design/human-interface-guidelines/launching)) [D]
- "Launch instantly. People want to start interacting with your app or game right away, and sometimes they don't want to wait more than a couple of seconds."
- The launch screen should be "nearly identical to the first screen", with no text and no branding. Its "sole function is to enhance the perception of your experience as quick to launch".
- A splash screen is a different thing. "If you need a splash screen, consider displaying it at the beginning of your onboarding flow", defined as "a beautiful graphic that succinctly communicates branding and other information".
- "Restore the previous state when your app restarts so people can continue where they left off. Avoid making people retrace steps."

**Onboarding** ([HIG, Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding)) [D]
- "Ideally, people can understand your app or game simply by experiencing it, but if onboarding is necessary, design a flow that's fast, fun, and optional."
- "Teach through interactivity."
- "Consider providing a collection of context-specific tips instead of a single onboarding flow."
- "Briefly display a splash screen if necessary … just long enough for people to absorb the information at a glance."
- "Postpone nonessential setup flows." Request permission "when people first access the specific function that relies on" it.
- If a tutorial is skipped, "don't present it again on subsequent launches, but make sure it's easy for people to find if they want to view it later … in a help, account, or settings area".

**Onboarding for games** ([Apple, Onboarding for Games](https://developer.apple.com/app-store/onboarding-for-games/)) [D]
- "avoid showing splash screens, menus, agreements, or disclaimers when a new player opens your app."
- "let them start self-directed gameplay as soon as possible."
- "teach one step at a time."
- "consider providing a way to skip introductory sequences."
- "provide a dedicated reference section in your game that players can visit at any time to review controls and gameplay concepts." Its example is Super Fowlst, which has a "How to Play" button on its introduction screen.
- The page's retention advice (daily rewards, limited-time events) is banned for Recluse by CALM rule 4 and is not adopted here.

**Offering help** ([HIG, Offering help](https://developer.apple.com/design/human-interface-guidelines/offering-help)) [D]
- For a unique control, "orient people quickly, preferring animation or graphics to educate instead of a lengthy description."

**Reading.** Apple separates three things that the Recluse builds had collapsed into one:
1. the **launch screen**, which is a still image matching the first frame;
2. a **brief splash or establishing graphic**, which is allowed if it is short;
3. **onboarding**, which should be interactive, optional and re-viewable.

Apple objects to delay (menus, agreements, long splashes), not to a first frame that shows the world.

## 2. How acclaimed wordless games open

### Title-in-world: the menu is the first scene

- **Inside** [D, read]. The main menu has "no prompts to press any buttons. … The menu text fades away and leaves us with a scene set in the woods with a small rock ledge. A child slides down from the rocks and I now have control" ([Simas, Game Developer](https://www.gamedeveloper.com/design/inside-teaching-through-level-design)). The author calls this opening a template for the whole game: it expects players to work things out.
- **Alto's Adventure** [D, review]. The game "nicely fus[es] its title screen with the opening of play". The first tap sends Alto off down the slope, and the first lesson is a single jump ([Trusted Reviews](https://www.trustedreviews.com/alto-s-adventure-review)).
- **Alto's Odyssey** [S]. The title screen is described as a "zen background scene", with the menu and title fading away to show the landscape ([Apple story](https://apps.apple.com/us/story/id1343913400)).
- **Limbo** [S, sources conflict]. The menu's backdrop is described as a forest scene, the same area the game ends in ([TV Tropes](https://www.tvtropes.org/pmwiki/pmwiki.php/VideoGame/LIMBO)). One review says Limbo "begins without title screen, tutorial or introduction". Another describes a stark title card.
- **Monument Valley** [S]. "The opening screen has a big, beautiful visual to entice users" ([InVision](https://invisionapp.com/inside-design/secrets-behind-the-success-of-monument-valley)). ustwo required every screen to work as "a puzzle, an architectural structure, and a piece of graphic composition" (same source). The first level is the tutorial, with "unobtrusive messaging only a few words long" ([Critical Play](https://medium.com/game-design-fundamentals/critical-play-monument-valley-696efabf4e2e)).

**Reading [I].** The convergent pattern is a still or living wide shot of the world, carrying the game's name and no buttons. One touch anywhere dissolves the title, and play begins in the same picture with no cut. That satisfies Apple's "no menus" and B1's "no delay" while still giving the player a title, a place and a moment to look.

### Establishing shots and short prologues

- **Journey** [S]. After a short introductory sequence, the player sees the robed figure in the sand "with a large mountain in the distance" ([Wikipedia](https://en.wikipedia.org/wiki/Journey_(2012_video_game))). The goal is in the first frame of control and stays visible for the whole game. This is the clearest case of goal-shown-before-play without words.
- **Gris** [S]. The game opens with Gris singing in a statue's hand. Her voice breaks, the statue crumbles and she falls while the opening credits play, and the camera pulls away until she is barely visible ([The Spinoff](https://thespinoff.co.nz/games/03-12-2019/review-indie-game-gris-builds-glorious-beauty-out-of-simple-foundations/)). The title itself is held back until later in play ([TrueAchievements walkthrough](https://www.trueachievements.com/game/GRIS/walkthrough/2)). The prologue sets up a loss (colour, voice) that the game then restores.
- **Machinarium** [S/D]. The robot is dumped on a scrapyard in pieces. The first screen is "a brief tutorial" that teaches reach, stretching and the inventory while he reassembles himself ([Hardcore Gaming 101](https://www.hardcoregaming101.net/machinarium/); [Wikipedia](https://en.wikipedia.org/wiki/Machinarium)). Story and goals arrive as animated thought bubbles, with no understandable language beyond a few first-screen prompts.
- **Old Man's Journey** [S]. The game opens on the old man receiving a letter, which sends him off with a backpack and stick ([SCMP](https://www.scmp.com/culture/arts-entertainment/article/2096070/game-review-old-mans-journey-walking-miles-old-mans-shoes)). The motive is given in one object before any control.
- **Florence** [S]. The opening has the player perform Florence's routine actions, so "the actions you undertake as the player is often the same as what Florence has to do" ([Wong analysis](https://robinkwong.com/florence-act-one/)). Orientation and first control are the same act.
- **The Room** [D, read]. The first box is a simple puzzle "intended to orient users to the game's design." Hints are timed: "If a certain amount of time passes without the player solving a puzzle, an icon appears" ([UX Mag](https://uxmag.com/articles/player-centric-design-the-ux-of-the-room)).
- **A Monster's Expedition** [D, read]. "The player can do everything in the game at the beginning, even if they don't know it yet" ([Game Developer](https://www.gamedeveloper.com/game-platforms/the-relaxing-open-world-puzzle-design-of-i-a-monster-s-expedition-i-)). Orientation there is spatial: you start on an island and the world is visible around you.
- **Hidden Folks** [S]. A bar along the bottom shows the targets. Tapping one gives a clue, and tapping a found folk re-centres the bar as a reminder ([Game Developer](https://gamedeveloper.com/design/building-thousands-of-tiny-interactions-into-i-hidden-folks-i-); [Gamezebo](https://www.gamezebo.com/walkthroughs/hidden-folks-walkthrough/)). The goal is a persistent picture, recallable on tap. Small tutorial areas sit between the big levels.
- **Threes** [S]. New players go straight into a short interactive tutorial that stops early and is replayable from the menu ([Gamezebo walkthrough](https://www.gamezebo.com/walkthroughs/threes-walkthrough/); [Vollmer GDC 2014 write-up](https://gamedeveloper.com/design/video-i-threes-i-creator-shares-tips-on-making-great-game-tutorials)).
- **Toca Boca and Sago Mini (children's apps)** [D, press]. "A good toy doesn't need instructions." The apps carry no text and no tutorials ([GamesBeat](https://gamesbeat.com/how-toca-boca-got-100m-mobile-downloads-by-putting-kids-first/); [Kill Screen](https://www.killscreen.com/secret-smart-kids-entertainment-give-them-toy-not-game/)). Sago Mini designs interaction before art and tests every app with 20–30 children ([Krogh Q&A](https://joanganzcooneycenter.org/2014/11/14/qa-with-sago-sagos-jason-krogh/)). Common Sense Media faults Sago Mini School for having "no natural stopping point" ([review](https://www.commonsensemedia.org/app-reviews/sago-mini-school)), which matches CALM rule 22.

Not verified: Mini Metro, Two Dots, Botanicula, Samorost, Lumino City and Baba Is You openings. Searches returned no usable first-minute description. The earlier report already covers Samorost 3's trumpet, Botanicula's responsiveness and Monument Valley's first verbs.

### The common shape [I]

Across these games the opening has four beats, almost always in this order. Each beat lasts seconds, not minutes.

1. **Place.** A wide, quiet frame of the world, often with the title in it.
2. **Self.** The protagonist small in that frame, given away by light or motion.
3. **Want.** The goal made visible: Journey's mountain, Machinarium's thought bubble, Old Man's Journey's letter, Gris's lost colour.
4. **Hand.** One thing to touch, which cannot fail.

None of the games uses a carousel, a coach-mark overlay or a menu before beat 1.

## 3. Carousels, coach marks and tutorials versus orientation in the world

- **Deck-of-cards tutorials** [M]. Task success was unchanged (91% against 94% for those who skipped), and tasks felt harder after reading (SEQ 4.92 against 5.49, p = 0.047), in a 70-person study ([NN/g](https://www.nngroup.com/articles/mobile-tutorials/)).
- **NN/g's general advice** [D]. "we don't recommend deck-of-cards onboarding." Onboarding should be brief and optional with a visible skip. Instructional overlays are "often nice-to-have and not need-to-have", best timed to a user's first encounter with a feature ([NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)).
- **Separate tutorials** [M]. They paid off only in the most complex game, and on-demand help harmed retention in Refraction ([Andersen et al., CHI 2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/), from the earlier report).
- **Reflexive skipping** [S]. Users swipe through carousels by reflex ("learned blindness"). This is vendor commentary with no study behind it ([Userpilot](https://userpilot.com/blog/mobile-carousels/)).
- **Tutorial weight** [S]. In a devtodev case, a heavy, slow tutorial drove churn, and lightening it raised day-1 retention by about 10% ([devtodev](https://www.devtodev.com/resources/articles/how-to-optimize-your-game-tutorial)). In Fractured Space, about 95% of new players started the tutorial, but few completed it ([Game Developer](https://gamedeveloper.com/business/fractured-space---analysing-our-free-weekend)).
- **Cut-scene skip rates.** No published figure was found.

**Reading [I].** What replaces the carousel is (a) a short establishing beat in the world and (b) context-specific cues at the moment of need. Those cues are already the hint ladder. A one-card, re-viewable "how to play" picture sits behind a help control and never appears automatically. The establishing beat must be skippable by any tap. A 10-year-old acts before looking ("errors of not being able to wait", Diamond 2013, earlier report), so a skip that needs a precise target would itself be a failure point.

**Length for 10-year-olds.** No source gives a measured limit for intro length at this age. Apple says "just long enough … to absorb the information at a glance". The working-memory budget (k ≈ 2.4, Cowan et al. 2006) argues for one idea per beat. I therefore set the authored, untouched sequence at **10 s maximum, 3 beats, each beat at most 4 s**, with any tap skipping to play. That is an inference to be calibrated in the cold-start test.

## 4. Orientation to the chrome: settings, sound, stillness, help, level map

- **Enterprise (house precedent)** [D]. The player starts outside, walks through the entrance and checks in at reception. The game is framed as arrival at a place before any task. "Press H or the controller Start button to show or hide the controls." The overlay is one toggle, always available and never automatic. "Continue restores the latest save." (`enterprise/README.md`.)
- **Woodland / Jeffries (house precedent)** [D]. The app opens on the wood with only a slim side nav: user, settings gear and plus. "The side nav … is persistent on all views, it never goes away." A calm rounded box fades in over the world for a choice, then fades away. A greeting follows, and then the world (`jeffries/docs/notes.md` notes 8 and 10; `design-site/mockups/first-thread-*.png`, `first-cards-*.png`). Drew approved the opening frame: "I like what I see in the image."
- **Apple** [D]. A "dedicated reference section … at any time", and tutorials findable "in a help, account, or settings area" (above).
- **Sesame Workshop** [D/M, summary]. Preschoolers rest their wrists on the bottom edge, "making hotspots and icons placed along the edge potential triggers for unintentional actions" ([Licensing International summary](https://licensinginternational.org/news/sesame-workshop-shares-tips-for-creating-touch-screen-content-for-preschoolers)). That is a reason to put the settings door in a top corner, not on the bottom bar. The population is younger than ours, so this is extrapolated.
- **Machinarium** [D]. Machinarium's hint is a thought-bubble picture of the goal. Its walkthrough is a picture book behind a small gate (earlier report). That model of "help is a picture" is accepted for Recluse.

**Reading [I].**
- Chrome should live in **one** place, behind **one** glyph, in the **same corner in every Recluse app**. The studio's apps then teach each other: a child who found sound in Dimloom finds it in Reedpost.
- The glyph should appear early, after the first success, not "when first needed". Settings are never needed by the puzzle, so under B8 they would never appear. That is exactly the failure Drew reports.
- The control should be introduced the same way as a play control: it rises in with one sound and one pulse, and it never interrupts.
- Its panel should be a picture card, not a list of words. Icons depict results (speaker with waves, a still moth, a lamp for hints, a grid for the map), and each carries a VoiceOver name.

## 5. Returning players

- **Apple** [D]. Restore the previous state granularly (above).
- **Mark et al. 2005** [M]. Lost context cues hinder resumption (cited in CALM rule 13).
- **Hammad et al., "Homecoming", CHI 2021** [D, autobiographical design study]. Returns to long single-player games turn on a "pivot point", "a 'eureka' moment in return gameplay" where the returning player reconnects ([iLab](https://ilab.ucalgary.ca/publications/chi-2021-hammad/)). The full findings were not read.
- **Practitioners** [S]. Returning players lose track of "their story, their objectives, the mechanics, their progress" ([Bugnet](https://bugnet.io/blog/how-to-design-a-games-onboarding-for-returning-players)). Games use recaps, logs and replayable tutorials ([Giant Bomb](https://giantbomb.com/wiki/Concepts/Story_Recap)). Welcome-back gifts and reminder notifications are common ([GameRefinery](https://gamerefinery.com/four-ways-how-mobile-games-re-engage-lapsed-players)) and banned by CALM rules 1 and 4.
- **Things** [D]. Things offers its tutorial project on first launch and lets it be recreated later from Help › Create Tutorial Project ([Cultured Code](https://culturedcode.com/things/support/articles/2803553)). Orientation is re-viewable on demand, never pushed.

**Reading [I].** On return, open on the world exactly as left, posed as the title frame. The first tap continues; there is no "Continue / New Game" menu. After a long absence, show the goal picture once (the pivot point: *what was I doing?*) without re-running lessons. "Start again" lives in the settings card behind a confirming second press. The threshold for "long" has no source. I set it at 72 hours, to be calibrated.

## 6. The Mac utility

- **Pixelmator Pro** [D]. "When you open Pixelmator Pro, the Welcome screen appears", with new-from-template, browse files, Photos browser and recent files ([Apple guide](https://support.apple.com/guide/pixelmator-pro/pix96e754af4/mac)).
- **Apple's document apps** [D]. The HIG describes a graphical document launcher for creating and opening files on iOS and iPadOS 18 ([HIG, File management](https://developer.apple.com/design/human-interface-guidelines/file-management)).
- **Things and Bear** [D/S]. Both teach through **sample content in the real document space**. Things uses its tutorial project. Bear's welcome screen "is itself a Bear note" that can be edited ([PressReader/Mac Life](https://www.pressreader.com/australia/mac-life/20170919/283545155819221); [Appcues GoodUX](https://goodux.appcues.com/blog/bears-self-paced-onboarding)).
- **CleanShot X** [S]. CleanShot asks at first launch whether to become the default screenshot tool ([Podfeet](https://www.podfeet.com/blog/2022/04/cleanshot-x/)). It needs Screen Recording permission because it captures. Veilmote opens files and needs none, so it has no permission step at all.
- **Raycast** [S]. A short onboarding introduces core features and sets the global hotkey ([Setapp review](https://setapp.com/app-reviews/raycast-for-mac-review); [Raycast manual](https://manual.raycast.com/windows/getting-started)). That is setup a launcher genuinely needs and a file utility does not.
- **NN/g on empty states** [D]. "Do not default to totally empty states." "Tell the user what could be displayed, and how to populate the area." "Provide direct pathways." Demo data allows "safe exploration" ([NN/g](https://www.nngroup.com/articles/empty-state-interface-design/)).

**Reading [I].**
- A single-job utility needs no welcome window. Its first window *is* the orientation: an empty state that names its purpose in one picture, gives a direct pathway (drop or open), and offers a sample to explore safely.
- Welcome windows suit multi-path tools (templates, recents, imports). Veilmote has one path.
- The re-viewable help is a Help-menu item that opens one picture card. Things' "Create Tutorial Project" is the model: on demand, never on launch.

## 7. Calm considerations carried forward

These are restated from CALM, with evidence above where it applies:
- no permission prompt at launch (HIG Onboarding; CALM 2);
- no account wall (CALM 12);
- no agreement in the flow (Apple Games: "Let the App Store display agreements");
- the establishing beat never auto-advances into a lesson without a touch (CALM 22, Hiniker);
- the title frame left untouched escalates nothing (CALM 16), and its start cue pulses once, silently (CALM 34);
- "start again" never sits where a mis-tap can reach it (Sesame edge finding; NN/g children's quick-fix behaviour, earlier report).

## 8. Open questions for the cold-start test

1. Is 10 s the right ceiling for the untouched establishing sequence for 10-year-olds?
2. Do children read the settings door glyph as "a place for grown-up things" or ignore it? Measure: after 5 minutes, ask each child to turn the sound off without help.
3. Does the goal picture shown before play shorten time to first correct action compared with no goal picture? A/B across the round.
4. Is 72 hours the right threshold for the return re-orientation?
