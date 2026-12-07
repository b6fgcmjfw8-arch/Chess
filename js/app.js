// app.js — entry point: the home map, settings, and routing between screens.

import * as store from "./storage.js";
import { play, unlock, isMuted, setMuted } from "./sound.js";
import { startLesson, puzzlePool } from "./lesson.js";
import { h, mascotImg, starsRow, toast, confirmDialog } from "./ui.js";

const app = document.getElementById("app");
let curriculum = [];
let gameMod = null;            // js/game.js — only loaded in beta (?beta=1); null = no boss nodes at all

// Snaking path: horizontal offset (in % of map width) for the n-th node of a unit — it crosses the centre.
const WIGGLE = [0, -22, 0, 22];
const ROW_H = 205;      // vertical distance between nodes (leaves room for the title + earned stars)

// Node icons by lesson id (a lesson can override with `icon: "wQ"` or `icon: "trophy"` in its data).
// A value is a piece code ("wQ"), "trophy", or any emoji. Chosen so no two lessons in a unit look alike.
const DEFAULT_ICONS = {
  "u1-l1": "wP", "u1-l2": "wR", "u1-l3": "⚖️",
  "u2-l1": "🏃", "u2-l2": "🛡️", "u2-l3": "👑",
  "u3-l1": "wQ", "u3-l2": "wR", "u3-l3": "wK",
  "u4-l1": "wN", "u4-l2": "📌", "u4-l3": "🍢",
  "u5-l1": "🔦", "u5-l2": "🔨", "u5-l3": "🎯",
  "u6-l1": "🕸️", "u6-l2": "🚀", "u6-l3": "🏁",
};
// Unit banner pieces (a unit can override with `icon: "wQ"`): pawn, rook, king (checkmate), knight (forks).
const UNIT_ICONS = { u1: "wP", u2: "wR", u3: "wK", u4: "wN", u5: "wB", u6: "wQ" };
const FALLBACK_ICONS = ["wP", "wN", "wR"];
function lessonIcon(lesson, i) {
  if (lesson.icon) return lesson.icon;
  if (lesson.review) return "trophy";
  return DEFAULT_ICONS[lesson.id] || FALLBACK_ICONS[i % FALLBACK_ICONS.length];
}

// ------------------------------------------------------------------ boot

async function boot() {
  setupGlobalGuards();
  registerServiceWorker();
  try {
    // Level 2 (units 5-6 + boss games) is live for everyone. The old ?beta switch is kept harmless.
    store.applyBetaParam?.();
    const beta = true;
    curriculum = (await import("../data/curriculum.js")).default.filter((u) => beta || !/^u[56]$/.test(u.id));
    if (beta) gameMod = await import("./game.js").catch((e) => { console.error("boss games unavailable", e); return null; });
  } catch (err) {
    console.error(err);
    app.append(h("div", { class: "screen fatal" }, mascotImg("oops"), h("h2", {}, "Oops! Can't load the lessons."), h("p", {}, "Check your connection and reload.")));
    return;
  }
  showMap();
}

/** Stop iOS pinch / double-tap zoom and the rubber-band page scroll while playing. */
function setupGlobalGuards() {
  ["gesturestart", "gesturechange", "gestureend"].forEach((t) => document.addEventListener(t, (e) => e.preventDefault()));
  // Double-tap zoom is prevented by `touch-action: manipulation` on html/body (css/style.css), which
  // iOS Safari honours (it ignores user-scalable=no), so no touchend preventDefault hack is needed.
  // Audio must be unlocked by a user gesture on iOS.
  const once = () => { unlock(); };
  window.addEventListener("pointerdown", once, { passive: true });
  window.addEventListener("touchend", once, { passive: true });
}

/**
 * Service worker: only on real hosts (https / GitHub Pages). On localhost we skip it — and remove any
 * old one — so edits show up immediately during development. Add ?sw=1 to test it locally.
 */
function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const force = new URLSearchParams(location.search).get("sw") === "1";
  if (isLocal && !force) {
    navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
    if (window.caches) caches.keys().then((ks) => ks.filter((k) => k.startsWith("chessquest-")).forEach((k) => caches.delete(k)));
    return;
  }
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch((e) => console.warn("SW failed", e)));
}

// ------------------------------------------------------------------ map

