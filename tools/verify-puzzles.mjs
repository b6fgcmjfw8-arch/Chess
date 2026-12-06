#!/usr/bin/env node
// Chess Quest puzzle verifier (engine-backed). See SPEC.md "Puzzle verifier" and CONTENT_GUIDE.md.
//
//   npm run verify                     all units
//   npm run verify -- u2               one unit (or a lesson: u2-l1)
//   npm run verify -- --puzzle u2-l1-03
//   npm run verify -- --fast           depth 10 (quick iteration; run full before finishing!)
//   npm run verify -- --fen "<fen>"    rank every legal move of an arbitrary position
//   options: --depth N (default 14)  --lite (smaller/faster engine)  --no-cache  --quiet (hide top-3 for passes)

import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Chess } from "../js/vendor/chess.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

const AMBIGUITY_CP = 150;
const MATE_BASE = 100000;

// ---------- CLI ----------
const argv = process.argv.slice(2);
const opts = { depth: 14, fast: false, lite: false, cache: true, quiet: false, fen: null, puzzle: null, filter: null };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--fast") opts.fast = true;
  else if (a === "--lite") opts.lite = true;
  else if (a === "--no-cache") opts.cache = false;
  else if (a === "--quiet") opts.quiet = true;
  else if (a === "--depth") opts.depth = Number(argv[++i]);
  else if (a === "--fen") opts.fen = argv[++i];
  else if (a === "--puzzle") opts.puzzle = argv[++i];
  else if (a.startsWith("--")) { console.error(`Unknown option ${a}`); process.exit(2); }
  else opts.filter = a;
}
if (opts.fast && !argv.includes("--depth")) opts.depth = 10;

// ---------- Engine ----------
class Engine {
  constructor(kind) {
    const file = require("stockfish").findEngine(kind);
    this.proc = spawn(process.execPath, [file], { stdio: ["pipe", "pipe", "ignore"] });
    this.buf = "";
    this.waiters = [];
    this.proc.stdout.on("data", (d) => {
      this.buf += d.toString();
      let nl;
      while ((nl = this.buf.indexOf("\n")) >= 0) {
        const line = this.buf.slice(0, nl).trim();
        this.buf = this.buf.slice(nl + 1);
        for (const w of [...this.waiters]) w(line);
      }
    });
  }
  send(cmd) { this.proc.stdin.write(cmd + "\n"); }
  // Send commands, collect lines until `until` matches a line.
  run(cmds, until) {
    return new Promise((resolve, reject) => {
      const lines = [];
      const timer = setTimeout(() => reject(new Error("engine timeout")), 120000);
      const w = (line) => {
        lines.push(line);
        if (until.test(line)) {
          clearTimeout(timer);
          this.waiters.splice(this.waiters.indexOf(w), 1);
          resolve(lines);
        }
      };
      this.waiters.push(w);
      for (const c of cmds) this.send(c);
    });
  }
  async init() {
    await this.run(["uci"], /^uciok/);
    await this.run(["isready"], /^readyok/);
  }
  async analyse(fen, allUci, depth) {
    const nMoves = allUci.length;
    const lines = await this.run(
      ["ucinewgame", `setoption name MultiPV value ${nMoves}`, `position fen ${fen}`, `go depth ${depth}`],
      /^bestmove/
    );
    const byPv = new Map();
    for (const l of lines) {
      if (!l.startsWith("info") || !/ pv /.test(l) || /bound/.test(l)) continue;
      const mpv = Number((l.match(/multipv (\d+)/) || [, 1])[1]);
      const d = Number((l.match(/depth (\d+)/) || [])[1]);
      const sc = l.match(/score (cp|mate) (-?\d+)/);
      if (!sc) continue;
      const move = l.match(/ pv (\S+)/)[1];
      byPv.set(mpv, { depth: d, kind: sc[1], val: Number(sc[2]), move });
    }
    const out = [...byPv.values()];
    // MultiPV occasionally yields no exact line for some moves at the final depth; evaluate those one by one.
    const exact = new Map(out.filter((e) => e.depth >= depth).map((e) => [e.move, e]));
    for (const uci of allUci) {
      if (exact.has(uci)) continue;
      const ls = await this.run(["ucinewgame", "setoption name MultiPV value 1", `position fen ${fen}`, `go depth ${depth} searchmoves ${uci}`], /^bestmove/);
      let last = null;
      for (const l of ls) {
        const sc = l.startsWith("info") && !/bound/.test(l) && / pv /.test(l) ? l.match(/score (cp|mate) (-?\d+)/) : null;
        if (sc) last = { depth, kind: sc[1], val: Number(sc[2]), move: uci };
      }
      if (last) exact.set(uci, last);
    }
    return [...exact.values()];
  }
  quit() { try { this.send("quit"); } catch {} this.proc.kill(); }
}

