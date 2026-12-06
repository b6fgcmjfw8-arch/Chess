// lesson.js — teach cards, the puzzle queue, scoring and the lesson-complete screen.
//
// Flow (per SPEC): ~8 puzzles drawn at random from the lesson (or unit, for the Unit Challenge).
// A wrong move snaps back, shows an explanation, and lets the player retry immediately; the puzzle
// is also put at the end of the queue ("Let's try that one again!") until solved.
// Stars: 3 = no mistakes/hints, 2 = 1-2, 1 = 3+ (a hint counts as one mistake for that puzzle).

import { Chess } from "./vendor/chess.js";
import { createBoard } from "./board.js";
import { explainWrongMove } from "./feedback.js";
import { play } from "./sound.js";
import { confetti } from "./confetti.js";
import * as store from "./storage.js";
import { h, mascotImg, setMascot, starsRow, confirmDialog } from "./ui.js";

const LESSON_SIZE = 8;
const PRAISE = ["Great job!", "Awesome!", "Nice one!", "Brilliant!", "You got it!", "Super!"];
const CHEER = ["Not quite!", "Oops!", "Almost!", "Hmm, not that one!"];

const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
/** Canonical identity of a move: from+to(+promotion), independent of SAN spelling. */
const moveKey = (m) => m.from + m.to + (m.promotion || "");

/**
 * Validate a puzzle once and resolve its solution / wrong-move SANs against its position.
 * Returns { puzzle, solKeys:Set, wrong:Map(key -> text), mate } or null (and logs) if it is unusable.
 */
function preparePuzzle(puzzle) {
  const id = puzzle && puzzle.id;
  let fen;
  try { fen = new Chess(puzzle.fen).fen(); } catch (err) { console.error(`[puzzle ${id}] bad FEN, skipping:`, err && err.message); return null; }
  const resolve = (san, what) => {
    try { const m = new Chess(fen).move(san); if (m) return m; } catch { /* fall through */ }
    console.error(`[puzzle ${id}] cannot parse ${what} "${san}" in position ${puzzle.fen}`);
    return null;
  };
  const solKeys = new Set();
  let allMate = true;
  for (const s of puzzle.solutions || []) {
    const m = resolve(s, "solution");
    if (!m) continue;
    solKeys.add(moveKey(m));
    const c = new Chess(fen); c.move(s);
    if (!c.isCheckmate()) allMate = false;
  }
  if (!solKeys.size) { console.error(`[puzzle ${id}] no usable solution, skipping`); return null; }
  const wrong = new Map();
  for (const [k, v] of Object.entries(puzzle.wrong || {})) {
    const m = resolve(k, "wrong-move key");
    if (m) wrong.set(moveKey(m), v);
  }
  return { puzzle, solKeys, wrong, mate: allMate };
}

/** All puzzles a lesson (or unit challenge) can draw from. */
export function puzzlePool(lesson, unit) {
  if (lesson.review) return unit.lessons.filter((l) => !l.review).flatMap((l) => l.puzzles || []);
  return lesson.puzzles || [];
}

// ------------------------------------------------------------------ teach cards

/**
 * Show teach cards in a full-screen overlay.
 * onDone() is called after the last card. If `closable`, there is an X (used by the Tip button).
 */
