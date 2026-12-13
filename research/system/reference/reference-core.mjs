export const PEGWELL_START = 1035332760n;
export const PEGWELL_REFERENCE_ID = "PW16";

export const PEG_HOLES = (() => {
  const holes = [];
  for (let row = 0; row < 7; row += 1) {
    for (let column = 0; column < 7; column += 1) {
      if ((row >= 2 && row <= 4) || (column >= 2 && column <= 4)) {
        holes.push({ column, row });
      }
    }
  }
  return holes;
})();

const holeIndex = new Map(PEG_HOLES.map((hole, index) => [`${hole.column},${hole.row}`, index]));

export const PEG_JUMPS = (() => {
  const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const moves = [];
  PEG_HOLES.forEach((hole, from) => {
    directions.forEach(([dx, dy]) => {
      const over = holeIndex.get(`${hole.column + dx},${hole.row + dy}`);
      const to = holeIndex.get(`${hole.column + 2 * dx},${hole.row + 2 * dy}`);
      if (over !== undefined && to !== undefined) moves.push({ from, over, to });
    });
  });
  return moves;
})();

export function pegOccupied(mask, index) {
  return (mask & (1n << BigInt(index))) !== 0n;
}

export function countPegs(mask) {
  let count = 0;
  for (let index = 0; index < PEG_HOLES.length; index += 1) {
    if (pegOccupied(mask, index)) count += 1;
  }
  return count;
}

export function legalPegMoves(mask, from = null) {
  return PEG_JUMPS.filter((move) => (
    (from === null || move.from === from)
    && pegOccupied(mask, move.from)
    && pegOccupied(mask, move.over)
    && !pegOccupied(mask, move.to)
  ));
}

export function applyPegMove(mask, move) {
  const legal = legalPegMoves(mask, move.from).some((candidate) => (
    candidate.over === move.over && candidate.to === move.to
  ));
  if (!legal) throw new Error("Illegal Pegwell reference move");
  return mask ^ (1n << BigInt(move.from)) ^ (1n << BigInt(move.over)) ^ (1n << BigInt(move.to));
}

export function reversePegMove(mask, move) {
  if (pegOccupied(mask, move.from) || pegOccupied(mask, move.over) || !pegOccupied(mask, move.to)) {
    throw new Error("Pegwell reference move is not reversible from this state");
  }
  return mask ^ (1n << BigInt(move.from)) ^ (1n << BigInt(move.over)) ^ (1n << BigInt(move.to));
}

export function dimloomFootprint(index) {
  if (!Number.isInteger(index) || index < 0 || index >= 25) return [];
  const row = Math.floor(index / 5);
  const column = index % 5;
  return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([dx, dy]) => ({ column: column + dx, row: row + dy }))
    .filter((cell) => cell.column >= 0 && cell.column < 5 && cell.row >= 0 && cell.row < 5)
    .map((cell) => cell.row * 5 + cell.column);
}

export function dimloomToggleMask(index) {
  return dimloomFootprint(index).reduce((mask, cell) => mask | (1 << cell), 0);
}

export const DIMLOOM_START = dimloomToggleMask(12);

export function dimloomLit(mask, index) {
  return (mask & (1 << index)) !== 0;
}

export function pressDimloom(mask, index) {
  if (!Number.isInteger(index) || index < 0 || index >= 25) {
    throw new Error("Invalid Dimloom reference lens");
  }
  return mask ^ dimloomToggleMask(index);
}

export function spatialNeighbor(cells, index, key) {
  const current = cells[index];
  if (!current) return null;
  const delta = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }[key];
  if (!delta) return null;
  const [dx, dy] = delta;
  const target = cells.findIndex((cell) => cell.column === current.column + dx && cell.row === current.row + dy);
  return target >= 0 ? target : null;
}

export function recoverySnapshot(snapshot) {
  if (!snapshot || snapshot.beforeMask === undefined || snapshot.afterMask === undefined) {
    throw new Error("A reversible relation snapshot is required");
  }
  return {
    ...snapshot,
    beforeMask: snapshot.afterMask,
    afterMask: snapshot.beforeMask,
    recovery: true,
  };
}

export function cloneState(state) {
  return {
    ...state,
    history: state.history.map((entry) => ({ ...entry })),
    pending: state.pending ? { ...state.pending } : null,
    selected: state.selected,
    lastRelation: state.lastRelation ? { ...state.lastRelation } : null,
  };
}