// Score as a single comparable number (side to move's perspective).
function rank(kind, val) {
  if (kind === "cp") return val;
  return val > 0 ? MATE_BASE - val : -MATE_BASE - val; // mate +n: big; mate -n: very negative (shorter loss is worse)
}
function fmt(e) {
  if (e.kind === "mate") return e.val > 0 ? `mate ${e.val}` : `mated in ${-e.val}`;
  return (e.val >= 0 ? "+" : "") + (e.val / 100).toFixed(1);
}

// ---------- Cache (speeds up re-runs of unchanged positions) ----------
const cacheFile = path.join(root, "node_modules", ".cache", "chess-quest-verify.json");
let cache = {};
if (opts.cache) { try { cache = JSON.parse(fs.readFileSync(cacheFile, "utf8")); } catch {} }
let cacheDirty = false;
const engineKind = opts.lite ? "lite-single" : "single";

let engine = null;
async function evaluateAll(fen) {
  const chess = new Chess(fen);
  const legal = chess.moves({ verbose: true });
  const key = createHash("sha1").update(`${engineKind}|${opts.depth}|${fen}`).digest("hex");
  let raw = opts.cache ? cache[key] : null;
  let cached = !!raw;
  if (!raw) {
    if (!engine) { engine = new Engine(engineKind); await engine.init(); }
    raw = await engine.analyse(fen, legal.map((m) => m.from + m.to + (m.promotion || "")), opts.depth);
    if (opts.cache) { cache[key] = raw; cacheDirty = true; }
  }
  const out = [];
  for (const e of raw) {
    const mv = legal.find((m) => m.from + m.to + (m.promotion || "") === e.move);
    if (!mv) continue;
    out.push({ san: mv.san, uci: e.move, kind: e.kind, val: e.val, score: rank(e.kind, e.val), text: fmt(e), mate: e.kind === "mate" && e.val > 0 ? e.val : 0, san_obj: mv });
  }
  out.sort((a, b) => b.score - a.score);
  return { moves: out, cached, legalCount: legal.length };
}

const top3 = (moves) => moves.slice(0, 3).map((m) => `${m.san} (${m.text})`).join(", ");

