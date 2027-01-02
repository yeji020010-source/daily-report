// 오프라인에서도 열리도록 앱 파일을 저장해 두는 서비스 워커.
// 버전 문자열을 바꾸면 이전 캐시가 정리됩니다.
const VERSION = 'dr-v11';
const SHELL = ['./', './index.html', './manifest.webmanifest', './img/icon-192.png', './img/icon-512.png', './img/apple-touch-icon.png', './img/ref1.webp', './img/ref3.webp', './img/ref4.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if(req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // 페이지는 네트워크 우선(새 버전을 바로 받음), 실패하면 저장본. 나머지는 저장본 우선.
  if(req.mode === 'navigate' || req.url.endsWith('/index.html')){
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; })));
});
