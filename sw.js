'use strict';
const CACHE = 'subway-jawa-v24';
const V = '?v=24';
const CORE = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './soal.csv',
  './css/style.css' + V,
  './js/config.js' + V,
  './js/core.js' + V,
  './js/audio.js' + V,
  './js/engine.js' + V,
  './js/game.js' + V,
  './js/loop.js' + V,
  './js/leaderboard.js' + V,
  './js/ui.js' + V
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isThreeCdn = /three\.min\.js$/i.test(url.pathname);
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';

  if (!sameOrigin && !isThreeCdn && !isFont) return;

  /* Network-first for soal.csv so question bank updates when online, fallback to cache offline */
  if (sameOrigin && url.pathname.endsWith('/soal.csv')) {
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put('./soal.csv', clone));
        }
        return res;
      }).catch(() => caches.match('./soal.csv').then(r => r || caches.match(req)))
    );
    return;
  }

  /* Cache-first with background cache fill for app shell, Three.js CDN, and fonts */
  e.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res && (res.ok || res.type === 'opaque')) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(req, clone));
        }
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504 });
      });
    })
  );
});
