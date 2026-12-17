/* =============================================================================
   ODUN KUSURLARI VE STANDARDİZASYON — HESAP MOTORU
   Ekranla ilgisi yoktur; yalnızca ölçüleri alır, sınıfı ve hacmi hesaplar.

   DAYANAK: Önce 310 sayılı Tebliğ ve ekleri. Tebliğde olmayan sınırlar, TS standartlarıyla
   uyumlu olan "Kerestelik Tomruk Görünüş Özellikleri" kartlarından alınmıştır.

     Tebliğ eki şartname madde 6 : dışında en az 12 cm sağlam halka kalan gövde tomruktur
     Tebliğ eki şartname madde 8 : iki çapraz ölçünün ortalaması alınır, küsurat atılır
     Çaplar uygulamaya KABUK PAYI DÜŞÜLMÜŞ olarak yazılır; burada ayrıca düşülmez.
   ============================================================================= */
(function (kok) {
  'use strict';

  const KURAL = {
    halkaII: 15,             // cm; bu kadar sağlam halka varsa II. sınıfta %10 aşılabilir
    halkaIII: 12,            // cm; bu kadar sağlam halka varsa III. sınıfta %20 aşılabilir
    enAzTomrukCapi: 21,      // cm, kabuksuz orta çap
    enAzTomrukBoyu: 1.5      // metre
  };

  const E = 1e-9;                       // ondalık yuvarlama payı (tam sınırdaki değer "geçmiş" sayılmasın)
  const DISI = 4;                       // 1, 2, 3 = sınıf; 4 = sınıf dışı
  const gecmez = (deger, sinir) => deger <= sinir + E;
  const enKotu = liste => liste.reduce((a, b) => Math.max(a, b), 1);
  const topla = liste => liste.reduce((a, b) => a + b, 0);

  /** Türkçe yazılan sayıyı okur: "3,5" ve "3.5" aynı sayıdır. Okunamazsa NaN, boşsa null döner. */
  function sayiOku(metin) {
    if (typeof metin === 'number') return Number.isFinite(metin) ? metin : NaN;
    const m = String(metin == null ? '' : metin).trim().replace(/\s/g, '').replace(',', '.');
    if (m === '') return null;
    return /^(\d+(\.\d*)?|\.\d+)$/.test(m) ? parseFloat(m) : NaN;
  }
  function yaz(n, basamak) {
    const b = basamak == null ? 2 : basamak;
    const s = (Math.round((n + Number.EPSILON) * 10 ** b) / 10 ** b).toFixed(b).replace('.', ',');
    return basamak == null ? s.replace(/,?0+$/, '') || '0' : s;
  }
  /** Yüzde, sınırın hemen üstündeyken "%5" gibi yanıltıcı yazılmasın diye gerekirse daha çok basamak gösterir. */
  function yuzde(n) {
    let b = 1;
    while (b < 4 && Math.abs(n - Math.round(n)) > E && Number(n.toFixed(b)) === Math.round(n)) b++;
    return '%' + n.toFixed(b).replace('.', ',').replace(/,0+$/, '');
  }

  /* ---------------- HACİM ---------------- */
  /** Bir parçanın hacmi (desimetreküp, tam sayı). Çap cm, boy metre. Basit Kübaj Tablosu ile aynıdır. */
  function hacimDm3(cap, boy) { return Math.round(Math.PI / 4 * cap * cap * boy / 10 + E); }

  /** Dikey ve yatay ölçünün ortalaması; küsurat atılır. Tek ölçü varsa o kullanılır. */
  function ortaCap(dikey, yatay) {
    const a = dikey == null ? yatay : dikey, b = yatay == null ? a : yatay;
    return Math.floor((a + b) / 2 + E);
  }

  /** Kovuk / çürük düşüldükten sonra tomruğa yazılacak çap.
      Tek başta görünüyorsa kovuk çapının yarısı, iki başta görünüyorsa ortalaması alınır. */
  function kovukDus(cap, boy, kovuk1, kovuk2) {
    const etkin = kovuk2 == null ? kovuk1 / 2 : (kovuk1 + kovuk2) / 2;
    const kare = cap * cap - etkin * etkin;
    const brut = hacimDm3(cap, boy), kovuk = hacimDm3(etkin, boy);
    const net = kare > 0 ? Math.floor(Math.sqrt(kare) + E) : 0;
    return { etkin, brut, kovuk, gercek: Math.max(0, brut - kovuk), cap: net, yazilan: hacimDm3(net, boy) };
  }

  /* ---------------- ÖLÇÜ KONTROLÜ ---------------- */
  function Okuyucu(v) {
    const eksik = [], hata = [];
    function sayi(k, ad, s) {
      s = s || {};
      const n = sayiOku(v[k]);
      if (n === null) { if (!s.istege) eksik.push(ad); return null; }
      if (Number.isNaN(n)) { hata.push(ad + ': yalnızca sayı yazın (örnek: 12 ya da 12,5).'); return null; }
      if (s.tam && n % 1 !== 0) { hata.push(ad + ': tam sayı yazın.'); return null; }
      if (s.sifirOlmaz !== false && n <= 0 && !s.sifir) { hata.push(ad + ': sıfırdan büyük olmalı.'); return null; }
      if (s.enCok != null && n > s.enCok) { hata.push(ad + ': ' + yaz(n) + ' çok büyük, birimi kontrol edin (en çok ' + yaz(s.enCok) + ').'); return null; }
      if (s.enAz != null && n < s.enAz) { hata.push(ad + ': ' + yaz(n) + ' çok küçük, birimi kontrol edin (en az ' + yaz(s.enAz) + ').'); return null; }
      return n;
    }
    function liste(k, ad, s) {
      s = s || {};
      const ham = Array.isArray(v[k]) ? v[k] : [];
      const cikti = [];
      ham.forEach(x => {
        const n = sayiOku(x);
        if (n === null) return;
        if (Number.isNaN(n)) { hata.push(ad + ': yalnızca sayı yazın.'); return; }
        if (n <= 0) { hata.push(ad + ': sıfırdan büyük olmalı.'); return; }
        if (n > 200) { hata.push(ad + ': ' + yaz(n) + ' çok büyük, cm olarak yazın.'); return; }
        cikti.push(n);
      });
      if (!cikti.length && !s.istege) eksik.push(ad);
      return cikti;
    }
    return { eksik, hata, sayi, liste, tamam: () => !eksik.length && !hata.length };
  }
  /** Dikey ve yatay orta çap; en az biri yazılmalıdır. */
  function capOku(o, s) {
    const k = Object.assign({ istege: true }, s || CAP);
    const a = o.sayi('cap1', 'dikey orta çap ölçümü', k), b = o.sayi('cap2', 'yatay orta çap ölçümü', k);
    if (a == null && b == null && !o.hata.length) o.eksik.push('dikey ve yatay orta çap ölçümü');
    if (a != null && b != null && Math.abs(a - b) > Math.max(a, b) / 2) o.hata.push('Dikey ve yatay ölçü arasındaki fark çok büyük; ölçüleri kontrol edin.');
    return [a, b];
  }
  const CAP = { enAz: 5, enCok: 250 };
  const BOY = { enAz: 0.5, enCok: 40 };

  function sonuc(o, satir, notlar) {
    if (o.hata.length) return { durum: 'hata', mesaj: o.hata, satir: [], notlar: [] };
    if (o.eksik.length) return { durum: 'eksik', mesaj: o.eksik, satir: [], notlar: [] };
    return { durum: 'tamam', mesaj: [], sinif: enKotu(satir.map(s => s.sinif)), satir, notlar: notlar || [] };
  }
  /** Değerin, I-II-III sınırlarına göre girdiği sınıf */
  function basamak(deger, sinirlar) {
    for (let i = 0; i < 3; i++) if (gecmez(deger, sinirlar[i])) return i + 1;
    return DISI;
  }
  const sinirYazi = (s, birim) => 'Sınır: I ' + birim(s[0]) + ' · II ' + birim(s[1]) + ' · III ' + birim(s[2]);
  const yzd = n => n === Infinity ? 'sınırsız' : '%' + yaz(n);

  /* ---------------- ÇÜRÜK VE KOVUK ---------------- */
  const BASLAR = [['K', 'Kalın baş'], ['I', 'İnce baş']];
  const kareTop = d => topla(d.map(x => x * x));
  /** Bir baştaki çürük ya da kovuk alanının sınıfı. halka: ölçülen en ince sağlam halka (yoksa null). */
  function basSinifi(g, bas, d, halka, ad) {
    const oran = kareTop(d) / (bas * bas) * 100, satir = [], notlar = [];
    let tahmini = false;
    if (halka == null && d.length === 1) { halka = (bas - d[0]) / 2; tahmini = true; }
    const yeter = n => halka != null && halka >= n - E;
    let s;
    if (g === 'ibreli' && gecmez(oran, 5)) s = 1;
    else if (gecmez(oran, 10)) s = 2;
    else if (yeter(KURAL.halkaII)) { s = 2; notlar.push(ad + ': Oran %10\'u geçiyor; dışta en az ' + KURAL.halkaII + ' cm sağlam halka olduğu için II. sınıfta kalır.'); }
    else if (gecmez(oran, 20)) s = 3;
    else if (yeter(KURAL.halkaIII)) { s = 3; notlar.push(ad + ': Oran %20\'yi geçiyor; dışta en az ' + KURAL.halkaIII + ' cm sağlam halka olduğu için III. sınıfta kalır.'); }
    else s = DISI;
    satir.push({ ad: ad + ', alan oranı', deger: yuzde(oran), sinif: s, sinir: 'Sınır: I ' + (g === 'ibreli' ? '%5' : 'bulunmaz') + ' · II %10 · III %20' });
    if (halka != null) satir.push({ ad: ad + ', sağlam halka', deger: yaz(halka) + ' cm', sinif: 0, sinir: tahmini ? 'Tam ortada kabul edildi' : 'Ölçülen en ince yer' });
    if (oran > 10 && tahmini) notlar.push(ad + ': Sağlam halka, kusur tam ortadaymış gibi hesaplandı. Ortada değilse halkanın en ince yerini ölçüp yazın.');
    if (oran > 10 && halka == null) notlar.push(ad + ': Birden fazla alan var. Sağlam halkanın en ince yerini ölçüp yazarsanız halka kuralı da hesaba katılır.');
    return { satir, notlar };
  }
  function alanKusuru(g, v, tur) {
    const o = Okuyucu(v), satir = [], notlar = [];
    if (v.yer !== 'kalin' && v.yer !== 'ince' && v.yer !== 'iki') { o.eksik.push('hangi başta görüldüğü'); return sonuc(o, satir); }
    const okunan = BASLAR.filter(([k]) => v.yer === 'iki' || v.yer === (k === 'K' ? 'kalin' : 'ince')).map(([k, ad]) => {
      const kucuk = ad.toLocaleLowerCase('tr');
      const b = { k, ad, bas: o.sayi('bas' + k, kucuk + ' çapı', CAP), d: o.liste('d' + k, kucuk + 'taki ' + tur + ' çapı'), halka: o.sayi('halka' + k, kucuk + 'taki sağlam halka', { istege: true, enCok: 125 }) };
      if (b.bas != null && b.d.length) {
        if (b.d.some(d => d > b.bas)) o.hata.push(ad + ': ' + tur + ' çapı, baş çapından büyük olamaz.');
        else if (kareTop(b.d) > b.bas * b.bas) o.hata.push(ad + ': ' + tur + ' alanlarının toplamı, baş alanından büyük olamaz.');
        if (b.halka != null && b.halka * 2 + Math.max.apply(null, b.d) > b.bas + E) o.hata.push(ad + ': sağlam halka bu kadar kalın olamaz; baş çapına sığmıyor.');
      }
      return b;
    });
    if (o.tamam()) okunan.forEach(b => { const r = basSinifi(g, b.bas, b.d, b.halka, b.ad); satir.push.apply(satir, r.satir); notlar.push.apply(notlar, r.notlar); });
    const r = sonuc(o, satir, notlar);
    r.baslar = okunan;
    return r;
  }
  /** Aynı başta hem çürük hem kovuk varsa alanları toplanarak sınıfa bakılır. */
  function birlikte(g, a, b) {
    const o = Okuyucu({}), satir = [], notlar = [];
    a.baslar.forEach(x => {
      const y = b.baslar.find(z => z.k === x.k); if (!y) return;
      if (Math.abs(x.bas - y.bas) > E) { o.hata.push(x.ad + ' çapı, çürükte ' + yaz(x.bas) + ', kovukta ' + yaz(y.bas) + ' yazılmış. İkisi aynı olmalı.'); return; }
      const d = x.d.concat(y.d), hl = [x.halka, y.halka].filter(n => n != null);
      if (kareTop(d) > x.bas * x.bas) { o.hata.push(x.ad + ': çürük ve kovuk alanlarının toplamı, baş alanından büyük olamaz.'); return; }
      const r = basSinifi(g, x.bas, d, hl.length ? Math.min.apply(null, hl) : null, x.ad);
      satir.push.apply(satir, r.satir); notlar.push.apply(notlar, r.notlar);
    });
    return satir.length || o.hata.length ? sonuc(o, satir, notlar) : null;
  }

  /* ---------------- KUSURLAR ----------------
     Her fonksiyon (grup, değerler) alır; grup 'ibreli' ya da 'yaprakli'. */
  const KUSUR = {

    curuk: (g, v) => alanKusuru(g, v, 'çürük'),
    kovuk: (g, v) => alanKusuru(g, v, 'kovuk'),

    renklenme(g, v) {
      const o = Okuyucu(v), satir = [], notlar = [];
      if (g === 'ibreli' && v.tur !== 'diger') {
        if (v.tur !== 'mavi') { o.eksik.push('hangi renk olduğu'); return sonuc(o, satir); }
        satir.push({ ad: 'Mavi renklenme', deger: 'Bulunabilir', sinif: 1, sinir: 'Üç sınıfta da bulunabilir' });
        return sonuc(o, satir);
      }
      const bas = o.sayi('bas', 'baş çapı', CAP), d = o.liste('d', 'renkli alanın çapı');
      if (bas != null && d.length && topla(d.map(x => x * x)) > bas * bas + E) o.hata.push('Renkli alan, baş alanından büyük olamaz.');
      if (o.tamam()) {
        const oran = topla(d.map(x => x * x)) / (bas * bas) * 100;
        const s = g === 'ibreli' ? (gecmez(oran, 10) ? 1 : 2) : basamak(oran, [5, 10, 20]);
        satir.push({ ad: 'Renkli alan oranı', deger: yuzde(oran), sinif: s, sinir: g === 'ibreli' ? 'Sınır: I %10 · II ve III bulunabilir' : 'Sınır: I %5 · II %10 · III %20' });
      }
      return sonuc(o, satir, notlar);
    },

    budak(g, v) {
      const o = Okuyucu(v), satir = [], notlar = [];
      const esS = g === 'ibreli' ? 3 : 5, esC = g === 'ibreli' ? 1 : 3;
      const hamS = o.liste('saglam', 'sağlam budak', { istege: true }).map(x => Math.floor(x + E));
      const hamC = o.liste('curuk', 'çürük budak', { istege: true }).map(x => Math.floor(x + E));
      if (!hamS.length && !hamC.length && !o.hata.length) o.eksik.push('en az bir budak çapı');
      if (!o.tamam()) return sonuc(o, satir);
      const S = hamS.filter(x => x >= esS), C = hamC.filter(x => x >= esC);
      const atilan = hamS.length + hamC.length - S.length - C.length;
      if (atilan) notlar.push(atilan + ' budak küçük olduğu için dikkate alınmadı (sağlam ' + esS + ', çürük ve özürlü ' + esC + ' cm\'den küçükler).');
      const tS = topla(S), tC = topla(C), bS = S.length ? Math.max.apply(null, S) : 0;
      const cm = n => yaz(n) + ' cm';
      let sS = 1, sC = 1;
      if (S.length) {
        if (g === 'ibreli') {
          const s1 = basamak(bS, [10, 15, Infinity]), s2 = basamak(tS, [15, 30, 60]);
          satir.push({ ad: 'En büyük sağlam budak', deger: cm(bS), sinif: s1, sinir: 'Sınır: I 10 · II 15 · III sınırsız' });
          satir.push({ ad: 'Sağlam budak toplamı', deger: cm(tS), sinif: s2, sinir: 'Sınır: I 15 · II 30 · III 60' });
          sS = Math.max(s1, s2);
        } else {
          const s1 = basamak(bS, [15, 20, 25]), s2 = S.length > 1 ? basamak(tS, [15, 20, 30]) : 1;
          satir.push({ ad: 'En büyük sağlam budak', deger: cm(bS), sinif: s1, sinir: 'Sınır: I 15 · II 20 · III 25' });
          if (S.length > 1) satir.push({ ad: 'Sağlam budak toplamı', deger: cm(tS), sinif: s2, sinir: 'Sınır: I 15 · II 20 · III 30' });
          sS = Math.max(s1, s2);
        }
      }
      if (C.length) {
        sC = g === 'ibreli' ? basamak(tC, [-1, 10, 20]) : basamak(tC, [-1, 10, 15]);
        satir.push({ ad: 'Çürük ve özürlü budak toplamı', deger: cm(tC), sinif: sC, sinir: g === 'ibreli' ? 'Sınır: I bulunmaz · II 10 · III 20' : 'Sınır: I bulunmaz · II 10 · III 15' });
      }
      if (S.length && C.length) {
        const L = g === 'ibreli' ? [-1, 12, 25] : [-1, 20, 35];
        satir.push({ ad: 'Sağlam ve çürük birlikte', deger: cm(tS + tC), sinif: basamak(tS + tC, L), sinir: 'Sınır: I çürük bulunmaz · II ' + L[1] + ' · III ' + L[2] });
      }
      if (!satir.length) satir.push({ ad: 'Dikkate alınacak budak', deger: 'Yok', sinif: 1, sinir: '' });
      return sonuc(o, satir, notlar);
    },

    catlak(g, v) {
      const o = Okuyucu(v), satir = [], notlar = [];
      if (!v.cevre && !v.oz && !v.halka && !v.don) { o.eksik.push('en az bir çatlak türü'); return sonuc(o, satir); }
      if (v.cevre) {
        const u = o.sayi('uz', 'en uzun çatlağın uzunluğu', { enCok: 4000 }), boy = o.sayi('boy', 'tomruk boyu', BOY);
        const d = o.sayi('der', 'en derin çatlağın derinliği', { enCok: 250 }), bas = o.sayi('bas', 'baş çapı', CAP);
        if (u != null && boy != null && u > boy * 100 + E) o.hata.push('Çatlak uzunluğu tomruk boyundan büyük olamaz (uzunluk cm, boy metre yazılır).');
        if (d != null && bas != null && d > bas + E) o.hata.push('Çatlak derinliği baş çapından büyük olamaz.');
        if (o.tamam()) {
          const p1 = u / (boy * 100) * 100, p2 = d / bas * 100;
          const L2 = g === 'ibreli' ? [20, 50, 100] : [10, 20, 50];
          satir.push({ ad: 'Çevre çatlağı uzunluğu / boy', deger: yuzde(p1), sinif: basamak(p1, [20, 25, 50]), sinir: 'Sınır: I %20 · II %25 · III %50' });
          satir.push({ ad: 'Çevre çatlağı derinliği / çap', deger: yuzde(p2), sinif: basamak(p2, L2), sinir: g === 'ibreli' ? 'Sınır: I %20 · II %50 · III baştaki çap kadar' : sinirYazi(L2, yzd) });
        }
      }
      if (v.oz) {
        const w = o.sayi('ozgen', 'öz çatlağının genişliği', { enCok: 60 });
        if (w != null) satir.push({ ad: 'Öz çatlağı genişliği', deger: yaz(w) + ' cm', sinif: g === 'ibreli' ? (gecmez(w, 1) ? 1 : 2) : basamak(w, [2, 3, 4]), sinir: g === 'ibreli' ? 'Sınır: I 1 cm · II ve III bulunabilir' : 'Sınır: I 2 · II 3 · III 4 cm' });
      }
      if (v.halka) satir.push({ ad: 'Halka çatlağı', deger: 'Var', sinif: 3, sinir: 'I ve II bulunmaz · III bulunabilir' });
      if (v.don) {
        satir.push({ ad: 'Don çatlağı', deger: 'Var', sinif: 2, sinir: 'I bulunmaz · II ve III bulunabilir' });
      }
      return sonuc(o, satir, notlar);
    },

    egrilik(g, v) {
      const o = Okuyucu(v), satir = [];
      const uc = g === 'ibreli' ? 6 : 5;
      if (v.tur === 'farkli') {
        satir.push({ ad: 'Farklı düzlemde iki yöne eğrilik', deger: 'Var', sinif: DISI, sinir: 'Hiçbir sınıfta bulunmaz' });
      } else if (v.tur === 'tek') {
        const h1 = o.sayi('h1', 'A (1. eğrinin açıklığı)', { enCok: 300 }), l1 = o.sayi('l1', 'B (1. eğrinin boyu)', { enAz: 0.2, enCok: 40 });
        const h2 = o.sayi('h2', 'C (2. eğrinin açıklığı)', { enCok: 300 }), l2 = o.sayi('l2', 'D (2. eğrinin boyu)', { enAz: 0.2, enCok: 40 });
        if (o.tamam()) {
          const a = h1 / l1, b = h2 / l2, buyuk = Math.max(a, b), kucuk = Math.min(a, b);
          const s = gecmez(buyuk, 3) && gecmez(kucuk, 1) ? 2 : gecmez(buyuk, uc) ? 3 : DISI;
          satir.push({ ad: '1. eğrilik', deger: yuzde(a), sinif: 0, sinir: '' }, { ad: '2. eğrilik', deger: yuzde(b), sinif: 0, sinir: '' });
          satir.push({ ad: 'İkisi birlikte', deger: yuzde(buyuk) + ' ve ' + yuzde(kucuk), sinif: s, sinir: 'Sınır: I bulunmaz · II biri %3, diğeri %1 · III her ikisi ayrı ayrı %' + uc });
        }
      } else if (v.tur === 'basit') {
        const h = o.sayi('h', 'A (en büyük açıklık)', { enCok: 300 }), boy = o.sayi('boy', 'tomruk boyu', BOY);
        if (o.tamam()) { const p = h / boy; satir.push({ ad: 'Eğrilik oranı', deger: yuzde(p), sinif: basamak(p, [2, 4, uc]), sinir: 'Sınır: I %2 · II %4 · III %' + uc }); }
      } else o.eksik.push('eğriliğin şekli');
      return sonuc(o, satir);
    },

    lif(g, v) {
      const o = Okuyucu(v), satir = [];
      const s = o.sayi('s', '1 metredeki sapma', { enCok: 100 });
      if (o.tamam()) satir.push({ ad: 'Lif kıvrıklığı', deger: yuzde(s), sinif: basamak(s, [5, 10, 20]), sinir: 'Sınır: I %5 · II %10 · III %20' });
      return sonuc(o, satir);
    },

    delik(g, v) {
      const o = Okuyucu(v), satir = [];
      const k = o.sayi('kucuk', 'derin küçük delik', { istege: true, sifir: true, tam: true, enCok: 10000 }), b = o.sayi('buyuk', 'derin büyük delik', { istege: true, sifir: true, tam: true, enCok: 10000 });
      if (k == null && b == null && !v.sig && !o.hata.length) o.eksik.push('delik sayısı');
      if (o.tamam()) {
        if (v.sig) satir.push({ ad: 'Yüzeysel ve sığ delik', deger: 'Var', sinif: 1, sinir: 'Üç sınıfta da bulunabilir' });
        if (k != null) satir.push({ ad: 'Derin küçük delik', deger: k + ' tane', sinif: basamak(k, [3, 6, Infinity]), sinir: 'Sınır: I 3 · II 6 · III sınırsız' });
        if (b != null) satir.push({ ad: 'Derin büyük delik', deger: b + ' tane', sinif: basamak(b, [0, 5, Infinity]), sinir: 'Sınır: I bulunmaz · II 5 · III sınırsız' });
      }
      return sonuc(o, satir);
    },

    yara(g, v) {
      const o = Okuyucu(v), satir = [];
      if (!v.izi && !v.kapali) { o.eksik.push('yaranın türü'); return sonuc(o, satir); }
      if (v.izi) {
        const d = o.sayi('der', 'yaranın derinliği', { enCok: 250 }), cap = o.sayi('cap', 'yaranın olduğu yerdeki çap', CAP);
        const u = o.sayi('uz', 'yaranın uzunluğu', { enCok: 4000 }), boy = o.sayi('boy', 'tomruk boyu', BOY);
        if (d != null && cap != null && d > cap + E) o.hata.push('Yara derinliği çaptan büyük olamaz.');
        if (u != null && boy != null && u > boy * 100 + E) o.hata.push('Yara uzunluğu tomruk boyundan büyük olamaz (uzunluk cm, boy metre yazılır).');
        if (o.tamam()) {
          const p1 = d / cap * 100, p2 = u / (boy * 100) * 100, L = g === 'ibreli' ? [10, 20, 50] : [20, 25, 50];
          satir.push({ ad: 'Yara derinliği / çap', deger: yuzde(p1), sinif: basamak(p1, [5, 10, 20]), sinir: 'Sınır: I %5 · II %10 · III %20' });
          satir.push({ ad: 'Yara uzunluğu / boy', deger: yuzde(p2), sinif: basamak(p2, L), sinir: sinirYazi(L, yzd) });
        }
      }
      if (v.kapali) satir.push({ ad: 'Kapalı yara', deger: 'Var', sinif: 2, sinir: 'I bulunmaz · II ve III bulunabilir' });
      return sonuc(o, satir);
    },

    ickabuk(g, v) {
      const o = Okuyucu(v), satir = [];
      if (g === 'yaprakli') { satir.push({ ad: 'İç kabuk', deger: 'Var', sinif: 3, sinir: 'I ve II bulunmaz · III bulunabilir' }); return sonuc(o, satir); }
      const w = o.sayi('gen', 'iç kabuğun genişliği', { enCok: 250 }), bas = o.sayi('bas', 'baş çapı', CAP);
      if (w != null && bas != null && w > bas + E) o.hata.push('İç kabuk genişliği baş çapından büyük olamaz.');
      if (o.tamam()) { const p = w / bas * 100; satir.push({ ad: 'İç kabuk genişliği / baş çapı', deger: yuzde(p), sinif: basamak(p, [5, 10, 100]), sinir: 'Sınır: I %5 · II %10 · III bulunabilir' }); }
      return sonuc(o, satir);
    },

    olukluluk(g, v) {
      const o = Okuyucu(v), satir = [];
      const d = o.sayi('der', 'oluk derinliği', { enCok: 250 }), cap = o.sayi('cap', 'oluğun olduğu yerdeki çap', CAP);
      if (d != null && cap != null && d > cap + E) o.hata.push('Oluk derinliği çaptan büyük olamaz.');
      if (o.tamam()) { const p = d / cap * 100; satir.push({ ad: 'Oluk derinliği / çap', deger: yuzde(p), sinif: gecmez(p, 10) ? 1 : 2, sinir: 'Sınır: I %10 · II ve III bulunabilir' }); }
      return sonuc(o, satir);
    },

    ur() { return sonuc(Okuyucu({}), [{ ad: 'Ur ve benzeri şişkinlik', deger: 'Var', sinif: 2, sinir: 'I bulunmaz · II ve III bulunabilir' }]); },
    ikizoz() { return sonuc(Okuyucu({}), [{ ad: 'İkiz öz', deger: 'Var', sinif: 2, sinir: 'I bulunmaz · II ve III bulunabilir' }]); },
    gobek() { return sonuc(Okuyucu({}), [{ ad: 'Göbek (kızılyürek)', deger: 'Var', sinif: 1, sinir: 'Üç sınıfta da bulunabilir' }]); },

    /* Sınıfa etkisi olmayan ölçümler */
    ovallik(g, v) {
      const o = Okuyucu(v), satir = [];
      const a = o.sayi('a', 'en büyük çap', CAP), b = o.sayi('b', 'en küçük çap', CAP);
      if (a != null && b != null && b > a) o.hata.push('En küçük çap, en büyük çaptan büyük olamaz.');
      if (o.tamam()) satir.push({ ad: 'Çap farkı', deger: yaz(a - b) + ' cm', sinif: 0, sinir: '' }, { ad: 'Ovallik', deger: yuzde((a - b) / ((a + b) / 2) * 100), sinif: 0, sinir: 'Çap farkı ÷ ortalama çap × 100' });
      return sonuc(o, satir);
    },
    eksantrik(g, v) {
      const o = Okuyucu(v), satir = [], notlar = [];
      const k = o.sayi('k', 'özün merkezden kayması', { enCok: 125 }), a = o.sayi('a', 'en büyük çap', CAP), b = o.sayi('b', 'en küçük çap', CAP);
      if (a != null && b != null && b > a) o.hata.push('En küçük çap, en büyük çaptan büyük olamaz.');
      if (k != null && a != null && k > a / 2) o.hata.push('Kayma, çapın yarısından büyük olamaz.');
      if (o.tamam()) {
        const p = k / ((a + b) / 2) * 100;
        satir.push({ ad: 'Eksantrik büyüme', deger: yuzde(p), sinif: 0, sinir: 'Kayma ÷ ortalama çap × 100' });
        notlar.push('Tel direği: en çok %15 → ' + (gecmez(p, 15) ? 'uygun ✓' : 'uygun değil ✗'));
        notlar.push('Maden direği I. sınıf: çapın en çok onda biri → ' + (gecmez(p, 10) ? 'uygun ✓' : 'uygun değil ✗') + '. II. sınıfta olabilir.');
      }
      return sonuc(o, satir, notlar);
    },
    koniklik(g, v) {
      const o = Okuyucu(v), satir = [], notlar = [];
      const tel = v.urun === 'tel';
      const a = o.sayi('a', tel ? 'dipten 1,50 metredeki çap' : 'kalın baş çapı', CAP), b = o.sayi('b', tel ? 'tepe çapı' : 'ince baş çapı', CAP), boy = o.sayi('boy', 'boy', BOY);
      if (a != null && b != null && b > a) o.hata.push('İnce baş, kalın baştan büyük olamaz.');
      if (o.tamam()) {
        const p = (a - b) / boy;
        satir.push({ ad: 'Çap farkı', deger: yaz(a - b) + ' cm', sinif: 0, sinir: '' }, { ad: 'Koniklik', deger: yuzde(p), sinif: 0, sinir: 'Her metrede ' + yaz(p) + ' cm incelme' });
        if (tel) notlar.push('Tel direği: en çok %1,5 → ' + (gecmez(p, 1.5) ? 'uygun ✓' : 'uygun değil ✗'));
        if (v.urun === 'maden') notlar.push('Maden direği, her metrede: ' + (gecmez(p, 1) ? 'I. sınıfa uygun ✓ (en çok 1 cm)' : gecmez(p, 1.5) ? 'II. sınıfa uygun ✓ (en çok 1,5 cm)' : 'uygun değil ✗ (II. sınıfta en çok 1,5 cm)'));
      }
      return sonuc(o, satir, notlar);
    }
  };

  /* ---------------- TOMRUĞUN SINIFI ----------------
     t = { grup, cap1 (dikey), cap2 (yatay), boy, kusurlar: { kovuk: {...}, budak: {...} } } */
  function tomrukSinifla(t) {
    const o = Okuyucu(t);
    const c = capOku(o), c1 = c[0], c2 = c[1], boy = o.sayi('boy', 'tomruk boyu', BOY);
    const parcalar = [], sorunlu = [];
    Object.keys(t.kusurlar || {}).forEach(id => {
      const deg = Object.assign({}, t.kusurlar[id], { boy: t.boy });
      const r = KUSUR[id](t.grup, deg);
      parcalar.push({ id, r });
      if (r.durum !== 'tamam') sorunlu.push(id);
    });
    const pc = parcalar.find(p => p.id === 'curuk'), pk = parcalar.find(p => p.id === 'kovuk');
    if (pc && pk && pc.r.durum === 'tamam' && pk.r.durum === 'tamam') {
      const r = birlikte(t.grup, pc.r, pk.r);
      if (r && r.durum === 'hata') o.hata.push.apply(o.hata, r.mesaj);
      else if (r) parcalar.push({ id: 'birlikte', ad: 'Çürük ve kovuk birlikte', r });
    }
    if (o.hata.length) return { durum: 'hata', mesaj: o.hata, parcalar, sorunlu };
    if (o.eksik.length) return { durum: 'eksik', mesaj: o.eksik, parcalar, sorunlu };
    const cap = ortaCap(c1, c2), uyari = [];
    if (sorunlu.length) return { durum: 'eksik', mesaj: [], parcalar, sorunlu, cap, boy };
    let kov = null;
    if (pc || pk) {
      // Her baştaki çürük ve kovuk alanlarının toplamına eşit tek bir çap bulunur
      const es = BASLAR.map(([k]) => Math.sqrt(topla([pc, pk].filter(Boolean).map(p => p.r.baslar.find(b => b.k === k)).filter(Boolean).map(b => kareTop(b.d))))).filter(n => n > 0);
      kov = kovukDus(cap, boy, es[0], es.length > 1 ? es[1] : null);
      if (kov.cap <= 0) return { durum: 'hata', mesaj: ['Kovuk / çürük, tomruğun orta çapından büyük görünüyor; ölçüleri kontrol edin.'], parcalar, sorunlu };
    }
    const olcuDisi = [];
    if (cap < KURAL.enAzTomrukCapi) olcuDisi.push('Kabuksuz orta çap ' + cap + ' cm; tomruk için en az ' + KURAL.enAzTomrukCapi + ' cm olmalı.');
    if (boy < KURAL.enAzTomrukBoyu - E) olcuDisi.push('Boy ' + yaz(boy, 2) + ' metre; tomruk için en az 1,50 metre olmalı.');
    if (c1 == null || c2 == null) uyari.push('Yalnızca bir çap ölçüsü yazıldı. Dikey ve yatay iki ölçü alınıp ortalaması kullanılır.');
    if (Math.abs(boy * 10 - Math.round(boy * 10)) > 1e-6) uyari.push('Tomruk boyu 10 cm basamakla yazılır (örnek: 3,00 – 3,10). Baş kesme payını boy ölçüsüne katmayın.');
    if (kov && kov.cap < KURAL.enAzTomrukCapi && cap >= KURAL.enAzTomrukCapi) uyari.push('Kovuk düşülünce yazılacak çap ' + kov.cap + ' cm\'ye iniyor; ' + KURAL.enAzTomrukCapi + ' cm\'nin altında.');
    const sinif = olcuDisi.length ? DISI : enKotu(parcalar.map(p => p.r.sinif));
    const belirleyen = sinif > 1 ? parcalar.filter(p => p.r.sinif === sinif).map(p => p.id) : [];
    return { durum: 'tamam', mesaj: [], sinif, parcalar, sorunlu, belirleyen, olcuDisi, uyari, cap, boy, kovuk: kov,
      yazCap: kov ? kov.cap : cap, dm3: hacimDm3(kov ? kov.cap : cap, boy) };
  }

  kok.Hesap = { KURAL, DISI, KUSUR, sayiOku, yaz, yuzde, hacimDm3, ortaCap, capOku, kovukDus, tomrukSinifla, Okuyucu, CAP, BOY };
})(typeof window !== 'undefined' ? window : globalThis);