/** Work out each lesson's state: done | current | open | locked | soon. */
function computeStates() {
  const all = unlockAllFlag();
  const flat = [];
  curriculum.forEach((unit) => unit.lessons.forEach((lesson) => flat.push({ unit, lesson })));
  let blocked = false;
  for (const item of flat) {
    const { unit, lesson } = item;
    const result = store.getLessonResult(lesson.id);
    item.result = result;
    item.empty = puzzlePool(lesson, unit).length === 0;
    // A lesson with no puzzles yet: out of reach it looks like any other lock; "Coming soon!" is just a toast on tap.
    if (item.empty) { item.state = blocked && !all ? "locked" : "soon"; continue; }
    if (result) { item.state = "done"; continue; }
    if (!blocked) { item.state = "current"; blocked = true; }
    else item.state = all ? "open" : "locked";
  }
  return flat;
}
const unlockAllFlag = () => store.unlockAll();

let mapShownAt = 0;
/**
 * Draw the map. `justCompleted` = lesson id just finished (its node pops); `unlocked` = that completion
 * opened a new lesson, so the newly unlocked node gets the lock-wiggle / pop / START-bubble moment.
 */
function showMap({ justCompleted = null, unlocked = false, focusBoss = null, revealBoss = null, celebrateBoss = false } = {}) {
  mapShownAt = performance.now();
  const flat = computeStates();
  const byLesson = new Map(flat.map((f) => [f.lesson.id, f]));
  const streak = store.getStreak();
  const welcome = store.isFirstRun();
  const allDone = flat.length > 0 && flat.every((f) => f.result);   // every lesson completed at least once

  const muteBtn = h("button", { class: "icon-btn", "aria-label": "Toggle sound", onclick: () => { setMuted(!isMuted()); syncMute(); play("tap"); } });
  const syncMute = () => { muteBtn.textContent = isMuted() ? "🔇" : "🔊"; };
  syncMute();

  const header = h("header", { class: "map-top" },
    h("div", { class: "brand" }, mascotImg("neutral", "brand-mascot"), h("span", {}, "Chess Quest")),
    h("div", { class: "top-actions" },
      // At 0 only the (grey) flame shows — no discouraging "0".
      h("div", { class: "streak" + (store.streakDoneToday() ? " lit" : "") + (streak > 0 ? "" : " empty"), "aria-label": streak > 0 ? `${streak} day streak` : "Start a streak!" },
        h("span", { class: "flame" }, "🔥"), streak > 0 && h("b", {}, String(streak))),
      muteBtn,
      h("button", { class: "icon-btn", "aria-label": "Settings", onclick: () => { play("tap"); openSettings(); } }, "⚙️")));

  const path = h("main", { class: "map-scroll" });
  const inner = h("div", { class: "map" });
  path.appendChild(inner);

  let currentNode = null, justNode = null, unlockNode = null, focusNode = null;
  const bossReveal = !!(revealBoss && gameMod);      // the Unit Challenge was just finished: the boss opens with a little moment
  curriculum.forEach((unit, ui) => {
    const lessons = unit.lessons;
    inner.appendChild(h("div", { class: "unit-banner", style: { "--unit": unit.color } },
      h("div", {},
        h("div", { class: "unit-label" }, `Unit ${ui + 1}`),
        h("div", { class: "unit-title" }, unit.title),
        h("div", { class: "unit-sub" }, unit.subtitle || "")),
      h("div", { class: "unit-piece" }, h("img", { src: `assets/pieces/${unit.icon || UNIT_ICONS[unit.id] || "wP"}.svg`, alt: "" }))));

    const rows = lessons.length + (gameMod ? 1 : 0);          // beta: one extra row for the boss node
    const unitEl = h("div", { class: "unit-path" + (welcome && ui === 0 ? " with-welcome" : ""), style: { "--unit": unit.color, height: `${rows * ROW_H + (gameMod ? 60 : 0)}px` } });
    // dotted connector line behind the nodes (percent-based x, so it scales with the width)
    const pts = Array.from({ length: rows }, (_, i) => [50 + WIGGLE[i % WIGGLE.length], i * ROW_H + ROW_H / 2]);
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
      d += ` C ${x1} ${y1 + 60}, ${x2} ${y2 - 60}, ${x2} ${y2}`;
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 100 ${rows * ROW_H + (gameMod ? 60 : 0)}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("class", "connector");
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
    unitEl.appendChild(svg);

    lessons.forEach((lesson, i) => {
      const item = byLesson.get(lesson.id);
      // The freshly unlocked lesson starts out looking locked; its reveal is animated below.
      const isUnlocking = unlocked && !bossReveal && item.state === "current" && lesson.id !== justCompleted;
      const node = makeNode(item, i, pts[i][0], pts[i][1], lesson.id === justCompleted, isUnlocking);
      if (item.state === "current") currentNode = node;
      if (lesson.id === justCompleted) justNode = node;
      if (isUnlocking) unlockNode = node;
      unitEl.appendChild(node);
      if (welcome && ui === 0 && i === 0 && item.state === "current") unitEl.appendChild(makeWelcome(pts[i][0], pts[i][1]));
    });
    if (gameMod) {
      const level = unitLevel(unit, ui);
      const boss = makeBossNode(unit, level, pts[lessons.length][0], pts[lessons.length][1], flat, { unlocking: revealBoss === unit.id && bossReveal });
      if (focusBoss === unit.id) { focusNode = boss; if (celebrateBoss) setTimeout(() => boss._celebrate(), 450); }
      if (revealBoss === unit.id && bossReveal) unlockNode = boss;
      unitEl.appendChild(boss);
    }
    inner.appendChild(unitEl);
  });
  inner.appendChild(h("div", { class: "map-end" }, mascotImg(allDone ? "cheer" : "happy", "end-mascot"),
    h("p", {}, allDone ? "You finished every unit! Replay lessons for 3 ★" : "More lessons coming soon!")));

  const screen = h("div", { class: "screen map-screen" }, header, path);
  swap(screen);

  // Centre a node in the scroll area. Measured relative to the map content (not the viewport) so the
  // screen-in transform can't skew it.
  const scrollTo = (target, smooth) => {
    const nodeEl = target.querySelector(".node, .boss-node") || target;
    const nr = nodeEl.getBoundingClientRect(), mr = inner.getBoundingClientRect();
    const top = Math.max(0, (nr.top + nr.height / 2) - mr.top - path.clientHeight / 2);
    if (smooth) path.scrollTo({ top, behavior: "smooth" }); else path.scrollTop = top;
  };
  requestAnimationFrame(() => {
    if (unlockNode) {
      // 1) show the node just finished, 2) glide to the new one, 3) wiggle the lock, 4) pop open.
      if (justNode) scrollTo(justNode, false);
      if (unlockNode._isBoss && !justNode) scrollTo(unlockNode, false);
      setTimeout(() => scrollTo(unlockNode, true), 900);
      setTimeout(() => unlockNode.classList.add("wiggle"), 1500);
      setTimeout(() => unlockNode._reveal(), 2050);
    } else if (focusNode) {
      scrollTo(focusNode, false);
    } else {
      const target = currentNode || justNode;
      if (target) scrollTo(target, false);
    }
  });
}

