// sw.js — offline support: network-first with cache fallback.
//
// * Bump VERSION whenever the file list changes (old caches are deleted on activate). Content updates do
//   NOT need a bump: every same-origin GET goes to the network first and refreshes the cache, so a
//   device that is online always gets the newest puzzles. If the network hasn't answered within ~3s
//   (e.g. Wi-Fi with no internet) the cached copy is served instead; fully offline it uses the cache.
// * The page registers this worker only on real hosts (see js/app.js): on localhost it is skipped
//   (and any old one is removed), so local development never serves stale files. ?sw=1 forces it.
// * Install precaches every app file (OPTIONAL_FILES are tolerated if missing). Failures are logged; if any file fails the install is aborted
//   (the previous worker keeps serving) rather than silently producing an incomplete offline copy.

const VERSION = "v8";
const CACHE = `chessquest-${VERSION}`;

const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/style.css", "css/game.css",
  "js/app.js", "js/board.js", "js/lesson.js", "js/storage.js", "js/sound.js", "js/feedback.js",
  "js/confetti.js", "js/ui.js", "js/game.js", "js/vendor/chess.js",
  "data/curriculum.js", "data/units/u1.js", "data/units/u2.js", "data/units/u3.js", "data/units/u4.js", "data/units/u5.js", "data/units/u6.js",
  "assets/mascot.svg", "assets/mascot-happy.svg", "assets/mascot-oops.svg",
  ...[1, 2, 3, 4, 5, 6].map((n) => `assets/boss/bot${n}.svg`),
  "assets/icons/apple-touch-icon.png", "assets/icons/icon-192.png", "assets/icons/icon-512.png",
  "assets/icons/icon-maskable-512.png",
  ...["w", "b"].flatMap((c) => ["K", "Q", "R", "B", "N", "P"].map((p) => `assets/pieces/${c}${p}.svg`)),
];

// Nice-to-have files: cached when present, but a missing one never fails the install.
// The engine files power boss games (beta): big (the wasm is ~1.8 MB) or possibly late, so they never fail the install;
// if one is missed here it is cached the first time it is fetched online (network-first), and the bot has a fallback.
const OPTIONAL_FILES = [
  "assets/mascot-wave.svg", "assets/mascot-cheer.svg",
  "js/engine.js", "js/bot.js", "js/coach.js",
  "js/vendor/stockfish/stockfish-19-lite-single.js", "js/vendor/stockfish/stockfish-19-lite-single.wasm",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      const failed = [];
      await Promise.all(FILES.map((f) =>
        cache.add(new Request(f, { cache: "reload" })).catch((err) => { failed.push(f); console.error("[sw] precache failed:", f, err); })));
      await Promise.all(OPTIONAL_FILES.map((f) => cache.add(new Request(f, { cache: "reload" })).catch(() => {})));
      if (failed.length) throw new Error("[sw] incomplete install, missing: " + failed.join(", "));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("chessquest-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first, but never hang on a dead connection (captive / no-internet Wi-Fi): if the network has not
// answered within NETWORK_TIMEOUT_MS and we have a cached copy, serve that; otherwise keep waiting for the network.
const NETWORK_TIMEOUT_MS = 3000;
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const fromCache = () =>
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === "navigate" ? caches.match("index.html") : undefined));
  const network = fetch(req, { cache: "no-cache" }).then((res) => {
    if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
    return res;
  });
  const timeout = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT_MS)).then(() => fromCache())
    .then((hit) => hit || network);                       // nothing cached: wait for the network after all
  const failed = network.catch(() => fromCache().then((hit) => hit || Response.error()));
  event.respondWith(Promise.race([failed, timeout.catch(() => fromCache().then((hit) => hit || Response.error()))]));
});
