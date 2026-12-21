# Poise 3.1.0 · Reference

Generated from the [source](../spec/poise.json). The [design standard](../UNIFIED_SPEC.md) describes when to use each value.

## Working values

| Group | Web property | Value |
| --- | --- | --- |
| surfaces | `--poise-hollow` | hollow · #070709 |
| surfaces | `--poise-ground` | ground · #0b0b0e |
| surfaces | `--poise-shade` | shade · #111115 |
| surfaces | `--poise-lift` | lift · #15151a |
| surfaces | `--poise-overlay` | overlay · #1d1d23 |
| surfaces | `--poise-rise` | rise · #26262d |
| inks | `--poise-faint` | faint · #4a4947 |
| inks | `--poise-dim` | dim · #7d7b78 |
| inks | `--poise-mid` | mid · #9a9893 |
| inks | `--poise-ink` | ink · #c9c7c1 |
| inks | `--poise-bone` | bone · #ecebe6 |
| radius | `--poise-key` | key · 6 px |
| radius | `--poise-field` | field · 10 px |
| radius | `--poise-panel` | panel · 14 px |
| radius | `--poise-composer` | composer · 18 px |
| radius | `--poise-sheet` | sheet · 20 px |
| radius | `--poise-button` | button · 999 px |
| geometry | `--poise-step` | step · 4 |
| geometry | — | gutters · [12, 20] |
| geometry | `--poise-iconGrid` | iconGrid · 24 |
| geometry | `--poise-stroke` | stroke · 1.5 |
| geometry | — | mark · [16, 20, 24] |
| geometry | `--poise-control` | control · 44 |
| geometry | `--poise-touch` | touch · 60 |
| geometry | `--poise-inputText` | inputText · 16 |
| geometry | `--poise-minText` | minText · 12 |
| geometry | `--poise-scrollFade` | scrollFade · 24 |
| geometry | `--poise-columnFold` | columnFold · 1000 |
| geometry | `--poise-singleColumn` | singleColumn · 680 |
| geometry | `--poise-hairline` | hairline · 1 |
| geometry | — | cap · round |
| geometry | — | join · round |
| geometry | `--poise-tile` | tile · 152 |
| geometry | `--poise-glyph` | glyph · 64 |
| time | `--poise-answer` | answer · 140 ms |
| time | `--poise-settle` | settle · 600 ms |
| time | `--poise-placeholder` | placeholder · 300 ms |
| time | `--poise-tooltip` | tooltip · 600 ms |
| time | `--poise-check` | check · 1000 ms |
| time | `--poise-pause` | pause · 2000 ms |
| time | `--poise-breath` | breath · 4000 ms |
| time | `--poise-undo` | undo · 8000 ms |
| time | `--poise-slow` | slow · 10000 ms |
| luminance | `--poise-disabled` | disabled · 0.38 |
| luminance | `--poise-quiet` | quiet · 0.68 |
| luminance | `--poise-rest` | rest · 0.84 |
| luminance | `--poise-active` | active · 1.0 |
| luminance | `--poise-wash` | wash · 0.045 |
| luminance | `--poise-liftedWash` | liftedWash · 0.09 |
| luminance | `--poise-hintWash` | hintWash · 0.18 |
| luminance | `--poise-pressWash` | pressWash · 0.23 |
| luminance | `--poise-breathLow` | breathLow · 0.62 |
| luminance | `--poise-contrastLow` | contrastLow · 0.83 |
| luminance | `--poise-contrastWash` | contrastWash · 0.12 |
| curves | `--poise-answerCurve` | answer · [0.0, 0.0, 0.58, 1.0] |
| curves | `--poise-settleCurve` | settle · [0.165, 0.84, 0.44, 1.0] |
| curves | `--poise-breathCurve` | breath · [0.445, 0.05, 0.55, 0.95] |
| lesson | — | firstLook · 1800 ms |
| lesson | — | firstHint · 10000 ms |
| lesson | — | nextHint · 8000 ms |
| lesson | — | misses · 3 |
| lesson | — | mastery · 2 |
| lesson | — | scope · chosen_lesson |

## Opening

