# Poise Orientation, Sparse Story & Universal Corner Control Standard

> **Status: Authoritative (Dec 18, 2026).**
> **This standard explicitly supersedes Poise's earlier wordless-only rule for orientation and story.**
> It applies to **every Recluse Studio app** — games, tools, utilities, and microapps — on **iOS and macOS**, built or maintained by any bot or engineer.

---

## Why This Exists

Calm computing and wordless affordance remain the visual backbone of Poise, **not** an excuse for a first-time user to stare at a screen wondering what to touch, or for a game to feel mute when a few well-chosen words would carry its soul.

1. **Orientation may be wordless by default, but it MUST work.** If a new player or user hesitates or fails to grasp the core interaction, silence has failed.
2. **Story and framing deserve sparse, elegant words.** A game's premise, atmosphere, and emotional turns — and a utility's calm framing — land deeper with restrained, literary prose than with total muteness.
3. **Every Recluse Studio app is controlled from one consistent corner.** Whether it is a puzzle game, a focus blocker, a sound mixer, a document scanner, or a writing tool, the player or user controls it from a compact one-thumb corner cluster (right or left thumb, mirrored) with a flick-up second row of options using the default Recluse Studio icon set (`PoiseMark`).

---

## Research Foundations & Citations

### 1. Teaching Through Affordance, Structure & Play (Indie & Classic Game Design)
- **Nintendo's World 1-1 & *Kishotenketsu* (4-Step Level Design)**: Shigeru Miyamoto's *Super Mario Bros.* World 1-1 and Koichi Hayashida's *Super Mario 3D World* introduce every mechanic in four beats — *Ki* (safe introduction), *Sho* (development in a slightly varied context), *Ten* (twist or combination), *Ketsu* (conclusion/mastery) — without walls of text.
  - Mark Brown, *Game Maker's Toolkit*, "Super Mario 3D World's 4 Step Level Design" (2015): https://www.youtube.com/watch?v=dBmIkEvEBtA
  - Mark Brown, *Game Maker's Toolkit*, "Analysing Mario to Master Super Mario Maker" (2015): https://www.youtube.com/watch?v=e0c5Le1vGp4
  - Game Developer, "How Miyamoto built *Super Mario Bros.*' legendary World 1-1": https://www.gamedeveloper.com/design/how-miyamoto-built-i-super-mario-bros-i-legendary-world-1-1
- **Prime, Teach, Observe**: Asher Vollmer's Independent Games Summit GDC talk establishes priming the player's attention, teaching in a low-stakes moment, and observing whether they actually absorbed the rule before escalating.
  - Asher Vollmer, GDC Vault, "Prime, Teach, Observe: Tutorializing Innovative Mechanics": https://www.gdcvault.com/play/1020512/Prime-Teach-Observe-Tutorializing-Innovative
- **UX of Onboarding & Cognitive Load**: Celia Hodent's GDC 2016 talk (*The Gamer's Brain*) demonstrates that working memory is sharply bounded; onboarding fails when it dumps multiple rules upfront instead of teaching one affordance in context and verifying comprehension.
  - Celia Hodent, "The Gamer's Brain, Part 2: UX of Onboarding and Player Engagement (GDC16)": https://celiahodent.com/gamers-brain-ux-onboarding/
