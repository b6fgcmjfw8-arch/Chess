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
// Kind titles for the wrong-move sheet (never scolding).
const CHEER = ["Not quite!", "Oops!", "Good try!", "Hmm, let's look again…"];
const PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9 };   // points floated up on a capture
const MAX_COMBO_STEP = 7;                              // correct chime rises a semitone per combo step, up to this
const BLACK_INTRO = "This time you play Black! Your pieces are at the bottom.";
const HINT_NOTE = "Hints are fine! You'll just get fewer ★.";

const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
/** Canonical identity of a move: from+to(+promotion), independent of SAN spelling. */
const moveKey = (m) => m.from + m.to + (m.promotion || "");

/**
 * Validate a puzzle once and resolve its solution / wrong-move SANs against its position.
 * Returns { puzzle, solKeys:Set, wrong:Map(key -> text), mate } or null (and logs) if it is unusable.
 */
function preparePuzzle(puzzle, srcLesson) {
  const id = puzzle && puzzle.id;
  let fen;
  try { fen = new Chess(puzzle.fen).fen(); } catch (err) { console.error(`[puzzle ${id}] bad FEN, skipping:`, err && err.message); return null; }
  const tryMove = (f, san) => { try { return new Chess(f).move(san) || null; } catch { return null; } };
  /** One player step: solutions (SAN list) + wrong-move texts resolved against position `f`. */
  const buildStep = (f, sols, wrongObj, what) => {
    const solKeys = new Set();
    let allMate = true, allCapture = true;
    for (const sn of sols) {
      const m = tryMove(f, sn);
      if (!m) { console.error(`[puzzle ${id}] cannot parse ${what} "${sn}" in position ${f}`); continue; }
      solKeys.add(moveKey(m));
      const c = new Chess(f); c.move(sn);
      if (!c.isCheckmate()) allMate = false;
      if (!m.captured) allCapture = false;
    }
    if (!solKeys.size) return null;
    const wrong = new Map();
    for (const [k, v] of Object.entries(wrongObj || {})) { const m = tryMove(f, k); if (m) wrong.set(moveKey(m), v); }
    return { fen: f, solKeys, wrong, mate: allMate, allCapture };
  };

  if (Array.isArray(puzzle.moves) && puzzle.moves.length === 3 && !puzzle.solutions) {
    // 2-move puzzle: player move, scripted opponent reply, player move.
    const c = new Chess(fen);
    let m1, reply, m3;
    try { m1 = c.move(puzzle.moves[0]); reply = c.move(puzzle.moves[1]); } catch { /* handled below */ }
    if (!m1 || !reply) { console.error(`[puzzle ${id}] cannot play moves ${JSON.stringify(puzzle.moves)} from ${puzzle.fen}`); return null; }
    const fen2 = c.fen();
    const s1 = buildStep(fen, [puzzle.moves[0]], puzzle.wrong, "moves[0]");
    const s2 = buildStep(fen2, [puzzle.moves[2]], puzzle.wrong, "moves[2]");
    if (!s1 || !s2) { console.error(`[puzzle ${id}] unusable 2-move puzzle, skipping`); return null; }
    // wrong texts are resolved at the position they apply to; a key legal at both steps applies to both
    s1.mate = false;                         // step 1 accepts only the scripted move
    return { puzzle, lesson: srcLesson, ...s1, turn: new Chess(fen).turn(), twoMove: true, replySan: reply.san, step2: s2 };
  }

  const st = buildStep(fen, puzzle.solutions || [], puzzle.wrong, "solution");
  if (!st) { console.error(`[puzzle ${id}] no usable solution, skipping`); return null; }
  // wrong keys that don't parse are reported like before
  for (const k of Object.keys(puzzle.wrong || {})) if (!tryMove(fen, k)) console.error(`[puzzle ${id}] cannot parse wrong-move key "${k}" in position ${puzzle.fen}`);
  // "every solution is a capture" lets us give truthful generic feedback to a non-capturing wrong move
  return { puzzle, lesson: srcLesson, ...st, turn: new Chess(fen).turn() };
}

/** All puzzles a lesson (or unit challenge) can draw from. */
export function puzzlePool(lesson, unit) {
  return poolWithSource(lesson, unit).map((e) => e.puzzle);
}
/** Pool entries { puzzle, src } where `src` is the lesson a puzzle belongs to (matters for Unit Challenges). */
function poolWithSource(lesson, unit) {
  const lessons = lesson.review ? unit.lessons.filter((l) => !l.review) : [lesson];
  return lessons.flatMap((l) => (l.puzzles || []).map((puzzle) => ({ puzzle, src: l })));
}

