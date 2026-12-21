/* =============================================================================
   DEPO HARİTASI · E-Satış takibi (Chrome eklentisi) · ortak işler
   Kadir DURMUŞOĞLU · Orman Muhafaza Memuru · Tarakçı Satış Deposu
   -----------------------------------------------------------------------------
   Chrome açıkken 30 dakikada bir e-Satış'taki Ayancık OİM ihalelerine bakar. Daha önce alınmamış bir ihalenin
   "Satış Sonucu Bilgi Cetveli" PDF'i yayınlanmışsa okur, Tarakçı partilerini DEPO HARİTASI sunucusuna gönderir.
   Sunucu bilgiyi İstif kontrol panelindeki "E-Satış ihaleleri" bölümüne yazar ve Telegram'dan haber verir.
   PDF ihaleyi kazananı gösterir; satışın kesinleştiğini ORBİS listesi gösterir.
   ============================================================================= */
const SUNUCU = 'https://script.google.com/macros/s/AKfycbyViuMbmeCWIf2IgH9EUd8Yh_lq584D8gqilFh3qGJs0x4UdyegVd9CPkx_YuKgoJK4/exec';
const SITE = 'https://esatis.ogm.gov.tr';
const LISTE = '/ihaleler?birim=4032&_odunTuru=1&_agacTuru=1';   // Ayancık OİM, odun ürünleri (ilk sayfa: en yeni 10 ihale)

async function sunucu(anahtar, islem, ek) {
  const r = await fetch(SUNUCU, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ islem: islem, anahtar: anahtar }, ek || {})) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.hata || 'Sunucu işlemi yapamadı.');
  return j;
}

