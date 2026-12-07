// coach.js — "Blunder coach" for boss games.
//
//   import { review } from "./coach.js";
//   const r = await review(fenBeforeKidMove, "Qxd5", { analysisBefore /* optional analyse() result */ });
//   // r === null (fine / nothing to say)  or  { severity, message, betterMove? }
//   //   severity: "mate-missed" | "mate-allowed" | "blunder" | "warning"
//
// Only fires for a really bad move: loses >= 250 cp while |eval before| < 800, allows a forced mate the kid did not
// have to allow, or misses a mate in one. Messages are checked against the real position (chess.js) so they only
// name pieces / squares that really are there. At most one message per move. Never rejects (errors -> null).

import { Chess } from "./vendor/chess.js";
import * as defaultEngine from "./engine.js";
import { explainWrongMove } from "./feedback.js";

const NAMES = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const COLOR = { w: "White", b: "Black" };
const MATE_CP = 10000;
export const LOSS_THRESHOLD = 250;
export const DECIDED = 800;

const toCp = (s) => (s.mate !== undefined ? Math.sign(s.mate) * (MATE_CP - Math.min(Math.abs(s.mate), 100) * 10) : s.cp);
const uciOf = (m) => m.from + m.to + (m.promotion || "");
const material = (chess, color) => {
  let t = 0;
  for (const row of chess.board()) for (const p of row) if (p && p.color === color) t += VALUE[p.type];
  return t;
};

function playUci(chess, uci) {
  return chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
}

/** Does the capture `m` (legal for the side to move in `chess`) win material for sure? */
function winsMaterial(chess, m) {
  if (!m.captured) return false;
  const sim = new Chess(chess.fen());
  sim.move({ from: m.from, to: m.to, promotion: m.promotion });
  const recapture = sim.moves({ verbose: true }).some((r) => r.to === m.to && r.captured);
  const gain = VALUE[m.captured];
  const risk = VALUE[m.promotion || m.piece] ;
  return gain >= 2 && (!recapture || gain > risk);
}

/** Legal captures for the side to move that win material for sure (piece worth >= 3 taken for free or for a cheaper piece). */
export function winningCaptures(fen) {
  try {
    const chess = new Chess(fen);
    return chess.moves({ verbose: true }).filter((m) => winsMaterial(chess, m)).map((m) => ({ uci: uciOf(m), san: m.san, from: m.from, to: m.to, piece: m.piece, captured: m.captured }));
  } catch { return []; }
}
/** Is `uci` a capture that wins material for sure in `fen`? */
export function isFreeCapture(fen, uci) { return winningCaptures(fen).some((m) => m.uci === uci); }

/** After the opponent's move `rm` (already played in `sim`), which of the victim's pieces does the moved piece attack? */
function forkTargets(sim, rm, victim) {
  const parts = sim.fen().split(" ");
  parts[1] = sim.turn() === "w" ? "b" : "w"; parts[3] = "-";
  let flipped;
  try { flipped = new Chess(parts.join(" ")); } catch { return []; }
  const seen = new Map();
  for (const m of flipped.moves({ verbose: true })) {
    if (m.from === rm.to && m.captured && m.color !== victim && !m.flags.includes("e")) seen.set(m.to, m.captured);
  }
  return [...seen].map(([sq, t]) => ({ sq, t })).filter((x) => x.t !== "p").sort((a, b) => VALUE[b.t] - VALUE[a.t]);
}

