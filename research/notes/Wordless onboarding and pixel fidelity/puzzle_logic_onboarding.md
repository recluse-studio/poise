# Puzzle and logic-game onboarding: first minutes, demonstration devices, lights-out and circuit teaching (gap-filling pass)

Scope note: this pass fills gaps left by `game_onboarding.md` in the same folder (which already covers Portal, Mario 1-1, Monument Valley design statements, Threes basics, Baba Is You, The Witness, Machinarium, Mini Metro setup, and Turing Complete's NAND opener). Search budget was about 28 tool calls; many requested games returned no usable first-minute source and are listed as gaps rather than described from memory. Label convention: **Designer said** = statement by the developer; **Reviewer/guide** = third-party description; **Platform guidance** = Apple/Roblox documentation.

## 1. First one to three minutes of named mobile puzzle games

### Takeaway
Sourced step-level detail exists only for Monument Valley chapter 1, Threes! and (partially) Two Dots and Cut the Rope. The common shape: the first screen offers one obvious action (tap the path; swipe the tiles; cut the one rope), the second mechanic (turning a handle, merging 1+2) is introduced in the same level once the first has succeeded, and a tutorial level is built so it cannot be passed without the principle it teaches.

### Cited Findings
**Monument Valley (ustwo, 2014), Chapter 1**
- Reviewer/guide: Chapter 1 is an introduction in which tapping the pathway moves Ida, the silent princess. — [Into Indie Games walkthrough, Chapters 1–2](https://intoindiegames.com/walkthroughs/monument-valley-walkthrough-chapters-1-2/) (via search summary)
- Reviewer/guide: the second mechanic is a rotatable wheel/handle: the player turns it until the moving path lines up with the path Ida stands on, lets go, then taps the large black-and-grey square above the stairs to finish. — [Pocket Gamer complete walkthrough](https://www.pocketgamer.com/monument-valley/how-to-finish-monument-valley-the-complete-walkthrough-to-ustwos-escher-like-adv/) (via search summary)
- Reviewer/guide: a deliberate "wrong way" exists in chapter 1: walking right makes a cracked path fall away (a safe, visible consequence rather than a fail screen). — [Escapist walkthrough](https://www.escapistmagazine.com/monument-valley-complete-walkthrough/) (via search summary)
- Another guide phrases the same step as "rotate the middle beam ... then tap on the patterned panel at the top of the stairwell." — [Gamezebo walkthrough](https://www.gamezebo.com/walkthroughs/monument-valley-walkthrough/) (via search summary)
- Designer statements (tutorial "doesn't really exist", every level user-tested) are already cited in `game_onboarding.md`.

**Threes! (Sirvo, 2014)**
- Reviewer: the tutorial recasts numbers as cute characters, has almost no text, and teaches the full control scheme; the merge lesson comes when the player pushes the 1 and the 2 against the wall to make a 3; it ends with a prompt to make the highest number possible and leaves strategy undiscovered ("knows when to stop talking"). Replayable from the main menu. — [Game Developer, Threes puzzle elegance](https://gamedeveloper.com/game-platforms/threes-puzzle-elegance) (via search summary)
- Developer-reviewer critique: 1s and 2s are visually distinct, but the switch from 1+2 to 3+3, 6+6 takes adjustment. — same source.

**Two Dots (Playdots)**
- Platform guidance (Apple): Two Dots lets players finish several levels before premium items appear; before level 10 a tutorial introduces the "shuffler" power-up and has the player use it, after which the Market icon is shown. — [Apple, Onboarding for Games](https://developer.apple.com/app-store/onboarding-for-games/)
- No source found describing Two Dots level 1 itself.

**Cut the Rope (ZeptoLab, 2010)**
- Designer said (Semyon Voinov, GDC level-design case study): a tutorial level "shouldn't be passable without using the principle it explains"; other principles: positive reinforcement, self-manageable difficulty, "enable planning" rather than trial and error, solutions that look "logical, elegant and reproducible", make the player feel smart. About 900 levels were built, ~400 shipped, ~22 gameplay elements. Data inputs named: user reviews, Facebook polls, Game Center scores, Flurry analytics. — [Slides via Sambuz](https://www.sambuz.com/doc/level-design-case-studies-cut-the-rope-ppt-presentation-841688); [GDC Vault session listing (Trainyard and Cut the Rope)](https://gdcvault.com/play/1015344/contactUs)
- Reviewer/guide (Cut the Rope 2, not the original): level 1 is cut one rope so the candy drops into Om Nom's mouth. — [GameSkinny CTR2 walkthrough](https://www.gameskinny.com/tips/cut-the-rope-2-android-walkthrough-levels-1-through-10/)

**Mini Metro**: only the starting state (three stations, draw a line) is sourced; see `game_onboarding.md`.

### Inferences
- Monument Valley teaches the second verb (rotate) only after the first (tap-to-walk) has succeeded, and places a harmless "wrong path" consequence (crumbling ledge) to show the world reacts without a fail state. Dimloom can mirror this: first tap succeeds visibly; a "wrong" tap simply toggles back.
- Voinov's rule is the operational test for every Dimloom/Wiretinker teaching level: if the level can be solved without the new rule, it does not teach the rule.

### Gaps
- No sourced first-minute account found for: Two Dots level 1, Cut the Rope 1-1 (whether a finger/swipe hint is shown), Where's My Water, Hitman GO / Lara Croft GO (search returned only mainline Hitman), Alto's Adventure, A Little to the Left, Flow Free, Unblock Me, Bad Piggies. Video playthroughs would be needed; none were watched.
- Matt Rix's Trainyard half of the GDC session was not in the retrieved slides.

## 2. Demonstration devices: ghost hand, pulsing target, dimming, input blocking

### Takeaway
Platform guidance documents spotlight-and-dim with an arrow, bouncing arrows, and timed hints that appear only after a delay; Apple recommends teaching one step at a time and handing over to unguided play quickly. No primary analytics (King, Supercell, Rovio, Zynga, Deconstructor of Fun, GameRefinery) on ghost-hand effectiveness was found.

### Cited Findings
- Platform guidance (Roblox): spotlighting beats text alone; example *Hello Kitty Cafe*, "the desired button is spotlighted while the rest of the screen is dimmed," with outline and arrow; bouncing arrows over UI buttons tell players "exactly where they need to click"; directional trails "strongly suggest an action, but don't require it"; persistent hints stay "until the player has completed a step"; timed hints appear once and only for players who have not acted (hypothetical example: hint at 11 s if most players act within 10 s); suggests A/B testing 5 s vs 10 s hint delay (no results reported). — [Roblox Creator Docs, Onboarding techniques](https://create.roblox.com/docs/production/game-design/onboarding-techniques)
- Platform guidance (Apple): give players "an active role", start "self-directed gameplay as soon as possible", "teach one step at a time", let players "demonstrate competency before moving on", "allow them to demonstrate what they've learned by playing unguided"; avoid splash screens, menus and agreements at launch; provide a replayable "How to Play" (Super Fowlst); Clash Royale splits onboarding into "five short tutorials" with decreasing guidance. — [Apple, Onboarding for Games](https://developer.apple.com/app-store/onboarding-for-games/)
- An Apple WWDC 2017 talk (session 811) is reported in search summaries to mention the Reigns developer removing a floating hand; the reasoning was not retrieved. — [WWDC 2017 session 811](https://developer.apple.com/kr/videos/play/wwdc2017/811/?time=258) (via search summary only; unverified)
- Light-Bot's tutorial is described as using arrows and "slight fading" to highlight interface parts and each command. — [WPI IMGD game analysis of Light-Bot](https://web.cs.wpi.edu/~rich/courses/imgd4600-c13/analyses/Light-Bot/pantaryl-game-analysis.html)
- Reviewer/industry write-up: King's Crush Solitaire cited for minimal hand-holding and natural progression; amount of hand-holding should depend on audience. — [PlaytestCloud, Metacore Core Talks on FTUE](https://start.playtestcloud.com/blog/perfecting-the-first-time-user-experience-in-mobile-games) (via search summary)

### Inferences
- A defensible pattern for both apps: no demo at first; if no correct input within a delay (Roblox's example ~10 s), show a single animated cue on the one target; remove it permanently after the first success. This is inference, not measured.
- Dimming everything except the target is documented; hard input blocking is not addressed by the sources found and is better replaced by a board where only the target produces a change (Voinov/Portal gating).

### Gaps
- No sourced list of which notable games use an animated ghost hand, when it appears, or whether it stops after first success; no King/Supercell/Rovio/Zynga/Deconstructor of Fun/GameRefinery analytics found.
- Reigns floating-hand removal rationale not retrieved.

## 3. Lights-out style puzzles: how the toggle-neighbours rule is taught

### Takeaway
No source shows any Lights Out product teaching the rule step by step; the classic handheld presents a 5×5 pattern directly, and Simon Tatham's Flip teaches by drawing on every square a small diagram of exactly which squares it will flip. The 3×3 ancestor (Merlin's Magic Square) is the historical "small board".

### Cited Findings
- Rules: 5×5 grid; pressing a light toggles it and its adjacent lights; goal is all lights off, preferably in few presses; puzzles start from a random or stored pattern. Tiger version patented in the US on 23 May 1995; descends from Parker Brothers' Merlin (1970s), which had a 3×3 game with similar rules. — [Wikipedia, Lights Out (game)](https://en.wikipedia.org/wiki/Lights_Out_(game))
- Merlin (1978) Magic Square is played on a 3×3 board; Lights Out Deluxe (6×6) has normal, Lit-Only and Toggle modes, each with "+" or "×" move shapes, and "150 built-in puzzles" per combination; Lights Out 2000 uses three states (off/red/green) and its built-in puzzles need "between 5 and 24 moves"; reissued classic has the same built-in puzzles as the original. — [Jaap's Puzzle Page, Lights Out](https://jaapsch.net/puzzles/lights.htm)
- The original 1995 Tiger rules booklet text was not found; a manuals.plus listing is a generic setup guide. — [manuals.plus](https://manuals.plus/asin/B000UHABZC)
- Simon Tatham's Flip: goal is all squares light; each square "shows a small diagram" of which squares it affects; default shape type "Crosses" (self plus four neighbours; fewer at edges/corners) or "Random" per-square shapes; Width/Height set under Custom; the only help is "Solve", which marks squares in red to click, and clicking an unmarked square adds a red mark meaning that move must be undone. — [Flip documentation](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/flip.html)

### Inferences
- Flip's per-cell glyph is a wordless rule statement that works even for irregular shapes; for Dimloom, a press-preview (hover/touch-down shows the plus) or a first board where the plus is the whole puzzle (a 1×1 or a single centre press on 3×3 that clears a lit plus) carries the same information.
- Lights Out 2000's minimum of 5 moves suggests the commercial products did not start with 1-move puzzles; a 1-press opener would be a deliberate departure.
- Flip's Solve marks with "undo this" red marks are a non-punitive failure/recovery model directly usable in Dimloom.

### Gaps
- No source describes a lights-out app that starts with 1×1, 1×3 or 3×3 boards and grows to 5×5; no first-puzzle data for the 1995 handheld.

## 4. Logic/circuit and children's programming games: how inputs, outputs, first gate, checking and failure are taught

### Takeaway
Two poles: Turing Complete/NandGame teach by toggling inputs and observing a gate, then building gates from NAND with automatic truth-table tests; Zachtronics deliberately teaches via a dense printed-style manual and is stated by its designers to be niche. For ages ~10, Lightbot (arrows/fading highlights, Hour of Code version with 7/6/5 levels across basics, procedures, loops) and Kodable (drag arrows, maze) are the sourced kid-facing models.

### Cited Findings
- Turing Complete: the NAND Gate level (after the intro level Crude Awakening) asks the player to figure out the NAND's behaviour; truth table 00→1, 01→1, 10→1, 11→0; NOT Gate level asks for output opposite to input; AND Gate is solved with one NAND plus NOT on its output. — [turingcomplete.wiki search summary, Level/NAND Gate](https://turingcomplete.wiki/wiki/Level/NAND_Gate) (page returned 404 on fetch; data from search index); [StrategyWiki AND Gate](https://strategywiki.org/wiki/Turing_Complete/AND_Gate) (search summary; fetch returned 403)
- TIS-100, designer said (Zach Barth, Gamasutra): the manual is "a 14-page technical manual that we designed, printed out, marked up and scanned back in again"; players are told to print it; the tutorial essentially says read the manual, which Barth calls "pretty effective"; Matthew Burns: "TIS-100 as a game almost pushes you away", "not designed to be this widely-accessible game". — [Game Developer, Designing Zachtronics' TIS-100](https://gamedeveloper.com/design/-things-we-create-tell-people-who-we-are-designing-zachtronics-i-tis-100-i-)
- Shenzhen I/O reportedly avoided a tutorial in favour of a dense manual with narrative woven in. — [Wikipedia, Shenzhen I/O](https://en.wikipedia.org/wiki/Shenzhen_I/O)
- Academic: TIS-100 is "minimalist, punishingly difficult" with little guidance beyond a jargon-heavy manual. — [Phipps, Game Studies 24(1)](https://gamestudies.org/2401/articles/phipps) (via search summary)
- Lightbot: tutorial highlights the interface and each command with arrows and fading; puzzles "slowly build off of one another" with new information "every few levels"; command counter (max 32). — [WPI Light-Bot analysis](https://web.cs.wpi.edu/~rich/courses/imgd4600-c13/analyses/Light-Bot/pantaryl-game-analysis.html). Hour of Code edition: basic, procedures, loops with 7, 6, 5 levels; a classroom plan says the first 3 levels are played following in-game instructions and new instructions are introduced as levels are completed. — [Lightbot solutions PDF / course pages via search](https://www.lightbot.com/LightbotSolns.pdf); [Willamette Lightbot intro](https://people.willamette.edu/~fruehr/141/lightbotintro.html)
- Kodable: aimed at K–2; students drag arrows into a command space to roll the Fuzz through a maze; teachers often walk the first 5 maze levels as a group. — [Seesaw Hour of Code with Kodable](https://app.seesaw.me/activities/atucxu/hour-of-code-with-kodable); [Kodable unplugged sequence activity](https://kodable.com/learn/unplugged-sequence-activity-fall)
- Mobile logic-gate apps (store descriptions, not reviews): Circuit Snap (iPad) starts players "with two basic logic gates" and unlocks more; includes in-game descriptions of components. Circuitry (iPad) has 21 problems that unlock components plus a Playground mode. Make it True asks players to choose input values or replace broken parts to output 1. — [Circuit Snap](https://apps.apple.com/us/app/circuit-snap/id6476235540); [Circuitry](https://apps.apple.com/us/app/id959536839); [Make it True](https://apps.apple.com/ua/app/make-it-true-solve-circuits/id1536287319)
- Player feedback on an itch.io logic-gate game: one player could not beat level 0 and asked for a tutorial; another argued for "considerably easier levels at the beginning" instead of a separate tutorial. — [itch.io comment thread](https://itch.io/post/8414113)

### Inferences
- For Wiretinker (10+): the Turing Complete opener (toggle two inputs, watch one output lamp) plus Make it True's "set inputs so the lamp lights" is the lowest-barrier first task; construction (wiring a gate) should come second. Zachtronics' manual-first model is explicitly framed by its designers as anti-accessible and is unsuitable as the primary path for children.
- Lightbot's and Kodable's evidence shows kid-facing logic games still rely on arrows/highlights and, in classrooms, an adult; a wordless Wiretinker must replace the adult with very small first levels.

### Gaps
- "Circuit Scramble" could not be verified as a mobile app; searches returned only a physical game on itch.io by heraclies ([itch.io](https://heraclies.itch.io/circuit-scramble)). No first-level description found.
- Not retrieved: NandGame first-level details (site fetch returned only title), Human Resource Machine Year 1, Logic World, Silicon Zeroes, KOHCTPYKTOP, Code Spark, Robot Turtles, academic papers on Lightbot/Kodable onboarding, Turing Complete failure-feedback presentation.

## 5. Onboarding for single-purpose Mac/desktop utilities (empty states, sample content)

### Takeaway
General guidance treats the first-run empty state as the onboarding: explain purpose and give one clear way to start; avoid dead-end empty screens; place instructional content next to the UI it refers to. No Apple-specific guidance on "drop a file here" or preloaded sample documents was found.

### Cited Findings
- Apple HIG: onboarding happens after launch; instruction about a specific area should appear near it; keep any required onboarding brief. — [Apple HIG, Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding) (via search summary)
- NN/g: empty states are common during onboarding and initial use, especially in unconfigured complex apps. — [NN/g, Empty state interface design](https://nngroup.com/articles/empty-state-interface-design)
- Smashing Magazine: avoid dead ends where an empty screen gives no guidance or examples; design the empty state to encourage activity. — [Smashing, Role of empty states in onboarding](https://smashingmagazine.com/2017/02/user-onboarding-empty-states-mobile-apps)

### Inferences
- For a puzzle app, the analogue of "preloaded sample document" is opening straight onto a playable first board rather than a menu, which also matches Apple's "avoid splash screens, menus" at launch.

### Gaps
- No sourced named Mac utility examples (drop zones, sample files) were collected in this pass.
