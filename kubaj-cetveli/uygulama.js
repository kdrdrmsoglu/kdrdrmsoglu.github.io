/* KÜBAJ CETVELİ — ekranlar, listeler ve düğmeler */
(function () {
  'use strict';
  const H = window.Hesap, $ = s => document.querySelector(s);
  const X = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ik = a => `<svg class="i" aria-hidden="true"><use href="#i-${a}"/></svg>`;
  const kimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const iki = n => String(n).padStart(2, '0');
  const tarih = (d = new Date()) => `${iki(d.getDate())}.${iki(d.getMonth() + 1)}.${d.getFullYear()}`;
  const saat = (d = new Date()) => `${iki(d.getHours())}:${iki(d.getMinutes())}`;
  const YENI = 'Yeni liste', BOY_LISTESI = Array.from({ length: 13 }, (_, i) => 1 + i * 0.5);

  /* ------------------------------ KAYIT ------------------------------ */
  const depoAl = k => { try { return JSON.parse(localStorage.getItem('kbc.' + k)); } catch (e) { return null; } };
  function depoYaz(k, v) {
    try { localStorage.setItem('kbc.' + k, JSON.stringify(v)); return true; }
    catch (e) { bildir('Kaydedilemedi: cihazın hafızası dolu ya da gizli pencere açık.'); return false; }
  }
  const yeniListe = () => ({ id: kimlik(), ad: YENI, tarih: tarih(), satir: [] });
  /** Kayıttan ya da yedek dosyasından gelen veriyi denetler; bozuk satırları almaz. */
  function temizle(v) {
    if (!v || !Array.isArray(v.listeler)) return null;
    const listeler = v.listeler.filter(l => l && Array.isArray(l.satir)).map(l => ({
      id: String(l.id || kimlik()), ad: String(l.ad || YENI).slice(0, 60), tarih: String(l.tarih || tarih()).slice(0, 10),
      satir: l.satir.map(s => { const r = H.oku(s || {}, false).satir; return r && Object.assign(r, { id: String(s.id || kimlik()) }); }).filter(Boolean)
    }));
    if (!listeler.length) return null;
    return { listeler, etkin: listeler.some(l => l.id === v.etkin) ? v.etkin : listeler[0].id };
  }
  function bosVeri() { const l = yeniListe(); return { listeler: [l], etkin: l.id }; }

  let V = temizle(depoAl('veri')) || bosVeri();
  let A = Object.assign({ adet: false, kusuratAt: true, boyKalsin: true, koyu: false }, depoAl('ayar'));
  let sirala = { k: 'no', yon: -1 };   // en son eklenen en üstte
  const L = () => V.listeler.find(l => l.id === V.etkin);
  const sakla = () => depoYaz('veri', V);

  /* ------------------------------ BİLDİRİM ------------------------------ */
  let bildirSaat = 0;
  function bildir(yazi, dugme, is) {
    const b = $('#bildir'); b.textContent = '';
    const s = document.createElement('span'); s.textContent = yazi; s.style.paddingRight = '10px'; b.append(s);
    if (dugme) { const d = document.createElement('button'); d.type = 'button'; d.textContent = dugme; d.onclick = () => { kapat(); is(); }; b.append(d); }
    const kapat = () => { try { b.hidePopover(); } catch (e) { /* zaten kapalı */ } };
    kapat(); try { b.showPopover(); } catch (e) { /* eski tarayıcı */ }
    clearTimeout(bildirSaat); bildirSaat = setTimeout(kapat, dugme ? 7000 : 3000);
  }

  /* ------------------------------ ANA EKRAN ------------------------------ */
  const giris = $('#giris'), gBoy = $('#g-boy'), gCap = $('#g-cap'), gAdet = $('#g-adet');
  const girisOku = () => H.oku({ boy: gBoy.value, cap: gCap.value, adet: A.adet ? gAdet.value || '1' : '1' }, A.kusuratAt);

  function hesapla() {
    const r = girisOku(), u = $('#uyari');
    $('#hacim').innerHTML = `= <b>${H.m3(r.satir ? H.satirDm3(r.satir) : 0)}</b> m³`;
    [gBoy, gCap, gAdet].forEach(g => g.classList.toggle('yanlis', !!r.hata && g.name === r.alan));
    u.className = r.hata ? 'hata' : '';
    const yazilan = H.sayiOku(gCap.value);
    u.textContent = r.hata || (r.satir && r.satir.cap !== yazilan ? `Çap ${H.capYaz(r.satir.cap)} cm alındı.` : '');
    return r;
  }

  function sutunlar() {
    const s = [['no', '#'], ['boy', 'Uzunluk'], ['cap', 'Çap'], ['adet', 'Adet'], ['dm3', 'Hacim']];
    return L().satir.some(x => x.adet > 1) || A.adet ? s : s.filter(x => x[0] !== 'adet');
  }
  function ciz(yeniId) {
    const l = L(), st = sutunlar(), t = H.toplam(l.satir);
    document.body.classList.toggle('adet-var', A.adet);
    $('#liste-ad').textContent = l.ad;
    $('#toplam').innerHTML = `Toplam: ${H.m3(t.dm3)} m³${t.adet ? `<small>${H.sayi(t.adet, 0, 0)} adet</small>` : ''}`;
    $('#bos').hidden = !!l.satir.length; $('#tablo').hidden = $('#tumunu-sil').hidden = !l.satir.length;
    $('#tablo thead').innerHTML = `<tr>${st.map(([k, ad]) => `<th scope="col" aria-sort="${sirala.k === k ? (sirala.yon > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-e="sirala" data-v="${k}">${ad}${sirala.k === k ? `<span aria-hidden="true">${sirala.yon > 0 ? '↑' : '↓'}</span>` : ''}</button></th>`).join('')}</tr>`;
    const satir = l.satir.map((s, i) => ({ id: s.id, no: i + 1, boy: s.boy, cap: s.cap, adet: s.adet, dm3: H.satirDm3(s) }))
      .sort((a, b) => (a[sirala.k] - b[sirala.k] || a.no - b.no) * sirala.yon);
    const yaz = { no: String, boy: H.boyYaz, cap: H.capYaz, adet: n => H.sayi(n, 0, 0), dm3: H.m3 };
    $('#tablo tbody').innerHTML = satir.map(s => `<tr tabindex="0" data-e="duzelt" data-v="${X(s.id)}"${s.id === yeniId ? ' class="yeni"' : ''}>${st.map(([k]) => `<td>${yaz[k](s[k])}</td>`).join('')}</tr>`).join('');
  }

  function ekle() {
    const r = hesapla();
    if (r.hata) { giris.elements[r.alan].focus(); return; }
    if (r.eksik) { $('#uyari').textContent = r.eksik === 'boy' ? 'Uzunluğu yazın.' : 'Çapı yazın.'; giris.elements[r.eksik].focus(); return; }
    const s = Object.assign({ id: kimlik() }, r.satir);
    L().satir.push(s);
    if (!sakla()) { L().satir.pop(); return; }
    ciz(s.id); $('#liste').scrollTop = 0;
    gCap.value = ''; gAdet.value = ''; if (!A.boyKalsin) gBoy.value = '';
    hesapla(); (A.boyKalsin ? gCap : gBoy).focus();
  }
  // Enter'da da tarayıcı artı düğmesini basılmış sayar; ayırt etmek için tuş ayrıca izlenir
  let girisEnter = false;
  giris.addEventListener('keydown', e => { girisEnter = e.key === 'Enter'; });
  giris.addEventListener('submit', e => {
    e.preventDefault();
    // Enter sıradaki boş kutuya geçirir; son kutuda ya da artı düğmesinde ekler
    const enter = e.submitter !== $('#ekle') || girisEnter, odak = document.activeElement; girisEnter = false;
    if (enter && odak === gBoy && !gCap.value) { gCap.focus(); return; }
    if (enter && A.adet && odak === gCap && gCap.value && !gAdet.value) { gAdet.focus(); return; }
    ekle();
  });
  giris.addEventListener('input', hesapla);
  // Artı düğmesine basınca telefonun klavyesi kapanmasın
  $('#ekle').addEventListener('pointerdown', e => { girisEnter = false; e.preventDefault(); });

  /* ------------------------------ AÇILIR PENCERE ------------------------------ */
  const pencere = $('#pencere'), sayfa = $('#sayfa');
  function pencereAc(baslik, ic) {
    pencere.innerHTML = `<div class="p-ust"><h2 id="p-baslik">${X(baslik)}</h2><button type="button" class="p-kapat" data-e="p-kapat" aria-label="Kapat">${ik('carpi')}</button></div><div class="p-ic">${ic}</div>`;
    if (!pencere.open) pencere.showModal();
  }
  const pencereKapat = () => pencere.open && pencere.close();
  const sec = (e, ikon, ad, alt, v) => `<button type="button" class="sec" data-e="${e}"${v ? ` data-v="${X(v)}"` : ''}>${ik(ikon)}<span><b>${X(ad)}</b>${alt ? `<small>${X(alt)}</small>` : ''}</span></button>`;
  let onayIsi = null;
  function onayla(baslik, yazi, dugme, is) {
    onayIsi = is;
    pencereAc(baslik, `<p>${X(yazi)}</p><div class="sira"><button type="button" class="d" data-e="p-kapat">Vazgeç</button><button type="button" class="d kirmizi" data-e="onay">${X(dugme)}</button></div>`);
  }
  [pencere, sayfa].forEach(p => p.addEventListener('click', e => { if (e.target === pencere) pencereKapat(); }));

  const ozet = l => { const t = H.toplam(l.satir); return `${l.tarih} · ${H.sayi(t.adet, 0, 0)} adet · ${H.m3(t.dm3)}\u00a0m³`; };
  function listeleriAc() {
    pencereAc('Listeler', V.listeler.slice().reverse().map(l => `<div class="sira"><button type="button" class="sec" data-e="liste-ac" data-v="${X(l.id)}" aria-current="${l.id === V.etkin}">${ik('belge')}<span><b>${X(l.ad)}</b><small>${ozet(l)}</small></span></button><button type="button" class="sil-d" data-e="liste-sil" data-v="${X(l.id)}" aria-label="${X(l.ad)} listesini sil">${ik('sil')}</button></div>`).join('')
      + `<div class="sira"><button type="button" class="d dolu" data-e="yeni-liste">${ik('arti')}Yeni liste</button></div>`);
  }
  function yeniListeAc() {
    const bos = V.listeler.find(l => !l.satir.length && l.ad === YENI);   // boş liste varsa ikincisi açılmaz
    const l = bos || yeniListe(); if (!bos) V.listeler.push(l);
    V.etkin = l.id; sakla(); ciz();
  }
  const ac = (k, ad, alt) => `<button type="button" class="sec ac" role="switch" aria-checked="${!!A[k]}" data-e="ayar" data-v="${k}"><span><b>${ad}</b><small>${alt}</small></span></button>`;
  function ayarlariAc() {
    pencereAc('Ayarlar', ac('boyKalsin', 'Uzunluk kalsın', 'Ekledikten sonra yalnızca çap silinir')
      + ac('kusuratAt', 'Çap küsuratını at', '32,8 cm yazılırsa 32 cm alınır')
      + `<div class="sira"><button type="button" class="d" data-e="varsayilan">${ik('geral')}Varsayılana dön</button></div>`);
  }
  function gorunum() {
    $('meta[name=theme-color]').content = A.koyu ? '#0A1D15' : '#1B4332';   // telefonun üst çubuğu
    if (A.koyu) document.documentElement.dataset.gorunum = 'koyu'; else delete document.documentElement.dataset.gorunum;
  }

  /* ------------------------------ EXCEL, YAZDIRMA, PAYLAŞMA ------------------------------ */
  const damga = () => { const d = new Date(); return `KubajCetveli_${iki(d.getDate())}-${iki(d.getMonth() + 1)}-${d.getFullYear()}_${iki(d.getHours())}-${iki(d.getMinutes())}`; };
  function indir(blob, ad) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  /* Her çıktı iki biçimde alınır; ikisinde de sıralama küçükten büyüğedir:
       tek  : her ölçü alt alta, önce uzunluk sonra çap
       ebat : satırlarda kutur (çap), sütunlarda boylar */
  const dizili = () => L().satir.slice().sort((a, b) => a.boy - b.boy || a.cap - b.cap);
  const TEK_SUTUN = ['Sıra', 'Uzunluk (m)', 'Çap (cm)', 'Adet', 'Hacim (m³)'];
  const tekSatirlar = () => dizili().map((s, i) => [String(i + 1), H.boyYaz(s.boy), H.capYaz(s.cap), H.sayi(s.adet, 0, 0), H.m3(H.satirDm3(s))]);
  function listeExcel(tur) {
    const l = L();
    if (tur === 'tek') {
      const tip = ['tam', 'boy', l.satir.some(s => s.cap % 1) ? 'boy' : 'tam', 'tam', 'm3'];
      return window.Excel.olustur([{ ad: 'Kübaj', baslik: `${l.ad.toLocaleUpperCase('tr')} · ${tarih()}`,
        sutun: TEK_SUTUN.map((ad, i) => ({ ad, tip: tip[i], topla: i > 2 })), satir: dizili().map((s, i) => [i + 1, s.boy, s.cap, s.adet, H.satirDm3(s) / 1000]) }]);
    }
    return window.Excel.olustur([{ ad: 'Ebat listesi', baslik: `${l.ad.toLocaleUpperCase('tr')} · ${tarih()}`, ebat: H.ebat(l.satir) }]);
  }
  function listeYazi(tur) {
    const l = L(), e = H.ebat(l.satir), tam = n => H.sayi(n, 0, 0);
    if (tur === 'tek') return [`${l.ad} · ${tarih()}`, ''].concat(dizili().map((s, i) => `${i + 1}) ${H.boyYaz(s.boy)} m × ${H.capYaz(s.cap)} cm${s.adet > 1 ? ` × ${tam(s.adet)} adet` : ''} = ${H.m3(H.satirDm3(s))} m³`),
      ['', `Toplam: ${tam(e.adet)} adet, ${H.m3(e.dm3)} m³`]).join('\n');
    return [`${l.ad} · ${tarih()}`].concat(e.boylar.flatMap((b, k) => ['', `Boy ${H.boyYaz(b)} m`].concat(
      e.satirlar.filter(r => r.h[k]).map(r => `${H.capYaz(r.cap)} cm: ${tam(r.h[k].adet)} adet = ${H.m3(r.h[k].dm3)} m³`), `Toplam ${tam(e.top[k].adet)} adet, ${H.m3(e.top[k].dm3)} m³`)),
      ['', `GENEL TOPLAM: ${tam(e.adet)} adet, ${H.m3(e.dm3)} m³`]).join('\n');
  }
  const altBaslik = (e, tur) => `${tur === 'tek' ? 'Kübaj listesi' : 'Ebat listesi'} · ${tarih()} · Toplam ${H.sayi(e.adet, 0, 0)} adet, ${H.m3(e.dm3)} m³`;
  function yazdir(tur) {
    const l = L(), e = H.ebat(l.satir), yatay = tur !== 'tek' && e.boylar.length > 5, tam = n => H.sayi(n, 0, 0);
    const cift = t => t ? `<td>${tam(t.adet)}</td><td>${tam(t.dm3)}</td>` : '<td></td><td></td>';
    const tablo = p => {
      const b = e.boylar.slice(p.bas, p.son), n = b.length + (p.yan ? 1 : 0), satir = (ad, h, t, c) => `<tr${c}><th>${ad}</th>${h.slice(p.bas, p.son).map(cift).join('')}${p.yan ? cift(t) : ''}</tr>`;
      return `<table><thead><tr><th rowspan="3">KUTUR</th><th colspan="${2 * b.length}">${b.length > 1 ? 'B &nbsp; O &nbsp; Y &nbsp; L &nbsp; A &nbsp; R' : 'BOYLAR'}</th>${p.yan ? '<th colspan="2" rowspan="2">YAN TOPLAM</th>' : ''}</tr><tr>${b.map(x => `<th colspan="2">${H.boyYaz(x)}</th>`).join('')}</tr><tr>${'<th>ADET</th><th>M3 DM3</th>'.repeat(n)}</tr></thead><tbody>${e.satirlar.map(r => satir(H.capYaz(r.cap), r.h, r, '')).join('')}${satir('TOPLAM', e.top, e, ' class="t"')}</tbody></table>`;
    };
    const tekTablo = () => `<table><thead><tr>${TEK_SUTUN.map(a => `<th>${a}</th>`).join('')}</tr></thead><tbody>${tekSatirlar().map(r => `<tr>${r.map(h => `<td>${h}</td>`).join('')}</tr>`).join('')}<tr class="t"><td colspan="3">TOPLAM</td><td>${tam(e.adet)}</td><td>${H.m3(e.dm3)}</td></tr></tbody></table>`;
    $('#baski').innerHTML = `<style>@page{size:A4 ${yatay ? 'landscape' : 'portrait'}}</style><h1>${X(l.ad)}</h1><p>${altBaslik(e, tur)}</p>${tur === 'tek' ? tekTablo() : H.ebatBol(e, yatay ? 10 : 5).map(tablo).join('')}`;
    window.print();
  }
  function listePdf(tur) {
    const l = L(), e = H.ebat(l.satir), ust = { baslik: l.ad, alt: altBaslik(e, tur) };
    return window.Pdf.olustur(Object.assign(ust, tur === 'tek' ? { sutun: TEK_SUTUN, satir: tekSatirlar(), toplam: ['TOPLAM', '', '', H.sayi(e.adet, 0, 0), H.m3(e.dm3)] } : { ebat: e }));
  }
  // iPhone ve iPad (yeni iPad kendini Mac olarak tanıtır): tarayıcının yazdırma komutuna güvenilmez
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  function pdfVer(tur) {
    const b = listePdf(tur), ad = damga() + '.pdf', d = { files: [new File([b], ad, { type: b.type })] };
    const ver = () => paylas(d, () => { indir(b, ad); bildir('PDF dosyası indirildi.'); }, () => bildir('PDF hazır.', 'Aç', ver));
    if (iphone || matchMedia('(pointer:coarse)').matches) ver(); else { indir(b, ad); bildir('PDF dosyası indirildi.'); }
  }
  async function kopyala(yazi) {
    try { await navigator.clipboard.writeText(yazi); }
    catch (e) {
      const t = document.createElement('textarea'); t.value = yazi; document.body.append(t); t.select();
      const oldu = document.execCommand('copy'); t.remove();
      if (!oldu) { bildir('Kopyalanamadı.'); return; }
    }
    bildir('Liste kopyalandı; mesaja yapıştırabilirsiniz.');
  }
  async function paylas(veri, yedekYol, izinYok) {
    if (!navigator.share || (veri.files && !(navigator.canShare && navigator.canShare(veri)))) { yedekYol(); return; }
    try { await navigator.share(veri); } catch (e) { if (e.name === 'NotAllowedError' && izinYok) izinYok(); else if (e.name !== 'AbortError') yedekYol(); }
  }
  const doluMu = () => { if (L().satir.length) return true; bildir('Liste boş. Önce ölçü ekleyin.'); return false; };

  /* ------------------------------ TAM EKRAN SAYFALAR ------------------------------ */
  let foto = null;
  function sayfaAc(baslik, ic) {
    sayfa.innerHTML = `<div class="s-ust"><button type="button" data-e="s-kapat">${ik('geri')}Geri</button><h2 id="s-baslik">${X(baslik)}</h2><button type="button" data-e="s-kapat" aria-label="Kapat">${ik('carpi')}</button></div>${ic}`;
    if (!sayfa.open) sayfa.showModal();
  }
  function cetvelAc() {
    let s = ''; for (let c = 8; c <= 100; c++) s += `<tr><th scope="row">${c}</th>${BOY_LISTESI.map(b => `<td>${H.m3(H.hacimDm3(c, b))}</td>`).join('')}</tr>`;
    sayfaAc('Hazır kübaj tablosu', `<div class="cetvel" tabindex="0" role="region" aria-label="Kübaj tablosu"><table><thead><tr><th scope="col">Çap</th>${BOY_LISTESI.map(b => `<th scope="col">${H.sayi(b, 1, 1)} m</th>`).join('')}</tr></thead><tbody>${s}</tbody></table></div><div class="s-alt"><p>Solda çap (cm), üstte uzunluk. Sonuçlar m³.</p><button type="button" class="d dolu" data-e="cetvel-excel">${ik('indir')}Excel'e aktar</button></div>`);
  }
  function fotoAlt() {
    const alt = $('#foto-alt'), n = foto.caplar().length;
    if (!foto.referansVar()) { alt.innerHTML = '<p><b>1. adım:</b> Tomruk başlarıyla aynı hizada duran, uzunluğunu bildiğiniz bir şeyin (metre, çıta) üzerine baştan sona çizgi çekin.</p>'; return; }
    if (!$('#f-cm')) alt.innerHTML = `<p><b>2. adım:</b> Çizginin kaç cm olduğunu yazın. Sonra her tomruk başında bir kenardan karşı kenara çizgi çekin. İki parmakla yakınlaşır.</p>
      <label>Çizgi <input id="f-cm" inputmode="decimal" maxlength="6" value="100"> cm</label><label>Uzunluk <input id="f-boy" inputmode="decimal" maxlength="6" value="${X(gBoy.value)}"> m</label>
      <p class="p-hata" id="f-hata" role="status" hidden></p><button type="button" class="d dar" data-e="foto-geri">${ik('geral')}Geri al</button><button type="button" class="d dolu" data-e="foto-ekle"></button>`;
    const d = alt.querySelector('[data-e=foto-ekle]'); d.textContent = n ? `${n} adedi listeye ekle` : 'Listeye ekle'; d.disabled = !n;
  }
  $('#d-foto').addEventListener('change', async e => {
    const d = e.target.files[0]; e.target.value = ''; if (!d) return;
    try {
      const r = await window.Foto.resimAc(d);
      sayfaAc('Fotoğraftan ölç', '<canvas id="tuval" aria-label="Fotoğraf; çizgi çekerek ölçün"></canvas><div class="s-alt" id="foto-alt"></div>');
      foto = window.Foto.ac($('#tuval'), r, fotoAlt); fotoAlt();
    } catch (h) { bildir('Fotoğraf açılamadı.', 'Tekrar Dene', () => $('#d-foto').click()); }
  });
  sayfa.addEventListener('input', e => {
    if (e.target.id !== 'f-cm') return;
    const n = H.sayiOku(e.target.value); if (n > 0) foto.referansCm(n);
  });
  sayfa.addEventListener('close', () => { if (foto) foto.kapat(); foto = null; sayfa.innerHTML = ''; });
  function fotoEkle() {
    const h = $('#f-hata'), hata = (y, id) => { h.textContent = y; h.hidden = false; $(id).focus(); };
    if (!(H.sayiOku($('#f-cm').value) > 0)) return hata('Çizginin kaç cm olduğunu yazın.', '#f-cm');
    const yeni = [];
    for (const c of foto.caplar()) {
      const r = H.oku({ boy: $('#f-boy').value, cap: c.toFixed(3), adet: '1' }, A.kusuratAt);
      if (r.eksik) return hata('Tomrukların uzunluğunu yazın.', '#f-boy');
      if (r.hata) return hata(r.hata, r.alan === 'boy' ? '#f-boy' : '#f-cm');
      yeni.push(Object.assign({ id: kimlik() }, r.satir));
    }
    const l = L(), eski = l.satir; l.satir = eski.concat(yeni);
    if (!sakla()) { l.satir = eski; return; }
    sayfa.close(); ciz(); bildir(`${yeni.length} adet eklendi.`, 'Geri al', () => { l.satir = l.satir.filter(s => !yeni.includes(s)); sakla(); ciz(); });
  }

  /* ------------------------------ YEDEK ------------------------------ */
  $('#d-yedek').addEventListener('change', async e => {
    const d = e.target.files[0]; e.target.value = ''; if (!d) return;
    let y = null; try { const v = JSON.parse(await d.text()); y = v.uygulama === 'kubaj-cetveli' ? temizle(v) : null; } catch (h) { /* aşağıda bildirilir */ }
    if (!y) { bildir('Bu dosya Kübaj Cetveli yedeği değil.'); return; }
    onayla('Yedekten geri yükle', `Yedekte ${y.listeler.length} liste var. Şu anki ${V.listeler.length} listenin yerine geçecek. Emin misiniz?`, 'Geri yükle', () => { V = y; sakla(); ciz(); bildir('Yedek geri yüklendi.'); });
  });

  /* ------------------------------ DÜĞMELER ------------------------------ */
  const IS = {
    'p-kapat': pencereKapat,
    's-kapat': () => sayfa.close(),
    onay: () => { const is = onayIsi; onayIsi = null; pencereKapat(); if (is) is(); },
    sirala: k => { sirala = { k, yon: sirala.k === k ? -sirala.yon : 1 }; ciz(); },

    listeler: listeleriAc,
    'yeni-liste': () => { yeniListeAc(); pencereKapat(); gBoy.focus(); },
    'liste-ac': id => { V.etkin = id; sakla(); ciz(); pencereKapat(); },
    'liste-sil': id => {
      const l = V.listeler.find(x => x.id === id); if (!l) return;
      onayla('Listeyi sil', `“${l.ad}” (${ozet(l)}) silinecek. Emin misiniz?`, 'Sil', () => {
        V.listeler = V.listeler.filter(x => x !== l);
        if (!V.listeler.length) V.listeler.push(yeniListe());
        if (V.etkin === id) V.etkin = V.listeler[V.listeler.length - 1].id;
        sakla(); ciz(); bildir('Liste silindi.');
      });
    },
    kaydet: () => {
      const l = L();
      pencereAc('Listeyi kaydet', `<form id="ad-form" class="alan"><label for="ad">Liste adı</label><input id="ad" maxlength="60" value="${l.ad === YENI ? '' : X(l.ad)}" placeholder="Örnek: 1881 nolu istif"></form><p>Ölçüler siz yazdıkça bu cihaza zaten kaydedilir.</p><div class="sira"><button type="submit" form="ad-form" class="d" value="yeni">Kaydet, yeni liste aç</button><button type="submit" form="ad-form" class="d dolu">Kaydet</button></div>`);
      $('#ad').focus();
    },

    duzelt: id => {
      const s = L().satir.find(x => x.id === id); if (!s) return;
      const alan = (k, ad, v, m) => `<div class="alan"><label for="d-${k}">${ad}</label><input id="d-${k}" name="${k}" inputmode="${m}" maxlength="6" value="${String(v).replace('.', ',')}"></div>`;
      pencereAc(`${L().satir.indexOf(s) + 1}. satır`, `<form id="satir-form" data-v="${X(id)}" novalidate><div class="alanlar">${alan('boy', 'Uzunluk (m)', s.boy, 'decimal')}${alan('cap', 'Çap (cm)', s.cap, 'decimal')}${alan('adet', 'Adet', s.adet, 'numeric')}</div></form><p class="p-hata" id="d-hata" role="status" hidden></p><div class="sira"><button type="button" class="d kirmizi" data-e="satir-sil" data-v="${X(id)}">${ik('sil')}Sil</button><button type="submit" form="satir-form" class="d dolu">Kaydet</button></div>`);
    },
    'satir-sil': id => {
      const l = L(), i = l.satir.findIndex(x => x.id === id); if (i < 0) return;
      const [s] = l.satir.splice(i, 1); sakla(); ciz(); pencereKapat();
      bildir('Satır silindi.', 'Geri al', () => { l.satir.splice(i, 0, s); sakla(); ciz(); });
    },

    'tumunu-sil': () => {
      const l = L(); if (!l.satir.length) return;
      onayla('Tümünü sil', `“${l.ad}” listesindeki ${H.sayi(l.satir.length, 0, 0)} satırın hepsi silinecek. Emin misiniz?`, 'Tümünü sil', () => {
        const eski = l.satir; l.satir = []; sakla(); ciz();
        bildir('Bütün satırlar silindi.', 'Geri al', () => { l.satir = eski.concat(l.satir); sakla(); ciz(); });
      });
    },

    ayarlar: ayarlariAc,
    ayar: k => { A[k] = !A[k]; if (k === 'adet') gAdet.value = ''; depoYaz('ayar', A); gorunum(); ciz(); hesapla(); pencere.querySelector(`[data-v=${k}]`).setAttribute('aria-checked', A[k]); },
    varsayilan: () => { A = { adet: A.adet, kusuratAt: true, boyKalsin: true, koyu: A.koyu }; depoYaz('ayar', A); gorunum(); ciz(); hesapla(); ayarlariAc(); },

    menu: () => pencereAc('Menü', ac('adet', 'Çoklu adet girme', 'Aynı ölçüdeki parçalar tek satırda yazılır')
      + ac('koyu', 'Koyu tema', 'Akşam ve ofiste göz yormaz')
      + sec('cetvel', 'tablo', 'Hazır kübaj tablosu', '8 – 100 cm çap, 1 – 7 m uzunluk')
      + sec('yedek', 'indir', 'Yedek al', depoAl('yedek') ? 'Son yedek: ' + depoAl('yedek') : 'Bütün listeleri dosyaya kaydeder')
      + sec('geri-yukle', 'yukle', 'Yedekten geri yükle', 'Kaydettiğiniz dosyayı seçin')
      + `<p>Listeler yalnızca bu cihazda durur.</p>`),
    cetvel: () => { pencereKapat(); cetvelAc(); },
    'cetvel-excel': () => {
      const satir = []; for (let c = 8; c <= 100; c++) satir.push([c].concat(BOY_LISTESI.map(b => H.hacimDm3(c, b) / 1000)));
      indir(window.Excel.olustur([{ ad: 'Kübaj tablosu', baslik: 'KÜBAJ TABLOSU (m³)', sutun: [{ ad: 'Çap (cm)', tip: 'tam' }].concat(BOY_LISTESI.map(b => ({ ad: H.sayi(b, 1, 1) + ' m', tip: 'm3' }))), satir }]), damga() + '.xlsx');
      bildir('Excel dosyası indirildi.');
    },
    yedek: () => {
      indir(new Blob([JSON.stringify(Object.assign({ uygulama: 'kubaj-cetveli', surum: self.SURUM.no }, V))], { type: 'application/json' }), damga() + '_yedek.json');
      depoYaz('yedek', tarih() + ' ' + saat()); pencereKapat(); bildir('Yedek dosyası indirildi.');
    },
    'geri-yukle': () => { pencereKapat(); $('#d-yedek').click(); },

    belge: () => {
      if (!doluMu()) return;
      if (document.fonts) ['400', '700'].forEach(k => document.fonts.load(k + ' 24px Inter', 'Toplam ğşİı m³').catch(() => {}));   // PDF çizimi için hazır olsun
      pencereAc('Excel ve yazdırma', sec('bicim', 'indir', 'Excel indir', ozet(L()), 'excel') + sec('bicim', 'yazdir', 'Yazdır', 'A4 sayfaya', 'yazdir') + sec('bicim', 'belge', 'PDF dosyası', 'Kaydetmek ya da göndermek için', 'pdf'));
    },
    // Excel, yazdırma, PDF ve paylaşmada önce biçim sorulur
    bicim: is => pencereAc({ excel: 'Excel indir', yazdir: 'Yazdır', pdf: 'PDF dosyası', 'paylas-yazi': 'Yazı olarak paylaş', 'paylas-excel': 'Excel olarak paylaş' }[is],
      sec(is, 'belge', 'Tek liste', 'Her ölçü alt alta', 'tek') + sec(is, 'tablo', 'Ebat listesi', 'Çaplar solda, boylar üstte', 'ebat')
      + (is === 'yazdir' && iphone ? '<p>Seçince açılan ekranda aşağı kaydırıp Yazdır’a dokunun.</p>' : '')),
    excel: tur => { indir(listeExcel(tur), damga() + '.xlsx'); pencereKapat(); bildir('Excel dosyası indirildi.'); },
    yazdir: tur => { pencereKapat(); if (iphone) pdfVer(tur); else yazdir(tur); },
    pdf: tur => { pencereKapat(); pdfVer(tur); },
    paylas: () => doluMu() && pencereAc('Paylaş', sec('bicim', 'yazi', 'Yazı olarak', 'WhatsApp ya da mesaj için', 'paylas-yazi') + sec('bicim', 'belge', 'Excel dosyası olarak', 'Listeyi dosya halinde gönderir', 'paylas-excel')),
    'paylas-yazi': tur => { const y = listeYazi(tur); pencereKapat(); paylas({ text: y }, () => kopyala(y)); },
    'paylas-excel': tur => {
      const b = listeExcel(tur), ad = damga() + '.xlsx'; pencereKapat();
      paylas({ files: [new File([b], ad, { type: b.type })] }, () => { indir(b, ad); bildir('Bu cihaz dosya paylaşmıyor; Excel dosyası indirildi.'); });
    },

    foto: () => $('#d-foto').click(),
    'foto-geri': () => foto.geriAl(),
    'foto-ekle': fotoEkle
  };
  document.addEventListener('click', e => {
    const d = e.target.closest('[data-e]'); if (d && !d.disabled && IS[d.dataset.e]) IS[d.dataset.e](d.dataset.v);
  });
  $('#tablo').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr')) { e.preventDefault(); e.target.click(); } });
  pencere.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'ad-form') {
      const l = L(); l.ad = $('#ad').value.trim() || (l.ad === YENI ? `Liste ${tarih()} ${saat()}` : l.ad);
      if (!sakla()) return;
      const yeni = e.submitter && e.submitter.value === 'yeni', ad = l.ad;
      if (yeni) yeniListeAc();
      ciz(); pencereKapat(); bildir(`“${ad}” kaydedildi.`);
    } else if (e.target.id === 'satir-form') {
      const f = e.target.elements, r = H.oku({ boy: f.boy.value, cap: f.cap.value, adet: f.adet.value }, A.kusuratAt), h = $('#d-hata');
      if (!r.satir) { h.textContent = r.hata || 'Bütün kutuları doldurun.'; h.hidden = false; f[r.alan || r.eksik].focus(); return; }
      const s = L().satir.find(x => x.id === e.target.dataset.v); if (s) Object.assign(s, r.satir);
      sakla(); ciz(s && s.id); pencereKapat();
    }
  });
  // Uygulama başka sekmede de açıksa listeler aynı kalır
  window.addEventListener('storage', e => { if (e.key === 'kbc.veri') { V = temizle(depoAl('veri')) || bosVeri(); ciz(); } });

  $('#surum').textContent = `v${self.SURUM.no} · ${self.SURUM.tarih}`;
  gorunum(); ciz(); hesapla();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  if ('serviceWorker' in navigator && window.isSecureContext) {
    const vardi = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (vardi) bildir('Uygulamanın yeni sürümü hazır.', 'Yenile', () => location.reload()); });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { /* çevrimdışı kullanım yoksa uygulama yine çalışır */ });
  }
})();
