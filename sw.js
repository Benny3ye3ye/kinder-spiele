// Zentraler Offline-Service-Worker für den gesamten Kinder-Spiele-Hub (alle 15 Spiele)
const CACHE_NAME = "kinder-spiele-hub-v2";

const HUB_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon.svg"
];

const ALL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon.svg",
  "./uhrzeit/",
  "./uhrzeit/icons/apple-touch-icon.png",
  "./uhrzeit/icons/icon-192.png",
  "./uhrzeit/icons/icon-512.png",
  "./uhrzeit/icons/icon.svg",
  "./uhrzeit/index.html",
  "./uhrzeit/js/app.js",
  "./uhrzeit/js/audio.js",
  "./uhrzeit/js/clock.js",
  "./uhrzeit/js/confetti.js",
  "./uhrzeit/js/levels.js",
  "./uhrzeit/js/sky.js",
  "./uhrzeit/js/time-de.js",
  "./uhrzeit/manifest.webmanifest",
  "./uhrzeit/styles.css",
  "./stau/",
  "./stau/icons/apple-touch-icon.png",
  "./stau/icons/icon-192.png",
  "./stau/icons/icon-512.png",
  "./stau/icons/icon.svg",
  "./stau/index.html",
  "./stau/js/app.js",
  "./stau/js/audio.js",
  "./stau/js/board.js",
  "./stau/js/confetti.js",
  "./stau/js/levels.js",
  "./stau/js/solver.js",
  "./stau/js/vehicles.js",
  "./stau/manifest.webmanifest",
  "./stau/styles.css",
  "./labyrinth/",
  "./labyrinth/icons/apple-touch-icon.png",
  "./labyrinth/icons/icon-192.png",
  "./labyrinth/icons/icon-512.png",
  "./labyrinth/icons/icon.svg",
  "./labyrinth/index.html",
  "./labyrinth/js/app.js",
  "./labyrinth/js/audio.js",
  "./labyrinth/js/board.js",
  "./labyrinth/js/confetti.js",
  "./labyrinth/js/levels.js",
  "./labyrinth/js/solver.js",
  "./labyrinth/js/sprites.js",
  "./labyrinth/manifest.webmanifest",
  "./labyrinth/styles.css",
  "./tangram/",
  "./tangram/icons/apple-touch-icon.png",
  "./tangram/icons/icon-192.png",
  "./tangram/icons/icon-512.png",
  "./tangram/icons/icon.svg",
  "./tangram/index.html",
  "./tangram/js/app.js",
  "./tangram/js/audio.js",
  "./tangram/js/board.js",
  "./tangram/js/confetti.js",
  "./tangram/js/puzzles.js",
  "./tangram/js/shapes.js",
  "./tangram/manifest.webmanifest",
  "./tangram/styles.css",
  "./zahlenfresser/",
  "./zahlenfresser/icons/apple-touch-icon.png",
  "./zahlenfresser/icons/icon-192.png",
  "./zahlenfresser/icons/icon-512.png",
  "./zahlenfresser/icons/icon.svg",
  "./zahlenfresser/index.html",
  "./zahlenfresser/js/app.js",
  "./zahlenfresser/js/audio.js",
  "./zahlenfresser/js/board.js",
  "./zahlenfresser/js/confetti.js",
  "./zahlenfresser/js/levels.js",
  "./zahlenfresser/js/sprites.js",
  "./zahlenfresser/manifest.webmanifest",
  "./zahlenfresser/styles.css",
  "./woerter/",
  "./woerter/icons/apple-touch-icon.png",
  "./woerter/icons/icon-192.png",
  "./woerter/icons/icon-512.png",
  "./woerter/icons/icon.svg",
  "./woerter/index.html",
  "./woerter/js/app.js",
  "./woerter/js/audio.js",
  "./woerter/js/confetti.js",
  "./woerter/js/pictures.js",
  "./woerter/js/words.js",
  "./woerter/manifest.webmanifest",
  "./woerter/styles.css",
  "./lesememory/",
  "./lesememory/icons/apple-touch-icon.png",
  "./lesememory/icons/icon-192.png",
  "./lesememory/icons/icon-512.png",
  "./lesememory/icons/icon.svg",
  "./lesememory/index.html",
  "./lesememory/js/app.js",
  "./lesememory/js/audio.js",
  "./lesememory/js/confetti.js",
  "./lesememory/js/levels.js",
  "./lesememory/js/pictures.js",
  "./lesememory/manifest.webmanifest",
  "./lesememory/styles.css",
  "./bilder-sudoku/",
  "./bilder-sudoku/icons/apple-touch-icon.png",
  "./bilder-sudoku/icons/icon-192.png",
  "./bilder-sudoku/icons/icon-512.png",
  "./bilder-sudoku/icons/icon.svg",
  "./bilder-sudoku/index.html",
  "./bilder-sudoku/js/app.js",
  "./bilder-sudoku/js/audio.js",
  "./bilder-sudoku/js/confetti.js",
  "./bilder-sudoku/js/generator.js",
  "./bilder-sudoku/js/levels.js",
  "./bilder-sudoku/js/symbols.js",
  "./bilder-sudoku/manifest.webmanifest",
  "./bilder-sudoku/styles.css",
  "./vier-gewinnt/",
  "./vier-gewinnt/icons/apple-touch-icon.png",
  "./vier-gewinnt/icons/icon-192.png",
  "./vier-gewinnt/icons/icon-512.png",
  "./vier-gewinnt/icons/icon.svg",
  "./vier-gewinnt/index.html",
  "./vier-gewinnt/js/app.js",
  "./vier-gewinnt/js/audio.js",
  "./vier-gewinnt/js/confetti.js",
  "./vier-gewinnt/js/engine.js",
  "./vier-gewinnt/js/levels.js",
  "./vier-gewinnt/manifest.webmanifest",
  "./vier-gewinnt/styles.css",
  "./wasserkreislauf/",
  "./wasserkreislauf/icons/apple-touch-icon.png",
  "./wasserkreislauf/icons/icon-192.png",
  "./wasserkreislauf/icons/icon-512.png",
  "./wasserkreislauf/icons/icon.svg",
  "./wasserkreislauf/index.html",
  "./wasserkreislauf/js/app.js",
  "./wasserkreislauf/js/audio.js",
  "./wasserkreislauf/js/confetti.js",
  "./wasserkreislauf/js/levels.js",
  "./wasserkreislauf/js/simulation.js",
  "./wasserkreislauf/manifest.webmanifest",
  "./wasserkreislauf/styles.css",
  "./schleuse/",
  "./schleuse/icons/apple-touch-icon.png",
  "./schleuse/icons/icon-192.png",
  "./schleuse/icons/icon-512.png",
  "./schleuse/icons/icon.svg",
  "./schleuse/index.html",
  "./schleuse/js/app.js",
  "./schleuse/js/audio.js",
  "./schleuse/js/confetti.js",
  "./schleuse/js/engine.js",
  "./schleuse/js/levels.js",
  "./schleuse/manifest.webmanifest",
  "./schleuse/styles.css",
  "./buchstabenregen/",
  "./buchstabenregen/icons/apple-touch-icon.png",
  "./buchstabenregen/icons/icon-192.png",
  "./buchstabenregen/icons/icon-512.png",
  "./buchstabenregen/icons/icon.svg",
  "./buchstabenregen/index.html",
  "./buchstabenregen/js/app.js",
  "./buchstabenregen/js/audio.js",
  "./buchstabenregen/js/balloons.js",
  "./buchstabenregen/js/confetti.js",
  "./buchstabenregen/js/engine.js",
  "./buchstabenregen/js/levels.js",
  "./buchstabenregen/manifest.webmanifest",
  "./buchstabenregen/styles.css",
  "./kaufladen/",
  "./kaufladen/icons/apple-touch-icon.png",
  "./kaufladen/icons/icon-192.png",
  "./kaufladen/icons/icon-512.png",
  "./kaufladen/icons/icon.svg",
  "./kaufladen/index.html",
  "./kaufladen/js/app.js",
  "./kaufladen/js/audio.js",
  "./kaufladen/js/confetti.js",
  "./kaufladen/js/engine.js",
  "./kaufladen/js/items.js",
  "./kaufladen/js/levels.js",
  "./kaufladen/manifest.webmanifest",
  "./kaufladen/styles.css",
  "./hexagon/",
  "./hexagon/icons/apple-touch-icon.png",
  "./hexagon/icons/icon-192.png",
  "./hexagon/icons/icon-512.png",
  "./hexagon/icons/icon.svg",
  "./hexagon/index.html",
  "./hexagon/js/app.js",
  "./hexagon/js/audio.js",
  "./hexagon/js/confetti.js",
  "./hexagon/js/engine.js",
  "./hexagon/js/levels.js",
  "./hexagon/manifest.webmanifest",
  "./hexagon/styles.css",
  "./drei-gewinnt/",
  "./drei-gewinnt/icons/apple-touch-icon.png",
  "./drei-gewinnt/icons/icon-192.png",
  "./drei-gewinnt/icons/icon-512.png",
  "./drei-gewinnt/icons/icon.svg",
  "./drei-gewinnt/index.html",
  "./drei-gewinnt/js/app.js",
  "./drei-gewinnt/js/audio.js",
  "./drei-gewinnt/js/confetti.js",
  "./drei-gewinnt/js/engine.js",
  "./drei-gewinnt/js/levels.js",
  "./drei-gewinnt/manifest.webmanifest",
  "./drei-gewinnt/styles.css"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(HUB_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k.startsWith("kinder-spiele-hub-") && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

async function matchFromCache(request) {
  const cache = await caches.open(CACHE_NAME);
  let hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;

  const url = new URL(request.url);
  if (url.pathname.endsWith("/")) {
    hit = await cache.match(new Request(url.origin + url.pathname + "index.html"), { ignoreSearch: true });
    if (hit) return hit;
  } else if (url.pathname.endsWith("/index.html")) {
    const dirUrl = url.origin + url.pathname.slice(0, -"index.html".length);
    hit = await cache.match(new Request(dirUrl), { ignoreSearch: true });
    if (hit) return hit;
  }
  return null;
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cached = await matchFromCache(event.request);
    if (cached) return cached;

    try {
      const response = await fetch(event.request);
      if (response && response.ok && response.type === "basic") {
        const cache = await caches.open(CACHE_NAME);
        cache.put(event.request, response.clone()).catch(() => {});
      }
      return response;
    } catch {
      if (event.request.mode === "navigate") {
        const fallback = await matchFromCache(new Request("./index.html"));
        if (fallback) return fallback;
      }
      return new Response("Offline – diese Datei wurde noch nicht gespeichert.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});

async function getCacheStatus() {
  const cache = await caches.open(CACHE_NAME);
  const keys = await cache.keys();
  const keyUrls = new Set(keys.map((r) => {
    const u = new URL(r.url);
    return u.origin + u.pathname;
  }));
  const base = self.registration.scope;
  let cachedCount = 0;
  for (const rel of ALL_ASSETS) {
    const abs = new URL(rel, base);
    if (keyUrls.has(abs.origin + abs.pathname)) cachedCount++;
  }
  return {
    cachedCount,
    total: ALL_ASSETS.length,
    ready: cachedCount >= ALL_ASSETS.length
  };
}

async function cacheAllAssets(client) {
  const cache = await caches.open(CACHE_NAME);
  const base = self.registration.scope;
  const total = ALL_ASSETS.length;
  let done = 0;
  let failed = 0;
  const BATCH = 8;

  for (let i = 0; i < total; i += BATCH) {
    const slice = ALL_ASSETS.slice(i, i + BATCH);
    await Promise.all(slice.map(async (rel) => {
      const absUrl = new URL(rel, base).href;
      try {
        const resp = await fetch(absUrl, { cache: "reload" });
        if (resp && resp.ok) {
          await cache.put(absUrl, resp);
        } else {
          failed++;
        }
      } catch {
        failed++;
      } finally {
        done++;
      }
    }));
    if (client) {
      client.postMessage({ type: "CACHE_PROGRESS", done, total, failed });
    }
  }

  const status = await getCacheStatus();
  if (client) {
    client.postMessage({ type: "CACHE_DONE", ...status, failed });
  }
}

self.addEventListener("message", (event) => {
  const data = event.data || {};
  const client = event.source;
  if (data.type === "CACHE_STATUS") {
    event.waitUntil(
      getCacheStatus().then((status) => {
        if (client) client.postMessage({ type: "CACHE_STATUS", ...status });
      })
    );
  } else if (data.type === "CACHE_ALL") {
    event.waitUntil(cacheAllAssets(client));
  }
});
