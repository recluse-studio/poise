# Baseline Part I: calm computing

Adopted 2 December 2026 at Drew's direction ("Make sure you have a strong store of calm computing research ... And bake that into the games too ... and the productivity apps"). Binding for every Recluse microapp alongside BASELINE.md, ATMOSPHERE.md (part G) and SOUND-AND-LIGHT.md (part H).

Evidence, reasoning and sources: `../reports/Calm computing for games and tools.md`; raw notes in `../research_notes/Calm computing for games and tools/`. The rules and the amendment table below are copied from that report's final section without change. Where a rule here amends G, H or C, this file governs.

## Rules (47)

Proposed as `BASELINE.md` Part I, or as an addendum file `CALM.md` beside ATMOSPHERE.md and SOUND-AND-LIGHT.md. Tags: **[M]** measured evidence (with "extrapolated" where the population or setting differs), **[P]** principle or platform rule (essayists, standards bodies, Apple, W3C, ICO, established design practice), **[I]** inference to be calibrated by testing. Thresholds marked "my figure" are judgement calls with no source behind them.

### (a) All apps

1. **[M]** No push or local notifications and no app-icon or Dock badge. Basis: Stothart (attention cost when ignored), Kushlev, Fitz; Apple HIG on badges.
2. **[P]** No alert, prompt, tip or permission request at launch. Request any system permission only when the user invokes the feature that needs it; the games need none. Basis: Apple HIG Alerts; Case principle 1.
3. **[P]** No custom rating or review prompt, ever. Utilities may call the system prompt only after repeated successful completions, at a natural stopping point, and never in response to a button tap. Games call no rating prompt at all. Basis: Apple HIG Ratings; Apple 1.3.
4. **[P]** No timers, countdowns, streaks, daily rewards, lives, energy, time-limited content, leaderboards or "welcome back" rewards. Basis: Horseshoe; Zagal et al.; ICO; Radesky (prevalence).
5. **[P]** Assign every cue one attention level (ignore, change blind, make aware, interrupt). "Interrupt" is reserved for outcomes the user caused. "Demand attention" is never used. Each app plan lists its cues with their levels. Basis: Matthews; Pousman & Stasko; Weiser & Brown's "offer, but not demand".
6. **[P]** Any auto-starting motion that lasts more than 5 s can be stopped by an in-app control and also stops when the operating system's Reduce Motion is on. Both settings persist. Basis: WCAG 2.2.2 (applied to native apps by inference); Apple HIG Motion.
7. **[P]** With Reduce Motion or the in-app still control on, interaction-triggered motion (squash, shake, slide and scale transitions, parallax, camera moves) becomes a crossfade or a static change, unless it is essential instruction. Basis: WCAG 2.3.3; Apple HIG Accessibility.
8. **[P]** Nothing flashes more than three times in any second, and no event changes the luminance of the whole screen at once. Basis: WCAG 2.3.1; Horseshoe (sudden bright stimuli). The whole-screen clause is my extension.
9. **[I]** No large or full-screen layer oscillates steadily near 0.2 Hz (one cycle every 3 to 7 s). Breathing and swaying stay local or irregular. Basis: Apple's visionOS guidance, extrapolated.
10. **[M]** High saturation is reserved for the live-target accent. Backgrounds, atmosphere and chrome stay low in saturation, and dark scenes keep luminous, warm light pools rather than sitting near black. Basis: Valdez & Mehrabian; Wilms & Oberfeld; Calm Tech CT4.
11. **[P]** Live targets and meaningful graphics keep at least 3:1 contrast with their surroundings *while atmosphere is running*. Text keeps 4.5:1. No meaning is carried by colour alone. Basis: WCAG 1.4.11 and 1.4.3; Apple HIG Accessibility.
12. **[P]** Every app works fully offline. No account is required, nothing sends data off the device, and no third-party analytics or advertising code is included. Basis: Apple 1.3; ICO data-free core; Case principle 6.
13. **[M]** The app autosaves at every natural stop and on backgrounding. On return it restores the exact place: level or scene, objects, zoom and selection. Basis: Mark et al. 2005 (lost cues hinder resumption); ICO.
14. **[P]** Failure is visible and closed. Losing audio, storage or permissions never blocks play or editing, and never produces a partial or unsafe output. Basis: Case principle 6.
15. **[P]** Sound respects the device. It follows the Ring/Silent switch on iPhone and mixes with the user's audio rather than stopping it. One control turns all app sound off and persists. Nothing requires sound to be understood. Basis: Calm Tech CT5; Apple AVAudioSession `ambient`; Apple HIG Motion (redundancy).
16. **[I]** Left alone, the app escalates nothing. No sound rises, no prompt appears and no timer counts, and the device may auto-lock as normal. The idle timer is disabled only during playback the user started. Basis: Weiser & Brown; Stothart.
17. **[I]** No store text, screenshot caption or in-app claim says the app reduces stress, restores attention or improves wellbeing. Basis: Ohly et al.; de Witte (effects are modest and context-dependent).
18. **[M]** Before submission, three to five reviewers check each app against Mankoff's ambient heuristics and this Part, rating severity. Basis: Mankoff et al. 2003.
19. **[I]** Automated checks confirm that there are no notification or badge calls, that the still control and Reduce Motion freeze all ambient motion, that captured frame sequences show no more than three flashes per second, that targets meet 3:1 with atmosphere on, and that sound-off persists across relaunch.

