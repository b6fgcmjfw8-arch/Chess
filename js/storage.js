// storage.js — progress, streak and settings, saved on this device only (localStorage).
// Falls back to an in-memory object if localStorage is blocked (e.g. private mode).

const KEY = "chessquest.v1";

const fresh = () => ({
  lessons: {},            // lessonId -> { stars: 1..3, plays: n }
  streak: { count: 0, last: null },   // last = "YYYY-MM-DD" of last day with a completed lesson
  muted: false,
  teachSeen: {},          // lessonId -> true
  flags: {},              // one-time notes already shown: welcomed, blackIntro, hintNote -> true
  boss: {},               // v2: boss level ("1".."6") -> { wins, losses, draws }
  games: {},              // v2: boss level -> saved game in progress { fen, moves: [uci], color, level, ... }
});

let state = null;

const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Merge parsed JSON into a fresh state, validating every field; anything malformed falls back to its default. */
function sanitize(raw) {
  const out = fresh();
  if (!isObj(raw)) return out;
  if (isObj(raw.lessons)) {
    for (const [id, v] of Object.entries(raw.lessons)) {
      if (!isObj(v) || id === "__proto__") continue;
      const stars = Math.round(Number(v.stars));
      const plays = Math.round(Number(v.plays));
      out.lessons[id] = {
        stars: stars >= 1 && stars <= 3 ? stars : 1,
        plays: Number.isFinite(plays) && plays >= 1 ? plays : 1,
      };
    }
  }
  if (isObj(raw.streak)) {
    const count = Math.round(Number(raw.streak.count));
    const last = raw.streak.last;
    if (typeof last === "string" && DAY_RE.test(last) && Number.isFinite(count) && count >= 0) {
      out.streak = { count, last };
    }
  }
  out.muted = raw.muted === true;
  if (isObj(raw.teachSeen)) {
    for (const [id, v] of Object.entries(raw.teachSeen)) if (v === true && id !== "__proto__") out.teachSeen[id] = true;
  }
  if (isObj(raw.flags)) {
    for (const [id, v] of Object.entries(raw.flags)) if (v === true && id !== "__proto__") out.flags[id] = true;
  }
  if (isObj(raw.boss)) {
    for (const [lv, v] of Object.entries(raw.boss)) {
      if (!isObj(v) || !/^[1-9]$/.test(lv)) continue;
      const n = (x) => { const k = Math.round(Number(x)); return Number.isFinite(k) && k > 0 ? Math.min(k, 9999) : 0; };
      out.boss[lv] = { wins: n(v.wins), losses: n(v.losses), draws: n(v.draws) };
    }
  }
  if (isObj(raw.games)) {
    for (const [lv, g] of Object.entries(raw.games)) {
      const ok = sanitizeGame(g, lv);
      if (ok) out.games[lv] = ok;
    }
  }
  return out;
}

const UCI_RE = /^[a-h][1-8][a-h][1-8][qrbn]?$/;
/** A saved boss game must look sane (the game screen re-validates it by replaying the moves). */
function sanitizeGame(g, lv) {
  if (!isObj(g) || !/^[1-9]$/.test(lv)) return null;
  if (g.color !== "w" && g.color !== "b") return null;
  if (typeof g.fen !== "string" || g.fen.length > 100) return null;
  if (!Array.isArray(g.moves) || g.moves.length > 800 || !g.moves.every((m) => typeof m === "string" && UCI_RE.test(m))) return null;
  const t = Math.round(Number(g.savedAt));
  return { level: Number(lv), color: g.color, fen: g.fen, moves: g.moves.slice(), savedAt: Number.isFinite(t) && t > 0 ? t : 0 };
}

function load() {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? sanitize(JSON.parse(raw)) : fresh();
  } catch {
    state = fresh();
  }
  return state;
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

