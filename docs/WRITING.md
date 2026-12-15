# Poise · UI/UX Writer’s Guide

Edition 3.0.1 · 2026-12-15 · Recluse Studio

When someone is halfway through a draft or a level and a save fails, a confirmation sheet opens, or a quiet status line updates at the edge of the screen, the words on that surface either steady their hand or pull them out of the work. This guide governs every piece of interface text that appears in a Recluse Studio product built with Poise, from button labels and spoken accessibility names to error recovery, empty states, delays, and background notices. It joins the [Poise design standard](../UNIFIED_SPEC.md), the studio’s [Recluse voice and aesthetic sensibility](../skill/SKILL.md), and our [research dossier on calm interface language and reader wellbeing](../research/research/2026-12-15-calm-ui-writing-and-wellbeing.md).

Poise begins wordlessly on the first safe interaction, yet real tools and games rely on language as soon as quantities, identity, consent, uncertainty, rules, or recovery enter the room. Writing calm interface text does not mean writing as little as possible, and writing language that supports good mood does not mean performing cheerfulness. It means giving the reader enough truthful, concrete information to understand what happened, feel genuinely in control of the next step, and keep their attention where they chose to put it.

## 1. When to use words and when to stay quiet

Poise separates the wordless opening from the working product. On a first safe encounter, remove visible instructions, labels, and tooltips so the person can act on the object directly and see what changed. Everywhere else, keep words wherever removing them would force a guess or obscure a risk.

Preserve visible or spoken language for content, dialogue, measurements, units, formulas, bindings, schedules, authorship, permissions, privacy, errors, uncertainty, consent, and recovery. If a person has to ask what a control will affect, who will receive a message, or whether an action can be undone, the interface owes them plain words beside the object.

In games, keep a clean boundary between **fictional voice** and **system friction**. A character in a cozy Gothic RPG can be strange, dramatic, or dryly amused, and a tense encounter can build excitement on purpose. A failed save, a disconnected controller, a storage limit, or a quit confirmation belongs to the studio’s system layer, where clarity and calm always take priority over atmosphere.

## 2. The Recluse voice inside an interface

Recluse Studio’s sensibility imagines a bright Vienna day experienced from a cobweb-filled underground print shop where someone is setting type for a serious commission and still makes ordinary human mistakes. Inside a user interface, that sensibility shows up as craft, material precision, understated warmth, and quiet respect for the reader’s intelligence. It never shows up as Gothic costume, archaic vocabulary, or decorative strangeness on an operational control.

Use four tone settings calibrated to the stakes of the moment rather than one fixed persona across every screen.

| Stakes | Default tone | What it sounds like |
| --- | --- | --- |
| Routine action or status | Plain, steady, matter-of-fact | `Saved` · `Exporting 3 of 8 files` |
| Low-stakes empty state or studio craft moment | Conversational, warm through attention, occasionally dryly wry | `No drafts yet. Start a note whenever you’re ready.` |
| Recoverable problem or delay | Candid, grounded, non-blaming, immediately useful | `Couldn’t reach the server. Your draft is still on this device.` |
| Consequential loss, consent, or privacy | Direct, serious, unmistakable, zero wit | `Delete this save? This removes Chapter 4 permanently and can’t be undone.` |

Keep the voice consistent while letting the tone move with consequence. Never ask a button, an error message, or a waiting cue to perform charm when the reader simply wants to finish their work.

## 3. How interface text supports calm and good mood

Software cannot manufacture happiness with a cheerful slogan, and the research literature is clear about where evidence ends and design hypotheses begin. What the evidence does support is a set of linguistic habits that reduce cognitive strain, protect perceived agency, avoid triggering irritation or mistrust, and create the conditions for quiet ease while reading.

### Prefer low-arousal ease over high-arousal cheer

Affective science maps emotion across both pleasantness and activation, distinguishing calm contentment (low-arousal positive affect) from excitement and hype (high-arousal positive affect). High-arousal copy—exclamation marks, cheerleading, and breathless praise—demands an emotional performance from someone who is simply trying to save a file or finish a puzzle. A measured, unhurried tone respects the user’s actual state of mind and lets satisfaction come from the work itself rather than from the software applauding.

- Avoid `Awesome! Your export is all done!`
- Use `Export saved to Desktop.`

