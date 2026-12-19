# Poise · Orientation & In-App Support

> **Superseding update (Dec 18, 2026):** See [ORIENTATION_AND_STORY.md](./ORIENTATION_AND_STORY.md) and [APP_ENFORCEMENT.md](./APP_ENFORCEMENT.md). The wordless-only rule is explicitly superseded for orientation (wordless by default, calm <=8-word fallback when silence fails, mandatory 60 s cold-start verification) and story/framing (sparse, elegant prose allowed and expected), and every Recluse Studio app (games, tools, utilities, microapps, iOS & macOS) must use the universal one-thumb corner control.


Edition 3.0.1 · 2026-12-15 · Recluse Studio

A good tool welcomes someone by letting them begin, not by locking them behind a slide deck. When they hit an unfamiliar control or an unexpected error ten minutes later, help should answer right beside the work without wiping their draft or throwing a chat bubble across the screen. This standard extends Poise’s wordless opening into a complete orientation and in-app support system, joining the [Poise design standard](../UNIFIED_SPEC.md), the [writer’s guide](WRITING.md), the [information and settings budget](COMPLEXITY.md), and the [agent skill](../skill/SKILL.md). The supporting empirical citations and evidence boundaries live in the repository’s research dossier (`research/research/2026-12-15-orientation-and-in-app-support.md`).

## 1. What the evidence actually supports

- **People learn by acting on real tasks, not reading upfront tours.** John Carroll’s minimalist instruction research and the Paradox of the Active User show that people skip upfront manuals to start working right away. Controlled mobile testing by Nielsen Norman Group found that forcing people through upfront card tutorials did not improve task success or speed and made the apps feel harder to use.
- **Scaffolding must fade as competence grows.** Educational psychology’s expertise reversal effect shows that guidance that helps a beginner can slow down or irritate an experienced person. Teaching cues should step back automatically once someone succeeds on their own, while remaining reachable on demand.
- **Pull help beats push interruption.** Help works best when someone asks for it at the moment of need, in context, without losing their place. Unsolicited overlays, auto-opening chat widgets, and hover-only tooltips break concentration and fail keyboard and touch users.
- **Accessibility standards make help predictable.** WCAG 2.2 requires recurring help mechanisms to stay in the same relative order across views (Consistent Help), keeps hover or focus disclosures dismissible and persistent, and asks for clear correction suggestions on input errors. W3C cognitive accessibility guidance stresses preserving drafts while someone looks up help and offering a plain human route when self-service cannot solve the problem.

## 2. Orientation rules (first run and returning users)

### 1. Start on a usable surface
Drop the person directly into real, safe work—or a realistic sample document or sandbox—rather than a multi-screen welcome carousel or blocking product tour. Defer permissions, account sign-in, and nonessential setup until the moment a feature genuinely needs them.

### 2. Offer safe practice, never fake gates
Make the first interaction safe, reversible, and immediately legible (Poise’s wordless opening applies here). Never let an exploratory first click spend money, send a message, expose private data, or enter a ranked match. If an app needs brief orientation for an unfamiliar interaction model, make it interactive, skippable on frame one, and replayable later from Help. Every Recluse Studio app also carries the standard **first-run orientation** primitive (UNIFIED_SPEC.md §3, `PoiseFirstRunView` in PoiseKit): one calm screen on first launch with one plain sentence about what the app does, two or three core steps and one button into the app, never shown again automatically and reopenable from **Settings → How it works**.

### 3. Fade guidance and respect returning users
Retire first-run hints once the person completes the task on their own, and never replay a dismissed tour on subsequent launches. The first-run orientation follows the same rule: its dismissal persists, and only the person reopens it. When a returning user comes back after an absence, restore their last truthful state and cursor or reading anchor instead of forcing them through setup again.

### 4. Make empty states earn their space
When a workspace has no items yet, state the actual condition plainly and offer one direct, reachable action (such as creating the first item or opening a safe sample). Do not fill empty views with cute filler or multi-paragraph tutorials.

## 3. In-app support rules (contextual help, recovery, and escalation)

### 5. Keep help in one steady place and preserve the work
Put Help in the same predictable relative location across every screen (WCAG 2.2 Consistent Help). Opening Help must never clear an unsaved draft, reset form fields, trigger a session timeout, or navigate away in the same tab without a clean return path.

### 6. Pull, never push
Never auto-open chat popups, support widgets, or coach-mark chains on launch, on a timer, or after a route change. Keep support peripheral until the person asks for it.

### 7. Make contextual help reachable by every input
Never hide essential instructions, error explanations, or status details inside hover-only tooltips. Pair every help trigger with keyboard focus, click or tap activation, an accessible name, and a clear Escape or close action that returns focus to the trigger.

### 8. Honest, safe diagnostics and clear escalation
When something fails, state what happened, what is saved or uncertain, and the next concrete step without clearing the user’s input. If the app offers a "Copy diagnostics" or "Report issue" action, build the payload from an explicit allowlist, show the person what will be copied or sent, and never dump raw cookies, environment variables, tokens, or unredacted form inputs. Always provide either a reachable human support route or an explicit statement of where help lives when self-service hits a wall.

## 4. Automated validation

Poise includes a built-in CLI command, `poise support`, that scans web (`html`, `js`, `ts`, `jsx`, `tsx`), SwiftUI (`swift`), and Godot (`gd`, `tscn`) applications for structural orientation and support anti-patterns:

- Blocking product tours, modal coach-mark chains, or walkthrough carousels (`BLOCKING_TOUR_OR_COACHMARK`)
- Unsolicited auto-opening support or chat popups (`UNSOLICITED_SUPPORT_POPUP`)
- Hover-only help triggers or long instructional prose buried inside `title` attributes (`HOVER_ONLY_HELP`)
- Help actions that navigate away destructively or clear form/draft state (`DESTRUCTIVE_HELP_NAVIGATION`)
- Diagnostic or support export handlers dumping raw cookies, environment variables, tokens, or local storage (`UNSAFE_DIAGNOSTIC_EXPORT`)
- Multi-file applications with no reachable Help or Support entry point detected (`MISSING_HELP_ENTRY`)

```sh
bin/poise support path/to/app            # Inspect orientation and support findings
bin/poise support path/to/app --check    # Exit 1 in CI when violations remain
bin/poise support path/to/app --json     # Export a structured JSON report
```

Static checks are triage, not proof of usability. Always verify live keyboard and screen-reader reach, draft preservation when opening Help, and first-time comprehension with real people.
