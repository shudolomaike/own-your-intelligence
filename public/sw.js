// Own Your Intelligence service worker.
// Offline-first: the app shell and every build asset are precached on install;
// same-origin GETs are then served from cache. All URLs are built from the
// worker's own scope, so this works at a domain root or under a sub-path
// (for example GitHub Pages: https://<user>.github.io/<repo>/).

const CACHE = "oyi-v2";
const SCOPE = self.registration ? self.registration.scope : self.location.href.replace(/[^/]*$/, "");
const url = (path) => new URL(path, SCOPE).href;
const SHELL = [url(""), url("index.html"), url("manifest.webmanifest"), url("vite.svg")];

// Precache the shell plus every build asset index.html points at, and the
// fonts that the stylesheets reference (fonts are not listed in index.html).
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(SHELL);

      const html = await (await fetch(url("index.html"), { cache: "no-store" })).text();
      const assets = new Set();
      for (const m of html.matchAll(/(?:src|href)="((?:\.\/|\/)?assets\/[^"]+)"/g)) {
        assets.add(new URL(m[1], url("index.html")).href);
      }

      for (const cssUrl of [...assets].filter((a) => a.endsWith(".css"))) {
        const css = await (await fetch(cssUrl, { cache: "no-store" })).text();
        for (const m of css.matchAll(/url\(\s*["']?([^"')]+\.woff2)["']?\s*\)/g)) {
          assets.add(new URL(m[1], cssUrl).href);
        }
      }

      await cache.addAll([...assets]);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const target = new URL(req.url);
  if (target.origin !== self.location.origin) return;

  // Page navigations: network first, so a new deploy reaches users when online.
  // The cached shell is the offline fallback.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(url("index.html"), copy));
          }
          return res;
        })
        .catch(() => caches.match(url("index.html")))
    );
    return;
  }

  // Build assets are content-hashed, so cache first is safe for them.
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