- **One Idea Per Authored Step (*Baba Is You*, *The Witness*, *Mini Metro*)**:
  - Arvi Teikari (*Baba Is You*, GDC Vault "Reading the Rules of *Baba Is You*": https://www.gdcvault.com/play/1026590/Reading-the-Rules-of-Baba): eight authored opening levels, one single concept per level, zero instructional walls.
  - Jonathan Blow (*The Witness*): isolated progression panels that force understanding of one rule variant before unlocking the next.
  - Dinosaur Polo Club (*Mini Metro*): introduces one visual mechanic at a time using clean geometry and immediate feedback (Beizhen Hu: https://beizhenhu.wordpress.com/2017/03/23/mini-metro/).
- **Safe First Moments & Environmental Affordances (*Celeste*, *Hollow Knight*, *Inside*, *Limbo*, *Gris*, *Alto's Odyssey*, *Alba*)**:
  - Matt Thorson (*Celeste*, GDC Vault "Level Design Workshop: Designing *Celeste*": https://www.gdcvault.com/play/1024307/Level-Design-Workshop-Designing-Celeste): diegetic Bird cues and safe practice spaces before hazards; dash withheld until narratively earned.
  - *Hollow Knight*: one-exit opening corridor teaches movement implicitly before opening the map.
  - Playdead (*Limbo*, *Inside*): environmental affordances (handles imply pulling, light implies safety, traps imply danger) teach every verb within minutes without breaking immersion (Game Developer: https://www.gamedeveloper.com/design/inside-teaching-through-level-design).
  - *Gris* & *Alto's Odyssey*: flow-first openings with zero fail states during initial teaching and subtle motion cues instead of cluttering arrows.
  - *Alba: A Wildlife Adventure*: low-pressure prologue teaching core photography/controls with optional gentle hints if the player stalls.

### 2. Sparse, Elegant Words for Story & Framing
- ***Florence*** (Ken Wong / Mountains): emotional storytelling across 20 brief vignettes where tactile interaction carries the metaphor and prose stays spare (Game Developer: https://www.gamedeveloper.com/audio/designing-i-florence-i-to-convey-the-ineffable-feeling-of-being-in-love; Milanote: https://milanote.com/the-work/lead-designer-of-monument-valley-deconstructs-his-latest-game-florence).
- ***Monument Valley*** (ustwo / Ken Wong): sparse poetic chapter titles and short, unhurried lines frame wordless architectural puzzles with wonder.
- ***Journey*** (thatgamecompany): wordless play anchored by evocative visual symbols and minimal framing (Jesper Juul: https://www.jesperjuul.net/text/journey/).
- ***Kentucky Route Zero*** (Cardboard Computer): literary restraint, quiet pacing, and deliberate negative space (GDC Vault, "Designing for Mystery in *Kentucky Route Zero*": https://gdcvault.com/play/1019079/Designing-for-Mystery-in-Kentucky).

### 3. Mobile One-Thumb Ergonomics & Touch Targets
- **Steven Hoober's Field Study (2013)**: Direct observation of 1,333 mobile users found **49%** hold and operate their phone one-handed with a single thumb, **36%** cradle with one hand and touch with one thumb, and **15%** use two thumbs; among one-handed users, **67%** used their right thumb and **33%** used their left thumb. Users also shift grips during sessions.
  - Steven Hoober, UXmatters, "How Do Users Really Hold Mobile Devices?" (2013): https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php/
  - Smashing Magazine, "The Thumb Zone: Designing For Mobile Users" (2016): https://www.smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users/
- **Apple Human Interface Guidelines**: Minimum **44x44 pt** hit region for all interactive controls, with **60x60 pt** comfortable touch targets and primary controls placed in the lower reachability band.
  - Apple HIG, Buttons & Designing for iOS: https://developer.apple.com/design/human-interface-guidelines/buttons.md, https://developer.apple.com/design/human-interface-guidelines/designing-for-ios.md

---

## Part I - Orientation Rules (All Recluse Studio Apps)

Every rule below is concrete, testable, and required before shipping or updating any Recluse Studio app (game, tool, utility, or microapp).

- **OR-1 Safe First Moment (Zero-Penalty Sandbox)**: Within the first 10 seconds of launch, the app presents a single primary interaction in a safe space where failure is impossible or immediately reversible.
- **OR-2 One Idea at a Time (*Kishotenketsu* Progression)**: Introduce one core verb safely (Introduction), repeat it in one lightly varied context (Development), introduce one twist or second verb only after the first succeeds (Twist), and confirm mastery (Conclusion). Never stack two unlearned concepts on the same screen or step.
- **OR-3 Wordless by Default, Calm Words When Silence Fails**: Begin with visual affordance, spatial contrast, motion, or a ghost gesture (`PoiseMark` / `HintLadderController`). If a first-time user stalls for **> 8 seconds** or misses the same step **twice**, reveal a single calm micro-caption (**<= 8 words**, plain sentence, no `!`, no marketing fluff). Wordless is the aesthetic default — **never** an excuse for a stuck user.
- **OR-4 First-Time Comprehension Gate (Mandatory Verification)**: Every app must pass a cold-start verification: a first-time user (or a zero-context cold-start test script/walkthrough) must understand and complete the core action within **60 seconds** with zero outside explanation. If they stall > 10 seconds or misread an affordance, the orientation fails QA and must be fixed before release.
- **OR-5 No Modal Tutorial Walls or Carousel Slides**: Never ship multi-page onboarding carousels, full-screen dimmed tooltip parades, or "Next (1/5)" banners. Teach directly inside the live playfield or live workspace.
- **OR-6 Immediate Live Workspace for Tools, Utilities & Microapps**: Non-game apps (sound mixers, focus blockers, scanners, writers, developer tools) open directly into a live, usable workspace with one clear primary affordance — never an empty dead screen requiring configuration before the user can feel what the app does.
- **OR-7 Replayable Quiet Help Without Losing State**: Orientation or quiet help must always be re-enterable from the corner control's second row (`sys.hint` or `nav.door`) without losing the current game state, scan, mix, or draft.
- **OR-8 Accessibility Parity**: Every orientation cue must provide a VoiceOver label, a Reduced Motion static equivalent (no required animation to understand the cue), and Dynamic Type scaling.

---

## Part II - Sparse, Elegant Story & Framing Rules

This explicitly supersedes the wordless-only rule for narrative and framing text.

- **ST-1 Tone**: Quiet, literary, human, unhurried. Never cute, never jokey, never hyped, never exclamation marks (`!`).
- **ST-2 Hard Length Budgets** (enforced programmatically by `PoiseStoryRules.validate`):
  - **Opening premise / epigraph**: <= 12 words (1 line).
  - **Story beat / chapter line**: 1-2 short sentences, <= 24 words total.
  - **Orientation micro-caption fallback**: <= 8 words.
  - **Tool / utility / microapp framing line** (empty state, shield, mode header): 1 calm factual line, <= 14 words.
- **ST-3 Placement & Typography**: Set in Poise serif (`PoiseTypography.title` / `PoiseTypography.reading`) with generous negative space on quiet ground (`Color.poiseGround`). Never overlap active touch targets, never use speech-bubble clutter, and never ship scrolling walls of lore.
- **ST-4 Pacing & Advance**: Appear only at natural breath points (opening, chapter threshold, completion, calm pause). Never interrupt mid-gesture or mid-flow. Always dismissible on tap/key; if auto-advancing, never faster than 200 WPM (and wait for tap under Reduced Motion or VoiceOver).
- **ST-5 Separation of Story and Mechanics**: Story words carry mood, place, and stakes. Orientation affordances carry mechanics. Never bury button instructions inside narrative prose.
- **ST-6 Localization & Dynamic Type**: Every story and framing string lives in localizable string tables and scales with system Dynamic Type.

---

## Part III - Universal One-Thumb Corner Control Standard

Applies to **every Recluse Studio app** — games, tools, utilities, and microapps, on iOS and macOS.

- **CC-1 Single Corner Real Estate**: All persistent app or game controls live in one compact corner cluster anchored to the bottom-right (default) or bottom-left corner inside the safe area. No scattered top-bar toolbars, floating hamburger menus, or competing HUD chrome.
- **CC-2 Right or Left Thumb (Mirrored Setting)**: The user chooses `.right` or `.left` thumb (`PoiseHandedness` / `HandedLayout`). Switching hand mirrors both the corner anchor and the horizontal order of controls so the highest-frequency action stays closest to the outer thumb corner.
- **CC-3 Primary Row (Core Actions)**: The primary row sits directly under the thumb and holds **1-4 core actions** using the default Recluse Studio icon set (`PoiseMark`). Targets are **>= 60x60 pt** on touch (iOS) and **>= 44x44 pt** on pointer/macOS.
- **CC-4 Flick Up for Second Row of Options**: Flicking upward from the corner cluster (**>= 36 pt** upward travel within **220 ms**, or dragging upward past the threshold within a **+/-35 deg** cone of straight up) reveals the **second row of options** stacked directly above the primary row (1-5 options, also using default `PoiseMark` icons — e.g. `sys.undo`, `sys.hint`, `sys.sound`, `sys.save`, `nav.door`). Tapping outside, flicking down, pressing Escape, or picking an option dismisses the second row cleanly.
- **CC-5 Accessible Tap / Pointer / Keyboard Alternative**: Every flick-up gesture MUST have a non-flick alternative: a quiet expand/collapse toggle button on the cluster, VoiceOver custom actions, keyboard Escape/Space support, and click/tap selection under Reduced Motion and macOS pointer use.
- **CC-6 Default Recluse Studio Icons Only (`PoiseMark`)**: Both rows use only the canonical monoline marks in `PoiseValues.names` (`act.*`, `nav.*`, `state.*`, `sys.*`). Never mix in SF Symbols, emoji, or one-off icon packs.
- **CC-7 Signature Poise Visuals, Motion & Haptics**: Translucent Poise ground (`#111115` / `#15151a` surface, `#ecebe6` bone ink, hairline border), `140 ms` answer / `600 ms` settle curves (`PoiseMotion`), instant cross-fade under Reduced Motion, and subtle iOS light impact haptics when opening the second row or triggering an action.
- **CC-8 Shared Implementation Across Games & Non-Games**:
  - **All SwiftUI apps (tools, utilities, microapps, iOS & macOS, and lightweight games)**: drop in `PoiseCornerControl` directly from `PoiseKit` (`kits/swift/Sources/PoiseKit/PoiseCornerControl.swift`).
  - **Games using `recluse-games/kit/shell`**: use `ArcControlsView` (which depends on `PoiseKit`, shares the same `PoiseMark` icons, handedness mirroring, flick-up second row/ring, and tap/accessibility fallback without breaking existing game APIs).

---

## Ship Checklist (Required on Every App)

- [ ] **OR-1** First 10 seconds present one safe, zero-penalty core interaction.
- [ ] **OR-2** Mechanics introduce one idea at a time (*kishotenketsu*), never stacked.
- [ ] **OR-3** Wordless by default; calm micro-caption (<= 8 words) appears if user stalls > 8 s or misses twice.
- [ ] **OR-4** Cold-start comprehension gate passed (first-time user completes core action in <= 60 s with zero outside help).
- [ ] **OR-5 / OR-6** Zero modal tutorial carousels; tools/microapps open into a live workspace.
- [ ] **OR-7 / OR-8** Help is re-enterable from the second row without losing state; VoiceOver + Reduced Motion verified.
- [ ] **ST-1..ST-6** Story/framing copy passes `PoiseStoryRules.validate` (word budgets, zero `!`, Poise serif, natural breath points).
- [ ] **CC-1..CC-8** All persistent controls live in the one-thumb corner cluster (`PoiseCornerControl` or `recluse-games/kit/shell`), right/left thumb mirrored, flick-up second row with tap/accessibility fallback, `PoiseMark` icons only, >= 44 pt / 60 pt targets.