export async function review(fenBefore, moveSan, opts = {}) {
  try {
    const engine = opts.engine || defaultEngine;
    const depth = opts.depth || 10;
    const chess = new Chess(fenBefore);
    const me = chess.turn();
    const them = me === "w" ? "b" : "w";
    const move = chess.move(moveSan);
    if (!move) return null;
    const after = new Chess(chess.fen());
    const afterFen = after.fen();
    chess.undo();
    if (after.isGameOver()) return null;       // mate delivered, or a draw: nothing to coach

    // 1. Missed a mate in one (pure chess.js, no engine needed).
    const mates = chess.moves({ verbose: true }).filter((m) => m.san.endsWith("#"));
    if (mates.length) {
      return { severity: "mate-missed", message: "You had a checkmate there! Want to look again?", betterMove: mates[0].san };
    }

    let before = opts.analysisBefore;
    if (!before || !before.length) before = await engine.analyse(fenBefore, { depth, multipv: 1 });
    if (!before || !before.length) return null;
    const best = before[0];
    if (best.uci === uciOf(move)) return null;                       // the engine's top choice
    const evalBefore = toCp(best);
    if (best.mate !== undefined && best.mate < 0) return null;       // already getting mated
    if (evalBefore <= -DECIDED) return null;                         // already lost
    // If the analysis lists the kid's move (multipv), a small gap needs no second search.
    const listed = before.find((l) => l.uci === uciOf(move));
    if (listed && evalBefore - toCp(listed) < LOSS_THRESHOLD && listed.mate === undefined) return null;
    const ahead = evalBefore >= DECIDED;

    const reply = await engine.analyse(afterFen, { depth, multipv: 1 });
    if (!reply || !reply.length) return null;
    const r = reply[0];                                              // opponent's best, from the opponent's side
    const evalAfter = -toCp(r);

    // 2. Allows a forced mate (that was avoidable).
    if (r.mate !== undefined && r.mate > 0 && r.mate <= 4) {
      const sim = new Chess(afterFen);
      let ok = false;
      try { playUci(sim, r.uci); ok = r.mate === 1 ? sim.isCheckmate() : sim.inCheck() || r.mate > 1; } catch { ok = false; }
      if (ok) {
        return {
          severity: "mate-allowed",
          message: r.mate === 1 ? `Oh no — that lets ${COLOR[them]} checkmate you!` : `Oh no — that lets ${COLOR[them]} force checkmate soon!`,
          betterMove: best.san,
          arrow: { from: r.uci.slice(0, 2), to: r.uci.slice(2, 4) },
        };
      }
    }

    const loss = evalBefore - evalAfter;
    if (loss < LOSS_THRESHOLD) return null;

    // 3. Explain with the opponent's best reply.
    const sim = new Chess(afterFen);
    let rm = null;
    try { rm = playUci(sim, r.uci); } catch { rm = null; }
    const base = { severity: "blunder", betterMove: best.san };
    const bigFree = !!(rm && rm.captured && VALUE[rm.captured] >= 5 && winsMaterial(new Chess(afterFen), rm));
    // Already well ahead: only speak up when a big chunk is thrown away, or a queen/rook hangs for nothing.
    if (ahead && !bigFree && !(loss >= 300 && evalAfter < 400)) return null;
    if (rm && rm.captured && winsMaterial(new Chess(afterFen), rm)) {
      const where = rm.flags.includes("e") ? rm.to[0] + rm.from[1] : rm.to;
      return { ...base, arrow: { from: rm.from, to: where }, message: `Careful! The ${NAMES[rm.piece]} on ${rm.from} can take your ${NAMES[rm.captured]} on ${where}.` };
    }
    // A fork: the reply lands a piece that attacks two or more of my non-pawn pieces.
    if (rm && !rm.captured) {
      const t = forkTargets(sim, rm, me === "w" ? "w" : "b");
      if (t.length >= 2 && t.slice(0, 2).every((x) => VALUE[x.t] >= 3)) {
        return { ...base, arrow: { from: rm.from, to: rm.to }, message: `Careful! The ${NAMES[rm.piece]} can ${rm.piece === "n" ? "jump" : "move"} to ${rm.to} and attack your ${NAMES[t[0].t]} and your ${NAMES[t[1].t]}.` };
      }
    }
    // Confirm with the principal variation that material really drops, then say so plainly.
    let swing = 0;
    try {
      const pvSim = new Chess(afterFen);
      const m0 = material(pvSim, me) - material(pvSim, them);
      const plies = (r.pv || []).slice(0, 4);
      let n = 0;
      for (const u of plies) { playUci(pvSim, u); n++; }
      if (n % 2 === 1 && r.pv.length > n) { playUci(pvSim, r.pv[n]); n++; }   // finish on an even ply when we can
      swing = material(pvSim, me) - material(pvSim, them) - m0;
    } catch { swing = 0; }
    const fb = explainWrongMove(fenBefore, moveSan);
    if (fb && swing <= -2) return { ...base, message: fb };
    if (swing <= -3) return { ...base, message: "That move loses a piece." };
    if (swing <= -2) return { ...base, message: "That move loses material." };
    if (fb) return { ...base, severity: "warning", message: fb };
    return { ...base, severity: "warning", message: "Hmm, I think there was a better move there. Want to look again?" };
  } catch {
    return null;
  }
}
