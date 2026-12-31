/* Keeps the app usable without internet.
   IMPORTANT: change VERSION on every update. Phones then fetch all files together and use them the next time the app opens.
   Real video clips are not saved: they come from wger.de and need internet. */
const VERSION = '10';
const CACHE = 'kasrat-' + VERSION;
const FILES = ['./', 'style.css', 'figure.js', 'exercises.js', 'routines.js', 'yoga.js', 'guide.js', 'english.js', 'app.js', 'manifest.webmanifest', 'manifest-en.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kasrat') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(saved => saved || fetch(e.request)));
});
