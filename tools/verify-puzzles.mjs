#!/usr/bin/env node
// Chess Quest puzzle verifier (engine-backed). See SPEC.md "Puzzle verifier" and CONTENT_GUIDE.md.
//
//   npm run verify                     all units
//   npm run verify -- u2               one unit (or a lesson: u2-l1)
//   npm run verify -- --puzzle u2-l1-03
//   npm run verify -- --fast           depth 10 (quick iteration; run full before finishing!)
//   npm run verify -- --fen "<fen>"    rank every legal move of an arbitrary position
//   npm run verify -- --line "<fen>" "<san1>" ["<reply>" ["<san3>"]]   engine ranking at each step of a 2-move line
//   2-move puzzles use `moves: [player, reply, player]` instead of `solutions` (see CONTENT_GUIDE.md)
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
const opts = { depth: 14, fast: false, lite: false, cache: true, quiet: false, fen: null, line: null, dir: null, puzzle: null, filter: null };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--fast") opts.fast = true;
  else if (a === "--lite") opts.lite = true;
  else if (a === "--no-cache") opts.cache = false;
  else if (a === "--quiet") opts.quiet = true;
  else if (a === "--depth") opts.depth = Number(argv[++i]);
  else if (a === "--dir") opts.dir = path.resolve(argv[++i]);   // load u1..u6 from another folder (scratch tests)
  else if (a === "--fen") opts.fen = argv[++i];
  else if (a === "--line") { opts.line = []; while (argv[i + 1] && !argv[i + 1].startsWith("--") && opts.line.length < 4) opts.line.push(argv[++i]); }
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

