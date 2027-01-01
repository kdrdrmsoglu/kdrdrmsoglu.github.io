/* ============================================================================
   DEPO HARİTASI — ÇEVRİMDIŞI ÖNBELLEK (Service Worker)
   ----------------------------------------------------------------------------
   Bu dosya, sahada internet zayıfken haritanın yine açılabilmesi içindir.
   - Sayfanın kendisi (index.html): kayıtlı kopya hemen açılır, yenisi arkada
     indirilir. Yenisi farklıysa sayfaya haber verilir, üstte "Yeni sürüm
     hazır" yazısı çıkar. Kayıtlı kopya yoksa internetten açılır.
   - Harita resmi, amblem ve kütüphaneler: önce önbellekten gelir (hızlı açılış).
   - Sunucuya giden istekler (Google Apps Script) hiçbir zaman önbelleğe alınmaz.

   DEĞİŞTİREBİLECEKLERİNİZ:
   ONBELLEK_SURUMU : Uygulama dosyalarını ya da amblemi değiştirdiğinizde
                     bu yazıyı değiştirin (örneğin 'depo-haritasi-v2'). Böylece
                     telefonlardaki eski dosyalar silinir, yenileri indirilir.
                     Sürümler 24.12.2026'da v1'den yeniden başladı; 'v' harfi eski
                     adlarla (depo-haritasi-1 ... 94) karışmasın diyedir, silmeyin.
   ============================================================================ */
const ONBELLEK_SURUMU = 'depo-haritasi-v87';

const HAZIR_DOSYALAR = [
  './',
  './index.html',
  './kutuphane/leaflet.js',
  './kutuphane/leaflet.css',
  './kutuphane/xlsx.full.min.js',
  './kutuphane/qrcode.js',
  './sef-plani.json?s=92',
  './ana-bina.webp',
  './cardak-1-dikey.webp',
  './cardak-2.webp',
  './giris-kapisi.webp',
  './konteyner-2.png',
  './kapi-3.png',
  './logo.webp'
];

const SAYFA = new URL('./index.html', self.location).href;

// Önbelleğe alınabilecek dış adresler (kütüphaneler ve yazı tipi)
const IZINLI_DIS_ADRESLER = [
  'https://unpkg.com/',
  'https://cdn.jsdelivr.net/',
  'https://fonts.googleapis.com/',
  'https://fonts.gstatic.com/'
];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(ONBELLEK_SURUMU).then(c => c.addAll(HAZIR_DOSYALAR.map(d => new Request(d, { cache: 'reload' })))).catch(() => { }));
  self.skipWaiting();
});

self.addEventListener('activate', ev => {
  ev.waitUntil(
    caches.keys()
      .then(adlar => Promise.all(adlar.filter(a => a.startsWith('depo-harita') && a !== ONBELLEK_SURUMU).map(a => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', ev => {
  const istek = ev.request;
  if (istek.method !== 'GET') return;                       // Sunucuya gönderilen bilgiler asla önbelleğe alınmaz
  const url = new URL(istek.url);
  if (url.hostname.endsWith('google.com') || url.hostname.endsWith('googleusercontent.com')) return;

  const ayniSite = url.origin === self.location.origin;
  if (ayniSite && url.pathname.indexOf('/eklenti/') >= 0) return;   // Chrome eklentisi dosyaları her zaman internetten (güncel sürüm)
  const sayfaMi = istek.mode === 'navigate' || (ayniSite && /\/(index\.html)?$/.test(url.pathname));

  if (sayfaMi) {                                             // Önce kayıtlı kopya, yenisi arkada
    const kopya = caches.open(ONBELLEK_SURUMU).then(o => o.match('./index.html')).then(c => c || caches.match('./index.html'));
    const ag = kopya.then(k => fetch(new Request(SAYFA, { cache: 'no-cache' })).then(async c => {
      if (!c.ok) return c;
      const yeni = await c.clone().text(), ayni = k && (await k.clone().text()) === yeni;
      if (/<\/html>\s*$/.test(yeni) && !ayni) { await (await caches.open(ONBELLEK_SURUMU)).put('./index.html', c.clone()); if (k) (await self.clients.matchAll({ includeUncontrolled: true })).forEach(x => x.postMessage('sayfa-yenilendi')); }
      return c;
    }));
    ev.waitUntil(ag.catch(() => { }));
    ev.respondWith(kopya.then(k => k ? k.clone() : ag));
    return;
  }

  const disIzinli = IZINLI_DIS_ADRESLER.some(a => istek.url.startsWith(a));
  if (!ayniSite && !disIzinli) return;                       // Harita karoları ve diğer adresler olduğu gibi geçer

  ev.respondWith(                                            // Önce önbellek, yoksa internet (ve kaydet)
    caches.match(istek).then(kayitli => kayitli || fetch(istek).then(c => {
      if (c && (c.ok || c.type === 'opaque')) { const k = c.clone(); caches.open(ONBELLEK_SURUMU).then(o => o.put(istek, k)); }
      return c;
    }))
  );
});
