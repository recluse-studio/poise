// One private, offline page. It renders the distributed React entry, including the real CSS.
import {build} from 'esbuild';
import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const output = resolve(process.argv[2] ?? 'gallery/index.html');
const {outputFiles} = await build({
  entryPoints: ['gallery/gallery.tsx'], bundle: true, jsx: 'automatic', minify: true,
  write: false, outdir: '.qa/gallery', format: 'iife', target: 'es2022',
  define: {'process.env.NODE_ENV': '"production"'}, loader: {'.ttf':'dataurl'},
  legalComments: 'inline',
});
const part = suffix => outputFiles.find(f => f.path.endsWith(suffix)).text;
const license = await readFile('book/vendor/OFL-Libre-Bodoni.txt', 'utf8');
const react = await readFile('node_modules/react/LICENSE', 'utf8');
const markup = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Poise · Component gallery</title><style>' + part('.css') + '</style></head>' +
  '<body><div id="gallery"></div><script>' + part('.js').replaceAll('</script', '<\\/script') +
  '</script><!--\n' + [license, react].join('\n').replaceAll('--','—') + '\n--></body></html>\n';
await mkdir(resolve(output, '..'), {recursive:true});
await writeFile(output, markup);
console.log('Offline gallery written to', output);
