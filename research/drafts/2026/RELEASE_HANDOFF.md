# Release handoff for the unfinished November 13 article

One article: `when-a-wordless-action-has-not-saved`. This packet completes independently eligible source preparation. It does not authorize this worker to replace shared site output or lift another owner's hold. Cath owns schedule reconciliation; no schedule lookup or mutation belongs to this continuation.

## Prepared source

- Draft: `2026-11-14-when-a-wordless-action-has-not-saved.md`.
- Cover: `assets/when-a-wordless-action-has-not-saved/when-a-wordless-action-has-not-saved-portrait.png`.
- Provenance, reference hashes and inspection: `ARTWORK.md`.
- Source support: `../../research/sources.json`, WUI-S024 and WUI-S025; `../../research/claims.json`, qualified WUI-C018. Exact sections and research limits remain in `../../research/2026-11-14-save-state.md`.
- Mechanical source-package check: `PACKAGE_CHECKS.json`. This is not the canonical editorial stamp or a site build result.

The cover path in frontmatter is the intended public location, not a claim that the asset is already installed or live. The release owner copies the verified PNG to `assets/blog/posts/when-a-wordless-action-has-not-saved/when-a-wordless-action-has-not-saved-portrait.png` in the blog checkout only after admitting the release scope. The original generated PNG remains in Kafka's `generated_images/` as directed by the generation tool.

## Why a supposedly scoped blog build is not safe here

Read-only source inspection established a wider write set than the earlier four-file summary:

- `scripts/build-blog.mjs:774` recursively removes the entire `blog/` directory, then regenerates the index, complete archive, feed, semantic model and every published article route.
- It also rebuilds `assets/js/blog.js`, may update preview assets/cache, and updates blog entries in `sitemap.xml`.
- `scripts/route-blog-posts.mjs` routes every Markdown file present in the inbox, not just the named article.
- `npm run blog:publish` runs that router and the full `npm run build`. The build also includes products, experiments, rooms and navigation before site/research checks.

Do not run any of those commands merely to validate this private packet. They can touch unrelated work, including excluded article routes. No alternate checkout, port, worktree or private compiler copy is a workaround for the release hold.

At the read-only check, HEAD was `d24105569d55cbc6cd374b8b52fbd1ee8ef40715`. Five shared outputs were already dirty: `blog/index.html`, `blog/all/index.html`, `blog/feed.xml`, `blog/semantic-model.json` and `sitemap.xml`. Their measured diff was 211 insertions and 133 deletions. The earlier count of 204/127 covered only four files; this adds the complete-archive page rather than attributing another owner's changes to this task. The package records exact observed file hashes for a later recheck. It does not copy or republish their content.

## Exact owner reconciliation needed

1. Establish which existing release owner owns the pending blog output and the wider build's write set. Read that owner's current record; do not infer ownership from file age or declare unrelated changes disposable.
2. Have that owner resolve the pending release from its authoritative source, or explicitly coordinate a combined release whose existing content is already authorized. Verify source-to-output reproducibility. A staging selection alone does not preserve changes that the compiler overwrites.
3. Recheck HEAD and the recorded hashes immediately before mutation. If they changed, refresh the evidence with the active owner. Do not reset, stash, clean, overwrite or temporarily move another owner's work to manufacture a clean tree.
4. Verify the inbox contains only admitted work before invoking its all-files router. Recheck the exact article slug and current public archive for a duplicate. Preserve the original November 13 weekly-slot identity and the actual November 14 article date; publish only one article for this unfinished slot.
5. Install the prepared image and route this draft normally. Review the actual canonical source, image, alternative text, four curated kinds and source limits. Only then set published status and run the canonical review stamper. Do not copy a draft fingerprint into editorial fields.
6. With ownership and resource admission established, run the normal publication/full-build workflow. Inspect the article and index at wide/compact sizes, keyboard access, reduced motion and 200 percent zoom. Confirm the same cover serves the article, card and social metadata.
7. Review the reconciled diff, commit and push only the authorized release, then verify public URL, content, citations, cover, alt text, tag, canonical URL and social metadata. Until then the status stays unpublished here.

The blocked operation is compilation/public release against shared owner-modified output. This is a preserved workflow/ownership hold, not an automatic-approval denial. No permission retry has been made. Remaining public success is pending the release owner and actual validation, not a missing general authorization to publish this series.
