// bot.js — the boss-game opponent. Levels 1 (very weak) … 6 (solid club beginner).
//
//   import { chooseMove } from "./bot.js";
//   const { uci, san } = await chooseMove(fen, 3);       // always resolves with a legal move (if any exists)
//
// Tuned against the WEAK kid model (see tools/kid-sim.mjs weak) with Pip take-backs, NOT bot-vs-bot strength.
// Strength comes from MultiPV candidates at low depth, sampled by eval loss with a per-level temperature,
// plus a per-level chance of a deliberate "blunder" (a clearly worse candidate). Opening moves get a small
// "looks like chess" bonus. The selection logic (selectMove) is pure and takes an injected rng so that
// tools/bot-match.mjs can run the very same code against Node Stockfish.

import { Chess } from "./vendor/chess.js";
import * as defaultEngine from "./engine.js";
import { winningCaptures } from "./coach.js";

// depth/multipv: search settings; temp: softmax temperature in centipawns (bigger = sloppier);
// blunderP: chance to deliberately pick one of the clearly worse candidates; maxLoss: never pick moves
// losing more than this (keeps them human-looking) except via blunders; missFree / missMate: chance to ignore a
// capture that wins material / a mate in one; mateIn1: always take mate in one (levels >= 3).
export const LEVELS = {
  1: { depth: 1, multipv: 10, temp: 350, blunderP: 0.55, blunderMin: 150, blunderMax: 700, missFree: 0.7, missMate: 0.6, mateIn1: false },
  2: { depth: 1, multipv: 8, temp: 235, blunderP: 0.37, blunderMin: 150, blunderMax: 700, missFree: 0.4, missMate: 0.4, mateIn1: false },
  3: { depth: 1, multipv: 8, temp: 225, blunderP: 0.34, blunderMin: 150, blunderMax: 700, missFree: 0.3, missMate: 0, mateIn1: true },
  4: { depth: 1, multipv: 8, temp: 175, blunderP: 0.225, blunderMin: 150, blunderMax: 700, missFree: 0.16, missMate: 0, mateIn1: true },
  5: { depth: 1, multipv: 8, temp: 165, blunderP: 0.2, blunderMin: 150, blunderMax: 700, missFree: 0.12, missMate: 0, mateIn1: true },
  6: { depth: 1, multipv: 8, temp: 155, blunderP: 0.17, blunderMin: 150, blunderMax: 700, missFree: 0.09, missMate: 0, mateIn1: true },
};

const MATE_CP = 3000;
const scoreOf = (c) => (c.mate !== undefined ? Math.sign(c.mate) * (MATE_CP - Math.min(Math.abs(c.mate), 50) * 10) : c.cp);

/** Small cp-like bonus for natural opening moves (only used for sampling weights). */
export function openingBonus(chess, move) {
  const fullmove = Number(chess.fen().split(" ")[5]) || 1;
  if (fullmove > 6) return 0;
  const white = move.color === "w";
  const homeRank = white ? "1" : "8";
  const fromRank = move.from[1];
  let b = 0;
  if (move.flags.includes("k") || move.flags.includes("q")) return 60;
  if ((move.piece === "n" || move.piece === "b") && fromRank === homeRank && move.to[1] !== homeRank) b += 45;
  if (move.piece === "p" && "de".includes(move.from[0]) && move.from[0] === move.to[0]) b += 35;
  if (move.piece === "p" && "ah".includes(move.from[0]) && fullmove <= 4) b -= 40;
  if (move.piece === "q" && fullmove <= 4) b -= 50;
  if (move.piece === "k") b -= 70;
  if (move.piece === "r" && fullmove <= 4) b -= 40;
  if ((move.piece === "n" || move.piece === "b") && fromRank !== homeRank) b -= 25;  // moving a developed piece again
  return b;
}

function uciOf(m) { return m.from + m.to + (m.promotion || ""); }

/** Fallback when the engine is unavailable: any legal move, preferring captures / checks / promotions. */
export function fallbackMove(fen, rng = Math.random) {
  const chess = new Chess(fen);
  const moves = chess.moves({ verbose: true });
  if (!moves.length) return null;
  const good = moves.filter((m) => m.captured || m.promotion || m.san.includes("+"));
  const pool = good.length && rng() < 0.5 ? good : moves;
  const m = pool[Math.floor(rng() * pool.length)];
  return { uci: uciOf(m), san: m.san };
}

