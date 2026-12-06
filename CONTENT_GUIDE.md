# Content guide for puzzle writers

Data format: see **SPEC.md** ("Unit data format" and "Rules for puzzle content"). Example puzzles live in
the first lesson of each unit (`data/units/u1.js` ... `u4.js`); replace/extend them. Each lesson needs
**10 puzzles**, about 25% with Black to move. Review lessons (`review: true`) have no puzzles.
Puzzle ids: `<lesson id>-NN`, e.g. `u2-l3-07`. SAN must match chess.js output exactly (`Nxe5`, `Qg7#`, `Bxc3+`).

## Workflow

1. Sketch a sparse, clear position (few pieces; kids read uncluttered boards better).
2. Ask the engine about it:
   `node tools/verify-puzzles.mjs --fen "4k3/pp3ppp/8/4n3/8/3N4/PP3PPP/4K3 w - - 0 1"`
   This lists every legal move with its eval (side to move's view; `mate N` beats any cp), flags mating
   moves, and warns about moves within 150 cp of the best.
3. Put the puzzle in the unit file, then `npm run verify -- u2` (add `--fast` while iterating, but finish
   with a full run). Each puzzle prints PASS/FAIL, reasons, and the engine's top 3 moves.
   Results are cached per position+depth in `node_modules/.cache`, so re-runs are quick.
4. Before finishing run plain `npm run verify`; it must exit 0. Warnings (`!`) are hints, not failures.

## What the verifier enforces

- Both kings, FEN loads, side NOT to move is not in check, fields `id fen solutions hint explain` present.
- Every SAN in `solutions` and `wrong` keys is legal and written exactly as chess.js prints it.
- Engine's best move is in `solutions`; every other move is at least 150 cp worse than the best solution
  (if the solution is a mate, no other move may mate as fast).
- u3 (mate lessons): all solutions mate and every mating move is listed. Other units: a position where
  any move mates in 1 fails (the kid would find the mate and be told it is wrong).
- No castling / en passant / underpromotion solutions.

## Pitfalls we hit

- **Castling rights must match the pieces.** `KQkq` with the king/rooks off their home squares makes
  chess.js allow phantom castling moves (and confuses everything). Use `-` unless castling really is intended.
- **Side not to move can't be in check**, and a position with insufficient material (K+N vs K) evaluates
  as a draw, so "winning a knight" there shows +0.1. Add a few pawns.
- **Material imbalance makes everything win.** If one side is up a rook or queen, nearly every move
  evals +6, so the 150 cp ambiguity rule fails. Keep material roughly balanced (or the solution should
  clearly differ by 1.5+ pawns from every alternative). Example: a fork puzzle with equal rooks had 8 moves
  within 150 cp; removing one rook made the fork the only good move.
- **Free-piece puzzles:** check the capture is really safe (not recapturable by pawn or king); the
  engine's top-3 shows whether an alternative is close. A recapturing pawn on b2 turned "free bishop takes
  knight" into a trade.
- **"Run away / defend" puzzles are multi-solution by nature.** Restrict the piece's options (pawns
  covering squares) so there is one safe square, or list every safe square in `solutions`. Every unsafe
  move must be 150+ cp worse.
- **Unintended mates:** in non-mate lessons, check the `Mate-in-1 moves:` line of `--fen`.
- **Mate lessons:** the same mate may be reachable by two pieces or squares; list all of them.
  Alternative "mate in 2" moves are fine.
- `explain` / `wrong` text must be true: re-read it against the board (guarded/unguarded, which piece
  takes). Keep it to 1-2 simple sentences.
- Black-to-move FENs: Black pieces are lowercase; SAN is always generated from the FEN, so copy it from
  the `--fen` output instead of guessing. The app flips the board automatically.
- Deep tactics need depth: the verifier uses depth 14; one-move puzzles should not depend on more.

## 2-move puzzles (level 2)

Use `moves` instead of `solutions` (never both):

```js
{ id: "u5-l2-04", fen: "…",            // player to move
  moves: ["Bxf6", "Bxf6", "Qxd5"],     // player, opponent reply, player — SAN exactly as chess.js writes it (with + / #)
  hint: "…", hint2: "…",               // hint for move 1; optional hint2 for move 2
  step: "Now the bishop has to take back…",   // optional line shown after move 1 lands (default "Good! Now watch…")
  explain: "…",                        // shown after the final move
  wrong: { "Qxd5": "…" } }             // SAN keys, may refer to move 1 OR move 2 positions
```

Verifier checks (`npm run verify`, same command): all three SANs legal in sequence; step 1 is
engine-best by >=150 cp; the reply is the engine's best reply, and any other reply within 50 cp must still
leave a clearly winning move (>=150 cp margin); step 2 is best by >=150 cp; mate lessons (u3, u5-l3, and u6-l3
when the final move mates) need a final move that mates; no unintended mate-in-1 at either player step in
non-mate lessons; `wrong` keys must be legal at step 1 or step 2 (the verifier prints which).
It prints top-3 engine moves for step 1, the reply and step 2.

Tools:
- `node tools/verify-puzzles.mjs --line "<fen>" "<san1>" "<reply>" "<san3>"` ranks the moves at each step
  of a candidate line (reply and san3 optional). Use it while designing.
- `--fen "<fen>"` still ranks one position. `--dir <folder>` loads u1..u6 from another folder (scratch tests).

Tips:
- Best 2-move puzzles have a **forced or obvious reply** (a check with one escape, a recapture, a king
  that must step aside). A reply the computer could vary makes the kid's plan unreliable.
- Reply-capture puzzles: the reply is usually a recapture; make sure not-recapturing is clearly worse for the opponent.
- Material imbalance rule still applies at both steps (everything must not win).
- Put the line in the explanation: "Rook sacrifice, king takes, then queen mates" — truthfully.
- `after` arrows are drawn after the final move; `highlights`/`arrows` apply to the starting position.
- Mate-in-2 puzzles: step 1 must not have an equally fast mate-in-2 alternative (the verifier flags it);
  mate lessons accept ANY mating final move, so alternative final mates are fine.