### Earn ease through processing fluency, then verify the truth

Cognitive psychology shows that when people can parse a stimulus effortlessly, that fluency itself can generate a brief, genuine positive feeling. In interface writing, fluency comes from everyday words, direct active syntax, consistent names for the same object across screens, and putting the most important fact first. Fluency carries one sharp ethical caveat from the literature, because easy-to-read phrasing also makes claims feel more credible even when they are false. Never use smooth language to hide an uncertain save, a missing permission, or an unverified network reply.

- Avoid `Initiating background document synchronization sequence…`
- Use `Syncing this notebook…`

### Protect real autonomy instead of simulating politeness

Self-Determination Theory identifies autonomy, competence, and relatedness as core supports for human wellbeing, and digital-language experiments show that offering a real choice improves how people evaluate an interaction more reliably than polite phrasing alone. Tell people what their options actually are, explain meaningful constraints plainly, and make refusal a dignified, neutral button. Never disguise a mandatory step as optional, and never use guilt-inducing confirmshaming.

- Avoid `You must turn on notifications to stay on top of your work` or `No thanks, I prefer falling behind`
- Use `Turn on reminders for waiting replies, or leave them off` with `Turn on` and `Not now`

### Name reality plainly to restore perceived control

When something breaks, people experience stress in proportion to uncertainty and loss of control. Telling them how to feel, joking about the failure, or hiding behind vague apologies slows down recovery and breeds distrust. State what happened, what remains safe, what is still unknown, and the next concrete action available. A brief, honest apology is welcome after a serious failure that affects the user’s work, provided it never replaces ownership, scope, and recovery.

- Avoid `Oops! Something went sideways! Try again in a bit.`
- Use `Couldn’t save your changes. The previous version is still intact, and your edits remain in this window. Try again or copy the text.`

### Anchor every message in concrete objects

Psycholinguistic norms and plain-language usability studies converge on a practical rule, which is that concrete nouns referring to the actual thing under the user’s hand are faster to scan and warmer to read than administrative abstractions. Name the peg, the save slot, the audio take, the notebook, or the recipient rather than `item`, `resource`, `entity`, or `operation`. Concrete wording does not require sensory ornament, because the real object already carries enough weight on its own.

- Avoid `Confirm removal of selected entity?`
- Use `Remove “Chapter 2” from this collection? The file stays on your drive.`

### Match cognitive load to the decision, not to arbitrary brevity

Weiser and Brown described calm technology as moving gracefully between the periphery and the center of attention, and Amber Case emphasized using the minimum information needed to solve a problem. Minimum needed means *sufficient*, not cryptic. Cutting words until a reader has to guess what `Continue` will commit or whether `Reset` erases local files increases mental load instead of lowering it. Give the exact information needed at the moment of decision, and let deeper evidence open on request.

## 4. Aligning copy with Poise’s conditions and attention rungs

Every Poise screen operates under one or more activity conditions (`practice`, `live`, `local`, `connected`) and one of six attention rungs (`inspect`, `settle`, `aware`, `wait`, `notify`, `confirm`). Let the condition and rung govern how much the text says and whether it may interrupt.

| Poise rung | Attention budget | Copy rule | Example |
| --- | --- | --- | --- |
| `inspect` (On request) | Opened only by the person | Show exact detail, counts, timestamps, or evidence beside the object without stealing focus | `Last saved 14:22 · 4 files in this batch` |
| `settle` (Settle in place) | Quiet local change, 600 ms fade | Short factual state in place; no toast covering unrelated work | `Saved` · `Reconnected` |
| `aware` (Leave a sign) | Still, persistent sign beside owner | Name the condition, preserve the last confirmed result, and offer one recovery path | `Offline · Edits stay on this device` |
| `wait` (Wait for a choice) | One visible owner may breathe after 2 s quiet | Frame the specific choice concisely at its owner so the person can decide in one glance | `Two drafts conflict. Keep local or open remote?` |
| `notify` (Notify once) | Opted-in work only; one grouped notice per absence | Count unresolved owners plainly; clear count on return; zero notices during games | `3 exports need a decision` |
| `confirm` (Ask before loss) | Focused interruption only on initiating action | Name the object, affected scope, real cost, and whether a way back exists; put safe exit first | `Delete “Final Mix”? This removes the project from this Mac and can’t be undone.` |