// Liste sayfasının yazısından ihaleleri çıkarır (arka planda sayfa açılmaz)
function listeOku(html) {
  const re = /<a\b[^>]*href="\/ihaleler\/(\d+)\/partiler"[^>]*>([^<]*?(\d+)\s*No(?:'|&#39;|&#x27;|’)lu[^<]*)<\/a>/g, gor = new Map(); let m;
  while ((m = re.exec(html))) if (/AYANCIK/i.test(m[2]) && !gor.has(m[1])) gor.set(m[1], { id: m[1], no: m[3] });
  return [...gor.values()];
}

/* e-Satış "Satış Sonucu Bilgi Cetveli" PDF'ini okur (JasperReports çıktısı, sıkıştırılmış yazı akışları).
   Dışarıdan kütüphane gerekmez: akışları tarayıcının kendi açıcısıyla (DecompressionStream) açar. */
async function satisSonucuOku(bayt) {
  const latin = new TextDecoder('windows-1254');
  const metin = latin.decode(bayt);
  const akislar = [];
  const re = /(\d+) 0 obj\s*<<([\s\S]*?)>>\s*stream\r?\n/g; let m;
  while ((m = re.exec(metin))) {
    const dic = m[2], uz = Number((dic.match(/\/Length (\d+)/) || [])[1] || 0); if (!uz || !/FlateDecode/.test(dic)) continue;
    const ham = bayt.slice(m.index + m[0].length, m.index + m[0].length + uz);
    try { akislar.push(latin.decode(await ac(ham))); } catch (e) { /* yazı olmayan akış */ }
  }
  async function ac(ham) {
    const ds = new DecompressionStream('deflate'); const yaz = ds.writable.getWriter(); yaz.write(ham); yaz.close();
    return new Uint8Array(await new Response(ds.readable).arrayBuffer());
  }
  const coz = s => s.replace(/\\([nrtbf()\\]|[0-7]{1,3})/g, (a, b) => /^[0-7]+$/.test(b) ? latin.decode(new Uint8Array([parseInt(b, 8)])) : ({ n: '\n', r: '', t: ' ', b: '', f: '' }[b] ?? b));
  const sayi = s => { const v = Number(String(s || '').replace(/\./g, '').replace(',', '.')); return isFinite(v) ? v : null; };
  const SUT = [['sira', 0, 40], ['satisYeri', 40, 100], ['cins', 100, 190], ['istifNo', 190, 220], ['partiNo', 220, 244], ['boy', 244, 272], ['adet', 272, 292], ['miktar', 292, 328], ['birim', 328, 350], ['muhammen', 350, 398], ['ihaleBedeli', 398, 444], ['tutar', 444, 488], ['alici', 488, 9999]];
  const sutun = x => (SUT.find(c => x >= c[1] && x < c[2]) || [])[0];
  const bas = { ihaleNo: '', ihaleTarihi: '', onayTarihi: '', onayNo: '', isletme: '' }, satirlar = [];
  akislar.forEach(t => {
    const ogeler = []; const r2 = /1 0 0 1 ([\d.]+) ([\d.]+) Tm\s*\/F\d+ [\d.]+ Tf\s*(?:[\d. ]+rg\s*)?\(((?:\\.|[^\\)])*)\)Tj/g; let k;
    while ((k = r2.exec(t))) { const yazi = coz(k[3]).trim(); if (yazi) ogeler.push({ x: Number(k[1]), y: Number(k[2]), t: yazi }); }
    if (!ogeler.length) return;
    // Başlık bilgileri (yalnızca ilk görüldüğünde)
    const sagda = (etiket, xMin) => { const e = ogeler.find(o => o.t === etiket); if (!e) return ''; const d = ogeler.filter(o => o.x >= xMin && Math.abs(o.y - e.y) < 1.5 && o.x > e.x).sort((a, b) => a.x - b.x)[0]; return d ? d.t : ''; };
    if (!bas.ihaleNo) bas.ihaleNo = sagda('İHALE NO:', 440);
    if (!bas.ihaleTarihi) bas.ihaleTarihi = sagda('İHALE TARİHİ :', 140);
    if (!bas.onayNo) bas.onayNo = sagda('İHALE ONAY NO', 440);
    if (!bas.isletme) bas.isletme = sagda('İŞLETME MÜDÜRLÜĞÜ :', 140);
    if (!bas.onayTarihi) { const e = ogeler.find(o => o.t === 'İHALE ONAY'); if (e) { const d = ogeler.filter(o => o.x >= 440 && o.y < e.y && o.y > e.y - 12).sort((a, b) => a.x - b.x)[0]; if (d) bas.onayTarihi = d.t; } }
    const sir = ogeler.find(o => o.t === 'Sır' && o.x < 40), ust = sir ? sir.y - 25 : 9999;
    const alt = (ogeler.find(o => /^TOPLAM/.test(o.t)) || { y: -1 }).y;
    const govde = ogeler.filter(o => o.y < ust && o.y > alt + 1);
    const capalar = govde.filter(o => sutun(o.x) === 'sira' && /^\d+$/.test(o.t)).sort((a, b) => b.y - a.y);
    const satir = capalar.map(c => ({ c, p: {} }));
    govde.forEach(o => {
      const s = sutun(o.x); if (!s || (s === 'sira' && /^\d+$/.test(o.t))) return;
      let en = null, ed = 14; satir.forEach(r => { const d = Math.abs(r.c.y - o.y); if (d < ed) { ed = d; en = r; } });
      if (en) (en.p[s] = en.p[s] || []).push(o);
    });
    satir.forEach(r => {
      const j = (s, ayr) => (r.p[s] || []).sort((a, b) => b.y - a.y || a.x - b.x).map(o => o.t).join(ayr).replace(/\s+/g, ' ').trim();
      const boy = j('boy', '').replace(/-$/, ''), yer = j('satisYeri', ' ');
      satirlar.push({ sira: Number(r.c.t), satisYeri: yer, cins: j('cins', ' '), istifNo: j('istifNo', ''), partiNo: j('partiNo', ''), boy,
        adet: sayi(j('adet', '')), miktar: sayi(j('miktar', '')), birim: j('birim', ' '), muhammen: sayi(j('muhammen', '')), ihaleBedeli: sayi(j('ihaleBedeli', '')), tutar: sayi(j('tutar', '')), alici: j('alici', ' ') });
    });
  });
  satirlar.sort((a, b) => a.sira - b.sira);
  return Object.assign(bas, { satirlar });
}


let calisiyor = false;
async function kontrolEt(neden) {
  if (calisiyor) return { mesgul: true };
  calisiyor = true;
  const { anahtar } = await chrome.storage.local.get('anahtar');
  const mesaj = []; let hata = false, yeniSayi = 0;
  try {
    if (!anahtar) throw new Error('Anahtar girilmedi. DEPO HARİTASI › İstif kontrol paneli › E-Satış ihaleleri › "Chrome eklentisi" bölümündeki anahtarı buraya yapıştırın.');
    const r = await fetch(SITE + LISTE, { cache: 'no-store' });
    if (!r.ok) throw new Error('e-Satış sitesi açılamadı (sitenin cevabı: ' + r.status + ').');
    const ihaleler = listeOku(await r.text());
    if (!ihaleler.length) throw new Error('Ayancık ihaleleri listesi okunamadı. Sitenin görünümü değişmiş olabilir.');
    const d = await sunucu(anahtar, 'esatisDurum');
    const ilk = !d.alinan.length;   // ilk kurulumda eski ihaleler sessizce alınır, Telegram'a yalnız sonra açıklananlar gider
    const yeni = ihaleler.filter(x => d.alinan.indexOf(x.id) < 0).reverse();   // eskiden yeniye
    if (!yeni.length) mesaj.push('✓ Yeni ihale yok.' + (d.son ? ' Son alınan: ' + d.son.ihaleNo + ' (' + String(d.son.ihaleTarihi).replace(/\//g, '.') + ').' : ''));
    for (const x of yeni) {
      try {
        const p = await fetch(SITE + '/files/public/docs/ihale/isbc/' + encodeURIComponent(x.id) + '_isbc.pdf', { cache: 'no-store' });
        const b = p.ok ? new Uint8Array(await p.arrayBuffer()) : null;
        if (!b || String.fromCharCode.apply(null, b.slice(0, 5)) !== '%PDF-') { mesaj.push('⏳ ' + x.no + ': satış sonucu henüz açıklanmamış.'); continue; }
        const o = await satisSonucuOku(b);
        if (!o.satirlar.length || (o.ihaleNo && !new RegExp('/' + x.no + '$').test(o.ihaleNo))) { mesaj.push('✕ ' + x.no + ': satış sonucu PDF\'i okunamadı.'); hata = true; continue; }
        const y = await sunucu(anahtar, 'esatisYukle', { bildirim: !ilk, ihale: { id: x.id, no: o.ihaleNo || x.no, ihaleTarihi: o.ihaleTarihi, onayTarihi: o.onayTarihi, onayNo: o.onayNo, partiSayisi: o.satirlar.length }, partiler: o.satirlar });
        if (!y.zatenVar) yeniSayi++;
        mesaj.push('✓ ' + (o.ihaleNo || x.no) + ' (' + String(o.ihaleTarihi).replace(/\//g, '.') + '): ' + y.tarakci + ' Tarakçı partisi' + (y.eslesme && (y.eslesme.fark || y.eslesme.yok) ? ', ⚠ ' + (y.eslesme.fark + y.eslesme.yok) + ' istif haritayla tutmuyor' : '') + '.');
      } catch (e) { mesaj.push('✕ ' + x.no + ': ' + (e.message || e)); hata = true; }
    }
    if (ilk && yeniSayi) mesaj.push('ⓘ Takip başladı. Bundan sonra yeni satış sonucu açıklanınca Telegram\'dan haber gelir.');
  } catch (e) { mesaj.push('✕ ' + (e.message || e)); hata = true; }
  finally { calisiyor = false; }
  const son = { zaman: Date.now(), neden: neden, mesaj: mesaj, hata: hata };
  await chrome.storage.local.set({ son: son });
  try { await chrome.action.setBadgeText({ text: hata ? '!' : '' }); await chrome.action.setBadgeBackgroundColor({ color: '#D55E00' }); await chrome.action.setTitle({ title: 'DEPO HARİTASI · E-Satış takibi' + (hata ? ' · Son bakışta sorun var, açıp bakın' : '') }); } catch (e) { /* önemli değil */ }
  return son;
}
