// storage.js — progress, streak and settings, saved on this device only (localStorage).
// Falls back to an in-memory object if localStorage is blocked (e.g. private mode).

const KEY = "chessquest.v1";

const fresh = () => ({
  lessons: {},            // lessonId -> { stars: 1..3, plays: n }
  streak: { count: 0, last: null },   // last = "YYYY-MM-DD" of last day with a completed lesson
  muted: false,
  teachSeen: {},          // lessonId -> true
});

let state = null;

function load() {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? { ...fresh(), ...JSON.parse(raw) } : fresh();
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

export function resetProgress() {
  const muted = load().muted;
  state = { ...fresh(), muted };
  save();
}

/** ?unlockall=1 dev switch. */
export const unlockAll = () => new URLSearchParams(location.search).get("unlockall") === "1";
