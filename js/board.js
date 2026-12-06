// board.js — chess board rendering + tap/drag input.
//
// createBoard(container, options) -> board API
//   options.interactive  boolean   allow the side to move to be moved by tap or drag
//   options.onMove(move) -> bool   called with a legal chess.js move; return true to accept it
//                                  (board animates it in) or false to reject (piece snaps back)
//   options.onSelect()             called when a piece is picked up (sound hook)
//   options.onOpponentTap(sq)      called when the player taps a piece of the side NOT to move
//
// Rendering: CSS grid of squares (backgrounds, dots, coordinates), an SVG overlay for arrows, and
// absolutely positioned <img> pieces moved with CSS transforms (so moves can be animated).
// Input is a single set of pointer-event handlers on the board; squares are found from
// coordinates, so hit targets are always the whole 1/8th square.

import { Chess } from "./vendor/chess.js";

const FILES = "abcdefgh";
const SVG_NS = "http://www.w3.org/2000/svg";
const PIECE_URL = (color, type) => `assets/pieces/${color}${type.toUpperCase()}.svg`;
const DRAG_THRESHOLD = 7; // px before a press becomes a drag

export function createBoard(container, options = {}) {
  const chess = new Chess();
  let orientation = "w";
  let interactive = !!options.interactive;
  let busy = false;               // true while a snap-back / move animation is running
  let selected = null;            // selected square (string)
  let legalTo = new Map();        // destination square -> verbose move, for the selected piece
  let lastMove = null;            // [from, to]
  let highlights = [];
  let arrows = [];                // [from, to, color?] — color: "red" | "green" | "blue" (default orange)
  let labels = {};                // square -> small yellow badge text (teach cards: piece values)
  let marks = [];                 // squares outlined red (the move that was just tried and was wrong)
  let down = null;                // current pointer interaction

  const pieceEls = new Map();     // square -> <img>
  const sqEls = new Map();        // square -> <div>

  // ---------- DOM ----------
  const root = document.createElement("div");
  root.className = "board";
  const sqLayer = document.createElement("div");
  sqLayer.className = "board-squares";
  const arrowSvg = document.createElementNS(SVG_NS, "svg");
  arrowSvg.setAttribute("viewBox", "0 0 8 8");
  arrowSvg.setAttribute("class", "board-arrows");
  const pieceLayer = document.createElement("div");
  pieceLayer.className = "board-pieces";
  const labelLayer = document.createElement("div");
  labelLayer.className = "board-labels";
  root.append(sqLayer, arrowSvg, pieceLayer, labelLayer);
  container.appendChild(root);

  // ---------- coordinate helpers ----------
  /** Square name -> [col,row] on screen (0,0 = top-left) for the current orientation. */
  function toXY(sq) {
    const f = FILES.indexOf(sq[0]);
    const r = Number(sq[1]) - 1;
    return orientation === "w" ? [f, 7 - r] : [7 - f, r];
  }
  function fromXY(col, row) {
    col = Math.max(0, Math.min(7, col)); row = Math.max(0, Math.min(7, row));
    return orientation === "w" ? FILES[col] + (8 - row) : FILES[7 - col] + (row + 1);
  }
  function squareAt(clientX, clientY, tolerance = 0) {
    const r = root.getBoundingClientRect();
    const s = r.width / 8;
    const x = (clientX - r.left) / s, y = (clientY - r.top) / s;
    if (x < -tolerance || y < -tolerance || x > 8 + tolerance || y > 8 + tolerance) return null;
    return fromXY(Math.floor(x), Math.floor(y));
  }

  // ---------- squares ----------
  function buildSquares() {
    sqLayer.textContent = "";
    sqEls.clear();
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const sq = fromXY(col, row);
        const el = document.createElement("div");
        const isLight = (FILES.indexOf(sq[0]) + Number(sq[1])) % 2 === 1;
        el.className = "sq " + (isLight ? "light" : "dark");
        el.dataset.sq = sq;
        if (row === 7) { const f = document.createElement("i"); f.className = "coord file"; f.textContent = sq[0]; el.appendChild(f); }
        if (col === 0) { const r = document.createElement("i"); r.className = "coord rank"; r.textContent = sq[1]; el.appendChild(r); }
        sqLayer.appendChild(el);
        sqEls.set(sq, el);
      }
    }
    refreshSquareStates();
  }

  function refreshSquareStates() {
    for (const [sq, el] of sqEls) {
      el.classList.toggle("last", !!lastMove && (sq === lastMove[0] || sq === lastMove[1]));
      el.classList.toggle("hl", highlights.includes(sq));
      el.classList.toggle("bad", marks.includes(sq));
      el.classList.toggle("sel", sq === selected);
      const dest = legalTo.has(sq);
      el.classList.toggle("dest", dest && !pieceEls.has(sq));
      el.classList.toggle("dest-capture", dest && pieceEls.has(sq));
    }
  }

  // ---------- pieces ----------
  function placePiece(el, sq) {
    const [c, r] = toXY(sq);
    el.style.transform = `translate(${c * 100}%, ${r * 100}%)`;
  }
  function makePieceEl(color, type) {
    const el = document.createElement("img");
    el.className = "piece";
    el.src = PIECE_URL(color, type);
    el.alt = "";
    el.draggable = false;
    return el;
  }
  function renderPieces() {
    pieceLayer.textContent = "";
    pieceEls.clear();
    for (const row of chess.board()) {
      for (const p of row) {
        if (!p) continue;
        const el = makePieceEl(p.color, p.type);
        el.classList.add("no-anim");
        placePiece(el, p.square);
        pieceLayer.appendChild(el);
        pieceEls.set(p.square, el);
      }
    }
    // let the browser apply the initial transform before re-enabling transitions
    requestAnimationFrame(() => requestAnimationFrame(() => pieceEls.forEach((e) => e.classList.remove("no-anim"))));
  }

  // ---------- arrows ----------
  function renderArrows() {
    arrowSvg.textContent = "";
    // One group with the opacity, so where two arrows overlap they don't darken each other.
    const group = document.createElementNS(SVG_NS, "g");
    group.setAttribute("opacity", "0.92");
    arrowSvg.appendChild(group);
    for (const [from, to, color] of arrows) {
      const [x1, y1] = toXY(from).map((v) => v + 0.5);
      const [x2, y2] = toXY(to).map((v) => v + 0.5);
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len;
      const sx = x1 + ux * 0.38, sy = y1 + uy * 0.38;       // start well clear of the piece so it stays visible
      const head = 0.42, ex = x2 - ux * 0.12, ey = y2 - uy * 0.12;
      const bx = ex - ux * head, by = ey - uy * head;        // base of the arrow head
      const nx = -uy, ny = ux;
      const line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("x1", sx); line.setAttribute("y1", sy);
      line.setAttribute("x2", bx + ux * 0.02); line.setAttribute("y2", by + uy * 0.02);
      const tone = ["red", "green", "blue"].includes(color) ? " arrow-" + color : "";
      line.setAttribute("class", "arrow-shaft" + tone);
      const tip = document.createElementNS(SVG_NS, "polygon");
      tip.setAttribute("points", `${ex},${ey} ${bx + nx * 0.27},${by + ny * 0.27} ${bx - nx * 0.27},${by - ny * 0.27}`);
      tip.setAttribute("class", "arrow-head" + tone);
      group.append(line, tip);
    }
  }

  // ---------- value badges ----------
  function renderLabels() {
    labelLayer.textContent = "";
    for (const [sq, text] of Object.entries(labels)) {
      if (!/^[a-h][1-8]$/.test(sq)) continue;
      const [c, r] = toXY(sq);
      const cell = document.createElement("div");
      cell.className = "label-cell";
      cell.style.left = `${c * 12.5}%`; cell.style.top = `${r * 12.5}%`;
      const b = document.createElement("b");
      b.textContent = /^(x|✕)$/i.test(String(text)) ? "✕" : text;
      if (b.textContent === "✕") b.className = "no";       // "x" = a red "don't" mark instead of a value badge
      cell.appendChild(b);
      labelLayer.appendChild(cell);
    }
  }

  // ---------- selection ----------
  function select(sq) {
    selected = sq;
    legalTo = new Map();
    if (sq) {
      for (const m of chess.moves({ square: sq, verbose: true })) {
      // Several moves can share a destination (promotions): always prefer the queen promotion.
      if (!legalTo.has(m.to) || m.promotion === "q") legalTo.set(m.to, m);
    }
    }
    refreshSquareStates();
  }

  // ---------- making a move ----------
  /** Apply a legal move to the board with animation. Returns the chess.js move. */
  function commitMove(from, to) {
    const mv = chess.move({ from, to, promotion: "q" });
    if (!mv) return null;
    const capSq = mv.flags.includes("e") ? to[0] + from[1] : to;
    const capEl = mv.captured ? pieceEls.get(capSq) : null;
    if (capEl) {
      pieceEls.delete(capSq);
      capEl.classList.add("captured");
      setTimeout(() => capEl.remove(), 300);
    }
    const el = pieceEls.get(from);
    pieceEls.delete(from);
    if (el) {
      el.classList.remove("dragging");
      pieceEls.set(to, el);
      placePiece(el, to);
      if (mv.promotion) setTimeout(() => { el.src = PIECE_URL(mv.color, mv.promotion); }, 120);
    }
    if (mv.flags.includes("k") || mv.flags.includes("q")) {   // castling: move the rook too
      const rank = from[1];
      const [rf, rt] = mv.flags.includes("k") ? ["h", "f"] : ["a", "d"];
      const rel = pieceEls.get(rf + rank);
      if (rel) { pieceEls.delete(rf + rank); pieceEls.set(rt + rank, rel); placePiece(rel, rt + rank); }
    }
    lastMove = [from, to];
    select(null);
    return mv;
  }

  /** The player tried to move from -> to (a legal destination). */
  function attempt(from, to, viaDrag) {
    const move = legalTo.get(to);
    const el = pieceEls.get(from);
    const accepted = options.onMove ? options.onMove(move) : true;
    if (accepted) {
      commitMove(from, to);
      return;
    }
    // Rejected: show the tried move briefly (tap) then snap back to the origin.
    busy = true;
    const finish = () => {
      if (el) { el.classList.remove("dragging", "wobble"); placePiece(el, from); }
      el && el.classList.add("wobble");
      setTimeout(() => { el && el.classList.remove("wobble"); busy = false; }, 420);
    };
    if (viaDrag) { el.classList.remove("dragging"); finish(); }
    else {
      placePiece(el, to);
      setTimeout(finish, 280);
    }
    select(null);
  }

  // ---------- pointer input ----------
  function onPointerDown(e) {
    if (!interactive || busy || down) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const sq = squareAt(e.clientX, e.clientY);
    if (!sq) return;
    e.preventDefault();
    const piece = chess.get(sq);
    if (selected && legalTo.has(sq)) {
      down = { kind: "tapMove", sq, id: e.pointerId };
    } else if (piece && piece.color === chess.turn()) {
      const wasSelected = selected === sq;
      select(sq);
      if (!wasSelected && options.onSelect) options.onSelect();
      down = { kind: "piece", sq, id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false, wasSelected, pointerType: e.pointerType };
    } else {
      select(null);
      if (piece && options.onOpponentTap) {          // tapped an enemy piece: wobble it and let the lesson explain
        const el = pieceEls.get(sq);
        if (el) { el.classList.remove("wobble"); void el.offsetWidth; el.classList.add("wobble"); setTimeout(() => el.classList.remove("wobble"), 450); }
        options.onOpponentTap(sq);
      }
      return;
    }
    try { root.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  }

  function dragTo(e) {
    const r = root.getBoundingClientRect();
    const s = r.width / 8;
    const el = pieceEls.get(down.sq);
    // On touch, lift the piece above the finger so it stays visible.
    const lift = down.pointerType === "mouse" ? 0 : s * 0.7;
    down.cx = e.clientX; down.cy = e.clientY - lift;
    const px = down.cx - r.left - s / 2, py = down.cy - r.top - s / 2;
    el.style.transform = `translate(${px}px, ${py}px) scale(1.18)`;
    // The drop target is the square under the FINGER/cursor (the piece is only drawn lifted so it stays visible).
    const over = squareAt(e.clientX, e.clientY, 0);
    if (over !== down.over) {
      if (down.over) sqEls.get(down.over)?.classList.remove("drag-over");
      down.over = over;
      if (over && legalTo.has(over)) sqEls.get(over).classList.add("drag-over");
    }
  }

  function onPointerMove(e) {
    if (!down || e.pointerId !== down.id || down.kind !== "piece") return;
    if (!down.dragging) {
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < DRAG_THRESHOLD) return;
      down.dragging = true;
      const el = pieceEls.get(down.sq);
      el.classList.add("dragging");
    }
    e.preventDefault();
    dragTo(e);
  }

  function onPointerUp(e) {
    if (!down || e.pointerId !== down.id) return;
    const d = down;
    down = null;
    try { root.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    if (d.over) sqEls.get(d.over)?.classList.remove("drag-over");
    d.over = squareAt(e.clientX, e.clientY, 0);   // final position of the finger decides the drop square

    if (d.kind === "tapMove") {
      const sq = squareAt(e.clientX, e.clientY);
      if (sq === d.sq) attempt(selected, sq, false);
      return;
    }
    if (d.dragging) {
      const el = pieceEls.get(d.sq);
      const target = d.over && legalTo.has(d.over) ? d.over : null;
      if (target) {
        attempt(d.sq, target, true);
      } else {
        // dropped somewhere illegal: glide back home, keep the piece selected
        el.classList.remove("dragging");
        placePiece(el, d.sq);
      }
      return;
    }
    // plain tap on own piece that was already selected: deselect
    if (d.wasSelected) select(null);
  }

  // pointercancel and lostpointercapture (not caused by our own release, which clears `down` first)
  // both abort the interaction so a drag can never leave the board stuck.
  function onPointerCancel(e) {
    if (!down || e.pointerId !== down.id) return;
    const d = down; down = null;
    try { root.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    if (d.over) sqEls.get(d.over)?.classList.remove("drag-over");
    if (d.dragging) { const el = pieceEls.get(d.sq); el.classList.remove("dragging"); placePiece(el, d.sq); }
  }

  root.addEventListener("pointerdown", onPointerDown);
  root.addEventListener("pointermove", onPointerMove);
  root.addEventListener("pointerup", onPointerUp);
  root.addEventListener("pointercancel", onPointerCancel);
  root.addEventListener("lostpointercapture", onPointerCancel);
  root.addEventListener("contextmenu", (e) => e.preventDefault());

  // ---------- public API ----------
  const api = {
    el: root,
    /** Load a FEN. orientation defaults to the side to move (so Black-to-move boards flip). */
    setPosition(fen, o) {
      chess.load(fen);
      orientation = o || chess.turn();
      lastMove = null; selected = null; legalTo = new Map(); down = null; busy = false; marks = [];
      buildSquares();
      renderPieces();
      renderArrows();
      renderLabels();
    },
    setInteractive(v) {
      interactive = !!v;
      if (!interactive) select(null);
      root.classList.toggle("locked", !interactive);
    },
    setHighlights(list) { highlights = list || []; refreshSquareStates(); },
    setArrows(list) { arrows = list || []; renderArrows(); },
    setLabels(map) { labels = map || {}; renderLabels(); },
    /** Outline squares in red (empty list clears). */
    setMarks(list) { marks = list || []; refreshSquareStates(); },
    /** Float a short text (e.g. "+3") up from a square. */
    floatText(sq, text) {
      const [c, r] = toXY(sq);
      const el = document.createElement("div");
      el.className = "float-pts";
      el.style.left = `${c * 12.5}%`; el.style.top = `${r * 12.5}%`;
      el.textContent = text;
      root.appendChild(el);
      setTimeout(() => el.remove(), 1200);
    },
    commitMove,
    /** Play a move given in SAN (e.g. the opponent's scripted reply) with the normal animation. Returns the move or null. */
    playSan(san) {
      let mv = null;
      try { mv = chess.move(san); } catch { return null; }
      if (!mv) return null;
      chess.undo();                      // commitMove re-applies it through the shared animation path
      return commitMove(mv.from, mv.to) && mv;
    },
    get turn() { return chess.turn(); },
    get orientation() { return orientation; },
    get fen() { return chess.fen(); },
    destroy() { root.remove(); },
  };
  root.classList.toggle("locked", !interactive);
  return api;
}
