import {
  DIMLOOM_START,
  PEGWELL_REFERENCE_ID,
  PEGWELL_START,
  PEG_HOLES,
  applyPegMove,
  countPegs,
  dimloomFootprint,
  dimloomLit,
  legalPegMoves,
  pegOccupied,
  pressDimloom,
  recoverySnapshot,
  spatialNeighbor,
} from "./reference-core.mjs";

const reference = document.querySelector("#reference");
const board = document.querySelector("#board");
const surfaceName = document.querySelector("#surface-name");
const visibleSurfaceName = document.querySelector("#visible-surface-name");
const liveStatus = document.querySelector("#live-status");
const decisionDock = document.querySelector("#decision-dock");
const cancelPreview = document.querySelector("#cancel-preview");
const commitPreview = document.querySelector("#commit-preview");
const recover = document.querySelector("#recover");
const relationOverlay = document.querySelector("#relation-overlay");
const completionHalo = document.querySelector("#completion-halo");
const helpDialog = document.querySelector("#help-dialog");
const showLanguage = document.querySelector("#show-language");
const reduceMotion = document.querySelector("#reduce-motion");

const state = {
  mode: "pegwell",
  returnFocus: null,
  pegwell: {
    mask: PEGWELL_START,
    selected: null,
    pending: null,
    history: [],
    cursor: 16,
    lastRelation: null,
  },
  dimloom: {
    mask: DIMLOOM_START,
    selected: null,
    pending: null,
    history: [],
    cursor: 12,
    lastRelation: null,
  },
};

function activeState() {
  return state[state.mode];
}

function announce(message) {
  liveStatus.textContent = message;
}

function stateMini(kind, after = false) {
  if (kind === "pegwell") {
    const snapshot = activeState().pending ?? activeState().lastRelation;
    const recovery = snapshot?.recovery === true;
    const values = recovery
      ? (after ? [true, true, false] : [false, false, true])
      : (after ? [false, false, true] : [true, true, false]);
    return `<span class="mini-peg-row">${values.map((filled) => `<i class="${filled ? "filled" : ""}"></i>`).join("")}</span>`;
  }
  const snapshot = activeState().pending ?? activeState().lastRelation;
  const center = snapshot?.index ?? 12;
  const mask = snapshot ? (after ? snapshot.afterMask : snapshot.beforeMask) : activeState().mask;
  const row = Math.floor(center / 5);
  const column = center % 5;
  const cells = [];
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const x = column + dx;
      const y = row + dy;
      const index = x >= 0 && x < 5 && y >= 0 && y < 5 ? y * 5 + x : -1;
      cells.push(`<i class="${index >= 0 && dimloomLit(mask, index) ? "lit" : ""}"></i>`);
    }
  }
  return `<span class="mini-lens-grid">${cells.join("")}</span>`;
}

function renderDecision() {
  const current = activeState();
  decisionDock.hidden = !current.pending;
  if (!current.pending) return;
  cancelPreview.querySelector(".mini-state").innerHTML = stateMini(state.mode, false);
  commitPreview.querySelector(".mini-state").innerHTML = stateMini(state.mode, true);
  cancelPreview.setAttribute("aria-label", state.mode === "pegwell"
    ? "Cancel the jump preview and keep both pegs"
    : "Cancel the press preview and keep the current lens states");
  commitPreview.setAttribute("aria-label", state.mode === "pegwell"
    ? "Commit the jump, land the selected peg, and remove the crossed peg"
    : "Commit the press and change the selected lens and its orthogonal neighbors");
}

