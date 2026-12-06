// sw.js — offline support: cache-first for the app shell, versioned cache.
//
// * Bump VERSION whenever any app file changes so installed copies refresh.
// * The page registers this worker only on real hosts (see js/app.js): on localhost it is skipped
//   (and any old one is removed), so local development never serves stale files. ?sw=1 forces it.
// * Install precaches every app file (tolerating individual failures, e.g. a unit not yet written).
// * Fetch: cache-first for same-origin GETs; anything uncached is fetched and added to the cache.

const VERSION = "v1";
const CACHE = `chessquest-${VERSION}`;

const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/style.css",
  "js/app.js", "js/board.js", "js/lesson.js", "js/storage.js", "js/sound.js", "js/feedback.js",
  "js/confetti.js", "js/ui.js", "js/vendor/chess.js",
  "data/curriculum.js", "data/units/u1.js", "data/units/u2.js", "data/units/u3.js", "data/units/u4.js",
  "assets/mascot.svg", "assets/mascot-happy.svg", "assets/mascot-oops.svg",
  "assets/icons/apple-touch-icon.png", "assets/icons/icon-192.png", "assets/icons/icon-512.png",
  "assets/icons/icon-maskable-512.png",
  ...["w", "b"].flatMap((c) => ["K", "Q", "R", "B", "N", "P"].map((p) => `assets/pieces/${c}${p}.svg`)),
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(FILES.map((f) => cache.add(new Request(f, { cache: "reload" })).catch(() => {})))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("chessquest-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => (req.mode === "navigate" ? caches.match("index.html") : Response.error()));
    })
  );
});
