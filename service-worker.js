const CACHE_NAME = "student-restaurants-v1";
const ASSETS = [
  "/",
  "/index.html",
  "/offline.html",
  "/styles.css",
  "/manifest.webmanifest",
];

// install
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
});

// fetch
self.addEventListener("fetch", e => {
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request).then(res => res || caches.match("/offline.html")))
  );
});