// ------------------------------------------------------------------ teach cards

/**
 * Show teach cards in a full-screen overlay.
 * onDone() is called after the last card. If `closable`, there is an X (used by the Tip button).
 */
export function showTeach(cards, { unit, label = "", closable = false, onDone = () => {} }) {
  let i = 0;
  const overlay = h("div", { class: "teach", style: { "--unit": unit.color } });
  document.body.appendChild(overlay);

  let closed = false;
  let demoToken = 0;   // cancels a running mini-demo when the card changes
  let lockUntil = 0;   // swallow a second tap on a button that was re-rendered under the finger
  const tapOk = () => { const t = performance.now(); if (closed || t < lockUntil) return false; lockUntil = t + 450; return true; };
  function close() {
    if (closed) return;
    closed = true;
    overlay.classList.add("out");
    setTimeout(() => { overlay.remove(); onDone(); }, 200);
  }

  function render() {
    demoToken++;
    const c = cards[i];
    const last = i === cards.length - 1;
    let replayEl = null;
    overlay.textContent = "";
    const card = h("div", { class: "teach-card card-in" },
      h("div", { class: "teach-head" },
        mascotImg(i === 0 ? "happy" : "neutral", "teach-mascot"),
        h("div", { class: "teach-titles" }, label && h("div", { class: "teach-lesson" }, label), h("h2", {}, c.title))),
      h("p", { class: "teach-text" }, c.text));
    if (c.fen) {
      const holder = h("div", { class: "teach-board" });
      card.appendChild(holder);
      const b = createBoard(holder, { interactive: false });
      b.setPosition(c.fen, c.orientation || "w");      // teach boards show White's view unless a card says "b"
      b.setHighlights(c.highlights || []);
      b.setArrows(c.arrows || []);              // [from, to] or [from, to, "red"|"green"|"blue"]
      b.setLabels(c.labels || {});              // e.g. { a2: "1", b2: "3" } value badges
      if (Array.isArray(c.moves) && c.moves.length) {
        // Optional animated mini-demo: play the SAN moves one after another, then offer a Replay button.
        const token = ++demoToken;
        const replay = h("button", { class: "btn btn-blue demo-replay hidden", onclick: () => { if (!tapOk()) return; play("tap"); run(); } }, "↻ Replay");
        replayEl = replay;                       // lives in the footer, off the board
        const run = () => {
          const my = ++demoToken;
          replay.classList.add("hidden");
          b.setPosition(c.fen, c.orientation || "w"); b.setArrows(c.arrows || []); b.setHighlights(c.highlights || []);
          c.moves.forEach((san, k) => setTimeout(() => {
            if (closed || my !== demoToken) return;
            b.setArrows([]); b.setHighlights([]);
            if (b.playSan(san)) play("move");
            if (k === c.moves.length - 1) setTimeout(() => { if (!closed && my === demoToken) replay.classList.remove("hidden"); }, 500);
          }, 900 + k * 1000));
        };
        void token;
        run();
      }
    }
    overlay.append(...[
      closable && h("button", { class: "icon-btn teach-close", "aria-label": "Close", onclick: () => { if (!tapOk()) return; play("tap"); close(); } }, "✕"),
      card,
      h("div", { class: "teach-footer" },
        replayEl,
        cards.length > 1 && h("div", { class: "dots" }, cards.map((_, k) => h("span", { class: "dot" + (k === i ? " on" : "") }))),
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
export function startLesson({ lesson, unit, mount, onExit, hasNext = () => false, hasBoss = () => false }) {
  // Gentle start: the first puzzle is the lesson's first White-to-move puzzle (authors put an easy one first);
  // in a Unit Challenge it is a random White-to-move one. The rest are shuffled and Black-to-move puzzles are
  // kept out of the first slots (slots 1-2; in the very first lesson, 1-4). Unusable puzzles are skipped.
  const usable = poolWithSource(lesson, unit).map((e) => preparePuzzle(e.puzzle, e.src)).filter(Boolean);
  const whites = usable.filter((i) => i.turn === "w");
  const first = lesson.review && whites.length ? pick(whites) : (whites[0] || usable[0]);
  const rest = shuffle(usable.filter((i) => i !== first));
  const pool = first ? [first, ...rest.slice(0, LESSON_SIZE - 1)] : [];
  const spare = rest.slice(LESSON_SIZE - 1);              // not drawn, but can stand in for a Black puzzle
  const calm = lesson.id === "u1-l1" ? 4 : 2;
  for (let k = 1; k < Math.min(calm, pool.length); k++) {
    if (pool[k].turn !== "b") continue;
    let j = pool.findIndex((x, idx) => idx > k && x.turn === "w");
    if (j > 0) { [pool[k], pool[j]] = [pool[j], pool[k]]; continue; }
    j = spare.findIndex((x) => x.turn === "w");
    if (j >= 0) { const t = pool[k]; pool[k] = spare[j]; spare[j] = t; }
  }
  store.setFlag("welcomed");     // starting any lesson dismisses the first-run welcome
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
  let combo = 0;                  // puzzles solved first try in a row
  let noteTimer = 0;              // restores the prompt after a temporary bubble message
  let current = null;             // { puzzle, info, retry }
  let locked = true;
  let paused = false;             // quit dialog open
  let stepIdx = 0;                // 0 = first move, 1 = second move of a 2-move puzzle
  const curStep = () => (stepIdx === 1 && current.info.twoMove ? current.info.step2 : current.info);

  const hasTeach = !!(lesson.teach && lesson.teach.length);

  // ---- DOM
  const mascot = mascotImg("neutral", "coach-mascot");
  const bubbleText = h("div", { class: "bubble-text" });
  const retryBadge = h("div", { class: "retry-badge hidden" }, "Let's try that one again!");
  const bubbleNote = h("div", { class: "bubble-note hidden" });     // one-time friendly notes
  const stepDot1 = h("span", { class: "step-dot" }), stepDot2 = h("span", { class: "step-dot" });
  const stepLabel = h("span", {}, "2 moves");
  const stepChip = h("div", { class: "step-chip hidden", "aria-label": "This puzzle has two moves" }, stepDot1, stepDot2, stepLabel);
  const turnChip = h("div", { class: "turn-chip" });             // "You play White/Black" pill (top row)
  const turnIcon = h("img", { class: "turn-icon", alt: "" });
  const turnLabel = h("span", {});
  turnChip.append(turnIcon, turnLabel);
  const lessonLabel = lesson.review ? "" : `LESSON ${unit.lessons.indexOf(lesson) + 1} · ${lesson.title.toUpperCase()}`;
  const sheetChip = h("div", { class: "combo-chip hidden" });
  const progressFill = h("div", { class: "progress-fill" });
  const progress = h("div", { class: "progress" }, progressFill);
  const boardHolder = h("div", { class: "board-holder" });
  const hintLabel = h("span", {}, "Hint");
  const hintBtn = h("button", { class: "btn btn-yellow btn-action", onclick: onHint }, h("span", { class: "ico" }, "💡"), hintLabel);
  const tipBtn = hasTeach && h("button", { class: "btn btn-blue btn-action", onclick: onTip }, h("span", { class: "ico" }, "📖"), "Tip");
  const sheetIcon = mascotImg("happy", "sheet-pip");       // Pip pops over the sheet edge (happy on correct, oops on wrong)
  const sheetTitle = h("div", { class: "sheet-title" });
  const sheetText = h("div", { class: "sheet-text" });
  const sheetBtn = h("button", { class: "btn btn-big sheet-btn" });
  const sheet = h("div", { class: "sheet" }, h("div", { class: "sheet-inner" },
    h("div", { class: "sheet-body" }, sheetIcon, h("div", { class: "sheet-copy" }, sheetTitle, sheetChip, sheetText)), sheetBtn));

  const screen = h("div", { class: "screen lesson", style: { "--unit": unit.color } },
    h("header", { class: "lesson-top" },
      h("button", { class: "icon-btn", "aria-label": "Quit lesson", onclick: onQuit }, "✕"),
      progress, stepChip, turnChip),
    h("section", { class: "lesson-panel" },
      h("div", { class: "coach" }, mascot,
        h("div", { class: "bubble" }, bubbleNote, bubbleText, retryBadge)),
      h("div", { class: "lesson-actions" }, hintBtn, tipBtn)),
    boardHolder,
    sheet);
  mount.textContent = "";
  mount.appendChild(screen);

  const board = createBoard(boardHolder, {
    interactive: false,
    onMove: handleMove,
    onSelect: () => play("tap"),
    onOpponentTap: onOpponentTap,
  });

  // ---- puzzle lifecycle
  function showPuzzle() {
    current = queue[0];
    const p = current.puzzle;
    stepIdx = 0;
    stepChip.classList.toggle("hidden", !current.info.twoMove);
    stepChip.classList.remove("ok"); stepDot1.classList.remove("on"); stepDot2.classList.remove("on"); stepLabel.textContent = "2 moves";
    board.setPosition(p.fen);
    board.setInteractive(true);
    locked = false;
    const turn = board.turn;
    turnChip.className = "turn-chip " + (turn === "w" ? "white" : "black");
    turnIcon.src = `assets/pieces/${turn === "w" ? "wK" : "bK"}.svg`;     // your own king
    turnLabel.textContent = turn === "w" ? "You play White" : "You play Black";
    clearTimeout(noteTimer); restoreText = null;
    setBubble(p.prompt || (current.info.lesson && current.info.lesson.prompt) || lesson.prompt || "Find the best move!");
    board.setHighlights(p.highlights || []);          // optional per-puzzle markers (e.g. the threatened piece)
    board.setArrows(p.arrows || []);
    // First Black-to-move puzzle ever: a one-time friendly heads-up.
    if (turn === "b" && !store.getFlag("blackIntro")) {
      store.setFlag("blackIntro");
      setNote(BLACK_INTRO, true);                   // inline, inside Pip's bubble (the bottom is hidden by the sheet)
      turnChip.classList.add("attn");
    }
    retryBadge.classList.toggle("hidden", !current.retry);
    hintBtn.disabled = false;
    setHintUsed(false);
    hideSheet();
    setMascot(mascot, "neutral");
    screen.classList.remove("done");
    updateProgress();
  }

  function setHintUsed(used) { hintBtn.classList.toggle("used", used); hintLabel.textContent = used ? "Hint ✓" : "Hint"; }
  function setBubble(text) { bubbleText.textContent = text; bubbleText.classList.toggle("long", text.length > 70); bubbleNote.classList.add("hidden"); }
  function setNote(text, inline = false) { bubbleNote.textContent = text; bubbleNote.classList.toggle("inline", inline); bubbleNote.classList.remove("hidden"); }

  function updateProgress() {
    const prev = shown;
    shown = Math.max(shown, done / (total + extras));   // monotonic: re-queues may slow it, never reverse it
    progressFill.style.width = `${shown * 100}%`;
    if (shown > prev) {                                  // pulse + sparkle when the bar advances
      progress.classList.remove("advance"); void progress.offsetWidth; progress.classList.add("advance");
    }
  }

  function handleMove(move) {
    if (locked || paused || !alive) return false;
    const S = curStep();
    const ok = S.solKeys.has(moveKey(move)) || (S.mate && /#$/.test(move.san));   // any mate is a fine answer in a mate puzzle
    if (ok) return current.info.twoMove && stepIdx === 0 ? onFirstStepCorrect(move) : onCorrect(move);
    onWrong(move);
    return false;
  }

  /** 2-move puzzles: first move was right -> Pip says the step line, the opponent replies, then the player moves again. */
  function onFirstStepCorrect(move) {
    locked = true;
    board.setInteractive(false);
    play("move");
    const { puzzle: p, info } = current;
    setMascot(mascot, "happy");
    board.setHighlights([]); board.setArrows([]);
    clearTimeout(noteTimer); restoreText = null;
    setBubble("Yes! Now watch…");
    stepDot1.classList.add("on");                         // tick: move 1 was right
    stepChip.classList.remove("pop"); void stepChip.offsetWidth; stepChip.classList.add("pop", "ok");
    stepLabel.textContent = "Move 1 ✓";
    const worth = move && move.captured ? PIECE_VALUE[move.captured] : 0;
    if (worth) later(() => board.floatText(move.to, `+${worth}`), 120);
    later(() => play("correct", { step: 0 }), 150);
    later(() => {
      board.playSan(info.replySan);                    // the opponent's scripted reply (~260 ms animation)
      play("move");
    }, 750);
    later(() => {                                      // as soon as the reply has landed
      stepIdx = 1;
      setBubble((p.step ? p.step + " " : "") + "Your turn!");
      stepLabel.textContent = "Move 2";
      setMascot(mascot, "neutral");
      hintBtn.disabled = false;
      setHintUsed(false);
      board.setInteractive(true);
      locked = false;
    }, 1030);
    return true;                              // accept the move: the board animates it in
  }

  function onCorrect(move) {
    locked = true;
    board.setInteractive(false);
    play("move");
    const p = current.puzzle;
    // Combo: solved first try (no wrong move, no hint, not a re-shown puzzle) extends the run.
    const clean = !current.retry && !missed.has(p) && !hinted.has(p);
    combo = clean ? combo + 1 : 0;
    later(() => play("correct", { step: Math.min(Math.max(combo - 1, 0), MAX_COMBO_STEP) }), 150);
    setMascot(mascot, "happy");
    board.setHighlights([]);                               // hint / puzzle markers are done once the move lands
    done++;
    updateProgress();
    // Captures float their point value up from the captured square.
    const worth = move && move.captured ? PIECE_VALUE[move.captured] : 0;
    if (worth) later(() => board.floatText(move.to, `+${worth}`), 120);
    // Show the sheet once the piece has landed.
    later(() => {
      // payoff: optional green follow-up arrows (e.g. the fork's next captures) while the sheet is open
      if (p.after && p.after.length) board.setArrows(p.after.map((a) => [a[0], a[1], a[2] || "green"]));
      sheetChip.classList.toggle("hidden", combo < 3);
      sheetChip.textContent = `🔥 ${combo} in a row!`;
      showSheet("good", current.retry ? "Got it this time!" : pick(PRAISE), p.explain || "", "Continue", next);
    }, worth ? 750 : 420);      // after a capture, wait so the "+N" float is seen before the sheet slides up
    return true;
  }

  function onWrong(move) {
    locked = true;
    board.setInteractive(false);
    const { puzzle: p, info } = current;
    const S = curStep();
    mistakes++;
    missed.add(p);
    play("wrong");
    combo = 0;
    board.setMarks([move.from, move.to]);                  // red outline on the tried squares
    later(() => setMascot(mascot, "oops"), 450);           // change the face only after the piece snapped back

    // Explanation priority: tailored puzzle text -> automatic feedback -> generic.
    let msg = S.wrong.get(moveKey(move)) || null;
    if (!msg) msg = explainWrongMove(S.fen, move.san, { mateLesson: S.mate });
    // then the lesson's own fallback (+ the hint), then the capture-lesson line, then just the hint
    const stepHint = stepIdx === 1 && info.twoMove ? (p.hint2 || p.hint) : p.hint;
    const hintPart = stepHint ? "Hint: " + stepHint : "";
    const lessonFb = (info.lesson && info.lesson.wrongFallback) || lesson.wrongFallback;
    if (!msg && lessonFb && !(stepIdx === 1 && info.twoMove)) msg = lessonFb + (hintPart ? " " + hintPart : "");
    if (!msg && S.allCapture && !move.captured) msg = "That move doesn't capture anything. Look for a capture!";
    if (!msg) msg = hintPart || "Take another look at the board.";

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
    board.setMarks([]);
    hintBtn.disabled = false;                 // showSheet() disabled it; Hint works again after a wrong move
    board.setInteractive(true);
    locked = false;
    setMascot(mascot, "neutral");
  }

  function next() {
    if (!alive) return;
    board.setArrows([]);
    queue.shift();
    if (queue.length === 0) return finish();
    showPuzzle();
  }

  // ---- sheet
  function showSheet(kind, title, text, btnLabel, handler) {
    sheet.className = "sheet show " + kind;
    if (kind !== "good") sheetChip.classList.add("hidden");
    setMascot(sheetIcon, kind === "good" ? "cheer" : "oops");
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
    if (locked || paused) return;
    play("tap");
    const p = current.puzzle;
    if (!hinted.has(p)) { hinted.add(p); mistakes++; }
    clearTimeout(noteTimer); restoreText = null;
    const S = curStep();
    setBubble("💡 " + ((stepIdx === 1 && current.info.twoMove ? (p.hint2 || p.hint) : p.hint) || "Look at every piece carefully!"));
    if (!store.getFlag("hintNote")) { store.setFlag("hintNote"); setNote(HINT_NOTE); }   // one-time reassurance
    setMascot(mascot, "neutral");
    // Visual hint too: pulse the square of the piece to move.
    const from = [...S.solKeys][0].slice(0, 2);
    board.setHighlights([...(p.highlights || []), from]);
    setHintUsed(true);
  }

  /** Player tapped a piece they can't move: wobble (board) + a short reminder, then restore the bubble. */
  let restoreText = null;
  function onOpponentTap() {
    if (locked || paused || !alive) return;
    const side = board.turn === "w" ? "white" : "black";
    if (restoreText === null) restoreText = bubbleText.textContent;     // keep the first text across repeated taps
    const mine = side === "white" ? "black" : "white";
    bubbleText.textContent = `That's a ${mine} piece! You play ${side[0].toUpperCase() + side.slice(1)} — tap one of your ${side} pieces first.`;
    bubbleText.classList.toggle("long", true);
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      if (alive && restoreText !== null) { bubbleText.textContent = restoreText; bubbleText.classList.toggle("long", restoreText.length > 70); }
      restoreText = null;
    }, 3000);
  }

  function onTip() {
    play("tap");
    showTeach(lesson.teach, { unit, label: lessonLabel, closable: true });
  }

  let quitting = false;
  async function onQuit() {
    if (quitting || !alive) return;
    quitting = true;
    play("tap");
    paused = true;
    const yes = await confirmDialog({
      title: "Quit this lesson?",
      text: "You'll lose your progress in this lesson.",
      yes: "Quit", no: "Keep going", danger: true,
    });
    quitting = false;
    if (yes) { leave(); board.destroy(); onExit(null); } else paused = false;
  }

  // ---- finish
  function finish() {
    leave();
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    const firstTry = total - missed.size;
    const accuracy = Math.round((firstTry / total) * 100);
    const rec = store.recordLesson(lesson.id, stars);
    showComplete({ stars, firstTry, accuracy, rec });
  }

  let exited = false;
  const soon = (fn, ms) => setTimeout(() => { if (!exited) fn(); }, ms);   // complete-screen timers (lesson is already "dead")
  function showComplete({ stars, firstTry, accuracy, rec }) {
    confetti();
    const line = stars === 3 ? "Perfect!" : stars === 2 ? "Great work!" : "Nice effort!";
    const starsEl = starsRow(stars, "big");
    // Stars pop in one after another, each with an ascending ding synced to its pop.
    [...starsEl.children].forEach((st, i) => { st.style.animationDelay = `${0.35 + i * 0.25}s`; });
    for (let i = 0; i < stars; i++) soon(() => play("ding", { i }), 350 + i * 250);
    soon(() => play("fanfare"), 350 + stars * 250 + 150);
    const boss = !!lesson.review && hasBoss();       // after a Unit Challenge: offer the (optional) boss game first
    const next = hasNext() || boss;
    const go = (wantNext) => () => { if (exited) return; exited = true; play("tap"); onExit({ stars, accuracy, firstTry, next: wantNext }); };
    mount.textContent = "";
    mount.appendChild(h("div", { class: "screen complete", style: { "--unit": unit.color } },
      h("div", { class: "complete-inner" },
        mascotImg("cheer", "complete-mascot bounce"),
        // Finishing a Unit Challenge is the "unit complete" moment; ordinary lessons show their name.
        h("h1", {}, lesson.review ? `Unit ${(/^u(\d+)/.exec(unit.id) || [])[1] || ""} complete!`.replace("Unit  ", "Unit ") : `${lesson.title} — done!`),
        h("p", { class: "complete-line" }, lesson.review ? `${unit.title} mastered!` : line),
        starsEl,
        stars < 3 && h("p", { class: "complete-soft" }, "Play again for 3 ★"),
        h("div", { class: "stat-row" },
          h("div", { class: "stat" }, h("div", { class: "stat-num" }, `${firstTry} of ${total}`), h("div", { class: "stat-label" }, "right first try")),
          h("div", { class: "stat" }, h("div", { class: "stat-num" }, "🔥 " + rec.streak), h("div", { class: "stat-label" }, rec.streakIncreased ? "Streak grew!" : "Day streak"))),
        next && h("button", { class: "btn btn-green btn-big complete-btn", onclick: go(true) }, boss ? "Fight the boss! ▶" : "Next lesson ▶"),
        h("button", { class: "btn btn-big complete-btn " + (next ? "btn-ghost" : "btn-green"), onclick: go(false) }, "Map"))));
  }

  // ---- begin: teach cards first time only, then puzzles
  if (total === 0) { onExit(null); return; }
  if (hasTeach && !store.teachSeen(lesson.id)) {
    store.markTeachSeen(lesson.id);
    showPuzzle();
    locked = true; board.setInteractive(false);
    showTeach(lesson.teach, { unit, label: lessonLabel, onDone: () => { locked = false; board.setInteractive(true); } });
  } else {
    showPuzzle();
  }
}
