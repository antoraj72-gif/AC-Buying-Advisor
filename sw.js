// AC Buying Advisor – offline cache. Change VERSION on every release.
const VERSION = "acadv-1.3";
const OCR = "acadv-reader-5.1.1"; // label/QR reader files, kept across app updates
const FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./jsqr.js"];
const LAZY = /\/(tesseract\.min\.js|worker\.min\.js|tesseract-core(-simd)?-lstm\.wasm\.js|eng\.traineddata\.gz)$/;
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("acadv-") && k !== VERSION && k !== OCR).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", e => { if (e.data === "skip") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (LAZY.test(url.pathname)) {
    // reader files: download once on first use, then serve offline
    e.respondWith(caches.open(OCR).then(c => c.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
