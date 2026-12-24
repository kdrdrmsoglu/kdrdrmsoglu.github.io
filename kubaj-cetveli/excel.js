/* =============================================================================
   EXCEL DOSYASI (.xlsx) — internetsiz çalışır, dış kitaplık kullanmaz.
   Her sayfa: başlık, üstte toplam, süzgeçli başlık satırı, veriler, altta toplam.
   Ebat listesi: satırlarda kutur (çap), sütunlarda boylar; her boyun altında adet ve desimetreküp.
   ============================================================================= */
window.Excel = (function () {
  'use strict';
  const X = s => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const harf = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
  const BICIM = { metin: 3, tam: 4, m3: 5, boy: 6 }, TOPLAM = { metin: 7, tam: 8, m3: 9, boy: 7 };

  const cizgi = '<border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border>';
  const orta = '<alignment horizontal="center" vertical="center" wrapText="1"/>';
  const xf = (sayi, yazi, dolgu, kenar) => `<xf numFmtId="${sayi}" fontId="${yazi}" fillId="${dolgu}" borderId="${kenar}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">${orta}</xf>`;
  const STIL = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.000"/></numFmts><fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FF0F2A1F"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF0F2A1F"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1B4332"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EFEA"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${cizgi}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="12"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xf(0, 1, 0, 1)}${xf(0, 2, 2, 1)}${xf(0, 0, 0, 1)}${xf(3, 0, 0, 1)}${xf(164, 0, 0, 1)}${xf(4, 0, 0, 1)}${xf(0, 3, 3, 1)}${xf(3, 3, 3, 1)}${xf(164, 3, 3, 1)}${xf(4, 2, 2, 1)}${xf(4, 3, 3, 1)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

  function sayfaXml(s) {
    const n = s.sutun.length, top = s.sutun.some(c => c.topla), bas = top ? 3 : 2, ilk = bas + 1, son = bas + s.satir.length;
    const gen = s.sutun.map((c, i) => Math.min(60, Math.max(c.ad.length + 6, ...s.satir.map(r => String(r[i] == null ? '' : r[i]).length + 4), c.topla ? 14 : 8)));
    const yuk = r => 18 * Math.max(1, ...r.map((h, i) => Math.ceil(String(h == null ? '' : h).length * 1.1 / (gen[i] - 2))));
    const hucre = (i, r, v, st) => typeof v === 'number' ? `<c r="${harf(i)}${r}" s="${st}"><v>${v}</v></c>` : `<c r="${harf(i)}${r}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`;
    const toplamSatiri = (r, ad) => { let yazildi = false; return `<row r="${r}" ht="22" customHeight="1">${s.sutun.map((c, i) => {
      if (c.topla) { const t = s.satir.reduce((a, x) => a + (Number(x[i]) || 0), 0); return `<c r="${harf(i)}${r}" s="${TOPLAM[c.tip]}"><f>SUBTOTAL(109,${harf(i)}${ilk}:${harf(i)}${son})</f><v>${Math.round(t * 1000) / 1000}</v></c>`; }
      const y = yazildi ? '' : ad; yazildi = true; return hucre(i, r, y, 7); }).join('')}</row>`; };
    const satirlar = [`<row r="1" ht="28" customHeight="1">${s.sutun.map((c, i) => hucre(i, 1, i ? '' : s.baslik, 1)).join('')}</row>`];
    if (top) satirlar.push(toplamSatiri(2, 'TOPLAM'));
    satirlar.push(`<row r="${bas}" ht="32" customHeight="1">${s.sutun.map((c, i) => hucre(i, bas, c.ad, 2)).join('')}</row>`);
    s.satir.forEach((r, k) => satirlar.push(`<row r="${ilk + k}" ht="${yuk(r)}" customHeight="1">${s.sutun.map((c, i) => hucre(i, ilk + k, r[i], typeof r[i] === 'number' ? BICIM[c.tip] : 3)).join('')}</row>`));
    if (top) satirlar.push(toplamSatiri(son + 1, 'TOPLAM'));
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane ySplit="${bas}" topLeftCell="A${ilk}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${gen.map((g, i) => `<col min="${i + 1}" max="${i + 1}" width="${g}" customWidth="1"/>`).join('')}</cols><sheetData>${satirlar.join('')}</sheetData><autoFilter ref="A${bas}:${harf(n - 1)}${Math.max(son, bas)}"/>${n > 1 ? `<mergeCells count="1"><mergeCell ref="A1:${harf(n - 1)}1"/></mergeCells>` : ''}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${n > 6 ? 'landscape' : 'portrait'}" fitToWidth="1" fitToHeight="0"/></worksheet>`;
  }

  /** s: { ad, baslik, ebat: Hesap.ebat sonucu }. Satırlar: 1 başlık, 2 toplam, 3-5 sütun başlıkları, 6… çaplar, en altta toplam. */
  function ebatXml(s) {
    const e = s.ebat, nb = e.boylar.length, n = 3 + 2 * nb, ILK = 6, son = ILK + e.satirlar.length - 1, yan = 1 + 2 * nb;
    const BAS = 2, KUTUR = e.satirlar.some(x => x.cap % 1) ? 11 : 8;
    const say = (i, r, v, st) => `<c r="${harf(i)}${r}" s="${st}"><v>${v}</v></c>`, yazi = (i, r, v, st) => `<c r="${harf(i)}${r}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`, bos = (i, r, st) => `<c r="${harf(i)}${r}" s="${st}"/>`;
    const formul = (i, r, f, v, st) => `<c r="${harf(i)}${r}" s="${st}"><f>${f}</f><v>${v}</v></c>`;
    const satir = (r, yuk, h) => `<row r="${r}" ht="${yuk}" customHeight="1">${h.join('')}</row>`;
    const sutunlar = Array.from({ length: n }, (_, i) => i);
    const toplamlar = r => satir(r, 24, [yazi(0, r, 'TOPLAM', 7)].concat(e.top.concat([e]).flatMap((t, k) => [t.adet, t.dm3].map((v, j) => { const i = 1 + 2 * k + j; return formul(i, r, `SUBTOTAL(109,${harf(i)}${ILK}:${harf(i)}${son})`, v, 8); }))));
    const yanTop = (r, j) => e.boylar.map((_, k) => harf(1 + 2 * k + j) + r).join('+');
    const l = [
      satir(1, 28, sutunlar.map(i => i ? bos(i, 1, 1) : yazi(0, 1, s.baslik, 1))),
      toplamlar(2),
      satir(3, 24, sutunlar.map(i => i === 0 ? yazi(i, 3, 'KUTUR', BAS) : i === 1 ? yazi(i, 3, nb > 1 ? 'B   O   Y   L   A   R' : 'BOYLAR', BAS) : i === yan ? yazi(i, 3, 'YAN TOPLAM', BAS) : bos(i, 3, BAS))),
      satir(4, 22, sutunlar.map(i => i % 2 && i < yan ? say(i, 4, e.boylar[(i - 1) / 2], 10) : bos(i, 4, BAS))),
      satir(5, 22, sutunlar.map(i => i ? yazi(i, 5, i % 2 ? 'ADET' : 'M3 DM3', BAS) : bos(i, 5, BAS)))
    ].concat(e.satirlar.map((x, k) => { const r = ILK + k; return satir(r, 20, [say(0, r, x.cap, KUTUR)].concat(x.h.flatMap((t, b) => t ? [say(1 + 2 * b, r, t.adet, 4), say(2 + 2 * b, r, t.dm3, 4)] : [bos(1 + 2 * b, r, 4), bos(2 + 2 * b, r, 4)]), [formul(yan, r, yanTop(r, 0), x.adet, 8), formul(yan + 1, r, yanTop(r, 1), x.dm3, 8)])); }), [toplamlar(son + 1)]);
    const birlesik = [`A1:${harf(n - 1)}1`, 'A3:A5', `B3:${harf(yan - 1)}3`, `${harf(yan)}3:${harf(yan + 1)}4`].concat(e.boylar.map((_, k) => `${harf(1 + 2 * k)}4:${harf(2 + 2 * k)}4`));
    // Başlık tek satıra sığsın diye boy az olunca sütunlar genişler
    const adetEn = Math.max(9, Math.ceil((s.baslik.length * 1.4 - 12) / (n - 1)));
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="5" topLeftCell="B6" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="1" width="12" customWidth="1"/>${sutunlar.slice(1).map(i => `<col min="${i + 1}" max="${i + 1}" width="${Math.max(adetEn, i % 2 ? 9 : 12)}" customWidth="1"/>`).join('')}</cols><sheetData>${l.join('')}</sheetData><autoFilter ref="A5:A${son}"/><mergeCells count="${birlesik.length}">${birlesik.map(b => `<mergeCell ref="${b}"/>`).join('')}</mergeCells><printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${nb > 5 ? 'landscape' : 'portrait'}" fitToWidth="1" fitToHeight="0"/></worksheet>`;
  }

  /* Sıkıştırmasız zip: xlsx dosyası, içinde xml dosyaları olan bir zip'tir. */
  const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(dosyalar) {
    const parca = [], dizin = []; let yer = 0;
    const kod = new TextEncoder();
    const baslik = l => { const b = new Uint8Array(l.reduce((a, x) => a + x[0], 0)), d = new DataView(b.buffer); let p = 0; l.forEach(([n, v]) => { if (n === 2) d.setUint16(p, v, true); else d.setUint32(p, v, true); p += n; }); return b; };
    dosyalar.forEach(([ad, metin]) => {
      const a = kod.encode(ad), v = kod.encode(metin), c = crc(v);
      const ortak = [[2, 20], [2, 0x800], [2, 0], [2, 0], [2, 0x21], [4, c], [4, v.length], [4, v.length], [2, a.length], [2, 0]];
      parca.push(baslik([[4, 0x04034b50]].concat(ortak)), a, v);
      dizin.push(baslik([[4, 0x02014b50], [2, 20]].concat(ortak, [[2, 0], [2, 0], [2, 0], [4, 0], [4, yer]])), a);
      yer += 30 + a.length + v.length;
    });
    const boy = dizin.reduce((t, x) => t + x.length, 0);
    return new Blob(parca.concat(dizin, baslik([[4, 0x06054b50], [2, 0], [2, 0], [2, dosyalar.length], [2, dosyalar.length], [4, boy], [4, yer], [2, 0]])), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /** sayfalar: [{ ad, baslik, sutun: [{ ad, tip: metin|tam|m3|boy, topla }], satir: [[...]] }] */
  function olustur(sayfalar) {
    const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/', B = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
    return zip([
      ['[Content_Types].xml', `${B}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${M}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${M}styles+xml"/>${sayfalar.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${M}worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `${B}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${B}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${sayfalar.map((s, i) => `<sheet name="${X(s.ad.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${sayfalar.some(s => s.ebat) ? `<definedNames>${sayfalar.map((s, i) => s.ebat ? `<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${X(s.ad)}'!$1:$5</definedName>` : '').join('')}</definedNames>` : ''}<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${B}<Relationships xmlns="${P}relationships">${sayfalar.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sayfalar.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', STIL]
    ].concat(sayfalar.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, s.ebat ? ebatXml(s) : sayfaXml(s)])));
  }
  return { olustur };
})();
