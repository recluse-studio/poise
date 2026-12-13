# Pilot record: Infini-Wizard visual admission

Record ID: `WUI-PILOT-001`  
Observed: 10 November 2026  
Evidence level: `fixture_wiring` and `pixel_observed` only  
Human comprehension: not run  
Product source: frozen by the Infini-Wizard owner; Kafka read only

## Evidence inspected

| Item | SHA-256 | Role |
|---|---|---|
| `assessment.json` | `5bee6f41bb6ba7c94b4e3b4aeb75bc7a681d8980b2a570c0b1cc5863f82ff344` | Owner's frozen-source result and explicit limits |
| `journey/map-choice.png` | `567ed720a2a91f3d20a8abf74b5f7b07549161b4104eb545641656ad25a6dde5` | Actual 440 × 844 map-choice viewport |
| `journey/map-preview.png` | `b20e383934ba68856dbfd4c27273786e3276c74368cf01ed36293a0f38a50f14` | Actual 440 × 844 selected/preview viewport |
| `journey/selected-map.png` | `6f6df62a508832b3a1dd2846118d4c8f50e003b52da17c3623be76962e47a76a` | Actual 440 × 844 preparation viewport |

Assessment source reported product source SHA-256 `b858a1286996176f0e835c808efbac08c17854db959188a9ce7bf21a9ae587fc`, engine SHA-256 `c7cccbf8fb143e34e02fd6521e09be2c2b974f0d5db080b19071c9c570718ccf`, Godot 4.7.2 compatibility rendering on Apple M4, natural process exit and frozen-manifest integrity after the run.

## Actual pixel observations

### `map-choice.png`

- The upper paragraph explicitly explains selection, preview, confirmation, enemy paths, home and tower sites.
- Three large bordered choice areas are visible, but their map drawings occupy a small central fraction of each area.
- Paths are thin white lines; small squares and endpoint marks are not self-defining.
- Differences among the three drawings exist, but they are difficult to compare as gameplay decisions at this scale.
- `RETURN TO MENU` is the only visibly explicit secondary action.

Result: readable frame, but the prose owns the map grammar. The image does not establish that a person can identify home, origin, sockets, route decisions or map consequences without it.

### `map-preview.png`

- One selected map remains in a heavier bordered frame.
- A small runner/actor appears near the top of the miniature.
- No distinct commit control, cancel control or visible accepted consequence appears in the captured viewport.
- The remaining textual fragment is still carrying the instruction to select again.

Result: selection is visually different, but preview, commit-pending and cancel are not separately inspectable.

### `selected-map.png`

- Phase, pause, six resource values, a resource/status graphic and a written rule/instruction occupy the upper viewport.
- The small dots, squares and bar in the resource graphic do not identify their resources or consequences on their own.
- The battlefield begins below that material and is only partially visible before scrolling.
- `Build or inspect a socket` and the first tower cards appear near the bottom edge; the available action and its world context are split.

Result: the screen is readable but remains text-heavy. The action context, world, available resources and tower choices are not inspectable together at the usable viewport.

## Fixture result and limits

The owner's scripted fixture passed map, save, build, focus and cast, plus fixture account preview and next wave through programmatic semantic signals. This establishes that those signals and transitions executed in that fixture. It does not establish:

- physical-input behavior;
- live-wave appearance or timing;
- account/descent pixels;
- preview/commit/cancel pixels beyond the captured selection;
- human comprehension;
- native accessibility;
- iOS behavior; or
- remaining player-facing route visuals.

## Computer Use observation

The owner recorded `AXError.cannotComplete` while requesting the exact Godot application during a transient window. No specific permission prompt was observed. The action did not yield an accessible application surface. This record does not infer a missing permission, does not retry around the error and does not turn source-only work into a claimed foreground/GPU reservation.

The earlier black-frame cause remains unknown. Readable captures show that the current run produced pixels; they do not explain the earlier failure.

## System impact

This pilot added rules `WUI-R16` through `WUI-R22`:

- action context inside the usable viewport;
- direct miniature-to-world legibility;
- visibly distinct preview, commit and cancel;
- object-led onboarding rather than instruction-led scaffolding;
- resource identity beside cost and consequence;
- separate wiring, pixel, interaction and comprehension proof; and
- meaningful map decisions rather than recipe/seed counts.

No participant result, universal comprehension claim or Infini-Wizard implementation acceptance is recorded.

