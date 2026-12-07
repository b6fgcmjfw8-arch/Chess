// game.js — boss games: a full game against a friendly bot, with Pip as the coach.
//
//   import { startBoss, BOSSES } from "./game.js";
//   startBoss({ level, unit, mount, onExit })      // mount = empty container element; onExit() returns to the map
//
// Flow: pre-game card (colour choice / resume) -> game screen -> end screen.
// The engine modules (bot.js, coach.js, engine.js) are imported lazily, so a slow or missing engine can
// never stop the screen from opening: the bot falls back to simple moves and the coach to silence.

import { Chess } from "./vendor/chess.js";
import { createBoard } from "./board.js";
import * as store from "./storage.js";
import { play } from "./sound.js";
import { confetti } from "./confetti.js";
import { h, mascotImg, setMascot, confirmDialog } from "./ui.js";

/** The six bosses (level = unit number). */
export const BOSSES = {
  1: { name: "Pawny the Rookie Bot", short: "Pawny", tag: "I just learned how the pieces move. Let's play!" },
  2: { name: "Rusty the Rook Bot", short: "Rusty", tag: "Beep boop! I love long straight lines." },
  3: { name: "Sir Gallop the Knight Bot", short: "Sir Gallop", tag: "Neigh! I can jump over anything!" },
  4: { name: "Bishop Beep", short: "Beep", tag: "Zoom! I zip along the diagonals." },
  5: { name: "Queenie the Queen Bot", short: "Queenie", tag: "The queen is the strongest piece. Ready?" },
  6: { name: "Grand Bot", short: "Grand Bot", tag: "Very few kids have beaten me. Good luck!" },
};
export const bossInfo = (level) => ({ ...(BOSSES[level] || BOSSES[1]), level, avatar: `assets/boss/bot${BOSSES[level] ? level : 1}.svg` });

const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const NAME = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen" };
const MIN_THINK_MS = 650;          // the bot always "thinks" at least this long
const COACH_TIMEOUT_MS = 6000;     // a slow engine never blocks play
const BOT_TIMEOUT_MS = 12000;
const SIDE = { w: "White", b: "Black" };

let lastChoice = "w";              // remembered colour choice: "w" | "b" | "r"

// ---------------------------------------------------------------- engine modules (lazy, optional)
let brains = null;
let brainsReady = null;            // the loaded modules (once available), for quick synchronous peeks
function loadBrains() {
  if (brains) return brains;
  brains = (async () => {
    const out = { bot: null, coach: null, engine: null };
    await Promise.all(["bot", "coach", "engine"].map((n) => import(`./${n}.js`).then((m) => { out[n] = m; }).catch((e) => console.warn(`[game] ${n}.js unavailable`, e && e.message))));
    if (out.engine && out.engine.init) Promise.resolve().then(() => out.engine.init()).catch(() => {});
    return out;
  })();
  brains.then((o) => { brainsReady = o; });
  return brains;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function withTimeout(p, ms, fallback) {
  return new Promise((resolve) => {
    const t = setTimeout(() => resolve(fallback), ms);
    Promise.resolve(p).then((v) => { clearTimeout(t); resolve(v); }, () => { clearTimeout(t); resolve(fallback); });
  });
}

const uciOf = (m) => m.from + m.to + (m.promotion || "");

/** Rebuild a game by replaying saved UCI moves from the start. Returns a Chess or null if anything is off. */
function replay(moves) {
  const c = new Chess();
  try {
    for (const u of moves) if (!c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })) return null;
  } catch { return null; }
  return c;
}
/** A saved game for this level that is still valid and unfinished (a bad or finished one is discarded). */
function validSaved(level) {
  const g = store.getGame(level);
  if (!g) return null;
  const c = replay(g.moves);
  if (!c || c.isGameOver() || c.fen() !== g.fen) { store.clearGame(level); return null; }
  return { ...g, chess: c };
}