/** Local calendar day as "YYYY-MM-DD". */
export function dayString(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Whole calendar days between two "YYYY-MM-DD" strings (b - a). Uses noon to dodge DST. */
function daysBetween(a, b) {
  const t = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12).getTime(); };
  return Math.round((t(b) - t(a)) / 86400000);
}

export function getLessonResult(id) {
  return load().lessons[id] || null;
}

export function isCompleted(id) {
  return !!load().lessons[id];
}

/** Streak to display: 0 if more than one day has been missed. */
export function getStreak() {
  const s = load().streak;
  if (!s.last) return 0;
  return daysBetween(s.last, dayString()) <= 1 ? s.count : 0;
}

/** True if a lesson has already been completed today (flame is "lit"). */
export function streakDoneToday() {
  return load().streak.last === dayString();
}

/**
 * Record a finished lesson. Keeps the best star count and updates the streak.
 * Returns { best, streak, streakIncreased }.
 */
export function recordLesson(id, stars) {
  const st = load();
  const prev = st.lessons[id];
  const best = Math.max(stars, prev ? prev.stars : 0);
  st.lessons[id] = { stars: best, plays: (prev ? prev.plays : 0) + 1 };

  const today = dayString();
  let streakIncreased = false;
  if (st.streak.last !== today) {
    const gap = st.streak.last ? daysBetween(st.streak.last, today) : Infinity;
    st.streak.count = gap === 1 ? st.streak.count + 1 : 1;
    st.streak.last = today;
    streakIncreased = true;
  }
  save();
  return { best, streak: st.streak.count, streakIncreased };
}

export const isMuted = () => !!load().muted;
export function setMuted(m) { load().muted = !!m; save(); }

export const teachSeen = (id) => !!load().teachSeen[id];
export function markTeachSeen(id) { load().teachSeen[id] = true; save(); }

/** One-time "have we shown this note yet?" flags (welcome bubble, Black-to-move callout, hint note). */
export const getFlag = (name) => !!load().flags[name];
export function setFlag(name) { load().flags[name] = true; save(); }

/** True on the very first launch: nothing completed and the welcome was never dismissed. */
export const isFirstRun = () => !getFlag("welcomed") && Object.keys(load().lessons).length === 0;

// ---- v2: boss games ------------------------------------------------------------------------------

export const getBoss = (level) => load().boss[String(level)] || { wins: 0, losses: 0, draws: 0 };
export const bossBeaten = (level) => getBoss(level).wins > 0;
/** result: "win" | "loss" | "draw" */
export function recordBoss(level, result) {
  const st = load();
  const rec = { ...getBoss(level) };
  if (result === "win") rec.wins++; else if (result === "loss") rec.losses++; else rec.draws++;
  st.boss[String(level)] = rec;
  save();
  return rec;
}
export const getGame = (level) => load().games[String(level)] || null;
export function saveGame(level, g) {
  const ok = sanitizeGame({ ...g, savedAt: Date.now() }, String(level));
  if (ok) { load().games[String(level)] = ok; save(); }
}
export function clearGame(level) { delete load().games[String(level)]; save(); }

// ---- v2 beta switch: ?beta=1 turns units 5-6 + boss games on (kept in localStorage), ?beta=0 clears it ---
const BETA_KEY = "cq-beta";
let betaMem = false;      // used only if localStorage is blocked
/** Read ?beta=… from the URL and persist it. Call once at boot. */
export function applyBetaParam() {
  const v = new URLSearchParams(location.search).get("beta");
  if (v === null) return;
  try {
    if (v === "1") localStorage.setItem(BETA_KEY, "1");
    else if (v === "0") localStorage.removeItem(BETA_KEY);
  } catch { betaMem = v === "1"; }
}
export function isBeta() {
  try { return localStorage.getItem(BETA_KEY) === "1"; } catch { return betaMem; }
}

export function resetProgress() {
  const muted = load().muted;
  state = { ...fresh(), muted };
  save();
}

/** ?unlockall=1 dev switch. */
export const unlockAll = () => new URLSearchParams(location.search).get("unlockall") === "1";
