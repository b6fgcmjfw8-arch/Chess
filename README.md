# Chess Quest

A bright, Duolingo-style chess trainer for kids (9-11) who already know the rules. Short lessons made of
**one-move puzzles** teach piece values, staying safe, checkmate in one, and simple tricks (forks, pins,
skewers). Plain HTML/CSS/JS with ES modules, no build step; installable on an iPad (PWA) and works offline.
Progress is saved on the device only. See [SPEC.md](SPEC.md) for the full product/technical spec.

## Run locally

```bash
npm install
npm run serve          # static server, caching disabled
# open http://localhost:8080   (add ?unlockall=1 to unlock every lesson)
```

`npm run serve -- 3000` uses another port. Any static server works (the app is just files).

## Verify puzzles

Every puzzle is checked with Stockfish (all legal moves evaluated, depth 14): the solution must be the clear
best move, nothing else may be within 150 cp, mate lessons must really mate, and so on.

```bash
npm run verify                    # everything
npm run verify -- u2              # one unit (or one lesson: u2-l1)
npm run verify -- --puzzle u2-l1-03
npm run verify -- --fast          # depth 10, for quick iteration
npm run verify -- --fen "<fen>"   # rank every legal move of any position
```

Exit code is non-zero if anything fails. See [CONTENT_GUIDE.md](CONTENT_GUIDE.md) for writing puzzles.

## Deploy to GitHub Pages

1. Push the repo to GitHub.
2. Settings -> Pages -> Build and deployment -> **Deploy from a branch**.
3. Choose your branch (e.g. `main`) and the **/ (root)** folder, then Save.
4. The app appears at `https://<user>.github.io/<repo>/`. All paths in the app must be relative.

When shipping a new version, bump the cache version in `sw.js` so installed copies update.

## Credits

- Piece graphics: "cburnett" set by Colin M.L. Burnett, CC BY-SA 3.0 (see `assets/pieces/LICENSE.md`).
- chess.js (BSD-2-Clause) vendored in `js/vendor/`.
- Stockfish (GPL) is used only as a dev tool for verifying puzzles; it is not shipped.
