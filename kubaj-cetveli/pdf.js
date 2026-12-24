/* =============================================================================
   PDF DOSYASI — internetsiz çalışır, dış kitaplık kullanmaz.
   iPhone, ana ekrandan açılan uygulamalarda tarayıcının yazdırma komutunu çalıştırmayabilir.
   Bu yüzden liste A4 sayfalara çizilip PDF yapılır; telefonun paylaşma ekranından yazdırılır.
   Sayfalar resim olarak konur; böylece Türkçe harfler her cihazda doğru görünür.
   ============================================================================= */
window.Pdf = (function () {
  'use strict';
  const KISA = 1414, UZUN = 2000, KENAR = 80, SATIR = 44, YAZI = 'Inter, system-ui, sans-serif';   // A4 oranı

  /** Boş sayfa açan, yazı ve kutu çizen, biten sayfayı resme çeviren araçlar. */
  function cizer(t, yatay) {
    const EN = yatay ? UZUN : KISA, BOY = yatay ? KISA : UZUN, bas = KENAR + 120;
    const tuval = document.createElement('canvas'), g = tuval.getContext('2d'), sonuc = [];
    tuval.width = EN; tuval.height = BOY;
    const yaz = (m, x, y, boy, kalin, hiza, enCok) => {
      g.fillStyle = '#000'; g.textAlign = hiza; g.textBaseline = 'middle';
      do { g.font = `${kalin ? 700 : 400} ${boy}px ${YAZI}`; } while (g.measureText(m).width > enCok && --boy > 12);
      g.fillText(m, x, y);
    };
    const kutu = (m, x, y, en, boy, koyu) => {
      if (koyu) { g.fillStyle = '#E8EFEA'; g.fillRect(x, y, en, boy); }
      g.strokeStyle = '#555'; g.lineWidth = 2; g.strokeRect(x, y, en, boy);
      if (m !== '') yaz(m, x + en / 2, y + boy / 2 + 1, 24, koyu, 'center', en - 10);
    };
    const sayfaAc = () => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, EN, BOY);
      yaz(t.baslik, KENAR, KENAR + 16, 40, true, 'left', EN - 2 * KENAR);
      yaz(t.alt, KENAR, KENAR + 72, 26, false, 'left', EN - 2 * KENAR);
    };
    const sayfaBitir = (no, adet) => {
      yaz(`${no} / ${adet}`, EN / 2, BOY - KENAR / 2, 22, false, 'center', 300);
      sonuc.push(Uint8Array.from(atob(tuval.toDataURL('image/jpeg', 0.85).split(',')[1]), c => c.charCodeAt(0)));
    };
    const sigan = basSatiri => Math.floor((BOY - bas - KENAR - 20) / SATIR) - basSatiri;
    return { EN, bas, kutu, sayfaAc, sayfaBitir, sigan, bitti: () => ({ resim: sonuc, EN, BOY, w: yatay ? 842 : 595, h: yatay ? 595 : 842 }) };
  }

  /** Tek liste. t: { baslik, alt, sutun: [ad], satir: [[yazı]], toplam: [yazı] } */
  function tekSayfalar(t) {
    const { EN, bas, kutu, sayfaAc, sayfaBitir, sigan, bitti } = cizer(t, false), en = (EN - 2 * KENAR) / t.sutun.length;
    const hepsi = t.satir.concat([t.toplam]), n = sigan(1), adet = Math.ceil(hepsi.length / n);
    for (let s = 0; s < adet; s++) {
      sayfaAc();
      [t.sutun].concat(hepsi.slice(s * n, (s + 1) * n)).forEach((r, i) => r.forEach((h, k) => kutu(h, KENAR + k * en, bas + i * SATIR, en, SATIR, !i || r === t.toplam)));
      sayfaBitir(s + 1, adet);
    }
    return bitti();
  }

  /** Ebat listesi. t: { baslik, alt, ebat: Hesap.ebat sonucu }. Boy çoksa sayfa yan çevrilir. */
  function ebatSayfalar(t) {
    const H = window.Hesap, e = t.ebat, yatay = e.boylar.length > 5, tam = n => H.sayi(n, 0, 0);
    const { EN, bas, kutu, sayfaAc, sayfaBitir, sigan, bitti } = cizer(t, yatay), n = sigan(3);
    const hepsi = e.satirlar.concat([{ cap: null, h: e.top, adet: e.adet, dm3: e.dm3 }]), sayfa = [];
    H.ebatBol(e, yatay ? 10 : 5).forEach(p => { for (let s = 0; s < hepsi.length; s += n) sayfa.push([p, hepsi.slice(s, s + n)]); });
    sayfa.forEach(([p, satirlar], no) => {
      const nb = p.son - p.bas, en = Math.min(150, (EN - 2 * KENAR) / (1 + 2 * nb + (p.yan ? 2 : 0))), x = i => KENAR + i * en, yan = 1 + 2 * nb;
      sayfaAc();
      kutu('KUTUR', x(0), bas, en, 3 * SATIR, true);
      kutu(nb > 1 ? 'B   O   Y   L   A   R' : 'BOYLAR', x(1), bas, 2 * nb * en, SATIR, true);
      if (p.yan) kutu('YAN TOPLAM', x(yan), bas, 2 * en, 2 * SATIR, true);
      e.boylar.slice(p.bas, p.son).forEach((b, k) => kutu(H.boyYaz(b), x(1 + 2 * k), bas + SATIR, 2 * en, SATIR, true));
      for (let i = 1; i < yan + (p.yan ? 2 : 0); i++) kutu(i % 2 ? 'ADET' : 'M3 DM3', x(i), bas + 2 * SATIR, en, SATIR, true);
      satirlar.forEach((r, k) => {
        const y = bas + (3 + k) * SATIR, son = r.cap === null;
        kutu(son ? 'TOPLAM' : H.capYaz(r.cap), x(0), y, en, SATIR, true);
        r.h.slice(p.bas, p.son).forEach((h, b) => { kutu(h ? tam(h.adet) : '', x(1 + 2 * b), y, en, SATIR, son); kutu(h ? tam(h.dm3) : '', x(2 + 2 * b), y, en, SATIR, son); });
        if (p.yan) { kutu(tam(r.adet), x(yan), y, en, SATIR, true); kutu(tam(r.dm3), x(yan + 1), y, en, SATIR, true); }
      });
      sayfaBitir(no + 1, sayfa.length);
    });
    return bitti();
  }

  function olustur(t) {
    const { resim, EN, BOY, w, h } = t.ebat ? ebatSayfalar(t) : tekSayfalar(t), parca = [], yerler = [], kod = new TextEncoder(); let yer = 0;
    const ekle = v => { const b = typeof v === 'string' ? kod.encode(v) : v; parca.push(b); yer += b.length; };
    const nesne = (no, ...ic) => { yerler[no] = yer; ekle(`${no} 0 obj\n`); ic.forEach(ekle); ekle('\nendobj\n'); };
    ekle('%PDF-1.4\n');
    nesne(1, '<</Type/Catalog/Pages 2 0 R>>');
    nesne(2, `<</Type/Pages/Count ${resim.length}/Kids[${resim.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
    resim.forEach((r, i) => {
      const n = 3 + i * 3, ciz = `q ${w} 0 0 ${h} 0 0 cm /R Do Q`;
      nesne(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</R ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`);
      nesne(n + 1, `<</Type/XObject/Subtype/Image/Width ${EN}/Height ${BOY}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${r.length}>>\nstream\n`, r, '\nendstream');
      nesne(n + 2, `<</Length ${ciz.length}>>\nstream\n${ciz}\nendstream`);
    });
    const dizin = yer, adet = yerler.length;
    ekle(`xref\n0 ${adet}\n0000000000 65535 f \n${yerler.slice(1).map(y => String(y).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${adet}/Root 1 0 R>>\nstartxref\n${dizin}\n%%EOF`);
    return new Blob(parca, { type: 'application/pdf' });
  }
  return { olustur };
})();