// ---------- --line mode ----------
async function lineMode([fen, san1, san2, san3]) {
  let chess;
  try { chess = new Chess(fen); } catch (e) { console.error("Invalid FEN: " + e.message); process.exit(1); }
  if (chess.isGameOver()) { console.error("Position is game over: " + fen); process.exit(1); }
  const show = async (f, label, played) => {
    const ev = await evaluateAll(f);
    console.log(`${label}  (${new Chess(f).turn() === "w" ? "White" : "Black"} to move)  FEN ${f}`);
    ev.moves.slice(0, 6).forEach((m, i) => console.log(`   ${i + 1}. ${m.san.padEnd(8)} ${m.text.padStart(9)}${m.san === played ? "   <-- played" : ""}`));
    const mates = ev.moves.filter((m) => /#/.test(m.san)).map((m) => m.san);
    console.log(`   mate-in-1: ${mates.length ? mates.join(", ") : "none"}`);
    const b = ev.moves[0], idx = ev.moves.findIndex((m) => m.san === played);
    if (played && idx >= 0) {
      const next = ev.moves.find((m, j) => j !== idx);
      const mine = ev.moves[idx];
      console.log(`   played ${played}: rank ${idx + 1}, ${mine.text}; lead over best alternative: ${idx === 0 && next ? (mine.mate > 0 ? (next.mate > 0 ? `next also mates (${next.text})` : "mate vs no mate") : `${mine.score - next.score}cp`) : "n/a"}`);
    } else if (played) console.log(`   ${played} is ILLEGAL here`);
    console.log("");
    return ev;
  };
  await show(fen, "STEP 1", san1);
  if (!san1) return;
  try { chess.move(san1); } catch { return; }
  if (chess.isGameOver()) { console.log("(game over after step 1)"); return; }
  await show(chess.fen(), "OPPONENT REPLY", san2);
  if (!san2) return;
  try { chess.move(san2); } catch { return; }
  if (chess.isGameOver()) { console.log("(game over after reply)"); return; }
  await show(chess.fen(), "STEP 2", san3);
}

// ---------- puzzle checks ----------
function flipTurn(fen) {
  const p = fen.split(" ");
  p[1] = p[1] === "w" ? "b" : "w";
  p[3] = "-";
  return p.join(" ");
}

const strip = (s) => s.replace(/[+#]/g, "");
function findSan(chess, san) {
  const legal = chess.moves({ verbose: true });
  const m = legal.find((x) => x.san === san);
  if (m) return { move: m };
  const loose = legal.find((x) => strip(x.san) === strip(san) && /[+#]/.test(x.san) && !/[+#]/.test(san));
  return { loose };
}
function badSpecial(m, label, errs) {
  if (m.flags.includes("k") || m.flags.includes("q")) errs.push(`${label} "${m.san}" is castling (avoid)`);
  if (m.flags.includes("e")) errs.push(`${label} "${m.san}" is en passant (avoid)`);
  if (m.promotion && m.promotion !== "q") errs.push(`${label} "${m.san}" is an underpromotion (avoid)`);
}
// Static (no engine) checks for a 2-move puzzle: legal sequence, wrong keys legal at step 1 or 2.
function staticTwoMove(puzzle, chess, legal, errs, warns) {
  const c = new Chess(puzzle.fen);
  const fens = [puzzle.fen];
  const seq = [];
  for (let i = 0; i < 3; i++) {
    const r = findSan(c, puzzle.moves[i]);
    if (!r.move) { errs.push(r.loose ? `moves[${i}] "${puzzle.moves[i]}" must be written exactly as "${r.loose.san}"` : `moves[${i}] "${puzzle.moves[i]}" is illegal at that point in the sequence`); return { errs, warns, chess, legal }; }
    if (i !== 1) badSpecial(r.move, `moves[${i}]`, errs);
    seq.push(r.move);
    c.move(r.move.san);
    fens.push(c.fen());
    if (i < 2 && c.isGameOver()) { errs.push(`game is already over after moves[${i}]`); return { errs, warns, chess, legal }; }
  }
  const legal1 = legal, legal2 = new Chess(fens[2]).moves({ verbose: true });
  const where = new Map();
  for (const w of Object.keys(puzzle.wrong || {})) {
    const at1 = legal1.find((m) => m.san === w), at2 = legal2.find((m) => m.san === w);
    if (!at1 && !at2) {
      const l1 = legal1.find((m) => strip(m.san) === strip(w)), l2 = legal2.find((m) => strip(m.san) === strip(w));
      errs.push(l1 || l2 ? `wrong key "${w}" must be written exactly as "${(l1 || l2).san}"` : `wrong key "${w}" is illegal at step 1 and at step 2`);
    } else {
      // A key equal to the step-2 answer is fine if it is legal at step 1: the app checks the answer before
      // looking up wrong texts, so it only ever shows at step 1 (e.g. "you grabbed it too early").
      if (w === puzzle.moves[0] || (w === puzzle.moves[2] && !at1)) errs.push(`wrong key "${w}" is the correct move`);
      where.set(w, w === puzzle.moves[2] ? "step 1 only (it is the step-2 answer)" : at1 && at2 ? "step 1 and 2" : at1 ? "step 1" : "step 2");
    }
  }
  return { errs, warns, chess, legal, fens, seq, wrongWhere: where };
}

function staticChecks(puzzle, lesson, unit, ids) {
  const errs = [];
  const warns = [];
  for (const f of ["id", "fen", "hint", "explain"]) if (typeof puzzle[f] !== "string" || !puzzle[f].trim()) errs.push(`missing field: ${f}`);
  const hasSol = puzzle.solutions !== undefined, hasMoves = puzzle.moves !== undefined;
  if (hasSol && hasMoves) errs.push("puzzle has both solutions and moves (use exactly one)");
  else if (!hasSol && !hasMoves) errs.push("missing solutions[] (1-move) or moves[] (2-move)");
  else if (hasSol && (!Array.isArray(puzzle.solutions) || puzzle.solutions.length === 0)) errs.push("missing/empty solutions[]");
  else if (hasMoves && (!Array.isArray(puzzle.moves) || puzzle.moves.length !== 3 || puzzle.moves.some((m) => typeof m !== "string"))) errs.push("moves must be an array of exactly 3 SAN strings [player, reply, player]");
  const twoMove = hasMoves && !hasSol;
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
  if (twoMove) return staticTwoMove(puzzle, chess, legal, errs, warns);
  const strip = (s) => s.replace(/[+#]/g, "");
  const resolve = (san) => bySan.get(san) || legal.find((m) => strip(m.san) === strip(san) && (m.san.includes("+") || m.san.includes("#")) && !/[+#]/.test(san));
  (puzzle.solutions || []).forEach((s) => {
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

const MATE_LESSONS = new Set(["u3", "u5-l3", "u6-l3"]);
async function checkTwoMove(puzzle, lesson, unit, st, res) {
  const { errs, warns, fens, seq } = st;
  if (!fens) return res;
  const mateLesson = unit.id === "u3" || lesson.id === "u5-l3" || lesson.id === "u6-l3";
  // For u6-l3, only enforce mate when the puzzle's final move is mate (stalemate-avoidance puzzles may be non-mate wins).
  const finalMates = seq[2].san.endsWith("#");
  const needMate = mateLesson && (lesson.id !== "u6-l3" || finalMates);
  const t0 = Date.now();
  const steps = [];
  // step 1
  const e1 = await evaluateAll(fens[0]);
  const e2 = await evaluateAll(fens[1]);
  const e3 = await evaluateAll(fens[2]);
  res.ms = Date.now() - t0; res.cached = e1.cached && e2.cached && e3.cached;
  res.steps = [e1.moves, e2.moves, e3.moves];
  res.moves = e1.moves; res.best = e1.moves[0];
  const strictStep = (ev, san, label, mustMate) => {
    const best = ev.moves[0];
    const mine = ev.moves.find((m) => m.san === san);
    if (!mine) { errs.push(`${label}: engine output is missing ${san}`); return; }
    if (best.san !== san && !(best.score === mine.score)) errs.push(`${label}: engine prefers ${best.san} (${best.text}) over ${san} (${mine.text})`);
    const bad = [];
    for (const m of ev.moves) {
      if (m.san === san) continue;
      if (mine.mate > 0) { if (m.mate > 0 && m.mate <= mine.mate) bad.push(`${m.san} (${m.text}) also mates as fast`); }
      else if (m.mate > 0) { /* reported as engine prefers */ }
      else if (mine.score - m.score < AMBIGUITY_CP) bad.push(`${m.san} (${m.text}) within ${AMBIGUITY_CP}cp of ${san} (${mine.text})`);
    }
    bad.slice(0, 4).forEach((b) => errs.push(`${label} ambiguous: ${b}`));
    if (bad.length > 4) errs.push(`${label}: ...and ${bad.length - 4} more ambiguous moves`);
    return mine;
  };
  strictStep(e1, seq[0].san, "step 1 (moves[0])");
  const m3 = strictStep(e3, seq[2].san, "step 2 (moves[2])");
  // mate lesson rules
  if (needMate) {
    if (!finalMates) errs.push(`final move ${seq[2].san} does not deliver checkmate (mate lesson)`);
    const mating2 = new Chess(fens[2]).moves({ verbose: true }).filter((m) => m.san.endsWith("#")).map((m) => m.san);
    const missing = mating2.filter((m) => m !== seq[2].san);
    if (missing.length) warns.push(`other mating final move(s) ${missing.join(", ")} exist; the app accepts any mate in mate lessons`);
  } else {
    for (const [fen, label] of [[fens[0], "step 1"], [fens[2], "step 2"]]) {
      const mt = new Chess(fen).moves({ verbose: true }).filter((m) => m.san.endsWith("#")).map((m) => m.san);
      const intended = label === "step 2" && finalMates ? [seq[2].san] : [];
      const extra = mt.filter((m) => !intended.includes(m));
      if (extra.length) errs.push(`${label}: ${extra.join(", ")} delivers mate in 1 (not a mate lesson: kid would be told it is wrong)`);
    }
  }
  // opponent reply
  const r1 = e2.moves[0];
  const rmine = e2.moves.find((m) => m.san === seq[1].san);
  if (!rmine) errs.push(`opponent reply: engine output is missing ${seq[1].san}`);
  else {
    if (r1.san !== rmine.san && r1.score !== rmine.score) errs.push(`opponent reply: engine's best reply is ${r1.san} (${r1.text}), not ${rmine.san} (${rmine.text})`);
    const alts = e2.moves.filter((m) => m.san !== rmine.san && r1.score - m.score < 50);
    const notes = [];
    for (const a of alts) {
      const f = new Chess(fens[1]); f.move(a.san);
      if (f.isGameOver()) { notes.push(`${a.san} (${a.text}): game ends`); errs.push(`opponent alternative ${a.san} (${a.text}) is within 50cp but ends the game; plan not forced`); continue; }
      const ea = await evaluateAll(f.fen());
      const b = ea.moves[0], s2 = ea.moves[1];
      const clear = b && (!s2 || b.score - s2.score >= AMBIGUITY_CP || (b.mate > 0 && !(s2.mate > 0 && s2.mate <= b.mate)));
      const wins = b && (b.mate > 0 || b.val >= 150);
      if (clear && wins) notes.push(`${a.san} (${a.text}): still wins clearly with ${b.san} (${b.text})`);
      else errs.push(`opponent alternative ${a.san} (${a.text}) is within 50cp of ${seq[1].san} and then there is no clearly winning move (best ${b ? b.san + " " + b.text : "?"}${s2 ? ", next " + s2.san + " " + s2.text : ""})`);
    }
    res.replyNotes = notes;
  }
  if (!needMate && m3 && m3.kind === "cp" && m3.val < 100) warns.push(`final eval is only ${m3.text} - is the point of the puzzle clear?`);
  if (st.wrongWhere && st.wrongWhere.size) res.wrongNotes = [...st.wrongWhere].map(([k, v]) => `${k}: ${v}`).join(", ");
  return res;
}

async function checkPuzzle(puzzle, lesson, unit, ids) {
  const arguments_st = staticChecks(puzzle, lesson, unit, ids);
  const { errs, warns, legal } = arguments_st;
  const res = { id: puzzle.id || "(no id)", errs, warns, moves: [], best: null, cached: false, ms: 0 };
  if (Array.isArray(puzzle.moves) && puzzle.solutions === undefined && !errs.some((e) => /^(missing|FEN|need exactly|position is already|duplicate puzzle|flipped|side NOT to move|moves must|moves\[|game is already)/.test(e))) return await checkTwoMove(puzzle, lesson, unit, arguments_st, res);
  if (errs.some((e) => /^(missing|FEN|need exactly|position is already|duplicate puzzle|flipped|side NOT to move)/.test(e)) || !legal) return res;

  if (!Array.isArray(puzzle.solutions)) return res;
  const isMateLesson = unit.id === "u3" || lesson.id === "u5-l3" || (lesson.id === "u6-l3" && puzzle.solutions.some((x) => x.endsWith("#")));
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

  if (opts.line) { await lineMode(opts.line); return; }
  // Load unit files one by one so a missing/broken unit file does not stop the others.
  let units = [];
  const loadErrors = [];
  for (let n = 1; n <= 6; n++) {
    const file = path.join(opts.dir || path.join(root, "data", "units"), `u${n}.js`);
    if (!fs.existsSync(file)) { loadErrors.push(`u${n}: u${n}.js not found (skipped)`); continue; }
    try { units.push((await import(pathToFileURL(file).href)).default); }
    catch (e) { loadErrors.push(`u${n}: failed to load (${String(e.message).split("\n")[0]})`); }
  }
  for (const m of loadErrors) console.log("WARN " + m);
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
        if (r.steps && (!ok || !opts.quiet)) {
          const lab = ["step 1", "reply ", "step 2"];
          r.steps.forEach((mv, i) => console.log(`          ${lab[i]} top3: ${top3(mv)}`));
        } else if (r.moves.length && (!ok || !opts.quiet)) console.log(`          top3: ${top3(r.moves)}`);
        if (r.replyNotes && r.replyNotes.length) for (const n of r.replyNotes) console.log(`          i other reply ${n}`);
        if (r.wrongNotes) console.log(`          i wrong keys apply to: ${r.wrongNotes}`);
      }
    }
    console.log("");
  }

  failed += 0;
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