// ---------- --fen mode ----------
async function fenMode(fen) {
  let chess;
  try { chess = new Chess(fen); } catch (e) { console.error("Invalid FEN: " + e.message); process.exit(1); }
  if (chess.isGameOver()) { console.error("Position is game over (mate/stalemate/draw): " + fen); process.exit(1); }
  const { moves } = await evaluateAll(fen);
  console.log(`FEN: ${fen}\nSide to move: ${chess.turn() === "w" ? "White" : "Black"}   depth ${opts.depth}   (scores from the side to move's view)\n`);
  moves.forEach((m, i) => {
    const flags = [m.san_obj.captured ? "capture" : "", /#/.test(m.san) ? "MATE" : /\+/.test(m.san) ? "check" : ""].filter(Boolean).join(",");
    console.log(`${String(i + 1).padStart(3)}. ${m.san.padEnd(8)} ${m.text.padStart(9)}   ${flags}`);
  });
  const mates = moves.filter((m) => /#/.test(m.san)).map((m) => m.san);
  console.log(`\nMate-in-1 moves: ${mates.length ? mates.join(", ") : "none"}`);
  const best = moves[0];
  const near = moves.filter((m, i) => i > 0 && best.mate === 0 && m.mate === 0 && best.score - m.score < AMBIGUITY_CP).map((m) => m.san);
  if (near.length) console.log(`Within ${AMBIGUITY_CP}cp of best (${best.san}): ${near.join(", ")}  -> ambiguous as a puzzle unless listed in solutions`);
  else console.log(`Clear best move: ${best.san} (${best.text})`);
}

// ---------- puzzle checks ----------
function flipTurn(fen) {
  const p = fen.split(" ");
  p[1] = p[1] === "w" ? "b" : "w";
  p[3] = "-";
  return p.join(" ");
}

function staticChecks(puzzle, lesson, unit, ids) {
  const errs = [];
  const warns = [];
  for (const f of ["id", "fen", "hint", "explain"]) if (typeof puzzle[f] !== "string" || !puzzle[f].trim()) errs.push(`missing field: ${f}`);
  if (!Array.isArray(puzzle.solutions) || puzzle.solutions.length === 0) errs.push("missing/empty solutions[]");
  if (puzzle.id) {
    if (ids.has(puzzle.id)) errs.push(`duplicate puzzle id ${puzzle.id}`);
    ids.add(puzzle.id);
    if (!puzzle.id.startsWith(lesson.id + "-")) warns.push(`id should start with "${lesson.id}-"`);
  }
  if (errs.length || typeof puzzle.fen !== "string") return { errs, warns };

  let chess;
  try { chess = new Chess(puzzle.fen); } catch (e) { errs.push(`FEN does not load: ${String(e.message).split("\n")[0]}`); return { errs, warns }; }
  const board = chess.board().flat().filter(Boolean);
  const kings = (c) => board.filter((p) => p.type === "k" && p.color === c).length;
  if (kings("w") !== 1 || kings("b") !== 1) errs.push("need exactly one king per side");
  try {
    if (new Chess(flipTurn(puzzle.fen)).isCheck()) errs.push("side NOT to move is in check (illegal position)");
  } catch (e) { errs.push(`flipped-turn FEN invalid (is the side not to move in check?): ${String(e.message).split("\n")[0]}`); }
  if (chess.isGameOver()) errs.push("position is already game over (mate/stalemate/draw)");

  // Castling-rights sanity: chess.js silently accepts impossible rights.
  const rights = puzzle.fen.split(" ")[2] || "-";
  const sq = (s) => chess.get(s);
  const need = { K: ["e1", "K", "w", "h1"], Q: ["e1", "K", "w", "a1"], k: ["e8", "k", "b", "h8"], q: ["e8", "k", "b", "a8"] };
  for (const r of rights) {
    const n = need[r]; if (!n) continue;
    const k = sq(n[0]), rk = sq(n[3]);
    if (!k || k.type !== "k" || k.color !== n[2] || !rk || rk.type !== "r" || rk.color !== n[2]) errs.push(`castling right '${r}' in FEN but king/rook not on their home squares (use '-')`);
  }

  const legal = chess.moves({ verbose: true });
  const bySan = new Map(legal.map((m) => [m.san, m]));
  const strip = (s) => s.replace(/[+#]/g, "");
  const resolve = (san) => bySan.get(san) || legal.find((m) => strip(m.san) === strip(san) && (m.san.includes("+") || m.san.includes("#")) && !/[+#]/.test(san));
  puzzle.solutions.forEach((s) => {
    const m = bySan.get(s);
    if (!m) {
      const loose = resolve(s);
      errs.push(loose ? `solution "${s}" must be written exactly as "${loose.san}" (SAN with check/mate symbol)` : `illegal SAN in solutions: ${s}`);
      return;
    }
    if (m.flags.includes("k") || m.flags.includes("q")) errs.push(`solution "${s}" is castling (avoid)`);
    if (m.flags.includes("e")) errs.push(`solution "${s}" is en passant (avoid)`);
    if (m.promotion && m.promotion !== "q") errs.push(`solution "${s}" is an underpromotion (avoid)`);
  });
  if (new Set(puzzle.solutions).size !== puzzle.solutions.length) warns.push("duplicate entries in solutions");
  for (const w of Object.keys(puzzle.wrong || {})) {
    if (!bySan.has(w)) {
      const loose = resolve(w);
      errs.push(loose ? `wrong key "${w}" must be written exactly as "${loose.san}"` : `illegal SAN in wrong: ${w}`);
    } else if (puzzle.solutions.includes(w)) errs.push(`wrong key "${w}" is also in solutions`);
  }
  return { errs, warns, chess, legal };
}

async function checkPuzzle(puzzle, lesson, unit, ids) {
  const { errs, warns, legal } = staticChecks(puzzle, lesson, unit, ids);
  const res = { id: puzzle.id || "(no id)", errs, warns, moves: [], best: null, cached: false, ms: 0 };
  if (errs.some((e) => /^(missing|FEN|need exactly|position is already|duplicate puzzle|flipped|side NOT to move)/.test(e)) || !legal) return res;

  const isMateLesson = unit.id === "u3";
  const mating = legal.filter((m) => m.san.endsWith("#")).map((m) => m.san);

  // Rules 6 / 7 (no engine needed)
  if (isMateLesson) {
    for (const s of puzzle.solutions) if (legal.some((m) => m.san === s) && !s.endsWith("#")) errs.push(`solution ${s} does not deliver checkmate (mate lesson)`);
    const missing = mating.filter((m) => !puzzle.solutions.includes(m));
    if (missing.length) errs.push(`mating move(s) not listed in solutions: ${missing.join(", ")}`);
  } else if (mating.length) {
    errs.push(`${mating.join(", ")} delivers mate in 1 (not a mate lesson: kid would be told the mate is wrong)`);
  }

  const t0 = Date.now();
  const ev = await evaluateAll(puzzle.fen);
  res.ms = Date.now() - t0; res.cached = ev.cached; res.moves = ev.moves;
  if (ev.moves.length !== ev.legalCount) warns.push(`engine returned ${ev.moves.length}/${ev.legalCount} moves`);
  const best = ev.moves[0];
  res.best = best;
  const sols = ev.moves.filter((m) => puzzle.solutions.includes(m.san));
  if (!sols.length) { errs.push("no solution found in engine output"); return res; }
  const bestSol = sols[0];

  if (!puzzle.solutions.includes(best.san)) {
    if (best.mate && !bestSol.mate) errs.push(`engine prefers ${best.san} (${best.text}) over solution ${bestSol.san} (${bestSol.text})`);
    else errs.push(`engine prefers ${best.san} (${best.text}) over solution ${bestSol.san} (${bestSol.text})`);
  }
  const ambiguous = [];
  for (const m of ev.moves) {
    if (puzzle.solutions.includes(m.san)) continue;
    if (bestSol.mate > 0) {
      if (m.mate > 0 && m.mate <= bestSol.mate) ambiguous.push(`ambiguous: ${m.san} (${m.text}) also mates as fast as solution ${bestSol.san} (${bestSol.text})`);
    } else if (m.mate > 0) {
      // already reported as "engine prefers"
    } else if (bestSol.score - m.score < AMBIGUITY_CP) {
      ambiguous.push(`ambiguous: ${m.san} (${m.text}) within ${AMBIGUITY_CP}cp of solution ${bestSol.san} (${bestSol.text})`);
    }
  }
  errs.push(...ambiguous.slice(0, 4));
  if (ambiguous.length > 4) errs.push(`...and ${ambiguous.length - 4} more ambiguous moves: ${ambiguous.slice(4).map((a) => a.split(" ")[1]).join(", ")}`);
  if (!isMateLesson && bestSol.kind === "cp" && bestSol.val < 100) warns.push(`solution eval is only ${bestSol.text} - is the point of the puzzle clear?`);
  const worstSol = sols[sols.length - 1];
  if (sols.length > 1 && bestSol.score - worstSol.score >= AMBIGUITY_CP) warns.push(`listed solution ${worstSol.san} (${worstSol.text}) is much worse than ${bestSol.san} (${bestSol.text}); remove it?`);
  return res;
}

// ---------- main ----------
async function main() {
  if (opts.fen) { await fenMode(opts.fen); return; }

  const curriculum = (await import(pathToFileURL(path.join(root, "data", "curriculum.js")).href)).default;
  let units = curriculum;
  if (opts.filter) {
    const f = opts.filter;
    units = units.filter((u) => u.id === f || f.startsWith(u.id + "-"));
    if (!units.length) { console.error(`No unit matches "${f}"`); process.exit(2); }
  }

  console.log(`Chess Quest puzzle verifier - engine: stockfish ${engineKind}, depth ${opts.depth}${opts.fast ? " (FAST mode: re-run without --fast before finishing)" : ""}\n`);
  const ids = new Set();
  let total = 0, failed = 0, puzzleFailed = 0, warnCount = 0;
  const failures = [];
  const t0 = Date.now();

  for (const unit of units) {
    console.log(`=== ${unit.id} ${unit.title} ===`);
    if (!unit.id || !unit.title || !unit.subtitle || !unit.color) { console.log("  FAIL unit metadata incomplete (id/title/subtitle/color)"); failed++; failures.push(`${unit.id}: unit metadata incomplete`); }
    for (const lesson of unit.lessons || []) {
      if (opts.filter && /^u\d+-/.test(opts.filter) && lesson.id !== opts.filter && !lesson.id.startsWith(opts.filter)) continue;
      if (lesson.review) { console.log(`  [${lesson.id}] ${lesson.title} (review - skipped)`); continue; }
      const puzzles = lesson.puzzles || [];
      const black = puzzles.filter((p) => typeof p.fen === "string" && p.fen.split(" ")[1] === "b").length;
      console.log(`  [${lesson.id}] ${lesson.title}: ${puzzles.length} puzzles, ${black} with Black to move`);
      if (puzzles.length === 0) console.log("    (no puzzles yet)");
      else if (puzzles.length !== 10) { console.log(`    WARN lesson has ${puzzles.length} puzzles (target 10)`); warnCount++; }
      for (const p of puzzles) {
        if (opts.puzzle && p.id !== opts.puzzle) continue;
        total++;
        let r;
        try { r = await checkPuzzle(p, lesson, unit, ids); }
        catch (e) { r = { id: p.id, errs: [`verifier error: ${e.message}`], warns: [], moves: [], ms: 0 }; }
        const ok = r.errs.length === 0;
        if (!ok) { failed++; puzzleFailed++; failures.push(`${r.id}: ${r.errs[0]}`); }
        warnCount += r.warns.length;
        const bestTxt = r.best ? `best ${r.best.san} (${r.best.text})` : "";
        console.log(`    ${ok ? "PASS" : "FAIL"}  ${String(r.id).padEnd(12)} ${bestTxt}  [${p.fen ? p.fen.split(" ")[1] : "?"} to move, ${r.cached ? "cached" : r.ms + "ms"}]`);
        for (const e of r.errs) console.log(`          x ${e}`);
        for (const w of r.warns) console.log(`          ! ${w}`);
        if (r.moves.length && (!ok || !opts.quiet)) console.log(`          top3: ${top3(r.moves)}`);
      }
    }
    console.log("");
  }

  console.log(`Summary: ${total - puzzleFailed}/${total} puzzles passed, ${failures.length} failure(s), ${warnCount} warning(s), ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  if (failures.length) { console.log("\nFailures:"); failures.forEach((f) => console.log("  - " + f)); }
  process.exitCode = failures.length ? 1 : 0;
}

try { await main(); }
catch (e) { console.error(e); process.exitCode = 2; }
finally {
  if (engine) engine.quit();
  if (cacheDirty) { try { fs.mkdirSync(path.dirname(cacheFile), { recursive: true }); let merged = {}; try { merged = JSON.parse(fs.readFileSync(cacheFile, "utf8")); } catch {} const tmp = `${cacheFile}.${process.pid}.tmp`; fs.writeFileSync(tmp, JSON.stringify({ ...merged, ...cache })); fs.renameSync(tmp, cacheFile); } catch {} }
}
