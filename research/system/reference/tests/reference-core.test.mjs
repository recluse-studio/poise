import assert from "node:assert/strict";
import {
  DIMLOOM_START,
  PEGWELL_START,
  applyPegMove,
  countPegs,
  dimloomFootprint,
  legalPegMoves,
  pressDimloom,
  recoverySnapshot,
  reversePegMove,
  spatialNeighbor,
  PEG_HOLES,
} from "../reference-core.mjs";

const firstPegwellMove = { from: 11, over: 10, to: 9 };
assert.equal(legalPegMoves(PEGWELL_START, 11).some((move) => (
  move.over === firstPegwellMove.over && move.to === firstPegwellMove.to
)), true);
const pegwellAfter = applyPegMove(PEGWELL_START, firstPegwellMove);
assert.equal(countPegs(pegwellAfter), countPegs(PEGWELL_START) - 1);
assert.equal(reversePegMove(pegwellAfter, firstPegwellMove), PEGWELL_START);
const pegwellRecovery = recoverySnapshot({ ...firstPegwellMove, beforeMask: PEGWELL_START, afterMask: pegwellAfter });
assert.equal(pegwellRecovery.beforeMask, pegwellAfter);
assert.equal(pegwellRecovery.afterMask, PEGWELL_START);
assert.equal(pegwellRecovery.recovery, true);
assert.equal(spatialNeighbor(PEG_HOLES, 0, "ArrowDown"), 3);
assert.equal(spatialNeighbor(PEG_HOLES, 0, "ArrowLeft"), null);

assert.deepEqual(dimloomFootprint(12), [12, 13, 11, 17, 7]);
assert.equal(pressDimloom(DIMLOOM_START, 12), 0);
assert.equal(pressDimloom(pressDimloom(DIMLOOM_START, 12), 12), DIMLOOM_START);
const dimloomRecovery = recoverySnapshot({ index: 12, beforeMask: DIMLOOM_START, afterMask: 0 });
assert.equal(dimloomRecovery.beforeMask, 0);
assert.equal(dimloomRecovery.afterMask, DIMLOOM_START);
assert.equal(dimloomFootprint(0).length, 3);
const dimloomCells = Array.from({ length: 25 }, (_, index) => ({ row: Math.floor(index / 5), column: index % 5 }));
assert.equal(spatialNeighbor(dimloomCells, 5, "ArrowLeft"), null);
assert.equal(spatialNeighbor(dimloomCells, 5, "ArrowRight"), 6);

console.log(JSON.stringify({
  status: "PASS",
  pegwell: {
    fixture: "PW16",
    firstMove: firstPegwellMove,
    pegsBefore: countPegs(PEGWELL_START),
    pegsAfter: countPegs(pegwellAfter),
    exactReverse: true,
    coordinateNavigation: true,
  },
  dimloom: {
    fixture: "first central-cross plate",
    centerPressSolves: true,
    secondPressRestores: true,
    cornerFootprint: 3,
    noRowWrap: true,
  },
}, null, 2));
