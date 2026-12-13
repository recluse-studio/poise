import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Some WebKit builds accept a file: request but never read it from the host.
// Supply precisely that file, under the same URL. Do not intercept any other
// resource or inject changes into the document. Chrome uses its native loader.
export async function localDocument(page, path, engine) {
  const url = pathToFileURL(path).href;
  if (engine !== 'webkit' || process.env.POISE_WEBKIT_DIRECT === '1') return 'file';
  const body = readFileSync(path);
  await page.route(url, route => route.fulfill({body, contentType:'text/html; charset=utf-8'}));
  return 'file via Playwright';
}
