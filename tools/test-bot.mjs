// Node tests for engine wrapper, bot selection and blunder coach. Usage: node tools/test-bot.mjs
import { makeNodeEngine, rngFrom } from "./bot-match.mjs";
import { review, winningCaptures, isFreeCapture } from "../js/coach.js";
import { chooseMove, selectMove, findMateIn1, LEVELS } from "../js/bot.js";
import { Chess } from "../js/vendor/chess.js";

let pass = 0, fail = 0;
const ok = (cond, name, extra = "") => { if (cond) { pass++; console.log("  ok  ", name); } else { fail++; console.log("  FAIL", name, extra); } };
const engine = makeNodeEngine();
const NAMES = ["pawn", "knight", "bishop", "rook", "queen", "king"];

console.log("engine");
{
  const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const r = await engine.analyse(start, { depth: 6, multipv: 3 });
  ok(r.length === 3 && r.every((l) => l.uci && l.san && l.cp !== undefined && l.pv.length), "multipv 3 results with uci/san/cp/pv");
  ok(new Chess(start).moves().includes(r[0].san), "san is legal");
  // side-to-move perspective: black to move, black up a queen -> positive
  const b = await engine.analyse("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR b KQkq - 0 1", { depth: 6 });
  ok(b[0].cp > 500, "score from side to move perspective (black up a queen)", JSON.stringify(b[0]));
  const m = await engine.analyse("6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", { depth: 6 });
  ok(m[0].mate === 1 && m[0].san === "Ra8#" && m[0].cp === undefined, "mate score reported as mate", JSON.stringify(m[0]));
  ok((await engine.analyse("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1", { depth: 4 })).length === 0, "stalemate position -> []");
  let bad = null; try { await engine.analyse("garbage", {}); } catch (e) { bad = e; }
  ok(bad instanceof Error, "bad fen rejects");
  // serialisation: parallel requests all answered, in order
  const ps = [1, 2, 3].map((d) => engine.analyse(start, { depth: d + 3 }));
  const rs = await Promise.all(ps);
  ok(rs.every((x, i) => x.length === 1 && x[0].depth >= i + 3), "queued requests all resolve");
  // stop() cancels
  const long = engine.analyse(start, { depth: 30 });
  const queued = engine.analyse(start, { depth: 30 });
  setTimeout(() => engine.stop(), 300);
  const [a, q] = await Promise.all([long, queued]);
  ok(a.length >= 1 && q.length === 0, "stop() ends a long search with partial result and clears the queue");
  const after = await engine.analyse(start, { depth: 4 });
  ok(after.length === 1, "engine usable after stop()");
}

console.log("bot");
{
  ok(findMateIn1("6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1")?.san === "Ra8#", "findMateIn1");
  for (const lvl of [1, 3, 6]) {
    const m = await chooseMove("6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", lvl, { engine, rng: rngFrom(lvl) });
    ok(lvl < 3 ? !!m : m.san === "Ra8#", `level ${lvl} returns a move${lvl >= 3 ? " (takes mate in 1)" : ""}`);
  }
  // legality over many random positions/levels
  const rng = rngFrom(42);
  let legalAll = true;
  for (let g = 0; g < 6; g++) {
    const c = new Chess();
    for (let i = 0; i < 24 && !c.isGameOver(); i++) {
      const lvl = 1 + ((g + i) % 6);
      const m = await chooseMove(c.fen(), lvl, { engine, rng });
      if (!m || !c.moves().includes(m.san)) { legalAll = false; break; }
      c.move(m.san);
    }
  }
  ok(legalAll, "bot moves are always legal (6 games x 24 plies, mixed levels)");
  ok((await chooseMove("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1", 2, { engine })) === null, "no legal move -> null");
  const dead = { analyse: () => Promise.reject(new Error("boom")), stop() {} };
  const f = await chooseMove(new Chess().fen(), 2, { engine: dead });
  ok(f && new Chess().moves().includes(f.san), "engine failure -> fallback legal move");
  const hang = { analyse: () => new Promise(() => {}), stop() {} };
  const t0 = Date.now();
  const f2 = await chooseMove(new Chess().fen(), 2, { engine: hang, timeoutMs: 300 });
  ok(f2 && Date.now() - t0 < 1000, "hung engine -> fallback within timeout");
  ok(selectMove(new Chess().fen(), [], 3) === null, "selectMove with no candidates -> null");
  ok(Object.keys(LEVELS).length === 6, "6 levels");
}

