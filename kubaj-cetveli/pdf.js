/* =============================================================================
   PDF DOSYASI — internetsiz çalışır, dış kitaplık kullanmaz.
   iPhone, ana ekrandan açılan uygulamalarda tarayıcının yazdırma komutunu çalıştırmayabilir.
   Bu yüzden liste A4 sayfalara çizilip PDF yapılır; telefonun paylaşma ekranından yazdırılır.
   Sayfalar resim olarak konur; böylece Türkçe harfler her cihazda doğru görünür.
   ============================================================================= */
window.Pdf = (function () {
  'use strict';
  const EN = 1414, BOY = 2000, KENAR = 95, SATIR = 44, YAZI = 'Inter, system-ui, sans-serif';   // A4 oranı

  /** t: { baslik, alt, sutun: [ad], satir: [[yazı]], toplam: [yazı] } → sayfaların resimleri */
  function sayfalar(t) {
    const tuval = document.createElement('canvas'), g = tuval.getContext('2d'), sonuc = [];
    tuval.width = EN; tuval.height = BOY;
    const en = (EN - 2 * KENAR) / t.sutun.length, bas = KENAR + 130;
    const sigan = Math.floor((BOY - bas - KENAR - 40) / SATIR) - 1;            // başlık satırı dışında
    const hepsi = t.satir.concat([t.toplam]), adet = Math.ceil(hepsi.length / sigan);
    const yaz = (m, x, y, boy, kalin, hiza, enCok) => {
      g.fillStyle = '#000'; g.textAlign = hiza; g.textBaseline = 'middle';
      do { g.font = `${kalin ? 700 : 400} ${boy}px ${YAZI}`; } while (g.measureText(m).width > enCok && --boy > 12);
      g.fillText(m, x, y);
    };
    for (let s = 0; s < adet; s++) {
      g.fillStyle = '#fff'; g.fillRect(0, 0, EN, BOY);
      yaz(t.baslik, KENAR, KENAR + 20, 40, true, 'left', EN - 2 * KENAR);
      yaz(t.alt, KENAR, KENAR + 78, 26, false, 'left', EN - 2 * KENAR);
      [t.sutun].concat(hepsi.slice(s * sigan, (s + 1) * sigan)).forEach((r, i) => {
        const y = bas + i * SATIR, kalin = !i || r === t.toplam;
        if (kalin) { g.fillStyle = '#E8EFEA'; g.fillRect(KENAR, y, EN - 2 * KENAR, SATIR); }
        r.forEach((h, k) => {
          g.strokeStyle = '#555'; g.lineWidth = 2; g.strokeRect(KENAR + k * en, y, en, SATIR);
          yaz(h, KENAR + (k + 0.5) * en, y + SATIR / 2 + 1, 24, kalin, 'center', en - 16);
        });
      });
      yaz(`${s + 1} / ${adet}`, EN / 2, BOY - KENAR / 2 - 10, 22, false, 'center', 300);
      sonuc.push(Uint8Array.from(atob(tuval.toDataURL('image/jpeg', 0.85).split(',')[1]), c => c.charCodeAt(0)));
    }
    return sonuc;
  }

  function olustur(t) {
    const resim = sayfalar(t), parca = [], yerler = [], kod = new TextEncoder(); let yer = 0;
    const ekle = v => { const b = typeof v === 'string' ? kod.encode(v) : v; parca.push(b); yer += b.length; };
    const nesne = (no, ...ic) => { yerler[no] = yer; ekle(`${no} 0 obj\n`); ic.forEach(ekle); ekle('\nendobj\n'); };
    ekle('%PDF-1.4\n');
    nesne(1, '<</Type/Catalog/Pages 2 0 R>>');
    nesne(2, `<</Type/Pages/Count ${resim.length}/Kids[${resim.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
    resim.forEach((r, i) => {
      const n = 3 + i * 3, ciz = 'q 595 0 0 842 0 0 cm /R Do Q';
      nesne(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</R ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`);
      nesne(n + 1, `<</Type/XObject/Subtype/Image/Width ${EN}/Height ${BOY}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${r.length}>>\nstream\n`, r, '\nendstream');
      nesne(n + 2, `<</Length ${ciz.length}>>\nstream\n${ciz}\nendstream`);
    });
    const dizin = yer, adet = yerler.length;
    ekle(`xref\n0 ${adet}\n0000000000 65535 f \n${yerler.slice(1).map(y => String(y).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${adet}/Root 1 0 R>>\nstartxref\n${dizin}\n%%EOF`);
    return new Blob(parca, { type: 'application/pdf' });
  }
  return { olustur };
})();
