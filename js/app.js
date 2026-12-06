// app.js — entry point: the home map, settings, and routing between screens.

import * as store from "./storage.js";
import { play, unlock, isMuted, setMuted } from "./sound.js";
import { startLesson, puzzlePool } from "./lesson.js";
import { h, mascotImg, starsRow, toast, confirmDialog } from "./ui.js";

const app = document.getElementById("app");
let curriculum = [];

// Zig-zag path: horizontal offset (in % of map width) for the n-th node of a unit.
const WIGGLE = [0, 15, 24, 15, 0, -15, -24, -15];
const ROW_H = 188;
const ICONS = ["wP", "wN", "wR"];

// ------------------------------------------------------------------ boot

async function boot() {
  setupGlobalGuards();
  registerServiceWorker();
  try {
    curriculum = (await import("../data/curriculum.js")).default;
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
    if (puzzlePool(lesson, unit).length === 0) { item.state = "soon"; continue; }
    if (result) { item.state = "done"; continue; }
    if (!blocked) { item.state = "current"; blocked = true; }
    else item.state = all ? "open" : "locked";
  }
  return flat;
}
const unlockAllFlag = () => store.unlockAll();

let mapShownAt = 0;
function showMap({ justCompleted = null } = {}) {
  mapShownAt = performance.now();
  const flat = computeStates();
  const byLesson = new Map(flat.map((f) => [f.lesson.id, f]));
  const streak = store.getStreak();

  const muteBtn = h("button", { class: "icon-btn", "aria-label": "Toggle sound", onclick: () => { setMuted(!isMuted()); syncMute(); play("tap"); } });
  const syncMute = () => { muteBtn.textContent = isMuted() ? "🔇" : "🔊"; };
  syncMute();

  const header = h("header", { class: "map-top" },
    h("div", { class: "brand" }, mascotImg("neutral", "brand-mascot"), h("span", {}, "Chess Quest")),
    h("div", { class: "top-actions" },
      h("div", { class: "streak" + (store.streakDoneToday() ? " lit" : ""), title: "Day streak" },
        h("span", { class: "flame" }, "🔥"), h("b", {}, String(streak))),
      muteBtn,
      h("button", { class: "icon-btn", "aria-label": "Settings", onclick: () => { play("tap"); openSettings(); } }, "⚙️")));

  const path = h("main", { class: "map-scroll" });
  const inner = h("div", { class: "map" });
  path.appendChild(inner);

  let currentNode = null;
  let justNode = null;
  curriculum.forEach((unit, ui) => {
    const lessons = unit.lessons;
    inner.appendChild(h("div", { class: "unit-banner", style: { "--unit": unit.color } },
      h("div", {},
        h("div", { class: "unit-label" }, `Unit ${ui + 1}`),
        h("div", { class: "unit-title" }, unit.title),
        h("div", { class: "unit-sub" }, unit.subtitle || "")),
      h("div", { class: "unit-piece" }, h("img", { src: `assets/pieces/${["wP", "wN", "wQ", "wK"][ui % 4]}.svg`, alt: "" }))));

    const unitEl = h("div", { class: "unit-path", style: { "--unit": unit.color, height: `${lessons.length * ROW_H}px` } });
    // dotted connector line behind the nodes (percent-based x, so it scales with the width)
    const pts = lessons.map((_, i) => [50 + WIGGLE[i % WIGGLE.length], i * ROW_H + ROW_H / 2]);
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
      d += ` C ${x1} ${y1 + 60}, ${x2} ${y2 - 60}, ${x2} ${y2}`;
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 100 ${lessons.length * ROW_H}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("class", "connector");
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
    unitEl.appendChild(svg);

    lessons.forEach((lesson, i) => {
      const item = byLesson.get(lesson.id);
      const node = makeNode(item, i, pts[i][0], pts[i][1], lesson.id === justCompleted);
      if (item.state === "current") currentNode = node;
      if (lesson.id === justCompleted) justNode = node;
      unitEl.appendChild(node);
    });
    inner.appendChild(unitEl);
  });
  inner.appendChild(h("div", { class: "map-end" }, mascotImg("happy", "end-mascot"), h("p", {}, "More lessons coming soon!")));

  const screen = h("div", { class: "screen map-screen" }, header, path);
  swap(screen);
  // Bring the current node into view (after layout).
  requestAnimationFrame(() => {
    const target = currentNode || justNode;
    if (target) {
      const nodeEl = target.querySelector(".node") || target;
      // Measure relative to the map content (not the viewport) so the screen-in transform can't skew it.
      const nr = nodeEl.getBoundingClientRect(), mr = inner.getBoundingClientRect();
      const centreY = (nr.top + nr.height / 2) - mr.top;
      path.scrollTop = Math.max(0, centreY - path.clientHeight / 2);
    }
  });
}

function makeNode(item, i, xPct, yPx, justDone) {
  const { lesson, unit, state, result } = item;
  const isReview = !!lesson.review;
  const inner = [];
  if (state === "locked") inner.push(h("span", { class: "node-emoji" }, "🔒"));
  else if (state === "soon") inner.push(h("span", { class: "node-emoji" }, "🚧"));
  else if (isReview) inner.push(h("span", { class: "node-emoji" }, "🏆"));
  else inner.push(h("img", { class: "node-piece", src: `assets/pieces/${ICONS[i % ICONS.length]}.svg`, alt: "" }));

  const btn = h("button", {
    class: `node node-${state}` + (isReview ? " review" : "") + (justDone ? " just-done" : ""),
    "aria-label": `${lesson.title} (${state})`,
    onclick: () => onNodeTap(item),
  }, ...inner);
  const wrap = h("div", { class: "node-wrap", style: { left: `${xPct}%`, top: `${yPx}px` } },
    state === "current" && h("div", { class: "start-bubble" }, "START"),
    btn,
    h("div", { class: "node-title" }, lesson.title),
    state === "done" && starsRow(result.stars, "small"));
  return wrap;
}

function onNodeTap(item) {
  // Ignore a stray second tap (e.g. double-tapping Continue) landing on a node under the finger.
  if (performance.now() - mapShownAt < 600) return;
  play("tap");
  const { state, lesson, unit } = item;
  if (state === "locked") return toast("Finish the earlier lessons first! 🔒");
  if (state === "soon") return toast("Coming soon! 🚧");
  startLesson({
    lesson, unit, mount: swapMount(),
    onExit: (result) => showMap({ justCompleted: result ? lesson.id : null }),
  });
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
