/* =============================================================================
   KÜBAJ CETVELİ — HESAP
   Ekranla ilgisi yoktur. ODUN KUSURLARI VE STANDARDİZASYON uygulamasındaki kuralın aynısıdır:
     Hacim (m³) = 0,785398 × çap² × boy ; her parça ayrı ayrı üç basamağa yuvarlanır, sonra toplanır.
     Çap kabuksuz orta çaptır; küsurat atılır (Ayarlar'dan kapatılabilir).
   ============================================================================= */
(function (kok) {
  'use strict';
  const SINIR = { boy: [0.1, 30], cap: [1, 250], adet: [1, 9999] };
  const E = 1e-9;

  /** "3,5" ve "3.5" aynı sayıdır. Boşsa null, okunamazsa NaN döner. */
  function sayiOku(metin) {
    const m = String(metin == null ? '' : metin).trim().replace(/\s/g, '').replace(',', '.');
    if (m === '') return null;
    return /^(\d+(\.\d*)?|\.\d+)$/.test(m) ? parseFloat(m) : NaN;
  }
  /** Bir parçanın hacmi, desimetreküp (tam sayı). Çap cm, boy metre. */
  const hacimDm3 = (cap, boy) => Math.round(Math.PI / 4 * cap * cap * boy / 10 + E);
  const capDuzelt = (cap, kusuratAt) => kusuratAt ? Math.floor(cap + E) : Math.round(cap * 10) / 10;
  const satirDm3 = s => hacimDm3(s.cap, s.boy) * s.adet;
  const toplam = l => l.reduce((t, s) => ({ dm3: t.dm3 + satirDm3(s), adet: t.adet + s.adet }), { dm3: 0, adet: 0 });

  /** Ebat listesi: satırlarda çap, sütunlarda boy; ikisi de küçükten büyüğe. Aynı ölçüler birleştirilir. */
  function ebat(l) {
    const dizi = k => [...new Set(l.map(s => s[k]))].sort((a, b) => a - b), boylar = dizi('boy');
    const satirlar = dizi('cap').map(cap => {
      const h = boylar.map(boy => { const t = toplam(l.filter(s => s.cap === cap && s.boy === boy)); return t.adet ? t : null; });
      return Object.assign({ cap, h }, toplam(l.filter(s => s.cap === cap)));
    });
    return Object.assign({ boylar, satirlar, top: boylar.map(boy => toplam(l.filter(s => s.boy === boy))) }, toplam(l));
  }
  /** Çok boy varsa ebat listesi yan yana sığacak parçalara ayrılır; yan toplam yalnızca son parçadadır. */
  function ebatBol(e, enCok) {
    const p = [];
    for (let i = 0; i < e.boylar.length; i += enCok) p.push({ bas: i, son: Math.min(i + enCok, e.boylar.length), yan: i + enCok >= e.boylar.length });
    return p;
  }

  const TR = {};
  function sayi(n, enAz, enCok) {
    const k = enAz + '-' + enCok;
    TR[k] = TR[k] || new Intl.NumberFormat('tr-TR', { minimumFractionDigits: enAz, maximumFractionDigits: enCok });
    return TR[k].format(n);
  }
  const m3 = dm3 => sayi(dm3 / 1000, 3, 3);
  const boyYaz = b => sayi(b, 2, 2);
  const capYaz = c => sayi(c, 0, 1);

  /** Yazılan ölçüleri denetler. { satir } ya da { eksik } ya da { hata, alan } döner. */
  function oku(v, kusuratAt) {
    const alanlar = [['boy', 'Uzunluk', 'metre'], ['cap', 'Çap', 'cm'], ['adet', 'Adet', '']], s = {};
    let eksik = null;
    for (const [k, ad, birim] of alanlar) {
      const n = sayiOku(v[k]), [az, cok] = SINIR[k];
      if (n === null) { eksik = eksik || k; continue; }
      if (Number.isNaN(n)) return { hata: ad + ' için yalnızca sayı yazın.', alan: k };
      if (n < az || n > cok) return { hata: `${ad} ${sayi(az, 0, 1)} ile ${sayi(cok, 0, 1)} ${birim} arasında olmalı.`.replace('  ', ' '), alan: k };
      if (k === 'adet' && n % 1) return { hata: 'Adet tam sayı olmalı.', alan: k };
      s[k] = k === 'cap' ? capDuzelt(n, kusuratAt) : k === 'boy' ? Math.round(n * 100) / 100 : n;
    }
    return eksik ? { eksik } : { satir: s };
  }
  const api = { SINIR, sayiOku, hacimDm3, capDuzelt, satirDm3, toplam, ebat, ebatBol, sayi, m3, boyYaz, capYaz, oku };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.Hesap = api;
})(typeof self !== 'undefined' ? self : this);
