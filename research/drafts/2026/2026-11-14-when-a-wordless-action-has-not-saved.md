---
title: When a wordless action has not saved
description: A changed screen and a saved result can diverge. A wordless interface needs to make that difference inspectable and recoverable.
date: 2026-11-14
author: Drew Wiberg
status: draft
slug: when-a-wordless-action-has-not-saved
tags:
  - text-less
kinds:
  - action feedback
  - persistence state
  - accessible recovery
  - wordless interaction
cover: /assets/blog/posts/when-a-wordless-action-has-not-saved/when-a-wordless-action-has-not-saved-portrait.png
cover_alt: Pixel-art arachnid machine above two peg trays with different arrangements; an open mechanical gripper hangs short of the lower tray.
art_ratio: portrait
---

Move a task card into Friday's column. It settles into place, the surrounding cards make room, and the board looks finished. Then close the app. When it opens again, the task is back where it started.

The movement may have worked exactly as designed. The save may have failed. A wordless interface has to make both events available to the person using it, including the inconvenient interval when the screen has changed and the stored document has not.

**Scope note:** This essay considers small apps with editable or resumable state. The visual arrangements below are design proposals informed by accessibility guidance, not tested claims about what people understand. Financial, legal and other consequential transactions need their own exact disclosures and safeguards.

I want the wordless system to carry relationships between real objects. That ambition reaches beyond replacing a Save button with a disk. A disk picture still needs interpretation, and its appearance says little about which revision was saved or what will happen after a restart. The object the person was already working with offers a more useful place to begin.

## Keep the changed object in view

Consider a peg puzzle. A legal jump removes the crossed peg and leaves the moving peg in a new socket. The resulting board is visible evidence of the move. If the game also saves progress, a second question remains: does the stored board match this one?

One proposed treatment keeps a small, readable view of the last retained board beside the current board while they differ. The changed pegs remain identifiable in both. When the save confirms the current arrangement, the two agree. If another move has already changed the board, an older save must not be presented as current. A failed save leaves the difference available for inspection and puts recovery beside it.

That comparison has to earn its space. If the second board is too small to read, it becomes decoration. If its relation to the current board is unclear, the person may mistake it for a goal, another level or an undo preview. Enlarging the picture or adding a connecting line does not prove the problem solved. Those are candidates for a test.

The same proposal applies to the task card. Its identity persists through the old column, the selected destination and the stored version. The app can show that a move has taken effect while preserving the fact that it has not yet been retained. A disappearing animation cannot serve as the only record of either event.

## Recovery has several different jobs

Before commitment, cancel leaves the original arrangement intact. After commitment, undo restores an earlier working arrangement. Retry asks storage to keep the current arrangement. Loading an older saved version replaces the working state with something retained earlier. These operations need distinct consequences even when space is tight.

The distinction matters most after failure. Retrying the peg puzzle's save must not jump another peg. Retrying the task board's save must not move or duplicate the card. The interface should preserve the work while making the available recovery exact. If the app cannot determine which version survived, it must admit that uncertainty instead of showing a reassuring completion mark.

A confirmation panel on every move would add another obstacle. W3C's error-prevention guidance distinguishes serious data-loss risks from ordinary editing and saving; it does not prescribe confirmation for every save. The useful safeguard depends on the actual consequence and the ability to recover. [W3C: Error Prevention](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html)

## The saved state must also be available without sight

W3C's status-message guidance covers information conveyed through non-textual cues as well as text. It supports making routine updates available to assistive technology without moving focus, while warning against excessive announcements. A disappearing busy indication can also need an accessible completion update. [W3C: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)

For the proposed task board, the spoken result could identify the move and then its retention: the task reached Friday, but saving failed. The retry control would have an exact name. Keyboard and switch users would reach it without having to reproduce a drag. Speech users would need a way to discover that name. These are requirements to verify in the actual app; assigning a label in source code does not finish the work.

Written language may remain useful in an accessibility or help mode, and an exact error explanation may need to stay visible. A visually quiet screen is not worth losing someone's work. The ordinary visual treatment should still be judged on whether its objects and relations communicate the intended distinction.

The first test can be small. Let an unfamiliar person complete one move, safely induce a failed save, and interrupt them briefly. With sound and motion off, ask what changed, what will return after reopening, and what retry will do. Record the prediction before showing the outcome. If they expect the unsaved arrangement to return, the next revision belongs in the interface.
