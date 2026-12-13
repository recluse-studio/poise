import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

// Exercise the installed browser's own file loader, including paths with spaces.
// A page can change its chapter hash, but must stay in the same physical file.
export async function openLocal(page, url) {
  const file = fileURLToPath(url);
  await page.goto(url);
  assert.equal(fileURLToPath(page.url()), file);
  return 'file';
}