function renderGrammar() {
  const current = activeState();
  const visuals = {
    object: state.mode === "pegwell"
      ? `<span class="mini-peg-row"><i class="filled"></i></span>`
      : `<span class="mini-lens-grid"><i></i><i></i><i></i><i></i><i class="lit"></i><i></i><i></i><i></i><i></i></span>`,
    relation: stateMini(state.mode, false),
    consequence: stateMini(state.mode, true),
    recovery: `<span class="history-stack"><i></i><i></i><i></i></span>`,
  };
  Object.entries(visuals).forEach(([name, markup]) => {
    document.querySelector(`.${name}-visual`).innerHTML = markup;
  });
  const liveIndex = current.pending ? 1 : current.history.length ? 2 : current.selected !== null ? 0 : -1;
  document.querySelectorAll(".grammar-step").forEach((step, index) => {
    step.classList.toggle("is-live", index === liveIndex || (current.history.length > 0 && index === 3));
  });
  document.querySelectorAll("#state-beads i").forEach((bead, index) => {
    bead.classList.toggle("is-current", index === Math.max(0, liveIndex));
  });
  document.querySelectorAll("#visual-status i").forEach((mark, index) => {
    mark.classList.toggle("is-on", [current.selected !== null, Boolean(current.pending), current.history.length > 0][index]);
  });
}

function focusCell(index) {
  requestAnimationFrame(() => board.querySelector(`[data-index="${index}"]`)?.focus());
}

function pegCellName(index, lands) {
  const hole = PEG_HOLES[index];
  const descriptions = [
    `Row ${hole.row + 1}, column ${hole.column + 1}`,
    pegOccupied(activeState().mask, index) ? "peg" : "empty socket",
  ];
  if (activeState().selected === index) descriptions.push("selected");
  if (lands.some((move) => move.to === index)) descriptions.push("possible landing");
  if (activeState().pending?.to === index) descriptions.push("previewed landing");
  return descriptions.join(", ");
}

function moveFocus(index, key) {
  const current = activeState();
  const cells = state.mode === "pegwell"
    ? PEG_HOLES
    : Array.from({ length: 25 }, (_, cellIndex) => ({ row: Math.floor(cellIndex / 5), column: cellIndex % 5 }));
  const candidate = spatialNeighbor(cells, index, key);
  if (candidate !== null) {
    current.cursor = candidate;
    render();
    focusCell(candidate);
  }
  return ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key);
}

function activatePeg(index) {
  const current = state.pegwell;
  current.cursor = index;
  if (pegOccupied(current.mask, index)) {
    current.selected = current.selected === index ? null : index;
    current.pending = null;
    current.lastRelation = null;
    render();
    focusCell(index);
    announce(current.selected === null ? "Peg selection cleared." : `Peg selected. ${legalPegMoves(current.mask, index).length} landing options.`);
    return;
  }
  if (current.selected === null) {
    announce("Empty socket. Select a peg first.");
    return;
  }
  const move = legalPegMoves(current.mask, current.selected).find((candidate) => candidate.to === index);
  if (!move) {
    announce("That socket is not a legal landing for the selected peg.");
    return;
  }
  current.pending = { ...move, beforeMask: current.mask, afterMask: applyPegMove(current.mask, move) };
  render();
  focusCell(index);
  announce("Jump previewed. The source and crossed peg will leave; the selected peg will occupy the landing socket. Commit or cancel.");
}

function renderPegwell() {
  const current = state.pegwell;
  board.className = "board peg-board";
  board.setAttribute("aria-label", `Pegwell ${PEGWELL_REFERENCE_ID} reference tray, ${countPegs(current.mask)} pegs`);
  const lands = current.selected === null ? [] : legalPegMoves(current.mask, current.selected);
  board.replaceChildren();
  PEG_HOLES.forEach((hole, index) => {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cell peg-cell";
    cell.dataset.index = String(index);
    cell.style.gridColumn = String(hole.column + 1);
    cell.style.gridRow = String(hole.row + 1);
    cell.tabIndex = index === current.cursor ? 0 : -1;
    cell.setAttribute("aria-label", pegCellName(index, lands));
    cell.setAttribute("aria-pressed", String(current.selected === index));
    cell.classList.toggle("is-occupied", pegOccupied(current.mask, index));
    cell.classList.toggle("is-selected", current.selected === index);
    cell.classList.toggle("is-landing", lands.some((move) => move.to === index));
    cell.classList.toggle("is-pending", current.pending?.to === index);
    cell.classList.toggle("is-crossed", current.pending?.over === index);
    cell.classList.toggle("is-arrival", current.lastRelation?.to === index);
    cell.addEventListener("click", () => activatePeg(index));
    cell.addEventListener("keydown", (event) => {
      if (moveFocus(index, event.key)) event.preventDefault();
    });
    board.append(cell);
  });
  completionHalo.classList.toggle("is-visible", countPegs(current.mask) === 1);
}