console.log("coach");
const TYPE = { pawn: "p", knight: "n", bishop: "b", rook: "r", queen: "q", king: "k" };
/** Check that "The X on a can take your Y on b." is literally true after the kid's move. */
function truthful(msg, fenBefore, san) {
  const c = new Chess(fenBefore);
  const me = c.turn();
  c.move(san);
  let n = 0;
  for (const [, a, sa, v, sv] of msg.matchAll(/The (\w+) on ([a-h][1-8]) can take your (\w+) on ([a-h][1-8])/g)) {
    n++;
    const pa = c.get(sa), pv = c.get(sv);
    if (!pa || pa.type !== TYPE[a] || pa.color === me) return false;
    if (!pv || pv.type !== TYPE[v] || pv.color !== me) return false;
    if (!c.moves({ verbose: true }).some((m) => m.from === sa && m.to === sv && m.captured)) return false;
  }
  return n > 0;
}
const CASES = [
  { name: "hanging queen (pawn takes it)", fen: "r3k3/8/4p3/8/8/8/PPP5/3QK3 w - - 0 1", san: "Qd5", sev: "blunder", has: "can take your queen on d5" },
  { name: "allows back-rank mate", fen: "r5k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1", san: "Re4", sev: "mate-allowed", has: "checkmate" },
  { name: "allows mate in 1 (back rank)", fen: "r5k1/5ppp/8/8/8/5N2/5PPP/6K1 w - - 0 1", san: "Nd4", sev: "mate-allowed", has: "checkmate you" },
  { name: "missed mate in 1", fen: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", san: "Kg2", sev: "mate-missed", has: "You had a checkmate" },
  { name: "knight left to be captured by knight", fen: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3", san: "Nxe5", sev: "blunder", has: "can take your knight on e5" },
  { name: "fine opening move -> null", fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", san: "Nf3", sev: null },
  { name: "fine developing move (black) -> null", fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2", san: "Nf6", sev: null },
  { name: "delivering mate -> null", fen: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", san: "Ra8#", sev: null },
  { name: "bad move but already lost -> null", fen: "3r2k1/8/8/4q3/8/8/7P/7K w - - 0 1", san: "h3", sev: null },
  { name: "quiet move keeping the queen safe -> null", fen: "r3k3/8/4p3/8/8/8/PPP5/3QK3 w - - 0 1", san: "Qd2", sev: null },
];
const seen = new Set();
for (const c of CASES) {
  const t = Date.now();
  const r = await review(c.fen, c.san, { engine });
  const ms = Date.now() - t;
  const sevOk = c.sev === null ? r === null : r && r.severity === c.sev;
  ok(sevOk, `${c.name}  [${ms}ms] ${r ? JSON.stringify(r.message) : "null"}`, JSON.stringify(r));
  if (r) {
    ok(typeof r.message === "string" && r.message.length > 5 && r.message.length < 130, "  message is a single short string");
    if (c.has) ok(r.message.includes(c.has), `  message mentions "${c.has}"`, r.message);
    if (/can take your/.test(r.message)) ok(truthful(r.message, c.fen, c.san), "  capture claim is literally true in the position");
    if (/checkmate you/.test(r.message)) {   // "lets X checkmate you" must be a real mate in 1 for the named colour
      const g = new Chess(c.fen); g.move(c.san);
      ok(g.moves().some((m) => m.endsWith("#")), "  mate-in-1 claim is true");
    }
    if (r.betterMove) ok(new Chess(c.fen).moves().includes(r.betterMove), "  betterMove is legal");
  }
}
// well ahead: still warns when the queen hangs; stays quiet when merely ahead and playing fine
{
  const g = new Chess(); for (const m of "e4 e5 Nf3 Qh4 Nxh4 d6".split(" ")) g.move(m);
  const r = await review(g.fen(), "Qg4", { engine });
  ok(r && r.severity === "blunder" && truthful(r.message, g.fen(), "Qg4"), "ahead by a queen, hangs queen -> warns (truthful)", JSON.stringify(r));
  ok((await review(g.fen(), "Nf3", { engine })) === null, "ahead, sensible retreat -> null");
  // fork message: concrete and true
  const ff = "r1bqkbnr/pppp1ppp/2n5/8/3p4/2P2P1N/PP2P1PP/R1BQKB1R w KQkq - 1 6";
  const fr = await review(ff, "Bh6", { engine });
  ok(fr && /The queen can move to h4 and attack your bishop and your knight/.test(fr.message), "fork named concretely", JSON.stringify(fr));
  const c = new Chess(ff); c.move("Bh6"); c.move({ from: "d8", to: "h4" });
  const fl = new Chess(c.fen().replace(" w ", " b ").replace(/ [a-h][36] /, " - "));
  const att = fl.moves({ verbose: true }).filter((m) => m.from === "h4" && m.captured).map((m) => m.to);
  ok(att.includes("h6") && att.includes("h3"), "  fork claim verified by chess.js", att.join());
  // free-capture helper
  const fc = "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2";
  ok(winningCaptures("r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3").length === 0, "winningCaptures: none in a quiet position");
  const free = "4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1";
  ok(isFreeCapture(free, "d1d5") && winningCaptures(free).length === 1, "isFreeCapture: rook takes undefended queen");
}
// opts.analysisBefore is honoured (no second analysis of fenBefore)
{
  let calls = 0;
  const spy = { analyse: (f, o) => { calls++; return engine.analyse(f, o); } };
  const fen = "r3k3/8/4p3/8/8/8/PPP5/3QK3 w - - 0 1";
  const pre = await engine.analyse(fen, { depth: 10, multipv: 1 });
  const r = await review(fen, "Qd5", { engine: spy, analysisBefore: pre });
  ok(r && calls === 1, "analysisBefore reused (only the after-position is analysed)", `calls=${calls}`);
  ok((await review(fen, "Zz9", { engine: spy })) === null, "illegal/garbage san -> null");
  const dead = { analyse: () => Promise.reject(new Error("x")) };
  ok((await review(fen, "Qd5", { engine: dead })) === null, "engine failure -> null (never rejects)");
}
console.log(`\n${pass} passed, ${fail} failed`);
engine.destroy();
process.exit(fail ? 1 : 0);
