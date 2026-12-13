# Weekly text-less publication workflow

The weekly task authors, checks and publishes one evidence-bounded article on the existing Recluse Studio blog. A working draft may live under `drafts/YYYY/`, but that file is staging material; the canonical public source is the routed Markdown under the Recluse Studio repository’s `content/blog/posts/` directory.

```yaml
---
title: An exact title about one wordless interaction problem
description: One factual sentence naming the argument and its limit.
date: YYYY-MM-DD
author: Drew Wiberg
status: draft
slug: stable-kebab-case-slug
tags:
  - text-less
kinds:
  - one curated concept
  - another curated concept
---
```

Keep `text-less` first in `tags`. The live compiler has no separate tag registry or public tag route; the first substantive published article establishes the visible tag through ordinary post metadata. Do not publish a placeholder to create it.

## Editorial and evidence gate

Each article must:

1. help a curious lay reader recognize a real app task within the opening movement;
2. state one argument, not report the week’s entire reading pile;
3. distinguish what researchers, standards authors or product teams found from Drew’s proposed application;
4. include a scope note near the top for research commentary;
5. translate the evidence into one concrete small-app interaction, including its accessible name/state and test;
6. retain limitations and counterexamples beside the claim they constrain;
7. avoid invented first-person experience, implementation, user testing or universal comprehension;
8. remain `status: draft` until every material fact, first-person statement, citation, metadata choice and artwork claim is resolved;
9. curate three to eight `kinds` by editorial judgment rather than copying nouns from the article;
10. cite the public source links a reader needs while retaining the trove’s source and claim IDs in the publication receipt;
11. use unique post-specific artwork with exact alternative text and the same image for the article, card and social preview.

## Release route

1. Re-read this programme’s worklog, accepted claims, counterevidence and current source coverage.
2. Write the private six-line research-commentary brief: reader, pressure, argument, evidence, limit and consequence.
3. Draft in Kafka if useful, then submit the article to `content/blog/inbox/` in the existing Recluse Studio repository.
4. Run `node scripts/route-blog-posts.mjs` and continue only with the routed canonical Markdown.
5. Inspect `art_ratio` in the newest six canonical posts. Choose the ratio because it serves the article and does not merely repeat the newest one.
6. Inspect the canonical atelier and sprite-atlas images. Generate original, mostly black-and-white pixel artwork with one clear action, no text and no copied product character or prop. Save it at `assets/blog/posts/<slug>/<slug>-<ratio>.png` and set `cover`, `cover_alt`, and `art_ratio`.
7. Set `status: published` only after the editorial, evidence, accessibility, metadata and artwork gates pass.
8. Run `node scripts/stamp-blog-review.mjs <canonical-post-path>`. Never edit the generated review fields by hand.
9. Run `npm run blog:publish`, then the complete repository build. Inspect `/blog/` and the article at wide and compact widths, including keyboard access, reduced motion and 200 percent zoom where the existing runbook supports them.
10. Review the scoped diff. Commit and push the article, its artwork and the exact generated outputs required by the blog compiler. Exclude unrelated dirty work.
11. Verify the public article URL after deployment. Confirm the title, byline, date, body, citations, image, alternative text, `text-less` card label, canonical URL and social metadata. Record the URL, commit and verification time in the Kafka worklog.

The task must stop short of a public-success claim when the canonical source is still a draft, artwork is absent, the review hash is stale, validation fails, unrelated work overlaps the required output, push or deployment fails, or the public URL cannot be verified. Preserve the release state and name the exact blocker.

This recurring authority covers the Wordless UI `text-less` series only. It does not cover unrelated posts, account changes, purchases, credentials, social promotion or external outreach.