function activateLens(index) {
  const current = state.dimloom;
  current.cursor = index;
  current.selected = index;
  current.pending = { index, affected: dimloomFootprint(index), beforeMask: current.mask, afterMask: pressDimloom(current.mask, index) };
  current.lastRelation = null;
  render();
  focusCell(index);
  announce(`Lens selected. Preview affects ${current.pending.affected.length} lenses: the selected lens and its orthogonal neighbors. Commit or cancel.`);
}

function renderDimloom() {
  const current = state.dimloom;
  board.className = "board lens-board";
  board.setAttribute("aria-label", `Dimloom first-plate reference, ${current.mask === 0 ? "all lenses dark" : "lit lenses remain"}`);
  const affected = current.pending?.affected ?? (current.lastRelation ? dimloomFootprint(current.lastRelation.index) : []);
  board.replaceChildren();
  for (let index = 0; index < 25; index += 1) {
    const row = Math.floor(index / 5);
    const column = index % 5;
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cell lens-cell";
    cell.dataset.index = String(index);
    cell.tabIndex = index === current.cursor ? 0 : -1;
    cell.setAttribute("aria-label", `Row ${row + 1}, column ${column + 1}, ${dimloomLit(current.mask, index) ? "lit" : "dark"} lens${current.pending?.index === index ? ", selected for preview" : ""}`);
    cell.setAttribute("aria-pressed", String(current.pending?.index === index));
    cell.classList.toggle("is-lit", dimloomLit(current.mask, index));
    cell.classList.toggle("is-affected", affected.includes(index));
    cell.classList.toggle("is-pending", current.pending?.index === index);
    cell.addEventListener("click", () => activateLens(index));
    cell.addEventListener("keydown", (event) => {
      if (moveFocus(index, event.key)) event.preventDefault();
    });
    board.append(cell);
  }
  completionHalo.classList.toggle("is-visible", current.mask === 0);
}

function drawRelation() {
  const current = activeState();
  const relation = current.pending ?? current.lastRelation;
  relationOverlay.replaceChildren();
  if (!relation) return;
  const frame = document.querySelector(".board-frame").getBoundingClientRect();
  relationOverlay.setAttribute("viewBox", `0 0 ${frame.width} ${frame.height}`);
  const indices = state.mode === "pegwell"
    ? [relation.from, relation.over, relation.to]
    : dimloomFootprint(relation.index);
  const centerIndex = state.mode === "pegwell" ? relation.from : relation.index;
  const centerRect = board.querySelector(`[data-index="${centerIndex}"]`)?.getBoundingClientRect();
  if (!centerRect) return;
  const center = { x: centerRect.left - frame.left + centerRect.width / 2, y: centerRect.top - frame.top + centerRect.height / 2 };
  indices.filter((index) => index !== centerIndex).forEach((index) => {
    const rect = board.querySelector(`[data-index="${index}"]`)?.getBoundingClientRect();
    if (!rect) return;
    const x = rect.left - frame.left + rect.width / 2;
    const y = rect.top - frame.top + rect.height / 2;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", String(center.x)); line.setAttribute("y1", String(center.y));
    line.setAttribute("x2", String(x)); line.setAttribute("y2", String(y));
    relationOverlay.append(line);
  });
  indices.forEach((index) => {
    const rect = board.querySelector(`[data-index="${index}"]`)?.getBoundingClientRect();
    if (!rect) return;
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", String(rect.left - frame.left + rect.width / 2));
    circle.setAttribute("cy", String(rect.top - frame.top + rect.height / 2));
    circle.setAttribute("r", "4");
    relationOverlay.append(circle);
  });
}