/** Pip + speech bubble beside the very first START node (first launch only). */
function makeWelcome(xPct, yPx) {
  return h("div", { class: "welcome", style: { left: `${xPct}%`, top: `${yPx}px` } },
    h("div", { class: "welcome-bubble" }, "Hi, I'm Pip! Tap START to win your first stars ★"),
    mascotImg("wave", "welcome-pip"));
}

/** The node's face: lock, construction sign, trophy or the lesson's piece. */
function nodeFace(item, i, state) {
  const { lesson } = item;
  if (state === "locked") return h("span", { class: "node-emoji" }, "🔒");
  if (state === "soon") return h("span", { class: "node-emoji" }, "🚧");
  const icon = lessonIcon(lesson, i);
  if (icon === "trophy") return h("span", { class: "node-emoji" }, "🏆");
  if (!/^[wb][KQRBNP]$/.test(icon)) return h("span", { class: "node-emoji" }, icon);      // emoji icon
  return h("img", { class: "node-piece", src: `assets/pieces/${icon}.svg`, alt: "" });
}

function makeNode(item, i, xPct, yPx, justDone, unlocking = false) {
  const { lesson, state, result } = item;
  const shownState = unlocking ? "locked" : state;           // an unlocking node starts as a lock
  const btn = h("button", {
    class: `node node-${shownState}` + (lesson.review ? " review" : "") + (justDone ? " just-done" : ""),
    "aria-label": `${lesson.title} (${state})`,
    onclick: () => onNodeTap(item, unlocking && btn.classList.contains("node-locked")),
  }, nodeFace(item, i, shownState));
  const bubble = state === "current" && h("div", { class: "start-bubble" + (unlocking ? " hidden" : "") }, "START");
  const wrap = h("div", { class: "node-wrap", style: { left: `${xPct}%`, top: `${yPx}px` } },
    bubble, btn,
    h("div", { class: "node-title" }, lesson.title),
    state === "done" && starsRow(result.stars, "small"));
  /** Unlock reveal: lock -> piece with a 1.2 -> 1 pop, START bubble drops in, rising chime. */
  wrap._reveal = () => {
    wrap.classList.remove("wiggle");
    btn.className = btn.className.replace("node-locked", "node-current") + " pop-open";
    btn.replaceChildren(nodeFace(item, i, "current"));
    if (bubble) { bubble.classList.remove("hidden"); bubble.classList.add("drop-in"); }
    play("unlock");
    // ring pulse + a burst of sparkles around the node
    btn.append(h("span", { class: "unlock-ring" }));
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2 + 0.3, dist = 62 + (k % 2) * 16;
      btn.append(h("span", { class: "spark", style: { "--dx": `${Math.cos(ang) * dist}px`, "--dy": `${Math.sin(ang) * dist}px`, animationDelay: `${(k % 3) * 0.04}s` } }, "✦"));
    }
    setTimeout(() => btn.querySelectorAll(".spark, .unlock-ring").forEach((e) => e.remove()), 1200);
  };
  return wrap;
}

