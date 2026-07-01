const CACHE = "patch-atlas-shell-v1";

self.addEventListener("install", (event) => {
  const base = new URL(self.registration.scope).pathname;
  const shell = base.endsWith("/") ? base : `${base}/`;
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(shell).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request).then((r) => r || caches.match(new URL(self.registration.scope).pathname)))
  );
});
