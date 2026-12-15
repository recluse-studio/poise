# Research Dossier: Information Density, Settings Bloat, and Progressive Disclosure

Date: 2026-12-15 · Scope: Empirical foundation for `docs/COMPLEXITY.md` and `poise budget`

## 1. Cognitive science and HCI foundations

1. **Working memory and chunking**
   - George A. Miller (1956), *"The Magical Number Seven, Plus or Minus Two: Some Limits on Our Capacity for Processing Information"*, *Psychological Review*, 63(2), 81–97. DOI: `10.1037/h0043158`. Not a menu-length rule; Miller explicitly warned against treating seven as a universal design constant.
   - Nelson Cowan (2001), *"The magical number 4 in short-term memory: A reconsideration of mental storage capacity"*, *Behavioral and Brain Sciences*, 24(1), 87–114. DOI: `10.1017/S0140525X01003922` (accessible review: Cowan 2010, PMC2864034). Estimates central short-term memory capacity at roughly 3–5 chunks when rehearsal and sensory memory are constrained. Applies to mental retention, not visible scannable lists.

2. **Choice overload and its moderators**
   - Sheena S. Iyengar & Mark R. Lepper (2000), *"When Choice is Demotivating: Can One Desire Too Much of a Good Thing?"*, *Journal of Personality and Social Psychology*, 79(6), 995–1006. DOI: `10.1037/0022-3514.79.6.995`. Demonstrated that large assortments can reduce engagement and satisfaction in specific contexts.
   - Benjamin Scheibehenne, Rainer Greifeneder & Peter M. Todd (2010), *"Can There Ever Be Too Many Options? A Meta-Analytic Review of Choice Overload"*, *Journal of Consumer Research*, 37(3), 409–425. DOI: `10.1086/651235` (63 conditions, 50 experiments, N = 5,036). Found a near-zero mean effect across heterogeneous studies, showing raw option count alone does not predict overload.
   - Alexander Chernev, Ulf Böckenholt & Joseph Goodman (2015), *"Choice overload: A conceptual review and meta-analysis"*, *Journal of Consumer Psychology*, 25(2), 333–358. DOI: `10.1016/j.jcps.2014.08.002` (99 observations, N = 7,202; corrigendum `10.1016/j.jcps.2015.07.001`). Identified four significant moderators: **choice-set complexity, decision-task difficulty, preference uncertainty, and decision goal**.

3. **Feature fatigue**
   - Debora Viana Thompson, Rebecca W. Hamilton & Roland T. Rust (2005), *"Feature Fatigue: When Product Capabilities Become Too Much of a Good Thing"*, *Journal of Marketing Research*, 42(4), 431–442. DOI: `10.1509/jmkr.2005.42.4.431`. Showed consumers weight capability more heavily before use, but weight usability more heavily during actual use—causing feature-heavy products to lose satisfaction over time.

4. **Menu breadth vs. depth and Hick–Hyman limits**
   - W. E. Hick (1952), *Quarterly Journal of Experimental Psychology*, 4(1), 11–26 (`10.1080/17470215208416600`); Ray Hyman (1953), *Journal of Experimental Psychology*, 45(3), 188–196 (`10.1037/h0056940`); HCI critique by Liu, Gori & Rioul (2020), *CHI ’20* (`10.1145/3313831.3376878`).
   - Dwight P. Miller (1981), *Proceedings of the Human Factors Society*, 25(1), 295–299 (`10.1177/107118138102500179`).
   - Kathleen Snowberry, Stanley R. Parkinson & Norwood Sisson (1983), *"Computer display menus"*, *Ergonomics*, 26(7), 699–712 (`10.1080/00140138308963390`). Categorized breadth outperformed deep narrow hierarchies.
   - Kent L. Norman & John P. Chin (1988), *Behaviour & Information Technology*, 7(1), 1–18 (`10.1080/01449298808901862`).
   - Kevin Larson & Mary Czerwinski (1998), *"Web page design: Implications of memory, structure and scent for information retrieval"*, *CHI ’98* (`10.1145/274644.274649`). Excessive depth harmed search performance; moderate breadth with clear grouping outperformed deep trees.

5. **Cognitive load and necessary complexity**
   - John Sweller (1988), *"Cognitive Load During Problem Solving: Effects on Learning"*, *Cognitive Science*, 12(2), 257–285 (`10.1207/s15516709cog1202_4`); Sweller, van Merriënboer & Paas (1998, `10.1023/A:1022193728205`; 2019 retrospective, `10.1007/s10648-019-09465-5`).
   - Donald A. Norman (2010), *Living with Complexity* (MIT Press) — distinguishes inherent task complexity from avoidable complicatedness.

## 2. Calm technology, settings UX, and accessibility standards

- **Calm Technology:** Mark Weiser & John Seely Brown (1995/1996), *"Designing Calm Technology"* and *"The Coming Age of Calm Technology"*; Amber Case (2015), *Calm Technology* (O’Reilly) — minimize total attention required and slim the feature set rather than merely concealing features.
- **Progressive Disclosure & Settings UX:** Jakob Nielsen / NN/g (2006), *"Progressive Disclosure"* (two-level disclosure guideline); NN/g *"Accordions Are Not Always the Answer for Complex Content"*; NN/g *"Top 10 Application-Design Mistakes"* (2019, hidden-setting confusion).
- **Apple Human Interface Guidelines:** *Settings* (minimize settings, prefer sensible defaults, inherit systemwide accessibility settings, keep task-specific options in the task), *Menus* (limit submenus to one level), *Disclosure Controls*.
- **Preferences as engineering and UX debt:** Havoc Pennington (2002), *"Free Software UI"* / *"Preferences"*; Joel Spolsky (2000), *"Choices"*.
- **Accessibility:** W3C COGA (*Making Content Usable for People with Cognitive and Learning Disabilities*, supplemental guidance emphasizing clear hierarchy, reduced clutter, and preserving needed personalization); WCAG 2.2 SC 3.2.3 (Consistent Navigation), SC 2.1.1 (Keyboard), SC 4.1.2 (Name, Role, Value).

## 3. Evidence boundary for `poise budget`

Static analysis cannot observe whether a setting is genuinely necessary for a given user group. Therefore, `poise budget` flags **structural complexity indicators** (depth beyond two levels, high toggle concentration in settings views, missing reset paths, manual duplication of OS accessibility settings, dense menus/dialogs, and unskippable multi-step setup gates) so teams and agents review them against the six rules in `docs/COMPLEXITY.md`.