// ------------------------------------------------------------------ boss nodes (beta)

const unitLevel = (unit, ui) => Number((/^u(\d+)$/.exec(unit.id) || [])[1]) || ui + 1;

/** A boss is open once the unit's Unit Challenge (or, if it has none, every lesson) is completed. */
function bossUnlocked(unit, flat) {
  if (unlockAllFlag()) return true;
  const review = unit.lessons.find((l) => l.review);
  if (review) return store.isCompleted(review.id);
  return unit.lessons.every((l) => store.isCompleted(l.id));
}

function makeBossNode(unit, level, xPct, yPx, flat, { unlocking = false } = {}) {
  const info = gameMod.bossInfo(level);
  const open = bossUnlocked(unit, flat);
  const beaten = store.bossBeaten(level);
  const resume = open && !!store.getGame(level);
  const shownOpen = open && !unlocking;                      // an unlocking boss starts out looking locked
  const state = !shownOpen ? "locked" : beaten ? "beaten" : "open";
  const btn = h("button", {
    class: `boss-node boss-${state}${shownOpen && !beaten ? " boss-open" : ""}`,
    "aria-label": `${info.name}, level ${level} boss (${state})`,
    onclick: () => onBossTap(unit, level, open && !btn.classList.contains("boss-locked")),
  },
    h("img", { class: "boss-face", src: info.avatar, alt: "" }),
    !shownOpen && h("span", { class: "boss-lockmark" }, "🔒"),
    beaten && shownOpen && h("span", { class: "boss-trophy", "aria-label": "Trophy" }, "🏆"));
  const bubble = open && (!beaten || resume) && h("div", { class: "boss-bubble" + (unlocking ? " hidden" : "") }, resume ? "RESUME" : "BOSS");
  const wrap = h("div", { class: "boss-wrap" + (shownOpen ? "" : " is-locked"), style: { left: `${xPct}%`, top: `${yPx}px`, "--unit": unit.color } },
    bubble, btn,
    h("div", { class: "boss-title" }, info.name),
    h("span", { class: "boss-level" }, `LEVEL ${level}`));
  wrap._isBoss = true;
  const burst = () => {
    btn.append(h("span", { class: "unlock-ring" }));
    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2 + 0.3, dist = 82 + (k % 2) * 20;
      btn.append(h("span", { class: "spark", style: { "--dx": `${Math.cos(ang) * dist}px`, "--dy": `${Math.sin(ang) * dist}px`, animationDelay: `${(k % 3) * 0.04}s` } }, "✦"));
    }
    setTimeout(() => btn.querySelectorAll(".spark, .unlock-ring").forEach((e) => e.remove()), 1200);
  };
  /** Unlock reveal (right after the Unit Challenge): lock -> open boss with a pop, BOSS bubble drops in. */
  wrap._reveal = () => {
    wrap.classList.remove("wiggle", "is-locked");
    btn.className = "boss-node boss-open pop-open";
    btn.querySelector(".boss-lockmark")?.remove();
    btn.setAttribute("aria-label", `${info.name}, level ${level} boss (open)`);
    if (bubble) { bubble.classList.remove("hidden"); bubble.classList.add("drop-in"); }
    play("unlock");
    burst();
  };
  /** Back from a won boss game: a short celebration on the trophy. */
  wrap._celebrate = () => { play("unlock"); btn.classList.add("boss-cheer"); burst(); setTimeout(() => btn.classList.remove("boss-cheer"), 1400); };
  return wrap;
}

