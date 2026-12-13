# When an action finishes before its save

Daily pass: 2026-11-14, requested continuation under REC-345. Status: accepted source reading; proposed design remains untested.

## Question and admission

`WUI-Q017`: How can a wordless app distinguish an accepted action, a pending write, a failed write and a recoverable saved state without either concealing failure or interrupting every action?

The current worklog and REC-345 comments ended with November 11's motion pass. No November 14 result was present. `bin/kafka-worker status` returned an empty `locks` object. This does not inventory every outside client; the current delegation establishes this thread's shared-system ownership. No engine, browser, foreground or GPU slot was acquired. This is one current-day pass, not backdated completion of November 12–13.

The research baseline remains `NOT_FROZEN` and source grounding is active. Continue its canonical ledgers under the daily protocol. The frozen-baseline extension generator is inapplicable; neither the research baseline nor released system manifests were changed to make it run.

## Original sources inspected

1. **WUI-S024 — W3C, Understanding SC 4.1.3: Status Messages.** [Official source](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Exact locators: Intent; Non-textual status content; Removal of status text; Other uses of live regions or alerts. The governing phrase is “without receiving focus.” Status conveyed through images or sound also needs a semantic equivalent; disappearance of a busy state can require an accessible completion update. The guidance warns against excessive announcements. It does not require authors to add messages everywhere. The Understanding page is informative, and its criterion concerns markup; native delivery needs separate verification.
2. **WUI-S025 — W3C, Understanding SC 3.3.4: Error Prevention (Legal, Financial, Data).** [Official source](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html). Exact locators: Success Criterion, Reversible/Checked/Confirmed alternatives; Intent, paragraph beginning “When referring to modification or deletion”. The explicit countercondition is “not the intent to require a confirmation”. Safeguards for serious data loss do not prescribe a confirmation dialog for every ordinary edit or save.

Both pages were opened directly on November 14. These are two original guidance documents from one governing body, not independent behavioral studies. They establish accessibility constraints and a useful counterexample to excessive confirmation. They do not establish storage guarantees, the meaning of a particular picture, or comprehension across languages. No participant or device study was performed.

## Design consequence

The existing reference uses “durable consequence” to mean a result that remains inspectable. Its Pegwell and Dimloom boards have no persistence layer. That phrase must not be allowed to imply a successful disk write. The additive `system/v0.1.2/` contract separates **action state** from **retention state** while keeping one object identity across both.

The proposed visual relation is the actual changed arrangement beside its last retained arrangement. When the save finishes, those arrangements match. On failure they remain different, with a reachable retry tied to the same object. A disconnected joint or open container is only a design hypothesis; it cannot silently become a new universal symbol. Exact language remains available in help and accessibility modes, and visible error language remains appropriate when the visual difference cannot safely explain the situation.

## Two applications and a countercase

**Small puzzle:** a peg jump can legally finish while its checkpoint write is pending. The board keeps the new arrangement. The last retained board remains inspectable until the write succeeds. Retry requests persistence of that exact arrangement; it never jumps the peg again. Undo is a separate gameplay action whose resulting arrangement may itself need saving. This is an adoption proposal, not a change to Pegwell or the reference.

**Productivity:** a task card reaches its chosen column in the working document. A retained-state comparison preserves the previous column until storage acknowledges the change. A failed write leaves the task and its unsaved destination available. Retrying saves the current document revision without moving or duplicating the card. Cancel before commitment changes neither document nor storage; after commitment, recovery must say whether it restores the working revision, the stored revision, or both.

**Countercase:** a transient lens demonstration has no retained document. Showing a save container there would invent a capability. Conversely, an irreversible deletion needs an actual consequence review or recovery guarantee; a brief decorative seal cannot replace one.

## Falsifiable tests, not executed

Use the real product's disposable storage fixture. Induce a delayed write and a safe failed write, then inspect the result after a five-second interruption with motion and sound disabled. Ask an unfamiliar person what changed, what will return after reopening, and what retry will do. Record their predictions before revealing the result. A wrong retained-state prediction is a critical miss; do not declare the design understood on a tiny sample or because its labels are correct.

For keyboard, switch, speech and screen-reader routes, query the same object, working revision, retained revision, error and next action. Keep focus on the current object for routine status changes; a deliberate recovery dialog contains input and returns focus exactly. Verify localized names are discoverable, not merely present in source. Fail on an omitted state, duplicate action, inaccessible retry, misleading saved announcement, stale write presented as latest, or dependence on color/motion/sound. Measure announcement burden during several rapid legal actions; a live region announcing every frame is also a failure.

Storage assertions and runtime input checks can validate implementation. Pixel review can validate presence and legibility. Only observed participants can supply comprehension evidence. None of those tests ran in this research pass.