| Step | Action | Spoken result |
| --- | --- | --- |
| waiting | Try the tile | Waiting for your first move. |
| preview | Place the diamond | A diamond is above the tray. |
| committed | Undo placing the diamond | The diamond is in the tray. |
| recovered | Continue to reading | Placement undone. The diamond is back above the tray. |

## Marks

| Mark | Identifier | Spoken name | Purpose |
| --- | --- | --- | --- |
| ![Tap](../kits/web/marks/act_tap.svg) | `act.tap` | Tap | Press, activate, or toggle a target |
| ![Hold](../kits/web/marks/act_hold.svg) | `act.hold` | Hold | Press and hold to preview or dwell |
| ![Drag](../kits/web/marks/act_drag.svg) | `act.drag` | Drag | Drag, draw, or slide along a path |
| ![Connect](../kits/web/marks/act_connect.svg) | `act.connect` | Connect | Link, wire, or combine two elements |
| ![Place](../kits/web/marks/act_place.svg) | `act.place` | Place | Drop, deliver, or place an item into a slot |
| ![Run](../kits/web/marks/act_run.svg) | `act.run` | Run | Run, pulse, or test the current arrangement |
| ![Inspect](../kits/web/marks/act_inspect.svg) | `act.inspect` | Inspect | Inspect, verify, or look closely at an object or copy |
| ![Target](../kits/web/marks/state_target.svg) | `state.target` | Target | Goal, destination, or active focus frame |
| ![Complete](../kits/web/marks/state_valid.svg) | `state.valid` | Complete | Complete, valid, solved, or saved |
| ![Blocked](../kits/web/marks/state_blocked.svg) | `state.blocked` | Blocked | Unavailable, invalid attempt, or miss |
| ![Locked](../kits/web/marks/state_locked.svg) | `state.locked` | Locked | Locked until a prerequisite is met |
| ![Flow direction](../kits/web/marks/state_flow.svg) | `state.flow` | Flow direction | Direction of signal, current, or travel |
| ![Cause and effect](../kits/web/marks/state_pair.svg) | `state.pair` | Cause and effect | Before and after causal or rule pairing |
| ![Choose path](../kits/web/marks/state_branch.svg) | `state.branch` | Choose path | Fork, narrative choice, or alternate route |
| ![Studio door and help](../kits/web/marks/nav_door.svg) | `nav.door` | Studio door and help | Studio door threshold for help and calm settings |
| ![Back](../kits/web/marks/nav_back.svg) | `nav.back` | Back | Return to previous screen or return to editing |
| ![Next](../kits/web/marks/nav_next.svg) | `nav.next` | Next | Advance to the next plate, scene, or step |
| ![Close](../kits/web/marks/nav_close.svg) | `nav.close` | Close | Dismiss the open overlay or card |
| ![Map and levels](../kits/web/marks/nav_levels.svg) | `nav.levels` | Map and levels | Overview map of all plates, routes, or scenes |
| ![Inventory](../kits/web/marks/nav_pouch.svg) | `nav.pouch` | Inventory | Inventory, parts tray, or satchel |
| ![Change view](../kits/web/marks/nav_view.svg) | `nav.view` | Change view | Toggle viewport framing or zoom perspective |
| ![Undo](../kits/web/marks/sys_undo.svg) | `sys.undo` | Undo | Undo the most recent action |
| ![Restart](../kits/web/marks/sys_restart.svg) | `sys.restart` | Restart | Reset, rewind, or restart the current state |
| ![Hint](../kits/web/marks/sys_hint.svg) | `sys.hint` | Hint | Summon or toggle gentle hint guidance |
| ![Replay opening](../kits/web/marks/sys_replay.svg) | `sys.replay` | Replay opening | Replay the opening sequence or lesson |
| ![Sound](../kits/web/marks/sys_sound.svg) | `sys.sound` | Sound | Toggle audio and voice lines on or off |
| ![Motion and stillness](../kits/web/marks/sys_motion.svg) | `sys.motion` | Motion and stillness | Toggle calm animation or stillness mode |
| ![Open file](../kits/web/marks/sys_open.svg) | `sys.open` | Open file | Open an existing file or image |
| ![Save copy](../kits/web/marks/sys_save.svg) | `sys.save` | Save copy | Save or export the finished copy |
