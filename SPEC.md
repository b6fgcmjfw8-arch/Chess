# Chess Quest — Product & Technical Spec

A Duolingo-style chess trainer web app for a 9–11 year old casual player, used on an iPad.
He already knows the rules. The app gives short lessons of **one-move puzzles** that build
practical skill and light strategy (piece values, safety, mates, simple tactics).

## Product decisions (from the parent — do not change)

- Audience: 9–11, casual player. Explanations: 1–2 short, friendly sentences, simple words.
- Every puzzle is **strictly one move** (the player makes one move; no opponent reply sequence).
- Wrong answer → piece snaps back, short explanation of *why* it's wrong, then **retry**.
  Missed puzzles are **re-queued at the end of the lesson** (like Duolingo) until solved.
- Rewards: **moderate** — stars per lesson (3/2/1), level map that unlocks progressively,
  daily streak, celebration animation. No accounts, no leaderboards, no XP/badges.
- Lesson length: **~8 puzzles** (drawn randomly from a pool of ~10 per lesson).
- Board side: **mostly White, some Black** (~25%). Board is flipped when Black is to move.
- **Teach cards**: 1–2 short cards (idea + example board) shown before a lesson that
  introduces a new idea; replayable via a "Tip" button.
- Look: **bright & playful** — big rounded buttons, bold colors, a friendly original mascot,
  sound effects (mutable).
- Progress saved on device only (localStorage). No parent dashboard.
- Hosting: **GitHub Pages** (static, no build step). Installable to iPad home screen (PWA), works offline.
- Must be an original app — do not copy Duolingo's branding, owl, art or names.

## Curriculum (version 1)

| Unit | Title | Lessons |
|---|---|---|
| u1 | Piece Power | l1 Free Pieces · l2 Biggest Capture · l3 Good Trades, Bad Trades · Unit Challenge |
| u2 | Stay Safe | l1 Run Away · l2 Defend It · l3 Save the Big One · Unit Challenge |
| u3 | Checkmate in One | l1 Queen Mates · l2 Back-Rank Mates · l3 Mate Mix · Unit Challenge |
| u4 | Tricks | l1 Forks · l2 Pins · l3 Skewers · Unit Challenge |

Piece values taught: Pawn 1, Knight 3, Bishop 3, Rook 5, Queen 9, King = priceless.

Unlock rule: lessons unlock in order across the whole map; completing a lesson (any stars)
unlocks the next. Unit Challenge = 8 random puzzles from that unit's three lessons.

## Tech stack

- Plain HTML/CSS/JavaScript, **ES modules**, no bundler, no framework. Must run from any static server.
- chess.js (v1.x, ESM build) vendored at `js/vendor/chess.js` for legality, SAN, check/mate detection.
- Dev tooling only (not shipped to users): Node 22, `package.json` devDependencies `chess.js`, `stockfish`.

### Directory layout

```
index.html
manifest.webmanifest
sw.js                      service worker (offline cache)
css/style.css
js/app.js                  entry: routing between screens
js/board.js                board rendering + tap/drag input
js/lesson.js               lesson flow / queue / scoring
js/storage.js              progress, streak, settings (localStorage)
js/sound.js                WebAudio-generated sound effects (no audio files)
js/feedback.js             automatic wrong-move explanations
js/vendor/chess.js
assets/pieces/{wK,wQ,wR,wB,wN,wP,bK,...}.svg
assets/icons/              PWA icons, apple-touch-icon
assets/mascot.svg          original mascot
data/curriculum.js         imports units in order: export default [u1, u2, u3, u4]
data/units/u1.js … u4.js   one file per unit (format below)
tools/verify-puzzles.mjs   engine-backed puzzle verifier
package.json
README.md
```

## Unit data format (`data/units/uN.js`)