### (b) Games (Dimloom, Wiretinker, Wellroads, Reedpost)

20. **[P]** Safety, abundance and softness. There is no chase, no death or fail screen, no jump scare and no sudden loud or bright stimulus. Darkness frames the refuge but never threatens the player. Characters who need help (the dragon) never decay, worsen or complain over time. Basis: Project Horseshoe; Waszkiewicz on dissonant coziness.
21. **[P]** Every puzzle is fully visible on one screen. Undo and restart are unlimited and free. No timer, star rating or move score is shown as a judgement. Basis: Monument Valley; Stålberg; baseline C3.
22. **[M]** (extrapolated from ages 1 to 5) Each solved puzzle or story beat ends on a still, quiet resting frame that is already saved. The next level starts only on the player's tap. There is no autoplay, countdown or "one more" prompt. Basis: Hiniker et al. 2016 and 2018; ICO natural breaks.
23. **[I]** Each game has a finite, authored ending that gives closure. Free play after the ending is optional and unpressured. Basis: Hiniker; Horseshoe.
24. **[P]** An in-app **still** control, a single wordless icon on the level-grid or settings screen and never in the play bar, freezes fog, critters, swaying and living light into G4's composed still. It persists and works alongside Reduce Motion. Basis: WCAG 2.2.2; Apple HIG "make motion optional". Placement keeps it outside the A5 play vocabulary and B8's growing bar.
25. **[P]** Ambient elements stay at the "change blind" level. They change no state, move no faster than G2's 2–8 game px/s, shift values by no more than 1–2 ramp steps, and never use the target's salient feature or the accent ramp. Basis: Mankoff "peripherality"; Matthews; baseline A9.
26. **[I]** No ambient element lands on, orbits, points at or lights a live target, and no ambient event coincides with a correct move in a way that could read as feedback. Basis: Mankoff ("notice because the data changed").
27. **[I]** Living-light flicker changes any light pool by one ramp step at a time, at most 2 steps per second (my figure, below the WCAG ceiling). Pools stay local. No lightning or other full-scene flash. Basis: WCAG 2.3.1; Horseshoe.
28. **[I]** Light from a solved step rises in band steps over at least 0.5 s and then settles (my figure). With the still control or Reduce Motion on, it is a single step change, as H3 already states.
29. **[M]** Atmosphere favours water, foliage, sky and slow drift, with noise fields tuned to middling complexity (a target of roughly fractal dimension D 1.3–1.5) rather than sparse or cluttered texture. This is a design aim, not a health claim. Basis: Ulrich 1991; fractal preference studies.
30. **[M]** The generative score includes real rests. Every phrase cycle allows at least one bar with no voice sounding except the ambience bed (my figure). Basis: Bernardi et al. (relaxation was strongest in the pause).
31. **[I]** Gothic harmony stays warm. Consonant intervals and soft timbres carry the minor modes, with no alarm-like intervals, no rising-tension figures and no low, sustained, solo drones alone for long passages. Basis: LaGuardia reaction to *Music for Airports*; Eno's "as ignorable as it is interesting".
32. **[I]** Loudness is bounded both ways. Music sits under effects (H4), but no effect peaks more than about 6 dB above the ambience-and-music bed, and no transient is louder than the milestone phrase. The default master level is conservative (my figures). Basis: Alvarsson (~50 dB nature stimulus); Horseshoe on loud stimuli.
33. **[I]** After about 3 minutes without input (my figure), the score thins to the ambience bed. It returns, fading in over bars, on the next touch. Basis: Bernardi; rule 16.
34. **[I]** Hints are visual and silent. No sound ever calls an idle player. Basis: Stothart; rule 16.
35. **[I]** The idle and failure triggers of the hint ladder (C4) apply only to lessons whose skill has not graduated (F1 lesson script). After graduation, a hint comes only when the player taps the hint control. Basis: Weiser & Brown's "offer, but not demand"; slow technology; expertise reversal (earlier report).
36. **[P]** With Reduce Motion or the still control on, the C2 wrong-attempt shake becomes a still mark plus its sound, the C4 pulse becomes a static highlight, and scene changes become crossfades. The ghost-hand demonstration still plays, as essential instruction, but the camera does not move. Basis: WCAG 2.3.3 (essential exception).
37. **[P]** Any link out (for example to recluse.studio) sits behind a parental gate a 10-year-old cannot pass by chance. The games have no purchases, ads or third-party analytics in play. Basis: Apple 1.3 Kids Category; ICO Standard 13.

### (c) Productivity utilities (Veilmote and later)

