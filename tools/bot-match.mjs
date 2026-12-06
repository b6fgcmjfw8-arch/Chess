// Bot-vs-bot calibration in Node. Usage: node tools/bot-match.mjs [gamesPerPair=24] [pairs e.g. 1-2,2-3] [--vs 1-3,1-4]
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { createEngine } from "../js/engine.js";
import { chooseMove } from "../js/bot.js";
import { Chess } from "../js/vendor/chess.js";

const require = createRequire(import.meta.url);

/** Transport that runs the npm stockfish (lite single) in-process. */
export function nodeTransport() {
  const stockfish = require("stockfish");
  let cb = () => {};
  // Defer + split: the Node build calls the listener synchronously from inside processCommand (re-entrancy hazard).
  const sf = stockfish("lite-single", (l) => { for (const x of String(l).split("\n")) queueMicrotask(() => cb(x)); });
  return { send: (l) => sf.processCommand(l), onLine: (f) => { cb = f; }, terminate: () => { try { sf.terminate(); } catch { /* */ } } };
}
export const makeNodeEngine = (o) => createEngine(nodeTransport, o);

// Seeded rng (mulberry32) so runs are reproducible.
export function rngFrom(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Play one game; returns 1 (white wins), 0 (black), 0.5. Adjudicates by a strong engine at move cap. */
export async function playGame(engine, wLevel, bLevel, rng, { maxPlies = 160, judgeDepth = 8 } = {}) {
  const chess = new Chess();
  while (!chess.isGameOver() && chess.history().length < maxPlies) {
    const lvl = chess.turn() === "w" ? wLevel : bLevel;
    const m = await chooseMove(chess.fen(), lvl, { engine, rng });
    if (!m) break;
    chess.move({ from: m.uci.slice(0, 2), to: m.uci.slice(2, 4), promotion: m.uci[4] });
  }
  if (chess.isCheckmate()) return chess.turn() === "w" ? 0 : 1;
  if (chess.isGameOver()) return 0.5;
  const [r] = await engine.analyse(chess.fen(), { depth: judgeDepth });
  const cp = r.mate !== undefined ? Math.sign(r.mate) * 5000 : r.cp;
  const w = chess.turn() === "w" ? cp : -cp;
  return w > 300 ? 1 : w < -300 ? 0 : 0.5;
}

export async function match(engine, a, b, games, seed = 1) {
  let score = 0, w = 0, d = 0, l = 0;
  for (let i = 0; i < games; i++) {
    const rng = rngFrom(seed * 1000 + i);
    const aWhite = i % 2 === 0;
    const res = await playGame(engine, aWhite ? a : b, aWhite ? b : a, rng);
    const s = aWhite ? res : 1 - res;
    score += s; if (s === 1) w++; else if (s === 0) l++; else d++;
  }
  return { a, b, games, score, w, d, l, pct: score / games };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const games = Number(process.argv[2] || 24);
  const pairsArg = process.argv[3] || "1-2,2-3,3-4,4-5,5-6";
  const engine = makeNodeEngine({ timeoutMs: 20000 });
  const rows = [];
  for (const p of pairsArg.split(",")) {
    const [a, b] = p.split("-").map(Number);
    const t = Date.now();
    const r = await match(engine, b, a, games, a * 10 + b);   // score of the HIGHER level
    rows.push(r);
    console.log(`L${b} vs L${a}: ${r.w}W ${r.d}D ${r.l}L  score ${(r.pct * 100).toFixed(0)}%  (${((Date.now() - t) / 1000).toFixed(0)}s)`);
  }
  engine.destroy();
  process.exit(0);
}
