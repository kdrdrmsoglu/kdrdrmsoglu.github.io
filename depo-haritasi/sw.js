/* ============================================================================
   DEPO HARİTASI — ÇEVRİMDIŞI ÖNBELLEK (Service Worker)
   ----------------------------------------------------------------------------
   Bu dosya, sahada internet zayıfken haritanın yine açılabilmesi içindir.
   - Sayfanın kendisi (index.html): önce internetten alınır; alınamazsa ya da
     internet yavaşsa (1,5 saniye) son kaydedilen kopya gösterilir, yenisi
     arkada indirilip bir sonraki açılışa hazırlanır.
   - Harita resmi, amblem ve kütüphaneler: önce önbellekten gelir (hızlı açılış).
   - Sunucuya giden istekler (Google Apps Script) hiçbir zaman önbelleğe alınmaz.

   DEĞİŞTİREBİLECEKLERİNİZ:
   ONBELLEK_SURUMU : Uygulama dosyalarını ya da amblemi değiştirdiğinizde
                     bu yazıyı değiştirin (örneğin 'depo-haritasi-v2'). Böylece
                     telefonlardaki eski dosyalar silinir, yenileri indirilir.
                     Sürümler 24.12.2026'da v1'den yeniden başladı; 'v' harfi eski
                     adlarla (depo-haritasi-1 ... 94) karışmasın diyedir, silmeyin.
   ============================================================================ */
const ONBELLEK_SURUMU = 'depo-haritasi-v21';

const HAZIR_DOSYALAR = [
  './',
  './index.html',
  './kutuphane/leaflet.js',
  './kutuphane/leaflet.css',
  './kutuphane/xlsx.full.min.js',
  './kutuphane/qrcode.js',
  './sef-plani.json?s=91',
  './ana-bina.webp',
  './cardak-1-dikey.webp',
  './cardak-2.webp',
  './giris-kapisi.webp',
  './konteyner-2.png',
  './kapi-3.png',
  './logo.webp'
];

// Önbelleğe alınabilecek dış adresler (kütüphaneler ve yazı tipi)
const IZINLI_DIS_ADRESLER = [
  'https://unpkg.com/',
  'https://cdn.jsdelivr.net/',
  'https://fonts.googleapis.com/',
  'https://fonts.gstatic.com/'
];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(ONBELLEK_SURUMU).then(c => c.addAll(HAZIR_DOSYALAR)).catch(() => { }));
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

  if (sayfaMi) {                                             // Önce internet, olmazsa kayıtlı kopya
    const kopya = () => caches.match('./index.html').then(c => c || caches.match('./'));
    const ag = fetch(istek).then(c => c && c.ok ? c.clone().arrayBuffer().then(() => c) : c);   // sayfanın tamamı inince hazır sayılır
    ev.waitUntil(ag.then(c => { if (c && c.ok) { const k = c.clone(); return caches.open(ONBELLEK_SURUMU).then(o => o.put('./index.html', k)); } }).catch(() => { }));
    const bekle = new Promise(ok => setTimeout(ok, 1500)).then(kopya).then(c => c || ag);
    ev.respondWith(Promise.race([ag, bekle]).catch(() => kopya()));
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
