/* İNTERNET YOKKEN ÇALIŞMA
   Uygulamada herhangi bir dosyayı değiştirdiğinizde SURUM sayısını bir artırın. */
const SURUM = 2;
const DEPO = 'odun-kusurlari-' + SURUM;
const DOSYALAR = ["./", "index.html", "stil.css", "veri.js", "hesap.js", "uygulama.js", "uygulama.webmanifest", "font/inter-latin-400-normal.woff2", "font/inter-latin-600-normal.woff2", "font/inter-latin-700-normal.woff2", "font/inter-latin-ext-400-normal.woff2", "font/inter-latin-ext-600-normal.woff2", "font/inter-latin-ext-700-normal.woff2", "font/plus-jakarta-sans-latin-800-normal.woff2", "font/plus-jakarta-sans-latin-ext-800-normal.woff2", "foto/basit-egrilik-hesap.webp", "foto/basit-egrilik.webp", "foto/bilesik-egrilik-hesap.webp", "foto/bilesik-egrilik.webp", "foto/budak-cizim.webp", "foto/budak-hesap.webp", "foto/budak.webp", "foto/catlak-cizim.webp", "foto/catlak-hesap.webp", "foto/catlak.webp", "foto/curuk-hesap.webp", "foto/curuk.webp", "foto/eksantrik.webp", "foto/ikiz-oz.webp", "foto/isaretleme.webp", "foto/koniklik-hesap.webp", "foto/koniklik.webp", "foto/kovuk-dus.webp", "foto/kovuk-hesap.webp", "foto/kovuk.webp", "foto/lif-cizim.webp", "foto/lif-hesap.webp", "foto/lif-kivrikligi.webp", "foto/lif-yonga.webp", "foto/maden-diregi.webp", "foto/odun-kesiti.webp", "foto/olukluluk.webp", "foto/ovallik.webp", "foto/renklenme.webp", "foto/sanayi-odunu.webp", "foto/tomruk.webp", "foto/ur.webp", "foto/yara-hesap.webp", "foto/yara.webp", "foto/yarma-olcum.webp", "ikon/ikon-180.png", "ikon/ikon-192.png", "ikon/ikon-512.png", "ikon/logo.webp"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(DEPO).then(d => d.addAll(DOSYALAR.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('odun-kusurlari-') && k !== DEPO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Sayfa, kod ve görünüm: önce internet (en çok 4 saniye), olmazsa kayıtlı kopya. Fotoğraf ve yazı tipi: önce kayıtlı kopya. */
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const sakli = () => caches.match(e.request, { ignoreSearch: true });
  if (/\/(foto|font|ikon)\//.test(u.pathname)) { e.respondWith(sakli().then(r => r || fetch(e.request))); return; }
  e.respondWith((async () => {
    const kes = new AbortController(), z = setTimeout(() => kes.abort(), 4000);
    try {
      const r = await fetch(e.request.url, { cache: 'no-cache', signal: kes.signal });
      clearTimeout(z);
      if (r.ok) { const d = await caches.open(DEPO); await d.put(u.origin + u.pathname, r.clone()); return r; }
      return (await sakli()) || r;
    } catch (h) {
      clearTimeout(z);
      return (await sakli()) || (e.request.mode === 'navigate' && await caches.match('index.html')) || Response.error();
    }
  })());
});