38. **[M]** The utility never starts contact. There is no notification, badge, launch-at-login item, in-app update prompt, launch alert or tip. Any necessary message appears only at the save or export boundary. Basis: Adamczyk & Bailey; Mark et al.; Apple HIG.
39. **[P]** Saving writes a new file by default and never overwrites the original, so no confirmation alert is needed. If an overwrite option exists at all, it is the one uncommon irreversible action that gets an alert, with a named action button and Cancel not set as the default. Basis: Apple HIG Alerts; W3C COGA "Let Users Go Back".
40. **[M]** Redaction is opaque fill only. Blur, pixelation and swirl are not offered as redaction, under any label. Basis: Hill et al. 2016; Bishop Fox Unredacter.
41. **[I]** The output is freshly encoded from flattened pixels, with no layers, no original bytes and no carried-over metadata. A test confirms that the covered pixel values are exactly the fill colour and that the file contains no trace of the source image's bytes. Basis: aCropalypse; Manafort filing (documented incidents).
42. **[M]** Drawing, moving and resizing a box responds within 0.1 s. Saving a typical screenshot finishes within about 1 s with no progress display. Anything over 10 s shows determinate progress and a cancel control. Basis: Miller; Card et al. via NN/g.
43. **[P]** Completion is one inline confirmation that stays until the next action. It reveals the saved file and states the structural guarantee in a few words, such as "Saved as a new image; covered areas are solid pixels". It is never an alert, a toast that times out, an upsell or a rating request. Basis: Apple HIG on time-boxed UI and alerts; COGA "Clearly state the results".
44. **[I]** After completion the window rests in a finished state and invites nothing further. Basis: breakpoint literature; Apple HIG Ratings on natural stopping points.
45. **[P]** The utility is fully operable from the keyboard: draw, nudge and resize with the arrow keys, plus ⌘Z, ⌘S and Esc, without overriding system shortcuts. VoiceOver reports how many regions are covered, where they are, and the export result. Increase Contrast is supported. Basis: Apple HIG Accessibility; COGA.
46. **[I]** Utilities carry no ambient motion, soundtrack or atmosphere. Chrome is still at rest, sound is limited to system sounds, and the pixel house style applies to chrome only (E4).
47. **[M]** One job per utility. Adjacent jobs (annotation, capture, sharing, blur) become separate products, not features. The plan states the one job, and any proposed feature is tested against it. Basis: Thompson, Hamilton & Rust 2005; McIlroy et al. 1978.

### Where Part I amends the existing baseline

| Existing rule | Amendment | From rule |
|---|---|---|
| BASELINE C2 (comic wrong attempt, "shake") | Under Reduce Motion or the still control, the shake becomes a still mark plus sound | 36 |
| BASELINE C4 (hint ladder) | Idle and three-wrong triggers apply only to ungraduated lessons; after that, hints come only on request; hints are silent; the pulse becomes a static highlight under Reduce Motion | 34, 35, 36 |
| BASELINE C6 (hints can be switched off) | Unchanged; the hint control used after graduation is the same component | 35 |
| BASELINE F4 (cold-start test) | Adds the Self-Assessment Manikin before and after a fixed session, an observation of unprompted stopping at a natural endpoint, a one-to-two-second glance check, and a pre-test review against the ambient heuristics; questions only at session boundaries | 18, 22 |
| BASELINE E4 (photograph never pixelated) | Reinforced: pixelation is also banned as a redaction mode | 40 |
| ATMOSPHERE G4 (reduced motion freezes atmosphere) | Adds an in-app still control, because the operating-system setting alone does not meet WCAG 2.2.2; critters and ambient light must never land on or light a target | 24, 26 |
| ATMOSPHERE G2 (motion speeds) | Unchanged speeds; adds the rule against steady full-layer oscillation near 0.2 Hz and the middling-complexity target for noise | 9, 29 |
| SOUND-AND-LIGHT H1 (soundtrack) | Adds required rests, warm Gothic harmony, and thinning to the ambience bed after about 3 minutes idle | 30, 31, 33 |
| SOUND-AND-LIGHT H2 (respect the device; "audio ducks for other apps") | Clarified: use the `ambient` category so the game follows the silent switch and *mixes* with the player's audio; one all-sound-off control that persists | 15 |
| SOUND-AND-LIGHT H3 (lights flicker; event light) | Flicker capped at one ramp step at a time and 2 steps a second, local pools only, no full-scene flash or lightning; event light rises over at least 0.5 s | 8, 27, 28 |
| SOUND-AND-LIGHT H4 (music peaks below effects) | Adds an upper bound: effects no more than about 6 dB above the bed; no transient louder than the milestone phrase | 32 |
| APP-PLANS Veilmote, first minute step 2 (ghost pointer after 10 s) | Runs only on the sample picture, once, in the first session; never over the user's own image | 38 |

No rule in Part I contradicts Parts A, B, D or E. Rule 24 places the still control outside the play bar specifically so that it does not count against A1's two-novel-item budget, A5's vocabulary of at most 8 symbols, or B8's progressive bar.