Respect Poise’s timing thresholds in your wording as well as your layout. Before `300 ms`, say nothing so the interface does not flicker. Between `300 ms` and `10 s`, show an honest state or real progress (`Exporting 3 of 8 pages`). Once an operation crosses `10 s`, name the delay plainly and offer inspection or a safe way to cancel (`Still waiting on the server. Keep waiting or cancel without losing your draft.`). When an immediate archive undo appears for `8 s`, pair it with a calmer long-term route in history so the person never feels raced by a disappearing link.

## 5. Surface-by-surface writing patterns

### Buttons, commands, and menus

Start button labels with an exact verb and name the object whenever the surrounding context could be ambiguous. Distinguish actions that commit from actions that merely navigate, so a reader never wonders whether pressing a button writes data or sends a message.

| Instead of | Write | Why |
| --- | --- | --- |
| `OK` / `Yes` | `Delete save` / `Replace file` | Matches the actual consequence of the press. |
| `Submit` | `Save changes` or `Send invite` | Names what happens and who or what is affected. |
| `Continue` (when saving) | `Save and continue` | Keeps commitment visible before the click. |
| `Cancel` (inside a destructive prompt) | `Keep file` alongside `Delete file` | Eliminates double-negative confusion. |

### Status lines, loading, and progress

Acknowledge the action without inventing certainty. If the software knows how many steps remain, show the real count; if it does not, state what stage is running instead of faking a percentage or promising `Almost there…`.

| Instead of | Write | Why |
| --- | --- | --- |
| `Working our magic…` | `Preparing the print edition…` | Names the real work without cute filler. |
| `Please wait…` | `Checking 12 files…` | Replaces passive stalling with verifiable state. |
| `99% complete` (stalled) | `Finishing archive verification…` | Avoids false precision that erodes trust. |

### Errors, lost replies, and recovery

Every error message has four jobs, in order: name what could not happen, state what survived, state what is unknown if anything is uncertain, and offer the next workable step. Place the message next to the failing field or object, preserve the user’s input, and never blame the person (`Invalid input`, `You forgot`).

Poise separates a **confirmed failure** from a **missing reply**. If a network write timed out and the software does not know whether the remote side received it, never claim it failed and never encourage a blind retry that could duplicate a send or purchase.

| Situation | Write |
| --- | --- |
| Field validation | `Use at least 8 characters.` |
| Confirmed save failure | `Couldn’t save “Notes.md”. Your edits are still in this window. Try again or save a local copy.` |
| Missing reply (unconfirmed write) | `No reply from the server yet. Your changes may already have been saved. Check status before sending again.` |
| Offline editing | `Connection lost. Changes stay on this device and will sync when you reconnect.` |

### Empty states

Distinguish four states that interfaces frequently collapse into one misleading message: nothing created yet, still loading, no matching search or filter results, and failed to load. Showing `No notes yet` while a list is still fetching undermines trust immediately.

| State | Write |
| --- | --- |
| Nothing yet | `No saved games yet. Start a new run to create your first slot.` |
| Still loading | `Loading saved games…` |
| No matches | `No chapters match “lantern”. Clear the filter to see all 20 chapters.` |
| Failed to load | `Couldn’t load your saved games. Try again.` |

### Confirmations, consent, and permissions

Reserve modal confirmations for irreversible loss, spending, sharing, recording, or system permissions. Ask at the point of need rather than dumping permissions on first launch. Name the object, who is affected, what will be lost, and whether recovery exists, and keep the safe exit first in keyboard order. A timeout or a dismissed sheet never supplies consent.

- Avoid `Are you sure?` with `Yes` / `No`.
- Use `Share “Field Report” with 4 members? Anyone in the group can read and edit it.` with `Not now` and `Share report`.

### Accessibility, spoken names, and live regions

Calm computing belongs to screen-reader, keyboard, switch, and voice-control users equally. Align visible text and programmatic names so spoken output feels just as steady and predictable as the visual layout.