/** Mate-in-one found with plain chess.js (no engine needed), or null. */
export function findMateIn1(fen) {
  const chess = new Chess(fen);
  for (const m of chess.moves({ verbose: true })) {
    if (m.san.endsWith("#")) return { uci: uciOf(m), san: m.san };
  }
  return null;
}

/**
 * Pure selection among engine candidates. `candidates` = analyse() output (best first, side-to-move scores).
 * Returns {uci, san} or null when there are no candidates.
 */
export function selectMove(fen, candidates, level, rng = Math.random) {
  const P = LEVELS[Math.max(1, Math.min(6, level | 0 || 1))];
  if (!candidates || !candidates.length) return null;
  const chess = new Chess(fen);
  const legal = new Map(chess.moves({ verbose: true }).map((m) => [uciOf(m), m]));
  const cands = candidates.filter((c) => legal.has(c.uci)).map((c) => ({ ...c, score: scoreOf(c), mv: legal.get(c.uci) }));
  if (!cands.length) return null;
  const out = (c) => ({ uci: c.uci, san: c.mv.san });

  // "Misses free stuff": sometimes ignore a capture that wins material (or a mate in one) and play something else.
  if (P.missFree || P.missMate) {
    const skip = new Set();
    if (P.missFree && rng() < P.missFree) for (const m of winningCaptures(fen)) skip.add(m.uci);
    if (P.missMate && rng() < P.missMate) for (const [u, m] of legal) if (m.san.endsWith("#")) skip.add(u);
    const rest = cands.filter((c) => !skip.has(c.uci));
    if (skip.size && rest.length) { cands.length = 0; cands.push(...rest); }
    else if (skip.size) {   // engine lines were all captures: any other legal move that looks ordinary
      const alt = [...legal].filter(([u, m]) => !skip.has(u) && !m.captured);
      if (alt.length) { const [u, m] = alt[Math.floor(rng() * alt.length)]; return { uci: u, san: m.san }; }
    }
  }
  const best = Math.max(...cands.map((c) => c.score));
  for (const c of cands) c.loss = best - c.score;
  // Deliberate blunder: a clearly worse (but not absurd) candidate.
  if (P.blunderP && rng() < P.blunderP) {
    const bad = cands.filter((c) => c.loss >= P.blunderMin && c.loss <= P.blunderMax);
    if (bad.length) return out(bad[Math.floor(rng() * bad.length)]);
  }
  // Softmax over (opening bonus - loss) / temp.
  const w = cands.map((c) => Math.exp((openingBonus(chess, c.mv) - c.loss) / P.temp));
  const sum = w.reduce((a, b) => a + b, 0);
  let r = rng() * sum;
  for (let i = 0; i < cands.length; i++) { r -= w[i]; if (r <= 0) return out(cands[i]); }
  return out(cands[0]);
}

/**
 * Choose a move for the side to move in `fen` at bot `level` (1–6). Never rejects: falls back to a plain legal move
 * if the engine fails or takes longer than opts.timeoutMs (default 5000). Resolves null only if there is no legal move.
 * opts: { engine, rng, timeoutMs }
 */
export async function chooseMove(fen, level = 1, opts = {}) {
  const engine = opts.engine || defaultEngine;
  const rng = opts.rng || Math.random;
  const P = LEVELS[Math.max(1, Math.min(6, level | 0 || 1))];
  const chess = new Chess(fen);
  if (!chess.moves().length) return null;
  if (P.mateIn1) { const m = findMateIn1(fen); if (m) return m; }
  const timeoutMs = opts.timeoutMs ?? 5000;
  try {
    let timer;
    const timeout = new Promise((res) => { timer = setTimeout(() => res("timeout"), timeoutMs); });
    const res = await Promise.race([engine.analyse(fen, { depth: P.depth, multipv: P.multipv, timeoutMs: timeoutMs - 500 }), timeout]);
    clearTimeout(timer);
    if (res === "timeout") { try { engine.stop(); } catch { /* ignore */ } }
    else { const m = selectMove(fen, res, level, rng); if (m) return m; }
  } catch { /* fall through */ }
  return fallbackMove(fen, rng);
}
