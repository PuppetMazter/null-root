const CACHE_NAME = "null-root-v49";
const APP_SHELL = [
  "./",
  "./index.html",
  "./null-root.html",
  "./manifest.webmanifest",
  "./null-root-icon.svg",
  "./world-map-network.png",
  "./icons/null-root-180.png",
  "./icons/null-root-192.png",
  "./icons/null-root-512.png",
  "./icons/null-root-maskable-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put("./null-root.html", copy));
          return response;
        })
        .catch(() => caches.match("./null-root.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
      return response;
    }))
  );
});
