// engine.js — Stockfish (lite, single-threaded WASM) behind a small promise API.
//
//   import { init, analyse, stop } from "./engine.js";
//   await init();                                         // optional: warms up the worker
//   const lines = await analyse(fen, { depth: 10, multipv: 3 });
//   // -> [{ uci:"e2e4", san:"e4", cp:23, pv:["e2e4","e7e5",...], depth:10 }, { ..., mate:2 }]
//   // Scores are from the point of view of the side to move in `fen`. Exactly one of cp / mate is set
//   // (mate > 0: side to move mates in that many moves; mate < 0: side to move gets mated).
//   stop();                                               // cancel the running + queued searches
//
// Requests are serialised: one search at a time, later requests wait in a queue.
// stop() resolves the running/queued requests with whatever was found so far ([] if nothing).
// A crashed / hung worker is replaced automatically; a request that cannot be answered rejects with an Error.
//
// The core (createEngine) talks UCI over an injected transport {send(line), onLine(cb), terminate()},
// so Node tools/tests can run the very same code against stockfish from node_modules.

import { Chess } from "./vendor/chess.js";

const STOCKFISH_URL = new URL("./vendor/stockfish/stockfish-19-lite-single.js", import.meta.url);

export function createEngine(makeTransport, opts = {}) {
  const hashMb = opts.hashMb ?? 16;
  const defaultTimeout = opts.timeoutMs ?? 20000;
  let transport = null;
  let ready = null;          // Promise resolved when "uciok"/"readyok" seen
  let job = null;            // running job
  const queue = [];
  let generation = 0;

  function spawn() {
    const gen = ++generation;
    const t = makeTransport();
    transport = t;
    let resolveReady, rejectReady;
    ready = new Promise((res, rej) => { resolveReady = res; rejectReady = rej; });
    ready.catch(() => {});
    let stage = "uci";
    t.onLine((line) => {
      if (gen !== generation) return;
      line = String(line).trim();
      if (stage === "uci" && line === "uciok") {
        stage = "ready";
        t.send(`setoption name Hash value ${hashMb}`);
        t.send("setoption name Threads value 1");
        t.send("ucinewgame");
        t.send("isready");
      } else if (stage === "ready" && line === "readyok") {
        stage = "done";
        resolveReady();
      } else if (stage === "done") onSearchLine(line);
    });
    t.onError?.((err) => {
      if (gen !== generation) return;
      rejectReady(err);
      crash(err instanceof Error ? err : new Error(String(err?.message || err || "engine error")));
    });
    t.send("uci");
    const to = setTimeout(() => { if (gen === generation && stage !== "done") { const e = new Error("engine init timeout"); rejectReady(e); crash(e); } }, opts.initTimeoutMs ?? 30000);
    ready.then(() => clearTimeout(to), () => clearTimeout(to));
    return ready;
  }

  function kill() {
    generation++;
    try { transport?.terminate(); } catch { /* ignore */ }
    transport = null;
    ready = null;
  }

  function crash(err) {
    const j = job;
    job = null;
    kill();
    if (j) finishJob(j, err);
    pump();
  }

  function parseInfo(line) {
    // info depth 10 seldepth 14 multipv 1 score cp 25 nodes ... pv e2e4 e7e5
    const t = line.split(/\s+/);
    const o = {};
    for (let i = 1; i < t.length; i++) {
      if (t[i] === "depth") o.depth = +t[++i];
      else if (t[i] === "multipv") o.multipv = +t[++i];
      else if (t[i] === "score") {
        const kind = t[++i];
        o[kind === "mate" ? "mate" : "cp"] = +t[++i];
        if (t[i + 1] === "lowerbound" || t[i + 1] === "upperbound") { o.bound = true; i++; }
      } else if (t[i] === "pv") { o.pv = t.slice(i + 1); break; }
    }
    return o.pv && (o.cp !== undefined || o.mate !== undefined) ? o : null;
  }

  function onSearchLine(line) {
    if (!job) return;
    if (line.startsWith("info ")) {
      const o = parseInfo(line);
      if (o && !o.bound) job.lines.set(o.multipv || 1, o);
    } else if (line.startsWith("bestmove")) {
      const j = job;
      job = null;
      finishJob(j, null);
      pump();
    }
  }

  function buildResult(j) {
    const chess = new Chess(j.fen);
    const out = [];
    for (const k of [...j.lines.keys()].sort((a, b) => a - b)) {
      const o = j.lines.get(k);
      const uci = o.pv[0];
      let san;
      try {
        san = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
        chess.undo();
      } catch { continue; }
      const r = { uci, san };
      if (o.mate !== undefined) r.mate = o.mate; else r.cp = o.cp;
      r.pv = o.pv;
      r.depth = o.depth;
      out.push(r);
    }
    return out;
  }

  function finishJob(j, err) {
    clearTimeout(j.timer);
    clearTimeout(j.killTimer);
    const res = buildResult(j);
    if (err && !res.length) j.reject(err); else j.resolve(res);
  }

  async function pump() {
    if (job || !queue.length) return;
    const j = queue.shift();
    job = j;
    j.lines = new Map();
    try {
      if (!transport) spawn();
      await ready;
    } catch (e) {
      if (job === j) { job = null; finishJob(j, e instanceof Error ? e : new Error(String(e))); pump(); }
      return;
    }
    if (job !== j) return;               // stopped/crashed while waiting
    j.timer = setTimeout(() => {
      if (job !== j) return;
      transport.send("stop");
      j.killTimer = setTimeout(() => { if (job === j) crash(new Error("engine timeout")); }, 1500);
    }, j.timeoutMs);
    transport.send("ucinewgame");
    transport.send(`setoption name MultiPV value ${j.multipv}`);
    transport.send(`position fen ${j.fen}`);
    transport.send(`go depth ${j.depth}`);
  }

  return {
    init() { if (!transport) spawn(); return ready.then(() => undefined); },
    analyse(fen, o = {}) {
      return new Promise((resolve, reject) => {
        let chess;
        try { chess = new Chess(fen); } catch (e) { reject(new Error("bad fen")); return; }
        if (chess.isGameOver() || chess.moves().length === 0) { resolve([]); return; }
        const legal = chess.moves().length;
        queue.push({
          fen, resolve, reject,
          depth: Math.max(1, Math.min(30, o.depth | 0 || 10)),
          multipv: Math.max(1, Math.min(legal, o.multipv | 0 || 1)),
          timeoutMs: o.timeoutMs ?? defaultTimeout,
        });
        pump();
      });
    },
    stop() {
      const pending = queue.splice(0);
      for (const q of pending) q.resolve([]);
      if (job) { try { transport.send("stop"); } catch { /* ignore */ } }
    },
    /** Kill the worker (it restarts lazily on the next request). */
    destroy() {
      this.stop();
      const j = job; job = null;
      if (j) finishJob(j, null);
      kill();
    },
  };
}

function workerTransport() {
  const w = new Worker(STOCKFISH_URL.href);
  return {
    send: (l) => w.postMessage(l),
    onLine: (cb) => { w.onmessage = (e) => cb(typeof e.data === "string" ? e.data : String(e.data)); },
    onError: (cb) => { w.onerror = (e) => { e.preventDefault?.(); cb(new Error(e.message || "worker error")); }; },
    terminate: () => w.terminate(),
  };
}

let shared = null;
const get = () => (shared ||= createEngine(workerTransport));

export const init = () => get().init();
export const analyse = (fen, o) => get().analyse(fen, o);
export const stop = () => get().stop();
export const destroy = () => get().destroy();
export default { init, analyse, stop, destroy };
