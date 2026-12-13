# Finite action and collision sample

Status: semantic design analysis only. **24 action rows, no executed task tests.** This is a purposive starting sample, not all possible actions or a coverage percentage for all games/apps. Concrete familiar object examples are used without claiming a named product implements them.

The small form set does not get credit for a row merely because a combination can be drawn. It must preserve the stated difference and survive the protocol. A = actual-object baseline, B = compact ideogram, C = object-grounded composition.

| # | Family and game / productivity examples | Candidate relation | Collision to expose | Required consequence or fallback |
|---|---|---|---|---|
| 01 | Inspect a piece / inspect a document | object focus, no mutation | select versus open versus commit | retain prior state; explicit access action |
| 02 | Select piece / select task | subject plus exact scope | focus versus multi-selection | stable selection, separate keyboard focus |
| 03 | Move peg / move card | CF02 with original vacated | copy | show source empty and destination occupied |
| 04 | Clone piece / copy document | CF02 + paired footprint CF03 | move | source remains; new identity at destination |
| 05 | Rotate tile / rotate image | CF04 on actual object | undo | exact orientation before/after, no history implication |
| 06 | Toggle lens / toggle setting | paired actual states CF03 | hold, activate once | expose both states; accessible value |
| 07 | Connect pipes / link records | CF05 | merge, copy | endpoint identities survive connection |
| 08 | Disconnect pipes / unlink records | CF05 separated | delete either object | both objects remain; relation removed |
| 09 | Group pieces / group tasks | CF06 | select all or merge | members keep identities; group scope explicit |
| 10 | Split group / ungroup tasks | CF06 opened with actual members | deletion | members persist without shared container |
| 11 | Place item / file document | CF01 + destination | save versus open | actual location changes; persistence stated separately |
| 12 | Remove piece / delete file | actual absent after-state | archive, hide, unlink | exact loss/recovery; language for irreversible consequence |
| 13 | Store item / archive task | CF01 retained destination | delete | show reachable retained item and return route |
| 14 | Spend resource / allocate budget | actual units transfer | set limit versus consume | exact quantity/unit/cost; numerals when needed |
| 15 | Pour vessel / redistribute allocation | CF02 with measured before/after | duplicate or discard | conservation/capacity shown; exact values accessible |
| 16 | Step turn / advance workflow | actual successor context | skip, finish all | identify next state and unperformed work |
| 17 | Start simulation / start timer | separate phase context | resume versus restart | reveal initial/current state and starting point |
| 18 | Pause play / pause timer | retained current state | stop/reset | state remains resumable; nonvisual status |
| 19 | Resume / continue document session | actual retained state | start over | preserve history identity; exact disclosure if uncertain |
| 20 | Undo move / undo edit | actual reversed state pair | rotate, retry | restore exact prior working arrangement |
| 21 | Retry save / retry document sync | same object, new persistence attempt | repeat action, restore old | no second move/debit; v0.1.2 applies |
| 22 | Choose route / navigate folder | CF02 context path | mutate or transfer item | keep object location unchanged unless explicitly moving |
| 23 | Filter board possibilities / filter records | actual visible subset + full-set context | delete/hide permanently | excluded items remain; recover complete view |
| 24 | Publish score / share document | actual recipient/scope boundary | local save versus external disclosure | exact recipient, visibility and consent language; no wordless-only promise |

Rows 03–04 and 20–21 are priority collision pairs. Row 24 is an intentional boundary: compactness does not justify concealing audience or permanence. Temporal scheduling, text authoring, authentication, monetary/legal commitments, arbitrary data queries and many domain-specific mechanics still need separate analysis. Unsupported rows remain explicit rather than receiving another badge.

For each future action admission record: subject identity; operation; target; affected scope; actual before/after; reversible or irreversible boundary; persistence effect; access name/role/state; closest collision; maximum composition depth; whether expansion/language was required; and observed prediction/recovery errors. Count a row as covered only after its stated acceptance scope has evidence.
