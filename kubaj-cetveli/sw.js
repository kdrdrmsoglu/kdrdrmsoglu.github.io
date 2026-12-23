/* İNTERNET YOKKEN ÇALIŞMA VE HIZLI AÇILIŞ
   Uygulama telefondaki kayıtlı kopyadan hemen açılır. surum.js içindeki sayı artınca
   yeni kopya arkada indirilir ve ekranda "Yenile" bildirimi çıkar. */
importScripts('surum.js');
const DEPO = 'kubaj-cetveli-' + self.SURUM.no;
const DOSYALAR = ['./', 'index.html', 'stil.css', 'surum.js', 'hesap.js', 'excel.js', 'pdf.js', 'foto.js', 'uygulama.js', 'uygulama.webmanifest',
  'font/inter-latin-400-normal.woff2', 'font/inter-latin-600-normal.woff2', 'font/inter-latin-700-normal.woff2',
  'font/inter-latin-ext-400-normal.woff2', 'font/inter-latin-ext-600-normal.woff2', 'font/inter-latin-ext-700-normal.woff2',
  'font/plus-jakarta-sans-latin-800-normal.woff2', 'font/plus-jakarta-sans-latin-ext-800-normal.woff2',
  'ikon/ikon-180.png', 'ikon/ikon-192.png', 'ikon/ikon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(DEPO).then(d => d.addAll(DOSYALAR.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('kubaj-cetveli-') && k !== DEPO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const d = await caches.open(DEPO);
    const r = await d.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await d.match('index.html'));
    return r || fetch(e.request);
  })());
});
