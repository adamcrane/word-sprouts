// Offline cache. Bump VERSION whenever a file changes so devices pick up the update.
const VERSION = "v5";
const FILES = ["./", "index.html", "style.css", "app.js", "skills.js", "store.js", "manifest.webmanifest", "icon.svg", "icon-512.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES))));
self.addEventListener("activate", (e) =>
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))));
self.addEventListener("fetch", (e) => e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))));