export function showTeach(cards, { unit, closable = false, onDone = () => {} }) {
  let i = 0;
  const overlay = h("div", { class: "teach", style: { "--unit": unit.color } });
  document.body.appendChild(overlay);

  let closed = false;
  let lockUntil = 0;   // swallow a second tap on a button that was re-rendered under the finger
  const tapOk = () => { const t = performance.now(); if (closed || t < lockUntil) return false; lockUntil = t + 450; return true; };
  function close() {
    if (closed) return;
    closed = true;
    overlay.classList.add("out");
    setTimeout(() => { overlay.remove(); onDone(); }, 200);
  }

  function render() {
    const c = cards[i];
    const last = i === cards.length - 1;
    overlay.textContent = "";
    const card = h("div", { class: "teach-card card-in" },
      h("div", { class: "teach-head" },
        mascotImg(i === 0 ? "happy" : "neutral", "teach-mascot"),
        h("h2", {}, c.title)),
      h("p", { class: "teach-text" }, c.text));
    if (c.fen) {
      const holder = h("div", { class: "teach-board" });
      card.appendChild(holder);
      const b = createBoard(holder, { interactive: false });
      b.setPosition(c.fen);
      b.setHighlights(c.highlights || []);
      b.setArrows(c.arrows || []);
    }
    overlay.append(...[
      closable && h("button", { class: "icon-btn teach-close", "aria-label": "Close", onclick: () => { if (!tapOk()) return; play("tap"); close(); } }, "✕"),
      card,
      h("div", { class: "teach-footer" },
        h("div", { class: "dots" }, cards.map((_, k) => h("span", { class: "dot" + (k === i ? " on" : "") }))),
        h("button", { class: "btn btn-green btn-big", onclick: () => { if (!tapOk()) return; play("tap"); if (last) close(); else { i++; render(); } } },
          last ? (closable ? "Got it!" : "Let's go!") : "Next"))].filter(Boolean));
  }
  render();
}

// ------------------------------------------------------------------ lesson

/**
 * Start a lesson inside `mount`.
 * callbacks.onExit(result|null): result is null if quit, else { stars, accuracy, ... } after Continue.
 */
