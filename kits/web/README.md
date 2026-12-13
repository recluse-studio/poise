# @recluse/poise

Install this folder with `npm install ./poise-ui` in the receiving project. Import the CSS through the host bundler. With plain modules, link `src/index.css` and import `src/index.js` by relative path. Everything runs locally.

```js
import '@recluse/poise/index.css';
import { orientation, mark, poise, brightness } from '@recluse/poise';

const scene = document.querySelector('#opening');
const dispose = orientation(scene, () => {
  scene.hidden = true;
  const book = document.querySelector('#book');
  book.hidden = false;
  book.focus();
});

const undo = document.querySelector('#undo');
undo.setAttribute('aria-label', poise.labels['sys.undo']);
undo.innerHTML = mark('sys.undo', { decorative: true });
undo.setAttribute('aria-description', brightness(undo, 'rest'));
```

Use a `section` for the scene and a named `main tabindex="-1" hidden` for the book. A temporary route can call `dispose()` on departure. Keep the accessible name of each button specific to its result. Apply the `poise` class to the reading or work surface. The opening styles are scoped to `data-poise-wordless`.

`attention(mode)` manages one visible decision across a workspace. Supply elapsed time, visibility and real input. Pass its snapshot and a map of controls to `waiting`. Use `revisions` to keep working changes distinct from acknowledged saves. `environment` adapts the optional visual surroundings. The package also exports the token sheet, 29 SVG files, the context catalogue and the complete runtime values. Keep changes in the upstream specification.