const pieceUrl = (color, type) => `assets/pieces/${color}${type.toUpperCase()}.svg`;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------------------------------------------------------------- public entry
export function startBoss({ level, unit, mount, onExit }) {
  const boss = bossInfo(level);
  const color = unit && unit.color ? unit.color : "#7b4dff";
  let alive = true;
  let exited = false;
  loadBrains();
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms); timers.add(id); return id; };

  function leave() {
    alive = false;
    timers.forEach(clearTimeout); timers.clear();
    brains && brains.then((b) => { try { b.engine && b.engine.stop && b.engine.stop(); } catch { /* ignore */ } });
  }
  let sessionWon = false;                // did the kid win a game during this visit?
  function exit() {
    if (exited) return;
    exited = true;
    play("tap");
    leave();
    onExit && onExit({ won: sessionWon });
  }

  /** Ignore a double-tap that lands on a freshly shown screen. */
  const freshGuard = () => { const born = performance.now(); return () => performance.now() - born > 380; };

  // ================================================================ pre-game card
  function showSetup() {
    if (!alive) return;
    const tapOk = freshGuard();
    const saved = validSaved(level);
    const rec = store.getBoss(level);
    let choice = lastChoice;
    let busy = false;

    const choices = [["w", "wK", "White"], ["b", "bK", "Black"], ["r", null, "Random"]];
    const chipEls = choices.map(([key, piece, label]) => {
      const b = h("button", { class: "as-chip" + (choice === key ? " on" : ""), "aria-pressed": choice === key ? "true" : "false", "data-choice": key,
        onclick: () => { if (busy) return; play("tap"); choice = key; lastChoice = key; chipEls.forEach((c) => { const on = c.dataset.choice === choice; c.classList.toggle("on", on); c.setAttribute("aria-pressed", String(on)); }); } },
        piece ? h("img", { src: `assets/pieces/${piece}.svg`, alt: "" }) : h("span", { class: "dice" }, "🎲"),
        h("span", {}, label));
      return b;
    });

    const go = async (resume) => {
      if (!tapOk() || busy) return;
      busy = true;
      play("tap");
      if (!resume && saved) {
        const yes = await confirmDialog({ title: "Start a new game?", text: `Your unfinished game against ${boss.short} will be erased.`, yes: "New game", no: "Keep it" });
        if (!alive) return;
        if (!yes) { busy = false; return; }
      }
      showGame(resume ? saved : null, choice);
    };

    const stats = rec.wins > 0
      ? h("div", { class: "setup-rec won" }, "🏆 Beaten" + (rec.wins > 1 ? ` ×${rec.wins}` : "") + " — play again for fun!")
      : h("div", { class: "setup-rec" }, "Beat me to win a trophy! 🏆");

    mount.textContent = "";
    mount.appendChild(h("div", { class: "screen game-setup", style: { "--unit": color } },
      h("button", { class: "icon-btn g-back", "aria-label": "Back to the map", onclick: () => { if (tapOk()) exit(); } }, "✕"),
      h("div", { class: "setup-card" },
        h("div", { class: "setup-ribbon" }, `LEVEL ${level}`),
        h("img", { class: "setup-avatar", src: boss.avatar, alt: "" }),
        h("h2", {}, boss.name),
        h("p", { class: "setup-tag" }, `“${boss.tag}”`),
        stats,
        saved && h("button", { class: "btn btn-orange btn-big", onclick: () => go(true) }, `Resume game (move ${Math.floor(saved.moves.length / 2) + 1})`),
        h("div", { class: "as-label" }, saved ? "…or start a new game. Play as:" : "Play as:"),
        h("div", { class: "as-row" }, chipEls),
        h("button", { class: "btn btn-green btn-big", onclick: () => go(false) }, saved ? "New game" : "Let's play!"))));
  }

  // ================================================================ game screen
  function showGame(saved, choice) {
    if (!alive) return;
    const tapOk = freshGuard();
    const chess = saved ? saved.chess : new Chess();
    const myColor = saved ? saved.color : choice === "r" ? (Math.random() < 0.5 ? "w" : "b") : choice;
    const botColor = myColor === "w" ? "b" : "w";
    let gen = 0;                        // bumps whenever pending async work must be dropped
    let over = false;
    let thinking = false;
    let coachOpen = false;
    let lastComment = "";
    let goodStreak = 0;                 // kid moves since the last praise
    let aheadCount = 0, aheadNudged = false;
    let reviewing = false;              // coach review / sheet pending: leaving is blocked until it is settled
    let lastKidCapSq = null;            // square of the kid's latest capture (to spot even recaptures)
    let quitting = false;
    let endOverlay = null;
    let guardUntil = 0;                 // taps on Resign / New game are ignored briefly after the coach sheet closes

    // ---- DOM
    const mascot = mascotImg("neutral", "g-pip-img");
    const bubbleText = h("div", { class: "g-bubble-text" });
    const botAvatar = h("img", { class: "g-avatar", src: boss.avatar, alt: "" });
    const oppSub = h("div", { class: "g-sub" });
    const oppCaps = h("div", { class: "g-caps" });
    const oppScore = h("div", { class: "g-score hidden" });
    const meCaps = h("div", { class: "g-caps" });
    const meScore = h("div", { class: "g-score hidden" });
    const oppBox = h("div", { class: "g-side g-opp" }, botAvatar,
      h("div", { class: "g-who" }, h("div", { class: "g-name" }, boss.short), oppSub), oppCaps, oppScore);
    const meBox = h("div", { class: "g-side g-me" },
      h("div", { class: "g-me-icon " + (myColor === "w" ? "white" : "black") }, h("img", { src: pieceUrl(myColor, "k"), alt: "" })),
      h("div", { class: "g-who" }, h("div", { class: "g-name" }, "You"), h("div", { class: "g-sub" }, `playing ${SIDE[myColor]}`)), meCaps, meScore);
    const checkPill = h("div", { class: "g-check hidden" }, "Check!");
    const boardHolder = h("div", { class: "board-holder g-board" }, checkPill);
    const resignBtn = h("button", { class: "btn btn-ghost btn-action", onclick: onResign }, h("span", { class: "ico" }, "🏳️"), "Resign");
    const newBtn = h("button", { class: "btn btn-blue btn-action", onclick: onNew }, h("span", { class: "ico" }, "🔄"), "New game");
    const actionsEl = h("div", { class: "g-actions" }, resignBtn, newBtn);

    // coach sheet (bottom dock in portrait, right panel in landscape)
    const sheetPip = mascotImg("oops", "sheet-pip");
    const sheetTitle = h("div", { class: "sheet-title" }, "Wait a second!");
    const sheetText = h("div", { class: "sheet-text" });
    const takeBackBtn = h("button", { class: "btn btn-orange sheet-btn" }, "↩ Take it back");
    const keepBtn = h("button", { class: "btn btn-ghost sheet-btn" }, "Keep playing");
    const sheet = h("div", { class: "sheet bad game-sheet" }, h("div", { class: "sheet-inner" },
      h("div", { class: "sheet-body" }, sheetPip, h("div", { class: "sheet-copy" }, sheetTitle, sheetText)),
      h("div", { class: "sheet-btns" }, takeBackBtn, keepBtn)));

    const screen = h("div", { class: "screen game", style: { "--unit": color } },
      h("header", { class: "game-top" },
        h("button", { class: "icon-btn", "aria-label": "Back to the map (your game is saved)", onclick: onQuit }, "✕"),
        h("div", { class: "g-title" }, h("b", {}, boss.name), h("span", { class: "g-lv" }, `Level ${level}`))),
      h("section", { class: "g-panel" },
        oppBox,
        h("div", { class: "g-pip" }, mascot, h("div", { class: "g-bubble" }, bubbleText)),
        meBox,
        actionsEl),
      boardHolder, sheet);
    mount.textContent = "";
    mount.appendChild(screen);

    const board = createBoard(boardHolder, { interactive: false, onMove: onUserMove, onSelect: () => play("tap"), onOpponentTap });

    // ---- view helpers
    function say(text, pose) {
      lastComment = text;
      bubbleText.textContent = text;
      bubbleText.classList.toggle("long", text.length > 62);
      if (pose) setMascot(mascot, pose);
    }
    function sayNew(options, pose) {
      const fresh = options.filter((t) => t !== lastComment);
      say(pick(fresh.length ? fresh : options), pose);
    }
    function setThinking(on) {
      thinking = on;
      botAvatar.classList.toggle("thinking", on);
      oppBox.classList.toggle("thinking", on);
      oppSub.innerHTML = "";
      if (on) oppSub.append("thinking", h("span", { class: "think-dots" }, h("i", {}, "."), h("i", {}, "."), h("i", {}, ".")));
      else oppSub.textContent = `Level ${level}`;
      renderTurn();
    }
    function renderTurn() {
      const t = over || coachOpen ? null : chess.turn();
      oppBox.classList.toggle("active", t === botColor);
      meBox.classList.toggle("active", t === myColor);
    }
    function material() {
      const m = { w: 0, b: 0 };
      for (const row of chess.board()) for (const p of row) if (p) m[p.color] += VAL[p.type];
      return m;
    }
    function capIcons(types, color) {
      const order = "qrbnp";
      const sorted = [...types].sort((a, b) => order.indexOf(a) - order.indexOf(b));
      return sorted.map((t, i) => h("img", { class: "cap" + (i > 0 && sorted[i - 1] === t ? " stack" : ""), src: pieceUrl(color, t), alt: "" }));
    }
    function renderStrips() {
      const mine = [], theirs = [];                       // pieces I captured / pieces the bot captured
      for (const m of chess.history({ verbose: true })) if (m.captured) (m.color === myColor ? mine : theirs).push(m.captured);
      meCaps.replaceChildren(...capIcons(mine, botColor));
      oppCaps.replaceChildren(...capIcons(theirs, myColor));
      const mat = material();
      const diff = mat[myColor] - mat[botColor];
      meScore.textContent = `+${diff}`; meScore.classList.toggle("hidden", diff <= 0);
      oppScore.textContent = `+${-diff}`; oppScore.classList.toggle("hidden", diff >= 0);
    }
    function kingSquare(c) {
      for (const row of chess.board()) for (const p of row) if (p && p.type === "k" && p.color === c) return p.square;
      return null;
    }
    function renderCheckMark() {
      const sq = chess.isCheck() ? kingSquare(chess.turn()) : null;      // isCheck also true when checkmated
      board.setMarks(sq ? [sq] : []);
    }
    function flashCheck(mate) {
      checkPill.textContent = mate ? "Checkmate!" : "Check!";
      checkPill.classList.remove("hidden", "pop"); void checkPill.offsetWidth; checkPill.classList.add("pop");
      later(() => checkPill.classList.add("hidden"), mate ? 2600 : 1500);
    }
    function inputOn(on) { board.setInteractive(on && !over && !coachOpen && !thinking && chess.turn() === myColor); }
    function persist() {
      if (over) return;
      store.saveGame(level, { fen: chess.fen(), moves: chess.history({ verbose: true }).map(uciOf), color: myColor });
    }

    // ---- game over detection
    function overInfo() {
      if (chess.isCheckmate()) return { kind: "mate", winner: chess.turn() === "w" ? "b" : "w" };
      if (chess.isStalemate()) return { kind: "stalemate", stuck: chess.turn() };
      if (chess.isInsufficientMaterial()) return { kind: "material" };
      if (chess.isThreefoldRepetition()) return { kind: "repeat" };
      if (chess.isDrawByFiftyMoves()) return { kind: "fifty" };
      return null;
    }

    // ---- a move was just played (by either side)
    function afterMove(res, who, fenBefore) {
      play("move");
      if (res.captured) later(() => play("pop"), 80);
      renderStrips();
      renderCheckMark();
      const info = overInfo();
      if (who === "bot" || info) comment(res, who, info);       // the kid's move is only commented once the coach has looked at it
      if (info) return finish(info);
      persist();
      renderTurn();
      if (res.san.includes("+") && who === "bot") { flashCheck(false); later(() => play("pop"), 120); }   // the kid's own check is announced after the coach has looked
    }

    function comment(res, who, info, praise = false) {
      if (info && info.kind === "mate") { if (res.san.includes("#")) flashCheck(true); return; }
      if (info) return;
      const check = res.san.includes("+");
      const cap = res.captured;
      if (who === "me") {
        lastKidCapSq = cap ? res.to : null;
        const mat = material(); const diff = mat[myColor] - mat[botColor];
        aheadCount = diff >= 9 ? aheadCount + 1 : 0;
        goodStreak++;
        if (res.promotion) sayNew(["A brand new queen! So strong!", "Promoted! Queens are awesome."], "cheer");
        else if (check) sayNew(["Check! The king has to escape.", "Check! Can they get out of it?"], "happy");
        else if (cap) {
          const v = VAL[cap];
          sayNew(v >= 3 ? [`You captured a ${NAME[cap]}! That's +${v}!`, `You won a ${NAME[cap]}!`] : ["You captured a pawn.", "Pawn captured (+1)."], "happy");
        } else if (aheadCount >= 3 && !aheadNudged) { aheadNudged = true; say("You're way ahead! Trade pieces and go for checkmate!", "happy"); }
        else if (praise && goodStreak >= 4 && Math.random() < 0.5) { goodStreak = 0; sayNew(["No problems there. Nice!", "Solid move!", "Keep it up!"], "happy"); }
      } else {
        const recapture = cap && lastKidCapSq === res.to;
        lastKidCapSq = null;
        if (res.promotion) sayNew([`Uh-oh, ${boss.short} made a new queen!`], "oops");
        else if (check) sayNew(["Check! Move your king, block, or capture the attacker.", "Check! Get your king out of it."], "oops");
        else if (recapture) sayNew(["Fair trade!", "A trade: you each lose a piece."], "neutral");
        else if (cap) sayNew([`${boss.short} took your ${NAME[cap]}. Can you win it back?`, `Oops, ${boss.short} captured your ${NAME[cap]}.`], "oops");
        else {
          // only when a capture that wins material for sure really exists (coach.winningCaptures)
          let free = [];
          try { free = brainsReady && brainsReady.coach && brainsReady.coach.winningCaptures ? brainsReady.coach.winningCaptures(chess.fen()) : []; } catch { free = []; }
          if (free.length && Math.random() < 0.7) sayNew(["Look for a free piece! 👀", "Is there a piece you can win for free?"], "happy");
          else sayNew(["Your turn!", "What will you do?", "Your move!"], "neutral");
        }
      }
    }

    // ---- the kid moves (called by the board; return true to accept)
    function onUserMove(m) {
      if (over || thinking || coachOpen || chess.turn() !== myColor) return false;
      const fenBefore = chess.fen();
      let res;
      try { res = chess.move({ from: m.from, to: m.to, promotion: m.promotion || "q" }); } catch { res = null; }
      if (!res) return false;
      inputOn(false);
      afterMove(res, "me", fenBefore);
      if (!over) later(() => replyFlow(fenBefore, res), 30);
      return true;
    }
    function onOpponentTap() {
      if (over || thinking || coachOpen) return;
      say(`That's ${boss.short}'s piece! Tap one of your ${SIDE[myColor].toLowerCase()} pieces.`, null);
    }

    // review (blunder coach) then the bot's reply
    async function replyFlow(fenBefore, kidRes) {
      const san = kidRes.san;
      const my = ++gen;
      reviewing = true;
      const t0 = performance.now();
      setThinking(true);
      const b = await brains;
      let rev = null;
      if (b.coach && b.coach.review) {
        rev = await withTimeout(b.coach.review(fenBefore, san, { level }), COACH_TIMEOUT_MS, null);
      }
      if (!alive || my !== gen) { reviewing = false; return; }
      // Only real blunders / mate problems get the Take-it-back prompt; a vague "warning" never interrupts play.
      if (rev && rev.message && rev.severity !== "warning") {
        setThinking(false);
        const choice = await askCoach(rev);
        reviewing = false;
        if (!alive || my !== gen) return;
        if (choice === "undo") return takeBack(fenBefore);
        setThinking(true);
        if (kidRes.san.includes("+")) flashCheck(false);
      } else {
        reviewing = false;
        if (kidRes.san.includes("+")) { flashCheck(false); play("pop"); }
        comment(kidRes, "me", null, !rev);                       // praise only when the coach found nothing wrong at all
      }
      await botMove(my, t0);
    }

    function askCoach(rev) {
      return new Promise((resolve) => {
        coachOpen = true;
        inputOn(false);
        play("wrong");
        sheetText.textContent = rev.message;
        if (rev.arrow && rev.arrow.from && rev.arrow.to) board.setArrows([[rev.arrow.from, rev.arrow.to, "red"]]);   // show what Pip is worried about
        setMascot(sheetPip, "oops");
        sheet.classList.add("show");
        screen.classList.add("sheet-open");
        renderTurn();
        resignBtn.disabled = newBtn.disabled = true;
        let decided = false;
        const openedAt = performance.now();
        const decide = (v) => () => {
          if (decided || !alive || performance.now() - openedAt < 450) return;   // not tappable while sliding in                  // one-shot: a double-tap can't decide twice
          decided = true; coachOpen = false;
          play("tap");
          board.setArrows([]);
          sheet.classList.remove("show"); screen.classList.remove("sheet-open");
          resignBtn.disabled = newBtn.disabled = false;
          guardUntil = performance.now() + 700;      // a double-tap must not hit the button that was underneath
          renderTurn();
          resolve(v);
        };
        takeBackBtn.onclick = decide("undo");
        keepBtn.onclick = decide("keep");
      });
    }

    /** Put the board in the current position, with the last move highlighted (the board only highlights moves it plays itself). */
    function syncBoard() {
      const hist = chess.history({ verbose: true });
      if (!hist.length) return board.setPosition(chess.fen(), myColor);
      const last = hist[hist.length - 1];
      const back = replay(hist.slice(0, -1).map(uciOf));
      board.setPosition((back || chess).fen(), myColor);
      if (back) board.commitMove(last.from, last.to);
      if (board.fen.split(" ")[0] !== chess.fen().split(" ")[0]) board.setPosition(chess.fen(), myColor);
    }

    function takeBack(fenBefore) {
      gen++;
      lastKidCapSq = null;
      chess.undo();
      syncBoard();
      renderStrips(); renderCheckMark(); persist();
      setThinking(false);
      say("No problem! Have another look and try a different move.", "happy");
      inputOn(true);
    }

    /** Ask the bot for a move; always resolves to a legal move (random-ish fallback). */
    async function pickBotMove() {
      const b = await brains;
      let m = null;
      if (b.bot && b.bot.chooseMove) m = await withTimeout(b.bot.chooseMove(chess.fen(), level), BOT_TIMEOUT_MS, null);
      if (!m || !m.uci) {
        if (b.engine && b.engine.stop) try { b.engine.stop(); } catch { /* ignore */ }
        const moves = chess.moves({ verbose: true });
        const good = moves.filter((x) => x.captured || x.promotion);
        const mv = pick(good.length && Math.random() < 0.6 ? good : moves);
        m = { uci: uciOf(mv), san: mv.san };
      }
      return m;
    }

    async function botMove(my, t0 = performance.now()) {
      const [m] = await Promise.all([pickBotMove(), wait(Math.max(0, MIN_THINK_MS - (performance.now() - t0)))]);
      if (!alive || my !== gen || over) return;
      let res = null;
      try { res = chess.move({ from: m.uci.slice(0, 2), to: m.uci.slice(2, 4), promotion: m.uci[4] }); } catch { res = null; }
      if (!res) {                                               // engine said something illegal: never get stuck
        const mv = pick(chess.moves({ verbose: true }));
        res = chess.move(mv);
      }
      setThinking(false);
      board.commitMove(res.from, res.to);
      if (board.fen.split(" ")[0] !== chess.fen().split(" ")[0]) board.setPosition(chess.fen(), myColor);   // e.g. an under-promotion
      afterMove(res, "bot", null);
      if (!over) inputOn(true);
    }

    // ---- end of game
    function finish(info, resigned = false) {
      if (over) return;                  // never record a game twice (e.g. Resign confirmed after the bot already mated)
      over = true;
      gen++;
      inputOn(false);
      setThinking(false);
      renderTurn();
      store.clearGame(level);
      let result;
      if (resigned) result = "loss";
      else if (info.kind === "mate") result = info.winner === myColor ? "win" : "loss";
      else result = "draw";
      const firstWin = result === "win" && !store.bossBeaten(level);
      store.recordBoss(level, result);
      if (result === "win") sessionWon = true;
      if (result === "win") sayNew(["Checkmate! You did it!!"], "cheer");
      else if (resigned) say("Good game! Thanks for playing.", "happy");
      else if (result === "loss") say("Checkmate! Good game!", "happy");
      else say("It's a draw! Good game.", "happy");
      later(() => showEnd(result, info, resigned, firstWin), resigned ? 450 : 2600);   // let the kid see how the game ended
    }

    // ---- buttons
    async function onResign() {
      if (over || coachOpen || quitting || !tapOk() || performance.now() < guardUntil) return;
      quitting = true; play("tap");
      const wasOn = !board.el.classList.contains("locked");
      inputOn(false);
      const yes = await confirmDialog({ title: "Resign this game?", text: `${boss.short} will win this one. You can always play again!`, yes: "Resign", no: "Keep playing", danger: true });
      quitting = false;
      if (!alive || over) return;       // the game may have ended (bot mate) while the dialog was open
      if (yes) { finish({ kind: "resign" }, true); return; }
      if (wasOn) inputOn(true);
    }
    async function onNew() {
      if (over || coachOpen || quitting || !tapOk() || performance.now() < guardUntil) return;
      quitting = true; play("tap");
      const wasOn = !board.el.classList.contains("locked");
      inputOn(false);
      const hasMoves = chess.history().length > 0;
      const yes = hasMoves ? await confirmDialog({ title: "Start a new game?", text: "This game will be erased.", yes: "New game", no: "Keep playing", danger: true }) : true;
      quitting = false;
      if (!alive || over) return;
      if (yes) { gen++; store.clearGame(level); showSetup(); return; }
      if (wasOn) inputOn(true);
    }
    function nudge(el) { el.classList.remove("nudge"); void el.offsetWidth; el.classList.add("nudge"); }
    function onQuit() {
      if (!tapOk()) return;
      if (coachOpen) { nudge(sheet); play("wrong"); return; }      // answer Pip first
      if (reviewing) { nudge(oppBox); return; }                    // Pip is still checking the move: a moment please
      exit();                                                  // the game is saved after every move
    }

    // ---- begin
    function begin() {
      syncBoard();
      setThinking(false);
      renderStrips(); renderCheckMark(); renderTurn();
      if (saved) say(chess.turn() === myColor ? "Welcome back! It's your turn." : `Welcome back! ${boss.short} is thinking…`, "wave");
      else say(myColor === "w" ? "Let's go! You're White, so you move first." : `You're Black, so ${boss.short} goes first!`, "wave");
      if (chess.turn() === myColor) inputOn(true);
      else later(() => { const my = ++gen; setThinking(true); botMove(my); }, 500);
    }

    // ---- end screen (full screen, like the lesson-complete screen)
    function showEnd(result, info, resigned, firstWin) {
      if (!alive) return;
      const tapOk2 = freshGuard();
      let used = false;
      const once = (fn) => () => { if (used || !tapOk2()) return; used = true; play("tap"); fn(); };
      let title, line, soft, pose;
      if (result === "win") {
        title = "Boss beaten!"; line = `You checkmated ${boss.name}!`; pose = "cheer";
        soft = firstWin ? "🏆 A trophy is waiting on your map!" : "Another win. You're getting really good!";
      } else if (result === "draw") {
        title = "It's a draw!"; pose = "happy";
        line = {
          stalemate: `Stalemate! ${info.stuck === myColor ? "You" : boss.short} had no legal moves, but the king wasn't in check. That's a draw.`,
          repeat: "The same position happened three times, so it's a draw.",
          material: "There aren't enough pieces left to checkmate, so it's a draw.",
          fifty: "50 moves went by with no capture or pawn move, so it's a draw.",
        }[info.kind] || "Nobody could win this one.";
        soft = info.kind === "stalemate" ? "Tip: when you're ahead, leave the other king a square to move to." : "Close game! Want to try for the win?";
      } else {
        title = "Good game!"; pose = "happy";
        line = "Want a rematch?";
        soft = resigned ? "No worries. Everyone needs a break sometimes!" : `${boss.short} won this time. You can do it!`;
      }
      if (result === "win") { confetti(4200); play("ding", { i: 0 }); later(() => play("ding", { i: 1 }), 220); later(() => play("ding", { i: 2 }), 440); later(() => play("fanfare"), 700); }
      else play(result === "draw" ? "unlock" : "tap");
      const overlay = h("div", { class: "screen complete game-end " + result, style: { "--unit": color } },
        h("div", { class: "complete-inner" },
          result === "win" && h("div", { class: "end-trophy" }, "🏆"),
          h("div", { class: "end-pair" },
            mascotImg(pose, "complete-mascot bounce"),
            result !== "win" && h("img", { class: "end-bot", src: boss.avatar, alt: "" })),
          h("h1", {}, title),
          h("p", { class: "complete-line" }, line),
          soft && h("p", { class: "complete-soft" }, soft),
          h("button", { class: "btn btn-green btn-big complete-btn", onclick: once(() => showSetup()) }, result === "win" ? "Play again" : "Rematch"),
          h("button", { class: "btn btn-ghost btn-big complete-btn", onclick: once(() => exit()) }, "Back to map"),
          h("button", { class: "end-look", onclick: () => { if (!tapOk2()) return; play("tap"); seeBoard(); } }, "👀 See the board")));
      endOverlay = overlay;
      mount.appendChild(overlay);

      // "See the board": hide the card; the buttons under the board become Back to map / Results.
      function seeBoard() {
        overlay.classList.add("hidden");
        actionsEl.replaceChildren(
          h("button", { class: "btn btn-ghost btn-action", onclick: () => { if (!used) { used = true; exit(); } } }, "Back to map"),
          h("button", { class: "btn btn-green btn-action", onclick: () => { overlay.classList.remove("hidden"); actionsEl.replaceChildren(resignBtn, newBtn); resignBtn.disabled = newBtn.disabled = true; } }, "Results"));
      }
    }

    begin();
  }

  showSetup();
  return { destroy: leave };
}
