# Research Dossier · Calm Computing UI Writing and Wellbeing-Supporting Language

Date: 2026-12-15 · Scope: Poise UI/UX Writer’s Guide (`docs/WRITING.md`)

## Research question

What does verified empirical research in calm computing, UX microcopy, accessibility, psycholinguistics, and affective science establish about interface text that keeps attention steady and naturally supports reader wellbeing and good mood—and where do those findings stop short of proof so that studio guidance stays honest?

## Key conclusion

The evidence strongly supports **clear, truthful, concrete, non-blaming, autonomy-preserving interface writing** as a practical contributor to comprehension, recovery, trust calibration, and reduced friction. It does **not** establish that short calm messages reliably improve clinical wellbeing, restore directed attention on their own, or guarantee measurable positive affect across all readers and contexts. Much of the cited psychological work investigates pictures, health communication, laboratory stress tasks, or natural environments rather than software microcopy. Poise therefore treats calm, wellbeing-oriented copy as a disciplined, evidence-informed design standard whose mood and comprehension effects must still be tested directly inside each shipping product.

---

## Track A · Calm computing, UX writing, and accessibility

### 1. Calm technology foundations

- **Mark Weiser & John Seely Brown (1995/1996)**, *Designing Calm Technology* ([calmtech.com](https://calmtech.com/papers/designing-calm-technology)). Defines calm technology by its ability to move easily between the **periphery and center of attention** so people remain informed without being overburdened, while retaining control when they bring an indicator into focus. Notably observes that games may deliberately seek excitement; for Poise, this justifies separating fictional game excitement from calm system communication.
- **Amber Case (2015)**, *Calm Technology* ([calmtech.com/book](https://calmtech.com/book); [calmtech.com](https://calmtech.com/)). Translates peripheral awareness into design principles emphasizing the smallest necessary demand on attention, delivering the minimum information needed to solve a problem, and designing explicitly for failure. Crucially, "minimum needed" means *sufficient to act*, not cryptic brevity.

### 2. Empirical UX writing and microcopy research

- **Kate Moran, Nielsen Norman Group (2016)**, *The Four Dimensions of Tone of Voice* ([nngroup.com](https://www.nngroup.com/articles/tone-of-voice-dimensions/)) and *The Impact of Tone of Voice on Users’ Brand Perception* ([nngroup.com](https://www.nngroup.com/articles/tone-voice-users/)). Maps tone across four spectra: funny–serious, formal–casual, respectful–irreverent, enthusiastic–matter-of-fact. In a 50-person study, tone shifts produced modest but statistically significant shifts in perceived friendliness and formality, and context strongly moderated trust: a playful insurance sample was rated friendlier but less trustworthy than a serious one, while a conversational bank sample scored higher on both friendliness and trustworthiness. Playful copy is therefore context-dependent rather than universally harmful or universally helpful.
- **Jakob Nielsen, NN/g (1997)**, *How Users Read on the Web* ([nngroup.com](https://www.nngroup.com/articles/how-users-read-on-the-web/)). Found 79% of test participants scanned new web pages rather than reading word for word; a concise, scannable, objective version outperformed a promotional control by 124% on the study’s composite usability metric. (Specific to early web reading; Nielsen’s cognitive-burden explanation for promotional prose was framed as a conjecture.)
- **Tanner Neusesser & Evan Sunwall, NN/g (2023)**, *Error-Message Guidelines* ([nngroup.com](https://www.nngroup.com/articles/error-message-guidelines/)). Recommends identifying the problem plainly, placing the message beside its source, offering a concrete remedy, avoiding user blame, and preserving entered input. Notes that humor wears thin in recurring errors, while a brief apology can be appropriate in consequential outages if it accompanies ownership and recovery.
- **Kate Kaplan, NN/g (2021)**, *Designing Empty States in Complex Applications* ([nngroup.com](https://www.nngroup.com/articles/empty-state-interface-design/)). Distinguishes empty/first-use, still-loading, zero-search-results, and load-failure states; warning that showing "no records" during loading erodes confidence.
- **Jakob Nielsen, NN/g (2018)**, *Confirmation Dialogs Can Prevent User Errors—If Not Overused* ([nngroup.com](https://www.nngroup.com/articles/confirmation-dialog/)). Reserves confirmations for consequential or irreversible actions, prefers undo where feasible, and warns that routine confirmations train habitual dismissal.
- **Katie Sherwin, NN/g (2014)**, *Progress Indicators Make a Slow System Less Insufferable* ([nngroup.com](https://www.nngroup.com/articles/progress-indicators/)). Recommends acknowledging work and showing real progress or credible estimates without fabricating completion times.

### 3. Convergent design-system standards and deceptive patterns

- **Apple Human Interface Guidelines — Writing** (2023, updated 2025; [developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/writing.md)). Front-load the most important information, use clear action verbs on buttons, adapt tone to context, explain error recovery, avoid ambiguous "we" in errors, and avoid unnecessary "oops!" or "uh-oh" interjections that can sound insincere.
- **GOV.UK Design System — Button & Error message** ([Button](https://design-system.service.gov.uk/components/button/); [Error message](https://design-system.service.gov.uk/components/error-message/)). Distinguish navigation from commitment (`Continue` vs. `Save and continue`); state what went wrong and how to fix it next to the field while preserving user input.
- **Microsoft Writing Style Guide — Brand voice** ([learn.microsoft.com](https://learn.microsoft.com/en-us/style-guide/brand-voice-above-all-simple-human)). Lead with the takeaway, write for scanning, use everyday words, make next steps obvious, and adapt to the reader’s state of mind.
- **Harry Brignull / Deceptive Patterns — Confirmshaming** ([deceptive.design](https://www.deceptive.design/types/confirmshaming)) and **Arunesh Mathur et al. (2019)**, *Dark Patterns at Scale* ([DOI: 10.1145/3359183](https://doi.org/10.1145/3359183)). Documents 1,818 dark-pattern instances across ~11,000 shopping sites, including guilt-inducing refusal copy. (Prevalence audit, not a controlled experiment on reactance.)

### 4. Accessibility standards

- **W3C WCAG 2.2 SC 2.5.3 — Label in Name** ([w3.org](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)). Accessible names must contain the visible text label when one exists, ideally at the start for speech-input reliability.
- **W3C WCAG 2.2 SC 4.1.3 — Status Messages** ([w3.org](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)) and **MDN ARIA Live Regions** ([developer.mozilla.org](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions)). Expose meaningful status updates programmatically without stealing focus; default to `polite` announcements and reserve `assertive` for genuine urgency; test across real browser/screen-reader pairs.
- **W3C ARIA APG — Alert & Alert Dialog Patterns** ([Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/); [Alert Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/)). Separates nonmodal alerts (no focus steal) from modal alert dialogs (focused interruption requiring response) and warns against auto-dismissing messages before users can read them.
- **W3C COGA (2021)**, *Making Content Usable for People with Cognitive and Learning Disabilities* ([w3.org/TR/coga-usable](https://www.w3.org/TR/coga-usable/)). Supplementary cognitive-accessibility guidance recommending familiar words, short clear sentences, predictable patterns, recoverable errors, and reduced memory load.

---

## Track B · Psycholinguistics, affective science, and Positive Computing

### 1. Low-arousal vs. high-arousal positive affect

- **James A. Russell (1980)**, *A Circumplex Model of Affect*, *Journal of Personality and Social Psychology* ([DOI: 10.1037/h0077714](https://doi.org/10.1037/h0077714)). Places affect along pleasure–displeasure and arousal–sleepiness dimensions, separating calm contentment from high-arousal excitement.
- **Jeanne L. Tsai, Brian Knutson, & Helene H. Fung (2006)**, *Cultural Variation in Affect Valuation*, *Journal of Personality and Social Psychology* ([DOI: 10.1037/0022-3514.90.2.288](https://doi.org/10.1037/0022-3514.90.2.288)). Distinguishes *ideal affect* from actual affect and demonstrates cultural variation in valuing calm versus excitement.
- **Evidence boundary:** Neither paper proves that calm UI copy is universally more restorative than enthusiastic copy; Poise chooses low-arousal steadiness as a studio default for work and error contexts rather than a universal law.

### 2. Processing fluency and hedonic marking

- **Piotr Winkielman & John T. Cacioppo (2001)**, *Mind at Ease Puts a Smile on the Face*, *Journal of Personality and Social Psychology* ([DOI: 10.1037/0022-3514.81.6.989](https://doi.org/10.1037/0022-3514.81.6.989)); **Winkielman et al. (2003)**, *The Hedonic Marking of Processing Fluency* ([DOI: 10.4324/9781410606853-14](https://doi.org/10.4324/9781410606853-14)); **Rolf Reber, Norbert Schwarz, & Piotr Winkielman (2004)**, *Processing Fluency and Aesthetic Pleasure*, *Personality and Social Psychology Review* ([DOI: 10.1207/s15327957pspr0804_3](https://doi.org/10.1207/s15327957pspr0804_3)). Demonstrates that ease of processing can produce brief positive affect and aesthetic pleasure (originally shown with neutral visual stimuli).
- **Jan R. Landwehr & Linda Eckmann (2020)**, *The Nature of Processing Fluency: Amplification versus Hedonic Marking*, *Journal of Experimental Social Psychology* ([DOI: 10.1016/j.jesp.2020.103997](https://doi.org/10.1016/j.jesp.2020.103997)). Across five studies, supports both hedonic marking and amplification of existing evaluations—meaning fluency does not automatically turn negative news positive and can inflate perceived credibility without guaranteeing truth.

### 3. Self-Determination Theory, Positive Computing, and real choice

- **Richard M. Ryan & Edward L. Deci (2000)**, *Self-Determination Theory and the Facilitation of Intrinsic Motivation, Social Development, and Well-Being*, *American Psychologist* ([DOI: 10.1037/0003-066X.55.1.68](https://doi.org/10.1037/0003-066X.55.1.68)). Establishes autonomy, competence, and relatedness as core psychological needs.
- **Rafael A. Calvo & Dorian Peters (2014)**, *Positive Computing*, MIT Press ([DOI: 10.7551/mitpress/9764.001.0001](https://doi.org/10.7551/mitpress/9764.001.0001)); **Dorian Peters, Rafael A. Calvo, & Richard M. Ryan (2018)**, *Designing for Motivation, Engagement and Wellbeing in Digital Experience* (METUX), *Frontiers in Psychology* ([DOI: 10.3389/fpsyg.2018.00797](https://doi.org/10.3389/fpsyg.2018.00797)). Provides a design framework mapping SDT across adoption, interface, task, behavior, life, and society.
- **Eline S. Smit et al. (2019)**, *The Influence of Autonomy-Supportive Language and Choice in Online Health Messages*, *Journal of Medical Internet Research* ([DOI: 10.2196/14074](https://doi.org/10.2196/14074)). In a 526-participant online experiment, offering **real choice** improved overall message evaluation, whereas autonomy-supportive versus controlling phrasing alone had no significant effect on the three primary outcomes. This directly informs Poise’s rule: pair respectful copy with genuine options and safe exits.

### 4. Perceived control, affect labeling, and emotional acceptance

- **Albert Bandura (1977)**, *Self-Efficacy: Toward a Unifying Theory of Behavioral Change*, *Psychological Review* ([DOI: 10.1037/0033-295X.84.2.191](https://doi.org/10.1037/0033-295X.84.2.191)). Links perceived capacity to act effectively to coping and persistence—supporting concrete recovery paths over hollow reassurance.
- **Matthew D. Lieberman et al. (2007)**, *Putting Feelings Into Words*, *Psychological Science* ([DOI: 10.1111/j.1467-9280.2007.01916.x](https://doi.org/10.1111/j.1467-9280.2007.01916.x)). Shows reduced amygdala response when people label emotions in an fMRI task. **Boundary:** does not show that an error message naming a technical failure or telling users how they feel produces the same neural reduction.
- **Brett Q. Ford et al. (2018)**, *The Psychological Health Benefits of Accepting Negative Emotions and Thoughts*, *Journal of Personality and Social Psychology* ([DOI: 10.1037/pspp0000157](https://doi.org/10.1037/pspp0000157)). Links habitual acceptance of negative experiences to better psychological health across lab, diary, and longitudinal studies—cautioning against software copy that pressures users into forced positivity during frustrating moments.
- **James Price Dillard & Lijiang Shen (2005)**, *On the Nature of Reactance and Its Role in Persuasive Health Communication*, *Communication Monographs* ([DOI: 10.1080/03637750500111815](https://doi.org/10.1080/03637750500111815)). Models psychological reactance (anger and negative cognitions) when controlling language threatens perceived freedom.

### 5. Lexical valence, concreteness, cognitive load, and attention restoration

- **Amy Beth Warriner, Victor Kuperman, & Marc Brysbaert (2013)**, *Norms of Valence, Arousal, and Dominance for 13,915 English Lemmas*, *Behavior Research Methods* ([DOI: 10.3758/s13428-012-0314-x](https://doi.org/10.3758/s13428-012-0314-x)); **Marc Brysbaert, Amy Beth Warriner, & Victor Kuperman (2014)**, *Concreteness Ratings for 40 Thousand Generally Known English Word Lemmas*, *Behavior Research Methods* ([DOI: 10.3758/s13428-013-0403-5](https://doi.org/10.3758/s13428-013-0403-5)). Reference lexical norms useful for auditing abstract vs. concrete naming; word averages cannot predict whole-sentence reception in context.
- **John Sweller (1988)**, *Cognitive Load During Problem Solving*, *Cognitive Science* ([DOI: 10.1207/s15516709cog1202_4](https://doi.org/10.1207/s15516709cog1202_4)). Supports eliminating extraneous verbal clutter while retaining information needed to act.
- **Stephen Kaplan (1995)**, *The Restorative Benefits of Nature: Toward an Integrative Framework*, *Journal of Environmental Psychology* ([DOI: 10.1016/0272-4944(95)90001-2](https://doi.org/10.1016/0272-4944(95)90001-2)). Concerns attention restoration in natural environments; **boundary:** should not be cited as proof that spare UI prose itself restores executive function.

---

## Evidence boundaries and research gaps

| Claim | Status | Studio stance in `docs/WRITING.md` |
| --- | --- | --- |
| Front-loaded, concrete, non-blaming error and confirmation copy improves usability and recovery | Directly supported (NN/g, Apple, GOV.UK, Microsoft) | Adopted as binding standard |
| Matching visible labels and polite live regions improves assistive-tech access | Directly supported (W3C WCAG 2.2, ARIA APG, COGA) | Adopted as binding standard |
| Real user choice improves evaluation more reliably than polite phrasing alone | Directly supported in digital messaging (Smit et al. 2019) | Pair calm copy with real options and safe exits |
| Processing fluency produces mild positive affect on simple stimuli, and also amplifies credibility | Directly supported in psychology (Winkielman & Cacioppo 2001; Landwehr & Eckmann 2020) | Use fluent syntax strictly with verified truth |
| Calm, low-arousal microcopy reliably improves mood or restores attention across repeated software use | **Design hypothesis** (not directly proven by UI experiments) | Test in product studies; never market as proven mental-health benefit |
| "Fake empathy" or anthropomorphized errors universally cause reactance | **Unverified as a universal empirical law** (guidance-backed by Apple/NN/g, context-sensitive) | Avoid by default in routine and error states; test any exceptions |

## Recommended product evaluation protocol

When validating a Poise product’s UI writing, compare otherwise identical builds carrying candidate copy versus baseline copy across routine tasks, ambiguous delays, and consequential error or confirmation states. Measure task comprehension, recovery success, perceived agency, trust calibration (whether users accurately judge what was saved or unknown), and brief post-task affect ratings across both sighted and assistive-technology users over repeated sessions.