function render() {
  const current = activeState();
  reference.dataset.mode = state.mode;
  document.querySelector("#choose-pegwell").classList.toggle("is-active", state.mode === "pegwell");
  document.querySelector("#choose-pegwell").setAttribute("aria-pressed", String(state.mode === "pegwell"));
  document.querySelector("#choose-dimloom").classList.toggle("is-active", state.mode === "dimloom");
  document.querySelector("#choose-dimloom").setAttribute("aria-pressed", String(state.mode === "dimloom"));
  const name = state.mode === "pegwell" ? "Pegwell jump reference" : "Dimloom orthogonal lens reference";
  surfaceName.textContent = name;
  visibleSurfaceName.textContent = state.mode === "pegwell" ? "Pegwell · jump relation" : "Dimloom · orthogonal relation";
  if (state.mode === "pegwell") renderPegwell(); else renderDimloom();
  renderDecision();
  renderGrammar();
  recover.disabled = current.history.length === 0;
  requestAnimationFrame(drawRelation);
}

function setMode(mode) {
  if (mode === state.mode) return;
  activeState().pending = null;
  activeState().selected = null;
  state.mode = mode;
  render();
  focusCell(activeState().cursor);
  announce(mode === "pegwell" ? "Pegwell jump reference ready." : "Dimloom lens reference ready.");
}

function commit() {
  const current = activeState();
  if (!current.pending) return;
  if (state.mode === "pegwell") {
    const move = { ...current.pending };
    current.history.push({ mask: move.beforeMask, relation: move });
    current.mask = move.afterMask;
    current.cursor = move.to;
    current.lastRelation = move;
    current.selected = null;
    current.pending = null;
    render();
    focusCell(move.to);
    announce(`Jump committed. One peg removed; ${countPegs(current.mask)} pegs remain. Undo is available.`);
  } else {
    const index = current.pending.index;
    const relation = { ...current.pending };
    current.history.push({ mask: relation.beforeMask, relation });
    current.mask = relation.afterMask;
    current.cursor = index;
    current.lastRelation = relation;
    current.selected = null;
    current.pending = null;
    render();
    focusCell(index);
    announce(current.mask === 0 ? "Press committed. Every lens is dark. Undo is available." : "Press committed. The selected lens and orthogonal neighbors changed. Undo is available.");
  }
}

function cancel() {
  const current = activeState();
  if (!current.pending && current.selected === null) return;
  const focusIndex = state.mode === "pegwell" ? current.selected : current.pending?.index;
  current.pending = null;
  current.lastRelation = null;
  if (state.mode === "dimloom") current.selected = null;
  render();
  if (focusIndex !== null && focusIndex !== undefined) focusCell(focusIndex);
  announce("Preview cancelled. The puzzle state is unchanged.");
}

function undo() {
  const current = activeState();
  const previous = current.history.pop();
  if (!previous) return;
  current.mask = previous.mask;
  current.pending = null;
  current.selected = null;
  current.lastRelation = recoverySnapshot(previous.relation);
  current.cursor = state.mode === "pegwell" ? previous.relation.from : previous.relation.index;
  render();
  focusCell(current.cursor);
  announce("Previous puzzle state restored exactly.");
}

document.querySelector("#choose-pegwell").addEventListener("click", () => setMode("pegwell"));
document.querySelector("#choose-dimloom").addEventListener("click", () => setMode("dimloom"));
commitPreview.addEventListener("click", commit);
cancelPreview.addEventListener("click", cancel);
recover.addEventListener("click", undo);

document.querySelector("#open-help").addEventListener("click", (event) => {
  state.returnFocus = event.currentTarget;
  helpDialog.showModal();
  document.querySelector("#close-help").focus();
});
helpDialog.addEventListener("close", () => state.returnFocus?.focus());
showLanguage.addEventListener("change", () => reference.classList.toggle("show-language", showLanguage.checked));
reduceMotion.addEventListener("change", () => reference.classList.toggle("reduce-motion", reduceMotion.checked));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !helpDialog.open && (activeState().pending || activeState().selected !== null)) {
    event.preventDefault();
    cancel();
  }
});
window.addEventListener("resize", () => requestAnimationFrame(drawRelation));

window.wordlessReference = { state, render, setMode, commit, cancel, undo };
render();
