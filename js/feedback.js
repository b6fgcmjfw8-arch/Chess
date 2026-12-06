// feedback.js — automatic, kid-friendly explanations for a wrong move, built on chess.js.
// explainWrongMove() returns a short string, or null if nothing confident applies
// (the lesson then falls back to "Not quite!" + the puzzle hint).

import { Chess } from "./vendor/chess.js";

const NAMES = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const COLOR_NAME = { w: "White", b: "Black" };
const opp = (c) => (c === "w" ? "b" : "w");
const val = (t) => VALUE[t];
const name = (t) => NAMES[t];
const pts = (t) => (t === "k" ? "" : ` (${VALUE[t]})`);

/** Square of the piece a capture removes (differs from m.to for en passant). */
const capturedSq = (m) => (m.flags.includes("e") ? m.to[0] + m.from[1] : m.to);

/** Lowest-value legal capture of the piece standing on `sq` by the side to move in `chess`, or null. */
function cheapestCapture(chess, sq) {
  let best = null;
  for (const m of chess.moves({ verbose: true })) {
    if (m.captured && capturedSq(m) === sq && (!best || val(m.piece) < val(best.piece))) best = m;
  }
  return best;
}

/**
 * Could side `c` legally recapture on `m.to` after the opponent plays capture `m` (a legal move in `chess`)?
 * Simulates the capture, so pinned defenders (who cannot legally recapture) do not count.
 */
function canRecapture(chess, m) {
  try {
    const sim = new Chess(chess.fen());
    sim.move({ from: m.from, to: m.to, promotion: m.promotion });
    return sim.moves({ verbose: true }).some((r) => r.to === m.to && r.captured);
  } catch {
    return true; // unsure -> assume defended, so we never claim "nothing protects it" falsely
  }
}

/** Is the piece on `sq` effectively undefended: the opponent's capture `m` of it cannot be legally answered? */
const isUndefendedAgainst = (chess, m) => !canRecapture(chess, m);

/**
 * Explain why `san` (or a {from,to,promotion} object) is a poor move in `fen`.
 * opts.mateLesson: true when the puzzle is a "checkmate in one" puzzle.
 */
export function explainWrongMove(fen, san, opts = {}) {
  try {
    const chess = new Chess(fen);
    const me = chess.turn();
    const them = opp(me);
    const move = chess.move(san);
    if (!move) return null;
    const after = new Chess(chess.fen());
    const movedType = move.promotion ? move.promotion : move.piece;

    // 1. Mate lessons: a check that is not mate -> name the escape.
    if (opts.mateLesson) {
      if (after.isCheckmate()) return null;
      if (after.inCheck()) {
        const replies = after.moves({ verbose: true });
        const kingMoves = replies.filter((m) => m.piece === "k");
        // Every king reply is just taking the checking piece: say that, instead of naming an "escape" square.
        if (kingMoves.length && kingMoves.every((m) => m.captured)) {
          return `Check, but the king can take your ${name(kingMoves[0].captured)}. Make sure the checking piece is protected!`;
        }
        if (kingMoves.length) {
          // Prefer a plain escape square (not a capture) to name.
          const esc = (kingMoves.find((m) => !m.captured) || kingMoves[0]).to;
          return `Check, but the king can escape to ${esc}. Look for a move where the king has no escape!`;
        }
        const takers = replies.filter((m) => m.captured);
        if (takers.length) {
          const t = takers[0];
          return `Check, but ${COLOR_NAME[them]} can capture the checking piece with the ${name(t.piece)} on ${t.from}.`;
        }
        return `Check, but ${COLOR_NAME[them]} can block it. Find a check that can't be stopped!`;
      }
      return "That doesn't attack the king. Look for a move that gives check with no way out!";
    }

    // 2. Captured a defended piece with something worth more.
    if (move.captured) {
      const recapture = cheapestCapture(after, move.to);  // legal moves only, so pinned defenders don't count
      if (recapture && val(movedType) > val(move.captured)) {
        return `That ${name(move.captured)} was guarded — you'd lose your ${name(movedType)}${pts(movedType)} for a ${name(move.captured)}${pts(move.captured)}.`;
      }
    }

    // 3. The moved piece can be taken (by a cheaper piece, or for free).
    const taker = cheapestCapture(after, move.to);
    if (taker && !(move.captured && val(move.captured) >= val(movedType))) {
      if (val(taker.piece) < val(movedType)) {
        return `Careful! The ${name(taker.piece)} on ${taker.from} can take your ${name(movedType)}.`;
      }
      if (isUndefendedAgainst(after, taker)) {
        return `Oops! Your ${name(movedType)} on ${move.to} can be taken by the ${name(taker.piece)} on ${taker.from}, and nothing protects it.`;
      }
    }

    // 4. Another one of my pieces is left hanging.
    const gained = move.captured ? val(move.captured) : 0;
    let worst = null;
    for (const m of after.moves({ verbose: true })) {
      if (!m.captured || capturedSq(m) === move.to) continue;
      const hanging = isUndefendedAgainst(after, m) || val(m.piece) < val(m.captured);
      if (hanging && val(m.captured) > gained && (!worst || val(m.captured) > val(worst.captured))) worst = m;
    }
    if (worst) {
      return `Watch out! Your ${name(worst.captured)} on ${capturedSq(worst)} is in danger — the ${name(worst.piece)} on ${worst.from} can take it.`;
    }
    return null;
  } catch {
    return null;
  }
}
