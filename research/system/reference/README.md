# Recluse Wordless Interaction Reference

This is the one working reference for the shared Wordless UI system. It applies the released `v0.1.0` contract and `v0.1.1` pixel amendment to two implemented casual-puzzle mechanics without changing either product:

- **Pegwell:** inspect a peg, expose the straight jump relation, preview the exact landing and removal, commit, cancel or undo.
- **Dimloom:** inspect a lens, expose its orthogonal causal footprint, preview the changed plate, commit, cancel or undo.

Open `index.html` through a local HTTP server. The ordinary reference surface contains no explanatory words; the folio control opens an explicit help and accessibility mode. All interactive elements retain names, roles, states and keyboard operation.

The artifact is an exploratory shared-system prototype. It is not a product build, production adoption, human-comprehension result or permission to change Pegwell or Dimloom.

## Local verification

```sh
node --test tests/reference-core.test.mjs
```

See `CONTRACT.md` for the interaction grammar, `SOURCE_BINDING.md` for the exact product evidence and `evidence/INTERACTION_CHECKS.json` for the browser check record. Desktop and compact captures were inspected during the internal-browser run; they are review evidence, not human-comprehension evidence.
