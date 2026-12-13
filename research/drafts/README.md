# Weekly article staging

This directory may hold working Wordless UI essays before they enter the existing Recluse Studio blog inbox. It is not the canonical public source and it is not itself a deployment queue.

Each weekly draft lives at `YYYY/YYYY-MM-DD-slug.md` and begins with:

```yaml
---
title: "Specific argument, not a topic label"
description: "What the reader will learn and the boundary of the evidence."
date: YYYY-MM-DD
author: Drew Wiberg
status: draft
tags:
  - text-less
kinds:
  - research
---
```

The draft must cite accepted source IDs and claim IDs from the adjacent research ledgers, distinguish fact from adaptation, include a concrete small-app interaction, preserve accessibility semantics, and name counterevidence or uncertainty. It must not claim implementation, user testing or universal comprehension without evidence.

Drew authorized weekly public publication of this series. Follow `../DRAFT_WORKFLOW.md`; route a substantive article through the existing blog inbox, add unique artwork, validate and stamp the canonical source, commit and push the scoped release, and verify the public URL. The first substantive article establishes `text-less` through its frontmatter. Do not publish a placeholder.