```js
export default {
  id: "u1",
  title: "Piece Power",
  subtitle: "Learn what your pieces are worth",
  color: "#58cc02",                // unit theme color
  lessons: [
    {
      id: "u1-l1",
      title: "Free Pieces",
      prompt: "Capture the free piece!",      // default prompt shown above the board
      teach: [                                  // optional; shown first time lesson starts
        {
          title: "Free pieces",
          text: "A piece with no defenders is free. Take it!",
          fen: "4k3/8/8/4n3/8/3N4/8/4K3 w - - 0 1",   // optional example position
          highlights: ["e5"],                    // optional squares to glow
          arrows: [["d3", "e5"]]                 // optional arrows [from, to]
        }
      ],
      puzzles: [
        {
          id: "u1-l1-01",
          fen: "…",                 // the player is the side to move
          solutions: ["Nxe5"],      // SAN; every acceptable move must be listed
          prompt: "…",              // optional override of lesson prompt
          hint: "Which black piece has nobody guarding it?",
          explain: "The knight on e5 had no defenders, so you won 3 points for free!",
          wrong: {                  // optional: tailored messages for tempting wrong moves (SAN)
            "Qxd5": "That pawn is guarded by the knight on c7 — you'd lose your queen (9) for a pawn (1)!"
          }
        }
      ]
    },
    { id: "u1-review", title: "Unit Challenge", review: true }   // no puzzles; app draws from the unit
  ]
};
```

Rules for puzzle content:
- 10 puzzles per lesson (lesson shows 8). ~25% with Black to move.
- Positions must be legal and look like plausible chess (sparse/simplified positions are fine and
  encouraged for clarity — kids read uncluttered boards better). Both kings present. Side not to move
  must not be in check.
- No underpromotion puzzles. Avoid en-passant and castling as solutions.
- `explain` must be **factually true for the position** (if it says "unguarded", it is unguarded).
- The solution must be the clear best move — enforced by the verifier (below).

## Puzzle verifier (`tools/verify-puzzles.mjs`)

`npm run verify` (optionally `npm run verify -- u2` for one unit). For every puzzle:

1. FEN loads in chess.js; both kings present; ids unique; required fields present.
2. Every SAN in `solutions` and in `wrong` keys is legal.
3. Stockfish evaluates **every legal move** (MultiPV over all moves, depth ≥ 14, from the
   side-to-move's perspective; mate scores ranked above any centipawn score, shorter mates higher).
4. The best engine move must be in `solutions`.
5. **Ambiguity check:** every legal move not in `solutions` must be at least **150 cp** worse than the
   best solution (or, if the best is a mate, any non-solution move that also mates *in the same number
   of moves* is a failure). Report offending moves so the author can add them to `solutions` or
   redesign the position.
6. Mate-in-1 lessons (u3): every solution must deliver checkmate (chess.js), and every mating move
   must be listed in `solutions`.
7. Non-mate lessons: if any move delivers mate in 1, the puzzle fails (the kid would find mate and be told he's wrong).

Output: a per-puzzle PASS/FAIL table with reasons, a summary, and a non-zero exit code on any failure.

## App behaviour

### Screens
1. **Home / map** — header with app name, streak flame + count, mute toggle. Scrolling winding path of
   lesson nodes grouped by unit banners (unit color, title, subtitle). Node states: locked (grey),
   current (bouncing/pulsing, "START" bubble), completed (shows 1–3 stars). Tap → lesson.
   Settings (gear): mute, reset progress (with confirm).
2. **Teach cards** — card with title, short text, optional mini board with highlights/arrows, "Next"/"Let's go!".
3. **Lesson** — top: close (X, confirm quit) and progress bar. Prompt text + mascot. Board.
   "Hint" button (shows hint; using a hint counts as a mistake for star purposes, but not for retry queue).
   "Tip" button if lesson has teach cards.
   - Correct: success sound, highlight move, bottom sheet slides up (green) "Great job!" + `explain` + Continue.
   - Wrong: error sound, piece animates back, bottom sheet (red/orange) with explanation + "Try again".
     Explanation priority: puzzle `wrong[SAN]` → automatic feedback from `feedback.js` → generic
     "Not quite! " + hint. The puzzle is pushed to the end of the queue as well (counts as one miss).
     After "Try again" the player retries the same puzzle immediately; if he then solves it, it's
     still re-shown once at the end ("Let's try that one again!").
4. **Lesson complete** — confetti, mascot celebrates, stars earned, accuracy, Continue → map with next node unlocked.

Stars: 3 = no mistakes/hints, 2 = 1–2, 1 = 3+. Best result kept.

Streak: increments once per calendar day with ≥1 completed lesson; resets if a day is missed.

### Automatic wrong-move feedback (`js/feedback.js`)
Given the position and the wrong move, using chess.js, detect and phrase simply, e.g.:
- the moved piece can now be captured by a cheaper piece, or is undefended and attacked:
  "Careful! The pawn on d6 can take your queen."
- the move captured a defended piece of lower value: "That pawn was guarded — you'd lose your bishop (3) for a pawn (1)."
- the move left another of your pieces hanging (if simple to detect).
- in mate lessons, if the move is check but not mate: "Check, but the king can escape to g7."
Fall back to the generic message if nothing confident applies.

### Board (`js/board.js`)
- SVG or CSS-grid board, sized to fit (portrait: board full width up to ~600px; landscape: board left, panel right).
- Input: tap piece → legal destination dots/rings → tap destination; also drag-and-drop with pointer events.
  `touch-action: none` on board; no page scroll/zoom while interacting. Big hit targets.
- Only the side-to-move's pieces are selectable. Auto-queen on promotion.
- Coordinates (a–h, 1–8) shown on edges. Last move highlight. Smooth move animation.
- Supports flipped orientation, highlights and arrows (for teach cards).

### iPad / PWA
- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">`,
  `apple-mobile-web-app-capable`, apple-touch-icon, manifest with icons (192/512), theme color.
- Service worker caches all app files for offline use (cache-versioned).
- Respect safe-area insets. No hover-dependent UI. Disable text selection / long-press callouts on the board.
- iOS audio: create/resume AudioContext on first user gesture.

### Dev conveniences
- `?unlockall=1` URL param unlocks every lesson (for testing).
- `npm run serve` serves the folder locally (e.g. `npx http-server -c-1` or a tiny node script).

---

# Version 2: Level 2 + Boss games

## Parent decisions (v2, do not change)
- Next level = **2 units**, same difficulty step as before ("about right"), same review rigor.
- Some puzzles are **2-move**: player move → computer reply → player's winning move.
- **Boss game** at the end of **every unit (1–6)**: a full game vs a bot from the starting position.
  Optional (never blocks progress), replayable, trophy for a win. Bot gets a bit stronger each unit.
- In boss games, after the kid makes a **really bad move**, Pip explains why and offers
  **"Take it back"** or **"Keep playing"**.

## Curriculum v2
| Unit | Title | Lessons |
|---|---|---|
| u5 | Sharper Tricks | l1 Discovered Attacks · l2 Remove the Defender · l3 Mate in Two · Unit Challenge |
| u6 | Start & Finish | l1 Opening Traps · l2 Promote! · l3 Endgame Mates · Unit Challenge |

10 puzzles per lesson (lesson shows 8). Mix of 1-move and 2-move puzzles (2-move common in
u5-l2, u5-l3; present in others where natural). ~25% Black to move (never puzzle 01, never slots 1–2).
All v1 content rules apply (truthful plain-language text ≤130 chars, no bare notation, highlights
optional, puzzle 01 = easiest White example, no teach board identical to a puzzle).

Lesson ideas:
- **Discovered Attacks**: move one piece out of the way so another attacks; discovered check wins material.
- **Remove the Defender**: capture or chase away the piece guarding something, then win it (often 2-move).
- **Mate in Two**: a forcing first move (often a check or a sacrifice) then mate (2-move).
- **Opening Traps**: punish a common opening blunder (early queen raid, hanging piece, f7/f2 weakness),
  and stop Scholar's mate-style threats. Positions must have a clearly best move (opening positions often
  have many equal moves — avoid those).
- **Promote!**: pawn races, push to queen, stop the enemy pawn (square of the pawn), breakthroughs.
- **Endgame Mates**: K+Q vs K and K+R vs K mates (1- and 2-move), and "don't stalemate!" puzzles where a
  natural move stalemates and only the right move wins (teach what stalemate is).

## 2-move puzzle format
```js
{
  id: "u5-l2-04",
  fen: "…",                         // player to move
  moves: ["Bxf6", "Bxf6", "Qxd5"],  // player, opponent reply, player (SAN, exactly as chess.js writes it)
  hint: "…",                        // hint for the first move
  hint2: "…",                       // optional hint for the second move
  step: "…",                        // optional short line shown after move 1 lands, e.g. "Now the bishop has to take back…"
  explain: "…",                     // shown after the final move
  wrong: { "Qxd5": "…" },           // messages for wrong moves at ANY step (SAN keys)
  highlights: [], arrows: [], after: []   // as in v1 (optional)
}
```
1-move puzzles keep the v1 format (`solutions`). A puzzle has either `solutions` or `moves`, never both.
In mate lessons (u3, u5-l3, u6-l3 when the final move mates) any checkmating final move is accepted.

App behaviour for 2-move puzzles: after a correct first move, Pip says the `step` line (or "Good! Now watch…"),
the opponent's reply animates (~600 ms), then the player finds the final move. A wrong move at either step
works like v1 (snap back, explanation, retry that step; puzzle counts as missed for stars/re-queue).

Verifier rules for 2-move puzzles:
1. All SANs legal in sequence.
2. Step 1: `moves[0]` is engine-best and every other move is ≥150 cp worse (mate scores as in v1).
3. Opponent reply: `moves[1]` must be the engine's best reply, and no other reply may be within 50 cp of it
   unless the final move wins at least as clearly after that reply too (otherwise the kid's plan depends on a
   reply the computer might not choose) — simplest: choose positions where the reply is forced or obvious.
4. Step 2: `moves[2]` is engine-best by ≥150 cp; in mate lessons it must mate.
5. Non-mate lessons: no unintended mate-in-1 at either player step.

## Boss games
- Map: after each unit's Unit Challenge node, a **Boss** node (trophy-style, distinct look) with a friendly bot
  name and level. Unlocked once that unit's Unit Challenge is completed. Shows a trophy when beaten.
  Never blocks the next unit.
- Game screen: board (player picks White, Black or Random before the game; default White), Pip with short
  comments, captured pieces + material score using piece values (+3 etc.), "check!" indication,
  Resign / New game. Bot "thinks" for at least ~600 ms per move. Auto-queen on promotion.
  The game in progress is saved and can be resumed. End screen: win (trophy, confetti), draw (explain the
  reason: stalemate / repetition / not enough pieces / 50 moves), loss (kind, encouraging, "Try again").
- **Engine**: Stockfish (from the `stockfish` npm package) running in a **Web Worker** in the browser, using a
  single-threaded build that does NOT need SharedArrayBuffer / cross-origin isolation (GitHub Pages can't send
  COOP/COEP headers). Vendored under `js/vendor/stockfish/`, precached for offline play.
- **Bot strength ladder** (levels 1–6 = units 1–6): level 1 is very weak (often leaves pieces hanging), level 6 is
  roughly a solid club beginner. Implemented by sampling among MultiPV candidates by eval loss with a per-level
  "temperature" plus occasional deliberate blunders, at low depth. Calibrated so each level clearly beats the
  previous one in bot-vs-bot matches.
- **Blunder coach**: after each kid move, compare engine eval before/after (side-to-move perspective, depth ~10).
  A "really bad move" = loses ≥ 250 cp (≈ a piece) while the game isn't already decided (|eval| < 800 before), or
  allows a forced mate the kid didn't have to allow, or misses a mate-in-1 he had. Pip explains in kid language
  (e.g. "Careful! The knight on f6 can take your queen.", "Oh no — that lets Black checkmate you!",
  "You had a checkmate there! Want to look again?") and offers **Take it back** (undo his move) or **Keep playing**.
  Messages must be truthful (reuse js/feedback.js logic; when unsure say less). Not more than one popup per move.
- Engine API (`js/engine.js`): `init()`, `analyse(fen, {depth, multipv}) → [{uci, san, cp|mate, pv}]`,
  `stop()`. Bot API (`js/bot.js`): `chooseMove(fen, level) → {uci, san}`. Coach API (`js/coach.js`):
  `review(fenBefore, moveSan) → null | {severity, message}`.

## Release safety (v2)
The live site (GitHub Pages) serves the development branch and a child is using it. Until the PM flips the
switch, **units 5–6 and boss games are only visible with `?beta=1`** (persisted in localStorage key
`cq-beta`, cleared by `?beta=0`). Existing v1 behaviour must be unchanged without the flag. Saved progress
format must stay backward compatible (add fields; never rename/remove).