- **Match visible labels and accessible names (WCAG 2.5.3).** When a control shows visible text, include that exact text—ideally at the start—inside its accessible name so voice-control users can say what they see.
- **Keep Poise’s 29 mark names consistent.** When a standalone icon represents one of the 29 core marks (`sys.undo`, `nav.back`, `sys.hint`), start from its canonical spoken name in `docs/REFERENCE.md` and specialize it with the object when helpful (`Undo placing the diamond`). Hide decorative SVGs inside already-named buttons.
- **Write self-contained status announcements (WCAG 4.1.3).** Announce one polite, complete update per meaningful result (`3 files exported`, not `3`), and reserve assertive announcements for genuine urgency. Never announce every frame of a progress bar or animation.
- **Support cognitive accessibility.** Keep sentence structure direct, avoid idioms or double negatives, preserve entered text across errors, and never make critical text vanish on a short timer before someone can read it.

## 6. Anti-patterns to reject

Reject copy that slips into either familiar UX-writing failure modes or the generic model-prose habits prohibited by Recluse Voice.

- **Manufactured emotion and fake empathy:** `Oops!`, `Uh-oh!`, `Whoopsie!`, `We’re so sorry!`, `Yay!`, `You’ve got this!`, or exclamation marks stacked onto ordinary confirmations.
- **Confirmshaming and coercive friction:** Refusal labels that belittle the reader, hidden safe exits, or warnings that exaggerate minor consequences to force a choice.
- **Blaming the reader:** `You entered an invalid date`, `Illegal operation`, or `Failed to follow format` when a concrete instruction (`Use YYYY-MM-DD`) solves the problem faster.
- **Sloganized fragments and epigram endings:** Turning calm UI prose into dramatic three-word cards (`Quiet. Focused. Yours.`) or sealing a help note with a quotable aphorism instead of the next concrete action.
- **Abstract agency and Gothic costume:** Writing `The archive remembers your absence` or `Summon the ledger` where a human simply needs `Reopen last session` or `Open history`.
- **Unverified reassurance:** Promising `Your data is safe` or `Almost done` when the software has not verified storage or remaining duration.

## 7. Review checklist and empirical testing

Review every authored string, subtitle, error, empty state, and spoken announcement before shipping.

1. **Need:** Does the person need these words right now, or would a quiet visual state or on-demand detail serve them better?
2. **Truth:** Does every word match what the software actually knows, verified against real storage, network, or game state?
3. **Front-loaded clarity:** Does the reader grasp the object and outcome on the first scan?
4. **Agency:** Are real options named plainly, with a dignified safe exit and no pressure or guilt?
5. **Recovery:** When something goes wrong, does the copy name what survived, what is uncertain, and the exact next step?
6. **Proportional attention:** Does the interruption level match Poise’s six attention rungs and the active condition (`practice`, `live`, `local`, `connected`)?
7. **Tone calibrated to stakes:** Is the voice steady and respectful, keeping any dry wit strictly out of high-stakes or recurring errors?
8. **Accessibility parity:** Do visible labels, spoken names, and polite live-region announcements agree and stay legible at large type and with reduced motion?
9. **Recluse Voice check:** Did the text pass without sloganized fragments, abstract agency, fake cheerfulness, or Gothic costume?
10. **Observed testing:** Because the research literature does not prove that calm phrasing alone improves wellbeing in every product, test important copy on identical builds with real readers—measuring comprehension, recovery success, perceived agency, trust calibration, and brief mood ratings across both routine tasks and failure states, including screen-reader and first-time users.

## 8. Automated scanning and rewriting

Poise includes a built-in CLI command, `poise copy`, that scans application code across web (`html`, `js`, `ts`, `jsx`, `tsx`), SwiftUI (`swift`), Godot (`gd`, `tscn`), and UI localization `json` files to find user-facing notifications, alerts, dialogs, errors, buttons, labels, and empty states. It rewrites clear anti-patterns deterministically while flagging ambiguous dialogs or generic buttons for human review so the tool never invents unverified recovery guarantees or consequences.

```sh
bin/poise copy path/to/app            # Preview findings and proposed rewrites
bin/poise copy path/to/app --diff     # Inspect unified diffs before writing
bin/poise copy path/to/app --apply    # Apply safe rewrites atomically in place
bin/poise copy path/to/app --check    # Exit 1 in CI when copy findings remain
bin/poise copy path/to/app --json     # Export a structured report
```