/** Open a boss's pre-game card; back on the map the camera stays on the boss (with a celebration after a win). */
function openBoss(unit, level) {
  gameMod.startBoss({
    level, unit, mount: swapMount(),
    onExit: (info) => showMap({ focusBoss: unit.id, celebrateBoss: !!(info && info.won) }),
  });
}

function onBossTap(unit, level, open) {
  if (performance.now() - mapShownAt < 350) return;
  play("tap");
  if (!open) return toast("Finish the Unit Challenge to unlock! 🔒");
  openBoss(unit, level);
}

/** Start (or restart) a lesson for a map item; finishing returns to the map or chains into the next lesson. */
function launch(item) {
  const { lesson, unit, state } = item;
  const wasCurrent = state === "current";
  startLesson({
    lesson, unit, mount: swapMount(),
    hasNext: () => !!nextLessonAfter(lesson),
    // after a Unit Challenge the main button is "Fight the boss!" (the boss stays optional; the next unit unlocks anyway)
    hasBoss: () => !!gameMod && !!lesson.review && !store.bossBeaten(unitLevel(unit, curriculum.indexOf(unit))),
    onExit: (result) => {
      const bossJustOpened = !!gameMod && !!result && !!lesson.review && wasCurrent;
      if (result && result.next && gameMod && lesson.review && !store.bossBeaten(unitLevel(unit, curriculum.indexOf(unit)))) {
        return openBoss(unit, unitLevel(unit, curriculum.indexOf(unit)));
      }
      if (result && result.next) {
        const nxt = nextLessonAfter(lesson);
        if (nxt) return launch(nxt);
      }
      showMap({ justCompleted: result ? lesson.id : null, unlocked: !!result && wasCurrent, revealBoss: bossJustOpened ? unit.id : null });
    },
  });
}

/** The lesson right after `lesson` in map order, if it can be played (not locked / coming soon). */
function nextLessonAfter(lesson) {
  const flat = computeStates();
  const i = flat.findIndex((f) => f.lesson.id === lesson.id);
  const nxt = flat[i + 1];
  return nxt && (nxt.state === "current" || nxt.state === "open" || nxt.state === "done") ? nxt : null;
}

function onNodeTap(item, stillLocked = false) {
  // Ignore a stray second tap (e.g. double-tapping Continue) landing on a node under the finger.
  if (performance.now() - mapShownAt < 350) return; // ignore a double-tapped Continue landing on a node
  play("tap");
  const { state } = item;
  if (state === "soon" || (item.empty && state === "locked")) return toast("Coming soon! 🚧");
  if (state === "locked" || stillLocked) return toast("Finish the earlier lessons first! 🔒");
  launch(item);
}

// ------------------------------------------------------------------ settings

function openSettings() {
  const soundBtn = h("button", { class: "btn btn-blue" });
  const sync = () => { soundBtn.textContent = isMuted() ? "Sound: OFF" : "Sound: ON"; };
  sync();
  soundBtn.onclick = () => { setMuted(!isMuted()); sync(); play("tap"); const m = document.querySelector(".map-top .icon-btn"); if (m) m.textContent = isMuted() ? "🔇" : "🔊"; };

  const close = () => { overlay.classList.add("out"); setTimeout(() => overlay.remove(), 180); };
  const overlay = h("div", { class: "modal-overlay" },
    h("div", { class: "modal", role: "dialog", "aria-modal": "true" },
      h("h2", {}, "Settings"),
      soundBtn,
      h("button", { class: "btn btn-ghost", onclick: async () => {
        const yes = await confirmDialog({ title: "Reset all progress?", text: "Your stars, unlocked lessons and streak will be erased.", yes: "Reset", no: "Keep it", danger: true });
        if (yes) { store.resetProgress(); close(); showMap(); toast("Progress reset"); }
      } }, "Reset progress"),
      h("button", { class: "btn btn-green", onclick: () => { play("tap"); close(); } }, "Done")));
  document.body.appendChild(overlay);
}

// ------------------------------------------------------------------ screen switching

/** Replace the current screen with `el`, with a quick fade-in. */
function swap(el) {
  app.textContent = "";
  el.classList.add("screen-in");
  app.appendChild(el);
}
/** A fresh container for a screen that fills itself (lesson). */
function swapMount() {
  const m = h("div", { class: "screen-host screen-in" });
  app.textContent = "";
  app.appendChild(m);
  return m;
}

boot();
