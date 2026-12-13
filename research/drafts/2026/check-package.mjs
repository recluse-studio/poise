// Read blog utilities without executing the router, stamper or compiler.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { parseFrontmatter, assertPostAttributes, readPngDimensions, expectedArtRatio } from '~/recluse-studio/scripts/blog-utils.mjs';

const packet = dirname(fileURLToPath(import.meta.url));
const trove = resolve(packet, '../..');
const blog = '~/recluse-studio';
const slug = 'when-a-wordless-action-has-not-saved';
const draft = `2026-11-14-${slug}.md`;
const artwork = `assets/${slug}/${slug}-portrait.png`;
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const source = await readFile(resolve(packet, draft), 'utf8');
const {attributes, body} = parseFrontmatter(source, draft);
assert.equal(assertPostAttributes(attributes, draft), slug);
assert.equal(attributes.status, 'draft');
assert.equal(attributes.author, 'Drew Wiberg');
assert.equal(attributes.tags[0], 'text-less');
assert.ok(attributes.kinds.length >= 3 && attributes.kinds.length <= 8);
assert.equal(attributes.cover, `/assets/blog/posts/${slug}/${slug}-portrait.png`);
assert.ok(attributes.cover_alt.length >= 12);
for (const key of ['editorial_review','editorial_reviewed_at','editorial_hash']) assert.ok(!(key in attributes));
assert.ok(body.includes('**Scope note:**'));
assert.ok(body.includes('an older save must not be presented as current'));
const png = await readFile(resolve(packet, artwork));
const dimensions = readPngDimensions(png, artwork);
assert.equal(expectedArtRatio(dimensions.width, dimensions.height), attributes.art_ratio);
assert.equal(digest(png), '5761d8328794b496f2abb8f9553a9f00c6610385451d847561ef28009c37a7c5');
const master = await readFile(resolve(trove, '../../generated_images/exec-550e6621-0065-463d-ae11-bdaad69916a9.png'));
assert.equal(digest(master), digest(png));
const sources = JSON.parse(await readFile(resolve(trove, 'research/sources.json'), 'utf8'));
const claims = JSON.parse(await readFile(resolve(trove, 'research/claims.json'), 'utf8'));
const citations = [...body.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(match => match[1]);
const ids = ['WUI-S024','WUI-S025'];
assert.equal(citations.length, 2);
const mapped = ids.map(id => sources.find(row => row.source_id === id));
assert.ok(mapped.every(row => row && row.access === 'full_text' && row.eligibility === 'claim_support' && row.locators.length));
assert.deepEqual([...citations].sort(), mapped.map(row => row.stable_url).sort());
assert.equal(claims.find(row => row.claim_id === 'WUI-C018').status, 'qualified');

const observed = {
  'blog/index.html': '8b9361b0699507237744edbb9e0835c0098b869c055b602ea40065fdcd6bc0b3',
  'blog/all/index.html': 'c1cf7208367df68643c8987c48e0d4d39c6c03cfdb40d1cba640fa9a14ebdc3b',
  'blog/feed.xml': 'cb37f6538044482e12db5d25d88b0ec7abf4d26582ed7b061fb0494c6cf7e227',
  'blog/semantic-model.json': '19fc84aca30c1005ab3803cc19f79e5abf626e8825404efc959fb5e660f90845',
  'sitemap.xml': '3d5c5b307c90a2ae110fa2f744b0dce9f847d61323b4f724b24ef14ec8d75a29',
  'assets/js/blog.js': 'ed6c8b8bcb0cf3e3ce8f35707e449cffd5c88a1ff7f7fdb56641ff9779ec949e'
};
const shared = [];
for (const [path, sha256] of Object.entries(observed)) {
  const actual = digest(await readFile(resolve(blog,path)));
  shared.push({path, observed_sha256:sha256, current_sha256:actual, unchanged:actual === sha256});
}
const hashes = {};
for (const path of [draft, artwork, 'ARTWORK.md','ARTWORK_PROMPT.txt','RELEASE_HANDOFF.md','check-package.mjs']) hashes[path] = digest(await readFile(resolve(packet,path)));
const report = {
  checked_at:new Date().toISOString(), status:'PASS_SOURCE_PACKAGE_ONLY',
  article_slot:'2026-11-13 weekly text-less article', article_status:attributes.status,
  dimensions, png_bytes:png.length, source_ids:ids, claim_id:'WUI-C018',
  checks:['Actual blog parser and frontmatter validation','Draft status and no fabricated review fields','First tag and curated kinds','Cover-path mapping and PNG ratio','Prepared asset equals generated master','Both citations resolve to directly inspected source records','Claim remains qualified'],
  shared_output_observation:shared, package_sha256:hashes,
  editorial_review:'Manual review recorded in the editorial receipt; this script does not judge prose, image meaning or source interpretation.',
  not_run:['Canonical routing or stamping','Blog/full-site build','Browser/card/social rendering','Keyboard, reduced-motion and zoom checks','Commit/push/deployment','Public URL verification'],
  release_state:'Pending existing release owner reconciliation; no shared blog file mutated'
};
await writeFile(resolve(packet,'PACKAGE_CHECKS.json'), JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,dimensions,png_bytes:png.length,citations:citations.length,shared_outputs_unchanged:shared.every(x=>x.unchanged)},null,2));
