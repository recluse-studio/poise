# Research Dossier: Calm Orientation, Minimalist Instruction, and In-App Support

Date: 2026-12-15 · Scope: Empirical foundation for `docs/ORIENTATION.md` and `poise support`

## 1. Orientation, minimalist instruction, and scaffolding

1. **Minimalist Instruction & the Paradox of the Active User**
   - John M. Carroll (1990), *The Nurnberg Funnel: Designing Minimalist Instruction for Practical Computer Skill* (MIT Press). Emphasizes meaningful real tasks, safe exploration, and error recognition/recovery over upfront manuals.
   - John M. Carroll & Mary Beth Rosson (1987), *"The Paradox of the Active User"*, in *Interfacing Thought* (MIT Press) — explains why users jump directly into work rather than investing in upfront instruction.
   - Richard Catrambone & John M. Carroll (1986), *"Learning a Word Processing System with Training Wheels and Guided Exploration"*, *CHI ’87 / SIGCHI* (`10.1145/30851.275625`). Participants trained on a reduced-functionality "training wheels" system outperformed full-system trainees on later advanced tasks, supporting forgiving, guided exploration.

2. **Empirical onboarding studies (NN/g)**
   - Alita Kendrick (2020), *"Mobile Tutorials: Wasted Effort or Efficiency Boost?"* (NN/g) — between-subjects study (N = 70 iOS users, 35 per condition, 4 apps). Reading upfront card tutorials yielded 91% task success vs. 94% when skipped (n.s., *p* = .443), 93.49 s vs. 85.17 s task time excluding tutorial reading (n.s., *p* > .1), and significantly lower perceived ease (4.92 vs. 5.49 on a 1–7 scale, *p* = .047).
   - Aurora Harley (2014), *"Instructional Overlays and Coach Marks for Mobile Apps"* (NN/g) — users dismiss overlays quickly and sometimes mistake instructional overlays for interactive UI; favors brief, contextual hints over multi-step chains.
   - Page Laubheimer (2023), *"Onboarding Tutorials vs. Contextual Help"* (NN/g) — contrasts out-of-context push tutorials with contextual pull help that can be dismissed and retrieved later.
   - Sana Behnam & Raluca Budiu (2022), *"AR Walkthroughs"* (NN/g, qualitative N = 11) — important boundary condition: genuinely unfamiliar interaction paradigms (like AR) can benefit from brief, interactive walkthroughs rather than static cards.
   - Kate Kaplan (2021), *"Designing Empty States in Complex Applications"* (NN/g) — design guidance recommending status clarity plus a direct next action or sample data.

3. **Scaffolding, fading, and expertise reversal**
   - David Wood, Jerome S. Bruner & Gail Ross (1976), *"The Role of Tutoring in Problem Solving"*, *Journal of Child Psychology and Psychiatry*, 17(2), 89–100 (`10.1111/j.1469-7610.1976.tb00381.x`).
   - Roy D. Pea (2004), *"The Social and Technological Dimensions of Scaffolding and Related Theoretical Concepts"*, *Journal of the Learning Sciences*, 13(3), 423–451 (`10.1207/s15327809jls1303_6`).
   - Slava Kalyuga, Paul Ayres, Paul Chandler & John Sweller (2003), *"The Expertise Reversal Effect"*, *Educational Psychologist*, 38(1), 23–31 (`10.1207/S15326985EP3801_4`) — instructional supports that aid novices can become redundant or detrimental for experienced users.

4. **Platform guidance, calm technology, and game learning**
   - Apple Human Interface Guidelines, *Onboarding* and *Offering Help* — start in the real experience, defer permissions until point of need, never repeatedly show a dismissed tutorial, and keep help retrievable on demand.
   - Mark Weiser & John Seely Brown (1995/1996), *Designing Calm Technology*; Amber Case (2015), *Calm Technology* — peripheral attention, minimal interruption, graceful degradation when technology fails.
   - James Paul Gee (2003), *What Video Games Have to Teach Us About Learning and Literacy* (`10.1145/950566.950595`) — learning principle of "just-in-time" and "on-demand" information with low-cost experimentation.

## 2. In-app support, accessibility, and safe diagnostics

1. **Usability & contextual help (NN/g)**
   - Jakob Nielsen (1994; reviewed 2024), *"10 Usability Heuristics for User Interface Design"* — Heuristic 10 (Help and Documentation): searchable, task-focused, concrete steps, concise; Heuristics 1, 3, and 9 (visibility of system status, user control and freedom, error recovery).
   - Alita Kendrick (2020), *"Help and Documentation in UI"* (NN/g) — proactive vs. reactive help and contextual relevance.
   - Katie Sherwin (2015), *"Pop-Up Adaptive Help"* (NN/g) — user-initiated inline help preserves context when dismissible and non-obscuring.
   - Anna Kaley (2019), *"Popups: 10 Problematic Trends and Alternatives"* (NN/g) — premature or repeated overlays interrupt tasks and disorient users.
   - Raluca Budiu (2018), *"The User Experience of Chatbots"* (NN/g, N = 8) — clear disclosure of automated vs. human support helps calibrate expectations.

2. **Accessibility standards (WCAG 2.2 & W3C COGA)**
   - WCAG 2.2 Recommendation (12 Dec 2024):
     - **SC 3.2.6 Consistent Help (Level A):** repeated help mechanisms appear in the same relative order across pages.
     - **SC 3.3.5 Help (Level AAA):** context-sensitive help available without losing track of the task.
     - **SC 3.3.3 Error Suggestion (Level AA)** & **SC 3.3.4 Error Prevention (Level AA)**.
     - **SC 1.4.13 Content on Hover or Focus (Level AA)** & **SC 2.1.1 Keyboard (Level A)**.
     - **SC 2.2.1 Timing Adjustable (Level A)** & **SC 2.2.6 Timeouts (Level AAA)**.
   - W3C COGA (2021), *Making Content Usable for People with Cognitive and Learning Disabilities* (supplemental guidance): Objective 7 — make human help and feedback easy to find at every step, and preserve drafts/prevent timeouts while seeking help.
   - GOV.UK Design System (*Error message* & *Details*) — never clear form fields on validation error; do not hide essential information behind disclosure toggles.
   - Microsoft Fluent / Windows *Tooltips* guidance — tooltips are supplemental only; never put errors, warnings, or required instructions in hover-only tooltips.

3. **Safe self-service diagnostics**
   - OWASP *Logging Cheat Sheet* — exclude secrets, tokens, passwords, cookies, and sensitive form/URL values; user-copyable diagnostic bundles should use an explicit allowlist and user preview rather than raw log dumps.
