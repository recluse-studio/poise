// Publish compiled ESM and declarations to the kit. Keep React out of the vanilla entry.
import {readFile, writeFile} from 'node:fs/promises';
for (const ext of ['js', 'd.ts']) {
  const name = 'react.' + ext;
  const compiled = await readFile('.qa/react/react/' + name, 'utf8');
  const contents = '// Generated from kits/web/react/react.tsx by npm run build:react.\n' +
    compiled.replaceAll('../src/', './');
  const target = 'kits/web/src/' + name;
  if (process.argv.includes('--check')) {
    if (contents !== await readFile(target, 'utf8')) throw new Error('Rebuild ' + name);
  } else await writeFile(target, contents);
}
