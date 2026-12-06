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