export function startLesson({ lesson, unit, mount, onExit }) {
  // Draw up to LESSON_SIZE *usable* puzzles (bad FEN / unparsable solutions are skipped and logged).
  const pool = [];
  for (const puzzle of shuffle(puzzlePool(lesson, unit))) {
    if (pool.length >= LESSON_SIZE) break;
    const info = preparePuzzle(puzzle);
    if (info) pool.push(info);
  }
  const total = pool.length;
  let queue = pool.map((info) => ({ puzzle: info.puzzle, info, retry: false }));
  const requeued = new Set();     // puzzles already given their one re-show at the end
  let extras = 0;                 // re-queued copies added so far (for the progress bar)
  let shown = 0;                  // progress bar value (0..1), never decreases
  let alive = true;               // false once the lesson was left (quit / complete)
  let sheetOpen = false;          // a feedback sheet is up and its button may act
  const timers = new Set();
  const later = (fn, ms) => {
    const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms);
    timers.add(id);
  };
  function leave() { alive = false; timers.forEach(clearTimeout); timers.clear(); sheetOpen = false; }
  let done = 0;                   // queue items completed
  let mistakes = 0;               // wrong attempts + hints (drives stars)
  const missed = new Set();       // puzzles with at least one wrong attempt
  const hinted = new Set();       // puzzles where a hint was used
  let current = null;             // { puzzle, info, retry }
  let locked = true;

  const hasTeach = !!(lesson.teach && lesson.teach.length);

  // ---- DOM
  const mascot = mascotImg("neutral", "coach-mascot");
  const bubbleText = h("div", { class: "bubble-text" });
  const retryBadge = h("div", { class: "retry-badge hidden" }, "Let's try that one again!");
  const turnChip = h("div", { class: "turn-chip" });
  const progressFill = h("div", { class: "progress-fill" });
  const boardHolder = h("div", { class: "board-holder" });
  const hintBtn = h("button", { class: "btn btn-yellow btn-action", onclick: onHint }, h("span", { class: "ico" }, "💡"), "Hint");
  const tipBtn = hasTeach && h("button", { class: "btn btn-blue btn-action", onclick: onTip }, h("span", { class: "ico" }, "📖"), "Tip");
  const sheetIcon = h("div", { class: "sheet-icon" });
  const sheetTitle = h("div", { class: "sheet-title" });
  const sheetText = h("div", { class: "sheet-text" });
  const sheetBtn = h("button", { class: "btn btn-big sheet-btn" });
  const sheet = h("div", { class: "sheet" }, h("div", { class: "sheet-inner" },
    h("div", { class: "sheet-body" }, sheetIcon, h("div", { class: "sheet-copy" }, sheetTitle, sheetText)), sheetBtn));

  const screen = h("div", { class: "screen lesson", style: { "--unit": unit.color } },
    h("header", { class: "lesson-top" },
      h("button", { class: "icon-btn", "aria-label": "Quit lesson", onclick: onQuit }, "✕"),
      h("div", { class: "progress" }, progressFill)),
    h("section", { class: "lesson-panel" },
      h("div", { class: "coach" }, mascot,
        h("div", { class: "bubble" }, bubbleText, retryBadge)),
      turnChip,
      h("div", { class: "lesson-actions" }, hintBtn, tipBtn)),
    boardHolder,
    sheet);
  mount.textContent = "";
  mount.appendChild(screen);

  const board = createBoard(boardHolder, {
    interactive: false,
    onMove: handleMove,
    onSelect: () => play("tap"),
  });

  // ---- puzzle lifecycle
  function showPuzzle() {
    current = queue[0];
    const p = current.puzzle;
    board.setPosition(p.fen);
    board.setInteractive(true);
    locked = false;
    const turn = board.turn;
    turnChip.className = "turn-chip " + (turn === "w" ? "white" : "black");
    turnChip.textContent = (turn === "w" ? "White" : "Black") + " to move";
    bubbleText.textContent = p.prompt || lesson.prompt || "Find the best move!";
    retryBadge.classList.toggle("hidden", !current.retry);
    hintBtn.disabled = false;
    hideSheet();
    setMascot(mascot, "neutral");
    screen.classList.remove("done");
    updateProgress();
  }

  function updateProgress() {
    shown = Math.max(shown, done / (total + extras));   // monotonic: re-queues may slow it, never reverse it
    progressFill.style.width = `${shown * 100}%`;
  }

  function handleMove(move) {
    if (locked || !alive) return false;
    const { info } = current;
    const ok = info.solKeys.has(moveKey(move)) || (info.mate && /#$/.test(move.san));   // any mate is a fine answer in a mate puzzle
    if (ok) return onCorrect(move);
    onWrong(move);
    return false;
  }

  function onCorrect() {
    locked = true;
    board.setInteractive(false);
    play("move");
    later(() => play("correct"), 150);
    const p = current.puzzle;
    setMascot(mascot, "happy");
    done++;
    updateProgress();
    // Highlight the destination + show the sheet once the piece has landed.
    later(() => {
      showSheet("good", current.retry ? "Got it this time!" : pick(PRAISE), p.explain || "", "Continue", next);
    }, 420);
    return true;
  }

  function onWrong(move) {
    locked = true;
    board.setInteractive(false);
    const { puzzle: p, info } = current;
    mistakes++;
    missed.add(p);
    play("wrong");
    setMascot(mascot, "oops");

    // Explanation priority: tailored puzzle text -> automatic feedback -> generic.
    let msg = info.wrong.get(moveKey(move)) || null;
    if (!msg) msg = explainWrongMove(p.fen, move.san, { mateLesson: info.mate });
    if (!msg) msg = "Not quite! " + (p.hint || "Take another look at the board.");

    // Re-queue at the end: each missed puzzle is re-shown at most once.
    if (!requeued.has(p)) {
      requeued.add(p);
      queue.push({ puzzle: p, info, retry: true });
      extras++;
      updateProgress();
    }
    later(() => showSheet("bad", pick(CHEER), msg, "Try again", retry), 560);
  }

  function retry() {
    if (!alive) return;
    hideSheet();
    board.setInteractive(true);
    locked = false;
    setMascot(mascot, "neutral");
  }

  function next() {
    if (!alive) return;
    queue.shift();
    if (queue.length === 0) return finish();
    showPuzzle();
  }

  // ---- sheet
  function showSheet(kind, title, text, btnLabel, handler) {
    sheet.className = "sheet show " + kind;
    sheetIcon.textContent = kind === "good" ? "✓" : "!";
    sheetTitle.textContent = title;
    sheetText.textContent = text;
    sheetBtn.textContent = btnLabel;
    sheetBtn.className = "btn btn-big sheet-btn " + (kind === "good" ? "btn-green" : "btn-orange");
    // One-shot: the first tap closes the sheet immediately, so a double-tap can't run the handler twice.
    sheetOpen = true;
    sheetBtn.onclick = () => { if (!sheetOpen || !alive) return; sheetOpen = false; play("tap"); handler(); };
    screen.classList.add("sheet-open");
    hintBtn.disabled = true;
  }
  function hideSheet() {
    sheetOpen = false;
    sheetBtn.onclick = null;
    sheet.classList.remove("show");
    screen.classList.remove("sheet-open");
  }

  // ---- hint / tip / quit
  function onHint() {
    if (locked) return;
    play("tap");
    const p = current.puzzle;
    if (!hinted.has(p)) { hinted.add(p); mistakes++; }
    bubbleText.textContent = "💡 " + (p.hint || "Look at every piece carefully!");
    setMascot(mascot, "neutral");
  }

  function onTip() {
    play("tap");
    showTeach(lesson.teach, { unit, closable: true });
  }

  let quitting = false;
  async function onQuit() {
    if (quitting || !alive) return;
    quitting = true;
    play("tap");
    const sheetWasLocked = locked;
    locked = true;
    const yes = await confirmDialog({
      title: "Quit this lesson?",
      text: "You'll lose your progress in this lesson.",
      yes: "Quit", no: "Keep going", danger: true,
    });
    quitting = false;
    if (yes) { leave(); board.destroy(); onExit(null); } else locked = sheetWasLocked;
  }

  // ---- finish
  function finish() {
    leave();
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    const accuracy = Math.round(((total - missed.size) / total) * 100);
    const rec = store.recordLesson(lesson.id, stars);
    showComplete({ stars, accuracy, mistakes, rec });
  }

  let exited = false;
  function showComplete({ stars, accuracy, rec }) {
    play("fanfare");
    confetti();
    const line = stars === 3 ? "Perfect!" : stars === 2 ? "Great work!" : "Nice effort!";
    const starsEl = starsRow(stars, "big");
    // stars pop in one after another
    [...starsEl.children].forEach((s, i) => { s.style.animationDelay = `${0.35 + i * 0.25}s`; });
    mount.textContent = "";
    mount.appendChild(h("div", { class: "screen complete", style: { "--unit": unit.color } },
      h("div", { class: "complete-inner" },
        mascotImg("happy", "complete-mascot bounce"),
        h("h1", {}, "Lesson complete!"),
        h("p", { class: "complete-line" }, line),
        starsEl,
        h("div", { class: "stat-row" },
          h("div", { class: "stat" }, h("div", { class: "stat-num" }, `${accuracy}%`), h("div", { class: "stat-label" }, "Accuracy")),
          h("div", { class: "stat" }, h("div", { class: "stat-num" }, "🔥 " + rec.streak), h("div", { class: "stat-label" }, rec.streakIncreased ? "Streak grew!" : "Day streak"))),
        h("button", { class: "btn btn-green btn-big complete-btn", onclick: () => { if (exited) return; exited = true; play("tap"); onExit({ stars, accuracy }); } }, "Continue"))));
  }

  // ---- begin: teach cards first time only, then puzzles
  if (total === 0) { onExit(null); return; }
  if (hasTeach && !store.teachSeen(lesson.id)) {
    store.markTeachSeen(lesson.id);
    showPuzzle();
    locked = true; board.setInteractive(false);
    showTeach(lesson.teach, { unit, onDone: () => { locked = false; board.setInteractive(true); } });
  } else {
    showPuzzle();
  }
}
