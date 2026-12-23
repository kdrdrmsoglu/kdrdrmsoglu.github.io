/* =============================================================================
   ODUN KUSURLARI VE STANDARDİZASYON — EKRANLAR
   Bilgiler "veri.js", sınıf ve hacim hesabı "hesap.js" dosyasındadır.
   ============================================================================= */
(function () {
  'use strict';
  const V = window.Veri, H = window.Hesap;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ik = a => `<svg class="i" aria-hidden="true"><use href="#i-${a}"/></svg>`;
  const ROMA = ['', 'I', 'II', 'III'];
  const BOYA = ['', 'Mavi boya', 'Kırmızı boya', 'Siyah boya'];
  const GRUP = { ibreli: 'İbreli', yaprakli: 'Yapraklı' };
  const m3 = dm => H.yaz(dm / 1000, 3).replace(/\B(?=(\d{3})+(?!\d),)/g, '.');
  const sayi = n => Number(n).toLocaleString('tr-TR');
  const boyYaz = b => H.yaz(b, 2);
  const kusurBul = id => V.KUSURLAR.find(k => k.id === id);
  const kusurAd = (k, g) => g === 'yaprakli' && k.adYap ? k.adYap : k.ad;
  const kusurlarG = g => V.KUSURLAR.filter(k => k.g.includes(g));
  const kusurNo = (k, g) => kusurlarG(g).indexOf(k) + 1;
  const parcaAd = (p, g) => p.ad || kusurAd(kusurBul(p.id), g);
  const sinifAd = s => s === 4 ? 'Sınıf dışı' : ROMA[s] + '. Sınıf';

  /* ------------------------------ KÜBAJDA SEÇİLEN ÜRÜNLER ------------------------------
     Ad ve birim, Standartlar bölümünden gelir. Buradaki çap (cm) ve boy (metre) yalnızca uyarı içindir. */
  const S3 = ['I. Sınıf', 'II. Sınıf', 'III. Sınıf'];
  const URUN_EK = {
    'tomruk': { sinif: S3, cap: [21, 999], boy: [1.5, 99] }, 'maden': { sinif: S3.slice(0, 2), cap: [8, 20], boy: [1.5, 6] }, 'tel': { boy: [7, 99] },
    'sanayi-kalin': { cap: [15, 999], boy: [1, 1.4] }, 'kagitlik': { boy: [1.5, 6] }, 'sanayi-ince': { boy: [1, 1] }, 'sanayi-yarma': { boy: [1, 1] },
    'kagitlik-kabuklu': { boy: [1, 1] }, 'talas': { boy: [1, 2] }, 'lif-yonga': { boy: [1, 1] }, 'sirik': { boy: [2, 10] }, 'cubuk': { boy: [1, 6] }
  };
  const URUN = V.URUNLER.map(u => Object.assign({ id: u.id, ad: u.ad, ster: u.birim === 'ster', sinif: [] }, URUN_EK[u.id]));
  const urunBul = ad => URUN.find(u => u.ad === ad) || { ad: '', ster: false, sinif: [] };
  /** Eski sürümde sınıf ile ürün tek alandaydı; o kayıtlar bugünkü biçime çevrilir. */
  function kayitCevir(x) {
    let urun = x.urun || '', sinif = x.sinif || '';
    if (S3.includes(urun)) { sinif = urun; urun = 'Tomruk'; }
    if (urun === 'Sanayi Odunu') urun = 'Kalın Sanayi Odunu';
    const u = urunBul(urun);
    return Object.assign({}, x, { urun: u.ad, sinif: u.sinif.includes(sinif) ? sinif : '' });
  }
  const steri = x => urunBul(x.urun).ster;

  /* ------------------------------ HAFIZA (yalnızca bu cihazda) ------------------------------ */
  const depo = {
    al(k, y) { try { const s = localStorage.getItem('odk.' + k); return s ? JSON.parse(s) : y; } catch (e) { return y; } },
    koy(k, v) { try { localStorage.setItem('odk.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  const yeniTomruk = g => ({ grup: g, tur: '', cap1: '', cap2: '', boy: '', kusurlar: {} });
  const yeniKubaj = g => ({ grup: g, tur: '', cap1: '', cap2: '', boy: '', adet: '1', urun: 'Tomruk', sinif: '', en: '', yuk: '', kovuk: false, k1: '', iki: false, k2: '' });
  const duzgun = (o, ornek) => o && typeof o === 'object' && !Array.isArray(o) && GRUP[o.grup] ? Object.assign({}, ornek(o.grup), o) : ornek('ibreli');
  const S = {
    grup: depo.al('grup', 'ibreli') === 'yaprakli' ? 'yaprakli' : 'ibreli',
    tomruk: duzgun(depo.al('tomruk2', null), yeniTomruk),
    kubaj: kayitCevir(duzgun(depo.al('kubaj', null), yeniKubaj)),
    liste: [], arsiv: [], baslik: { ad: '', firma: '', aciklama: '' }, tekil: {}, agac: 'ibreli', kubSekme: 'hesap', suz: { q: '', urun: '', tur: '' }, sira: { k: '', yon: 1 }, duzelt: null, kesimCap: '', acik: {}
  };
  if (!S.tomruk.kusurlar || typeof S.tomruk.kusurlar !== 'object') S.tomruk.kusurlar = {};
  Object.keys(S.tomruk.kusurlar).forEach(id => { const k = kusurBul(id); if (!k || k.diger) delete S.tomruk.kusurlar[id]; });
  const kimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const kayitlar = l => Array.isArray(l) ? l.filter(Boolean).map(kayitCevir).filter(x => x.boy > 0 && x.adet > 0 && (steri(x) ? x.en > 0 && x.yuk > 0 : x.cap > 0)) : [];
  const basliklar = b => { const o = {}; ['ad', 'firma', 'aciklama'].forEach(k => { o[k] = String((b && b[k]) || '').slice(0, 60); }); return o; };
  const listeOku = () => kayitlar(depo.al('liste', []));
  const arsivOku = l => Array.isArray(l) ? l.filter(Boolean).map(a => Object.assign({ id: String(a.id || kimlik()), z: Number(a.z) || Date.now(), kayit: kayitlar(a.kayit) }, basliklar(a))).filter(a => a.kayit.length) : [];
  S.liste = listeOku(); S.arsiv = arsivOku(depo.al('arsiv', [])); S.baslik = basliklar(depo.al('baslik', null));
  let kayitUyarisi = false;
  function sakla(k) {
    if (!depo.koy(k === 'tomruk' ? 'tomruk2' : k, S[k]) && !kayitUyarisi) { kayitUyarisi = true; bildir('Bu tarayıcı kayıt tutmaya izin vermiyor. Sayfa kapanınca liste silinir.'); }
  }

  /* ------------------------------ ORTAK PARÇALAR ------------------------------ */
  const rozet = (s, ek) => `<span class="rz r${s} ${ek || ''}" aria-hidden="true">${s === 4 ? '✕' : s ? ROMA[s] : '…'}</span>`;
  const not = (tur, metin) => `<div class="not ${tur}">${ik(tur === 'bilgi' ? 'info' : 'triangle-alert')}<div>${metin}</div></div>`;
  const secim = (ad, liste, deger, eylem, ek) => `<div class="sec ${ek || ''}" role="group" aria-label="${esc(ad)}">${liste.map(([v, y, ikon]) => `<button type="button" data-e="${eylem}" data-v="${esc(v)}" aria-pressed="${v === deger}">${ikon ? ik(ikon) : ''}${esc(y)}</button>`).join('')}</div>`;
  const grupSec = (deger, eylem) => secim('Ağaç grubu', [['ibreli', 'İbreli', 'tree-pine'], ['yaprakli', 'Yapraklı', 'tree-deciduous']], deger, eylem);
  const turSec = (g, deger, yol) => `<select class="sc" id="${yol}-tur" data-yol="${yol}" data-k="tur"><option value="">Seçilmedi</option>${V.AGACLAR.filter(a => a.g === g).map(a => `<option ${a.ad === deger ? 'selected' : ''}>${esc(a.ad)}</option>`).join('')}<option ${deger === 'Diğer' ? 'selected' : ''}>Diğer</option></select>`;
  const sayiAlan = (yol, k, ad, birim, deger, s) => {
    s = s || {};
    return `<div class="alan"><label for="${yol}-${k}">${esc(ad)}${s.ek ? ` <small>${esc(s.ek)}</small>` : ''}</label><div class="gir"><input id="${yol}-${k}" data-yol="${yol}" data-k="${k}" type="text" inputmode="${s.tam ? 'numeric' : 'decimal'}" autocomplete="off" maxlength="7" value="${esc(deger)}" enterkeyhint="next"><span class="brm">${esc(birim)}</span></div></div>`;
  };
  const tomrukYolu = (d, k) => `<path d="${d}" fill="none" stroke="#5C3A21" stroke-width="${k + 4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#DDB982" stroke-width="${k}" stroke-linecap="round"/>`;
  const kesit = ic => `<svg class="mini" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#EBD3AE" stroke="#5C3A21" stroke-width="4"/>${ic}<circle cx="32" cy="32" r="14" fill="none" stroke="#B98E5A"/><circle cx="32" cy="32" r="6" fill="none" stroke="#B98E5A"/></svg>`;
  const harf = (x, y, h) => `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#14211A" stroke-width="1.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="700">${h}</text>`;
  const RESIM = {
    'renk-mavi': kesit('<path d="M32 6a26 26 0 0 1 24 16l-12 5a13 13 0 0 0-12-8z" fill="#4A6A8A"/><path d="M10 44a26 26 0 0 0 16 13l4-12a13 13 0 0 1-8-7z" fill="#4A6A8A"/>'),
    'renk-diger': kesit('<path d="M32 14q18 4 17 19t-18 17-17-18 18-18z" fill="#A85F32"/>'),
    'egri-basit': `<svg class="mini g" viewBox="0 0 110 50" aria-hidden="true">${tomrukYolu('M12 36Q55 2 98 36', 12)}</svg>`,
    'egri-tek': `<svg class="mini g" viewBox="0 0 110 50" aria-hidden="true">${tomrukYolu('M12 25C26 0 42 4 55 25S84 50 98 25', 11)}</svg>`,
    'egri-farkli': `<svg class="mini g" viewBox="0 0 110 50" aria-hidden="true"><path d="M4 46h102" stroke="#14211A" stroke-width="2"/>${tomrukYolu('M12 38C28 38 40 40 56 36S82 26 98 10', 11)}<path d="M96 22v20m-4-5 4 5 4-5" fill="none" stroke="#B84A00" stroke-width="2.5"/></svg>`,
    'olc-basit': `<svg class="cizim" viewBox="0 0 340 130" role="img" aria-label="İki baş arasına ip gerilir, A en büyük açıklıktır">${tomrukYolu('M30 92Q170 8 310 92', 26)}<path d="M30 106H310" stroke="#0060A0" stroke-width="2.5" stroke-dasharray="6 4"/><path d="M170 64V105m-5-35 5-6 5 6m-10 29 5 6 5-6" fill="none" stroke="#B84A00" stroke-width="3"/>${harf(192, 86, 'A')}<text x="40" y="124" font-size="12" font-weight="700" fill="#0060A0">Gerilen ip</text></svg>`,
    'olc-tek': `<svg class="cizim" viewBox="0 0 340 176" role="img" aria-label="Her eğri kendi boyuna oranlanır: A ve C açıklık, B ve D o eğrinin boyudur">${tomrukYolu('M26 88C66 20 128 20 170 88S274 156 314 88', 22)}<path d="M26 92H166M174 84H314" stroke="#0060A0" stroke-width="2.5" stroke-dasharray="6 4"/><path d="M97 49V90m-5-35 5-6 5 6m-10 29 5 6 5-6M243 86V127m-5-35 5-6 5 6m-10 29 5 6 5-6" fill="none" stroke="#B84A00" stroke-width="3"/>${harf(119, 72, 'A')}${harf(265, 106, 'C')}<path d="M26 118v10m0-5h140m0-5v10M174 42v10m0-5h140m0-5v10" fill="none" stroke="#14211A" stroke-width="2"/>${harf(96, 123, 'B')}${harf(244, 47, 'D')}</svg>`
  };
  const maddeler = l => `<ul class="m">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const fotolar = l => l.length ? `<div class="fotolar">${l.map(([f, y]) => `<button type="button" data-e="buyut" data-v="${f}" data-y="${esc(y)}" title="Büyüt"><img src="foto/${f}.webp" alt="${esc(y)}" loading="lazy">${ik('search')}<span>${esc(y)}</span></button>`).join('')}</div>` : '';
  const tablo = t => `<div class="tbl"><table><thead><tr>${t.bas.map(b => `<th scope="col">${esc(b)}</th>`).join('')}</tr></thead><tbody>${t.satir.map(r => `<tr>${r.map((h, i) => i ? `<td>${esc(h)}</td>` : `<th scope="row">${esc(h)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  /** Yeşil başlıklı, dokununca beyaz açılan pencere */
  const sayfaAlti = e => `<div class="dgmler dar"><button type="button" class="dgm" data-e="${e}">${ik('download')}Excel'e aktar</button><button type="button" class="dgm" data-e="yazdir">${ik('printer')}Yazdır</button></div>`;
  const pencere = (kimlik, baslik, alt, ic, ikon, genis) => `<details class="ac${genis ? ' genis' : ''}" id="${kimlik}" ${S.acik[kimlik] ? 'open' : ''}><summary>${ikon ? `<span class="kutu-i">${ik(ikon)}</span>` : ''}<span class="orta">${esc(baslik)}${alt ? `<small>${esc(alt)}</small>` : ''}</span>${ik('chevron-down')}</summary><div>${ic}</div></details>`;

  /* ------------------------------ KUSUR FORMU ------------------------------ */
  const gorunur = (a, v, g) => {
    if (a.grup && a.grup !== g) return false;
    if (!a.eger) return true;
    return typeof a.eger === 'function' ? a.eger(Object.assign({ _g: g }, v)) : !!v[a.eger];
  };
  /** Ekle'ye basılmadan bırakılan sayı da hesaba katılır; ölçü unutulmuş olmaz. */
  function degerler(k, v) {
    const o = Object.assign({}, v);
    k.alan.forEach(a => {
      if (a.t !== 'liste') return;
      const bekleyen = v['_' + a.k];
      o[a.k] = (Array.isArray(v[a.k]) ? v[a.k] : []).concat(H.sayiOku(bekleyen) === null ? [] : [bekleyen]);
    });
    return o;
  }
  function kusurAlanlari(k, v, g, yol, sihirbaz) {
    return k.alan.filter(a => gorunur(a, v, g) && !(sihirbaz && a.ortak)).map(a => {
      const ad = typeof a.ad === 'function' ? a.ad(Object.assign({ _g: g }, v)) : a.ad;
      if (a.t === 'cizim') return `<div class="alan">${RESIM[a.cizim]}</div>`;
      if (a.t === 'sayi') return sayiAlan(yol, a.k, ad, a.birim, v[a.k] || '', { tam: a.tam });
      if (a.t === 'kutu') return `<button type="button" class="kutucuk" data-e="kutu" data-yol="${yol}" data-k="${a.k}" aria-pressed="${!!v[a.k]}"><i>✓</i><span>${esc(ad)}</span></button>`;
      if (a.t === 'sec') return `<div class="alan"><span class="lbl">${esc(ad)}</span><div class="sec ${a.yatay ? 'uclu' : 'dikey'}" role="group" aria-label="${esc(ad)}">${a.sec.map(([d, y, acik, resim]) => `<button type="button" data-e="sec" data-yol="${yol}" data-k="${a.k}" data-v="${d}" aria-pressed="${(v[a.k] || '') === d}"${acik ? ' class="resimli"' : ''}>${resim ? RESIM[resim] : ''}${acik ? `<span><b>${esc(y)}</b><small>${esc(acik)}</small></span>` : esc(y)}</button>`).join('')}</div></div>`;
      return `<div class="alan"><label for="${yol}-${a.k}">${esc(ad)}${a.ipucu ? ` <small>${esc(a.ipucu)}</small>` : ''}</label><div class="gir"><input id="${yol}-${a.k}" data-yol="${yol}" data-k="_${a.k}" data-liste="${a.k}" type="text" inputmode="decimal" autocomplete="off" maxlength="7" value="${esc(v['_' + a.k] || '')}" enterkeyhint="done"><span class="brm">${esc(a.birim)}</span><button type="button" data-e="ekle" data-yol="${yol}" data-k="${a.k}">Ekle</button></div><div class="pullar" data-pul="${yol}|${a.k}">${pullar(yol, a.k, v[a.k])}</div></div>`;
    }).join('');
  }
  const pullar = (yol, k, l) => (l || []).map((x, i) => `<button type="button" class="pul" data-e="sil-pul" data-yol="${yol}" data-k="${k}" data-v="${i}" aria-label="${esc(x)} ölçüsünü sil">${esc(x)}<i aria-hidden="true">✕</i></button>`).join('');

  const satirlar = r => `<div class="ds">${r.satir.map(s => `<div>${s.sinif ? rozet(s.sinif, 'k') : ''}<p>${esc(s.ad)}${s.sinir ? `<small>${esc(s.sinir)}</small>` : ''}</p><strong>${esc(s.deger)}</strong></div>`).join('')}</div>`;
  const notlar = r => r.notlar.map(n => not('bilgi', esc(n))).join('');
  const eksikYazi = r => r.durum === 'hata' ? not('hata', r.mesaj.map(esc).join('<br>')) : r.mesaj.length ? not('bilgi', '<b>Girilecek ölçü:</b> ' + esc(r.mesaj.join(', ')) + '.') : '';
  function kusurSonucu(k, r) {
    if (r.durum !== 'tamam') return eksikYazi(r);
    if (k.diger) return `<div class="sonuc r0" style="margin-top:14px">${satirlar(r)}</div>${notlar(r)}`;
    return `<div class="sonuc r${r.sinif}" style="margin-top:14px"><div class="s-bas">${rozet(r.sinif, 'b')}<span><b>${sinifAd(r.sinif)}</b><span>${r.sinif === 4 ? 'Bu kusur üç sınıfın sınırını da aşıyor.' : r.sinif === 1 ? 'Bu kusur sınıfı düşürmüyor.' : 'Bu kusurla tomruk en iyi ' + ROMA[r.sinif] + '. sınıf olabilir.'}</span></span></div>${satirlar(r)}</div>${notlar(r)}`;
  }

  /* ------------------------------ SAYFALAR ------------------------------ */
  const SAYFA = {
    ana() {
      const bag = (ozellik, yazi) => `<button type="button" class="bag" ${ozellik}><span>${esc(yazi)}</span>${ik('chevron-right')}</button>`;
      const git = (y, yazi) => bag(`data-git="${y}"`, yazi);
      return { ad: 'Odun Kusurları ve Standardizasyon', html: `
        <button type="button" class="ara-kutu" data-git="ara">${ik('search')}<input tabindex="-1" readonly placeholder="Kusur, ürün ya da ağaç ara" aria-label="Arama sayfasını aç"></button>
        <div class="acik-izgara"><button type="button" class="yesil" data-git="sinif"><span class="kutu-i">${ik('badge-check')}</span><span class="orta">Tomruğun Sınıfını Bul<small>Ölçüleri yazın, kusurları seçin</small></span>${ik('chevron-right')}</button>
        ${pencere('h-kusur', 'Odun Kusurları', 'Tanım, fotoğraf, sınır ve hesap', grupSec(S.grup, 'grup') + '<div style="margin-top:8px">' + kusurlarG(S.grup).map(k => git('kusurlar/' + k.id, kusurNo(k, S.grup) + '. ' + kusurAd(k, S.grup))).join('') + '</div>', 'scan-search')}
        ${pencere('h-kubaj', 'Kübaj', 'Hacim, liste ve tablo', [['hesap', 'Hesapla'], ['liste', 'Liste (' + S.liste.length + ' kayıt)'], ['tablo', 'Kübaj tablosu']].map(([v, y]) => bag(`data-e="kub-ac" data-v="${v}"`, y)).join(''), 'cylinder')}
        ${pencere('h-standart', 'Ürün Standartları', 'Tomruk, direk, sanayi odunu ve diğerleri', git('standart/boya', 'Tomruk sınıf boyaları') + git('standart/kabuk', 'Kabuk payı notları') + V.URUNLER.map((u, i) => git('standart/' + u.id, (i + 1) + '. ' + u.ad)).join(''), 'ruler')}
        ${pencere('h-agac', 'Ağaç Türleri', 'Dikili ve tomruk halinde tanıma', grupSec(S.agac, 'agac-grup') + '<div style="margin-top:8px">' + V.AGACLAR.filter(a => a.g === S.agac).map(a => git('agac/' + a.id, a.ad)).join('') + '</div>', 'trees')}
        ${pencere('h-olcme', 'Ölçme ve İşaretleme', 'Çap, boy, hacim ve terimler', V.OLCME.map((o, i) => git('olcme/' + i, o.b)).join('') + git('olcme/terim', 'Terimler'), 'stamp')}
        <button type="button" class="yesil" data-git="kesim"><span class="kutu-i">${ik('axe')}</span><span class="orta">Kesim ve İş Güvenliği<small>Devirme ölçüleri ve kurallar</small></span>${ik('chevron-right')}</button></div>
        <p class="surum">v${self.SURUM.no} · ${esc(self.SURUM.tarih)}</p>` };
    },

    sinif() {
      const t = S.tomruk;
      const kl = kusurlarG(t.grup).filter(k => !k.diger);
      return { ad: 'Tomruğun Sınıfını Bul', serit: true, html: `<div class="sinif-duzen"><div>
        <section class="kart"><div class="k-ust"><h2><span class="sira">1</span>Ağaç</h2><button type="button" class="dgm kucuk" data-e="yeni-tomruk">${ik('plus')}Yeni tomruk</button></div>${grupSec(t.grup, 'tomruk-grup')}<div class="alan"><label for="tomruk-tur">Ağaç türü <small>İsterseniz</small></label>${turSec(t.grup, t.tur, 'tomruk')}</div></section>
        <section class="kart"><h2><span class="sira">2</span>Ölçüler</h2>${olcuAlanlari('tomruk', t)}<div id="cap-bilgi"></div></section>
        <section class="kart"><h2><span class="sira">3</span>Kusurlar</h2><p class="soluk" style="margin:-4px 0 10px">Gördüğünüz kusurlara dokunun. Kusur yoksa boş bırakın.</p>
          <div class="kusur-sec">${kl.map(k => `<button type="button" data-e="kusur-sec" data-v="${k.id}" aria-pressed="${!!t.kusurlar[k.id]}">${ik(t.kusurlar[k.id] ? 'check' : k.ikon)}<span>${esc(kusurAd(k, t.grup))}</span></button>`).join('')}</div>
          <div id="kusur-formlari">${kusurFormlari()}</div></section></div>
        <section class="kart" id="sonuc-kart"><h2><span class="sira">4</span>Sonuç</h2><div id="genel-sonuc" aria-live="polite"></div></section></div>`, sonra: tomrukHesapla };
    },

    kusurlar(id) {
      const ist = id && kusurBul(id);
      if (ist) { if (!ist.g.includes(S.grup)) S.grup = 'yaprakli'; S.acik['k-' + id] = true; }
      const g = S.grup;
      return { ad: 'Odun Kusurları', html: `<div class="yapiskan">${grupSec(g, 'grup')}</div><div class="acik-izgara">${kusurlarG(g).map(k => pencere('k-' + k.id, kusurNo(k, g) + '. ' + kusurAd(k, g), k.kisa, kusurIc(k, g), k.ikon, true)).join('')}</div>${sayfaAlti('excel-kusur')}`,
        sonra: () => kusurlarG(g).forEach(k => tekilHesapla(k.id)) };
    },

    kubaj() {
      const s = S.kubSekme;
      return { ad: 'Kübaj', html: `<div class="yapiskan"><div class="sec" role="tablist">${[['hesap', 'Hesapla'], ['liste', 'Liste (' + S.liste.length + ')'], ['tablo', 'Tablo']].map(([v, y]) => `<button type="button" role="tab" data-e="kub-sekme" data-v="${v}" aria-selected="${s === v}">${y}</button>`).join('')}</div></div>${s === 'hesap' ? '<div class="sinif-duzen">' : ''}<div id="kub-ic">${s === 'hesap' ? kubajForm() : s === 'liste' ? kubajListe() : kubajTablo()}</div>${s === 'hesap' ? '<div id="kub-son"></div></div>' : ''}`,
        sonra: () => s === 'hesap' ? (kubajHesapla(), sonEklenenler()) : s === 'liste' ? listeCiz() : 0 };
    },

    standart(id) {
      if (id) S.acik['s-' + id] = true;
      const dugme = (git, ikon, ad) => `<button type="button" class="dgm" data-git="${git}">${ik(ikon)}${ad}</button>`;
      const urunIc = u => fotolar(u.foto.map(f => [f, u.ad]))
        + `<dl>${[['Ölçü birimi', u.birim]].concat(u.bilgi).map(([a, b]) => `<div class="bl"><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`
        + (u.ek || []).map(x => `<h3>${esc(x.b)}</h3>${tablo(x.tablo)}`).join('')
        + (u.not ? not('bilgi', esc(u.not)) : '')
        + (u.id === 'tomruk' ? `<div class="dgmler">${dugme('sinif', 'badge-check', 'Tomruğun sınıfını bul')}${dugme('kusurlar', 'scan-search', 'Görünüş özelliklerini aç')}</div>` : '')
        + (u.id === 'tel' || u.id === 'maden' ? `<div class="dgmler">${dugme('kusurlar/koniklik', 'cone', 'Koniklik hesabını aç')}</div>` : '');
      const grup = (ad, br) => `<p class="grup-b">${ad}</p>` + '<div class="acik-izgara">' + V.URUNLER.filter(u => u.birim === br).map(u => pencere('s-' + u.id, (V.URUNLER.indexOf(u) + 1) + '. ' + u.ad, u.bilgi.filter(x => /Çap|Boy$|Kalınlık/.test(x[0])).map(x => x[1]).slice(0, 2).join(' · '), urunIc(u))).join('') + '</div>';
      const boyalar = [['I. sınıf', 'Mavi'], ['II. sınıf', 'Kırmızı'], ['III. sınıf', 'Siyah']];
      return { ad: 'Ürün Standartları', html: '<div class="acik-izgara">' + pencere('s-boya', 'Tomruk sınıf boyaları', '', `<div class="ds" style="margin-top:0">${boyalar.map(([a, b], n) => `<div>${rozet(n + 1)}<p><b>${a}</b></p><strong>${b}</strong></div>`).join('')}</div>`)
        + pencere('s-kabuk', 'Kabuk payı notları', '', maddeler(V.KABUK.map(esc))) + '</div>'
        + grup('Metreküp (m³) ile ölçülenler', 'm³') + grup('Ster ile ölçülenler', 'ster') + sayfaAlti('excel-standart') };
    },

    agac() {
      return { ad: 'Ağaç Türleri', html: `<div class="yapiskan">${grupSec(S.agac, 'agac-grup')}</div><div class="acik-izgara">${V.AGACLAR.filter(a => a.g === S.agac).map(a => `<details class="ac" id="a-${a.id}"><summary><span>${esc(a.ad)}</span>${ik('chevron-down')}</summary><div><h3>Dikili halde</h3><p>${esc(a.dikili)}</p><h3>Tomruk halinde</h3><p>${esc(a.tomruk)}</p></div></details>`).join('')}</div>
        <section class="kart" style="margin-top:14px"><h2>Kayında ardaklanmaya karşı</h2>${maddeler(V.ARDAK.map(esc))}</section>` };
    },

    olcme(id) {
      return { ad: 'Ölçme ve İşaretleme', html: '<div class="acik-izgara">' + V.OLCME.map((o, i) => `<details class="ac" id="o-${i}" ${(id ? id === String(i) : !i) ? 'open' : ''}><summary><span>${esc(o.b)}</span>${ik('chevron-down')}</summary><div>${o.foto ? `<button type="button" class="foto-tek" data-e="buyut" data-v="${o.foto}" data-y="Tomruk başının işaretlenmesi" title="Büyüt"><img src="foto/${o.foto}.webp" alt="Tomruk başının işaretlenmesi" loading="lazy">${ik('search')}</button>` : ''}${maddeler(o.m)}</div></details>`).join('')
        + `</div><section class="kart" id="o-terim" style="margin-top:14px"><h2>Terimler</h2>${fotolar([['odun-kesiti', 'Dış kabuk, iç kabuk, diri odun ve öz odun']])}<dl style="margin-top:8px">${V.TERIMLER.map(([a, b]) => `<div class="bl"><dt>${esc(a)}</dt><dd style="font-weight:400">${esc(b)}</dd></div>`).join('')}</dl></section>` };
    },

    kesim() {
      const K = V.KESIM, kt = (b, l) => `<section class="kart"><h2>${b}</h2>${maddeler(l.map(esc))}</section>`;
      return { ad: 'Kesim ve İş Güvenliği', html: `<div class="iki-sutun">
        <section class="kart"><h2>${ik('shield-alert')}Şu durumlarda kesim yapılmaz</h2><ul class="m">${K.yapma.map(x => `<li><b>${esc(x)}</b></li>`).join('')}</ul></section>
        <section class="kart"><h2>Devirme ölçüleri</h2>${sayiAlan('kesim', 'cap', 'Kesim yerindeki çap', 'cm', S.kesimCap)}<div id="kesim-olcu" style="margin-top:12px"></div></section>
        <section class="kart"><h2>Devirme adımları</h2><ol class="m">${K.adim.map(([a, b]) => `<li><b>${esc(a)}:</b> ${esc(b)}</li>`).join('')}</ol></section>
        <section class="kart"><h2>Ağaç eğikse</h2><ul class="m">${K.durus.map(([a, b]) => `<li><b>${esc(a)}:</b> ${esc(b)}</li>`).join('')}</ul><p class="soluk">Kaynak: TS 1214 (310 sayılı Tebliğ, Ek-16)</p></section>
        ${kt('Kesim sırasında', K.sirada)}${kt('Devirme yönü seçimi', K.yon)}${kt('İşe başlamadan önce', K.once)}</div>
        ${not('bilgi', 'Bu bölüm hatırlatma içindir; TS 1214 eğitiminin ve mesleki yeterlilik belgesinin yerini tutmaz.')}`, sonra: kesimCiz };
    },

    ara() {
      return { ad: 'Ara', html: `<div class="yapiskan"><div class="ara-kutu" style="margin:0">${ik('search')}<input id="ara" type="search" autocomplete="off" placeholder="Kovuk, budak, göknar" aria-label="Uygulamada ara" value="${esc(S.q || '')}"></div></div><div id="ara-sonuc" aria-live="polite"></div>`, sonra() { araCiz(); const i = $('#ara'); if (i) i.focus(); } };
    }
  };

  /* ------------------------------ KUSUR AYRINTI ------------------------------ */
  const CIZIM = {
    delik: `<svg class="cizim" viewBox="0 0 340 150" role="img" aria-label="Böcek deliği derinlikleri: yüzeysel 5 milimetreye, sığ 15 milimetreye kadar, derin 15 milimetreden çok"><rect x="10" y="30" width="320" height="112" rx="6" fill="#E4C79A"/><path d="M10 30h320" stroke="#5C3A21" stroke-width="5"/><path d="M10 52h320M10 96h320" stroke="#14211A" stroke-dasharray="5 4"/><g fill="#2B1D12"><rect x="50" y="30" width="9" height="18" rx="4"/><rect x="125" y="30" width="9" height="58" rx="4"/><rect x="214" y="30" width="9" height="102" rx="4"/></g><g font-size="13" font-weight="700" fill="#14211A"><text x="22" y="20">Yüzeysel</text><text x="118" y="20">Sığ</text><text x="200" y="20">Derin</text><text x="322" y="47" font-size="11" text-anchor="end">5 milimetre</text><text x="322" y="91" font-size="11" text-anchor="end">15 milimetre</text></g></svg>`,
    ickabuk: `<svg class="cizim" viewBox="0 0 340 170" role="img" aria-label="İç kabuk genişliği baş çapına oranlanır"><circle cx="110" cy="85" r="70" fill="#E4C79A" stroke="#5C3A21" stroke-width="6"/><circle cx="110" cy="85" r="46" fill="none" stroke="#B98E5A"/><circle cx="110" cy="85" r="24" fill="none" stroke="#B98E5A"/><path d="M132 48q18 12 24 34-18-8-24-34z" fill="#2B1D12"/><path d="M40 85h140" stroke="#0060A0" stroke-width="2.5"/><path d="M130 40l30 46" stroke="#B84A00" stroke-width="3"/><g font-size="13" font-weight="700"><text x="196" y="90" fill="#0060A0">Baş çapı</text><text x="190" y="50" fill="#8A3700">İç kabuğun genişliği</text></g></svg>`,
    gobek: `<svg class="cizim" viewBox="0 0 340 160" role="img" aria-label="Göbek, kesitin ortasındaki kırmızımsı kısımdır"><circle cx="110" cy="80" r="68" fill="#EBD3AE" stroke="#8B8F8A" stroke-width="5"/><path d="M110 46q30 4 32 32t-30 34-34-30 32-36z" fill="#A65A3E"/><circle cx="110" cy="80" r="3"/><path d="M134 76h60" stroke="#14211A" stroke-width="2"/><text x="200" y="81" font-size="14" font-weight="700">Göbek (kızılyürek)</text></svg>`
  };
  function tekilAl(id) { return S.tekil[id] || (S.tekil[id] = id === 'koniklik' ? { urun: '' } : {}); }
  function kusurIc(k, g) {
    const t = k.tablo[g] || [], hesapli = k.alan.some(a => !a.grup || a.grup === g);
    return `<div class="kusur-ic">
      ${t.length ? `<section class="bolum"><h3>${ik('badge-check')}Sınıf sınırları · ${GRUP[g]}</h3>${t.map(b => `<div class="st"><h4>${esc(b.b)}</h4>${b.n ? `<p class="soluk">${esc(b.n)}</p>` : ''}${b.tek ? `<p>${esc(b.tek)}</p>` : b.s.map((x, i) => `<div class="sn r${i + 1}">${rozet(i + 1, 'k')}<div>${esc(x)}</div></div>`).join('')}</div>`).join('')}${k.not && k.not[g] ? not('dikkat', esc(k.not[g])) : ''}</section>` : ''}
      ${hesapli ? `<section class="bolum"><h3>${ik('calculator')}Hesapla</h3><div data-tf="${k.id}">${kusurAlanlari(k, tekilAl(k.id), g, 'tekil.' + k.id)}</div><div data-ts="${k.id}" aria-live="polite"></div></section>` : ''}
      <section class="bolum sag"><h3>${ik('book-open')}Nedir, nasıl ölçülür?</h3>${fotolar(k.foto)}${CIZIM[k.id] || ''}<div style="margin-top:10px">${k.tanim.map(x => `<p style="margin-bottom:6px">${x}</p>`).join('')}</div><h4>Ölçülmesi</h4>${maddeler(k.olcum)}${k.ornek ? not('bilgi', '<b>Örnek:</b> ' + esc(k.ornek)) : ''}</section></div>`;
  }
  function tekilHesapla(id) {
    const yer = document.querySelector(`[data-ts="${id}"]`); if (!yer) return;
    const k = kusurBul(id), v = tekilAl(id), dolu = Object.keys(v).some(a => a !== 'urun' && (Array.isArray(v[a]) ? v[a].length : v[a]));
    const r = H.KUSUR[id](S.grup, degerler(k, v));
    yer.innerHTML = r.durum === 'eksik' && !dolu ? '' : kusurSonucu(k, r);
  }

  /* ------------------------------ SINIF BULMA ------------------------------ */
  function olcuAlanlari(yol, t) {
    return `<div class="iki">${sayiAlan(yol, 'cap1', 'Dikey orta çap ölçümü', 'cm', t.cap1)}${sayiAlan(yol, 'cap2', 'Yatay orta çap ölçümü', 'cm', t.cap2)}</div>
      ${sayiAlan(yol, 'boy', 'Boy', 'metre', t.boy)}
      <p class="soluk" style="margin-top:8px">Çapları kabuk payı düşülmüş olarak yazın. Baş kesme payını boy ölçüsüne katmayın.</p>`;
  }
  const kusurFormlari = () => (S.tomruk.kusurlar.curuk && S.tomruk.kusurlar.kovuk ? not('bilgi', 'Çürük, kovuğun çevresindeyse yalnızca “Çürük” seçili kalsın ve kovuğu da içine alan toplam çapı yazın. Ayrı yerlerdeyse ikisini de yazın; alanları toplanır.') : '') + kusurlarG(S.tomruk.grup).filter(k => S.tomruk.kusurlar[k.id]).map(k => {
    const alanlar = kusurAlanlari(k, S.tomruk.kusurlar[k.id], S.tomruk.grup, 'tk.' + k.id, true);
    return `<div class="k-kart" id="kf-${k.id}"><div class="k-bas">${ik(k.ikon)}<b>${esc(kusurAd(k, S.tomruk.grup))}</b><button type="button" data-git="kusurlar/${k.id}" data-g="${S.tomruk.grup}">Bilgi</button><button type="button" data-e="kusur-sec" data-v="${k.id}" aria-label="${esc(k.ad)} kusurunu çıkar">${ik('x')}</button></div>${alanlar}<div data-ks="${k.id}"></div></div>`;
  }).join('');
  function tomrukGirdi() {
    const t = S.tomruk, ku = {};
    Object.keys(t.kusurlar).forEach(id => { const k = kusurBul(id); if (k.g.includes(t.grup)) ku[id] = degerler(k, t.kusurlar[id]); });
    return Object.assign({}, t, { kusurlar: ku });
  }
  function tomrukHesapla() {
    const yer = $('#genel-sonuc'); if (!yer) return;
    const t = S.tomruk, r = H.tomrukSinifla(tomrukGirdi());
    r.parcalar.forEach(p => {
      const e = document.querySelector(`[data-ks="${p.id}"]`); if (!e) return;
      const boyEksik = p.r.durum === 'eksik' && p.r.mesaj.length === 1 && p.r.mesaj[0] === 'tomruk boyu';
      e.innerHTML = p.r.durum === 'tamam' ? satirlar(p.r) + notlar(p.r) : boyEksik ? not('bilgi', 'Tomruk boyunu 2. adımda yazın.') : eksikYazi(p.r);
    });
    const o = H.sayiOku(t.cap1), o2 = H.sayiOku(t.cap2);
    $('#cap-bilgi').innerHTML = (o > 0 || o2 > 0) && !Number.isNaN(o) && !Number.isNaN(o2) ? `<div class="ds"><div><p>Hesaba esas çap<small>İki ölçünün ortalaması, küsurat atılır</small></p><strong>${H.ortaCap(o, o2)} cm</strong></div></div>` : '';
    const serit = $('#serit b'), sr = $('#serit .rz');
    const seritYaz = (s, a, b) => { sr.outerHTML = rozet(s); serit.innerHTML = esc(a) + `<small>${esc(b)}</small>`; };
    if (r.durum !== 'tamam') {
      const adlar = r.sorunlu.map(id => kusurAd(kusurBul(id), t.grup));
      const bos = !t.cap1 && !t.cap2 && !t.boy && !r.sorunlu.length;
      yer.innerHTML = bos ? `<p class="soluk">Çapı ve boyu yazınca sonuç burada görünür.</p>` : (r.durum === 'hata' ? not('hata', r.mesaj.map(esc).join('<br>')) : r.mesaj.length ? not('bilgi', '<b>Girilecek ölçü:</b> ' + esc(r.mesaj.join(', ')) + '.') : '') + (adlar.length ? not('bilgi', '<b>Ölçüsü tamamlanacak kusur:</b> ' + esc(adlar.join(', ')) + '.') : '');
      seritYaz(0, r.durum === 'hata' ? 'Ölçüyü kontrol edin' : bos ? 'Ölçüleri yazın' : 'Ölçüler eksik', bos ? 'Orta çap ve boy' : r.mesaj[0] || adlar.join(', '));
      return;
    }
    const bel = r.belirleyen.map(id => parcaAd(r.parcalar.find(p => p.id === id), t.grup));
    const neden = r.olcuDisi.length ? 'Ölçüsü tomruk standardının altında' : r.sinif === 1 ? (r.parcalar.length ? 'Kusurlar I. sınıf sınırları içinde' : 'Kusur seçilmedi') : 'Belirleyen: ' + bel.join(', ');
    yer.innerHTML = `<div class="sonuc r${r.sinif}"><div class="s-bas">${rozet(r.sinif, 'b')}<span><b>${sinifAd(r.sinif)}</b><span>${r.sinif === 4 ? '' : BOYA[r.sinif] + ' · '}${esc(neden)}</span></span></div>
      ${r.parcalar.length ? `<div class="ds">${r.parcalar.map(p => `<div>${rozet(p.r.sinif, 'k')}<p>${esc(parcaAd(p, t.grup))}</p><strong>${sinifAd(p.r.sinif)}</strong></div>`).join('')}</div>` : ''}</div>
      <div class="olcu"><div><b>${r.yazCap} / ${boyYaz(r.boy)}</b><span>Tomruğa yazılacak çap / boy</span></div><div><b>${m3(r.dm3)} m³</b><span>Hacim</span></div></div>
      ${r.kovuk ? not('bilgi', `Kovuk ve çürük düşüldü: ${m3(r.kovuk.brut)} − ${m3(r.kovuk.kovuk)} = ${m3(r.kovuk.gercek)} m³ gerçek hacim. Çap ${r.cap} cm\'den ${r.yazCap} cm\'ye indi; kübaj tablosunda ${r.yazCap} / ${boyYaz(r.boy)} karşılığı ${m3(r.dm3)} m³.`) : ''}
      ${r.olcuDisi.map(x => not('hata', esc(x))).join('')}${r.uyari.map(x => not('dikkat', esc(x))).join('')}
      ${r.sinif === 4 ? not('bilgi', 'Kusurlu kısmı ayırıp yeniden boylamayı ya da diğer ürün standartlarını değerlendirin.') : ''}`;
    seritYaz(r.sinif, sinifAd(r.sinif) + ' · ' + r.yazCap + ' / ' + boyYaz(r.boy) + ' · ' + m3(r.dm3) + ' m³', neden);
  }
  /* ------------------------------ KÜBAJ ------------------------------ */
  const urunSecenek = ster => URUN.filter(u => u.ster === ster).map(u => `<option ${u.ad === S.kubaj.urun ? 'selected' : ''}>${esc(u.ad)}</option>`).join('');
  function kubajForm() {
    const t = S.kubaj, u = urunBul(t.urun);
    const adet = ad => sayiAlan('kubaj', 'adet', ad, 'adet', t.adet, { tam: true });
    const tur = `<div class="alan"><label for="kubaj-tur">Ağaç türü <small>İsterseniz</small></label>${turSec(t.grup, t.tur, 'kubaj')}</div>`;
    return `<section class="kart"><div class="alan" style="margin-top:0"><label for="kubaj-urun">Ürün</label><select class="sc" id="kubaj-urun" data-yol="kubaj" data-k="urun">${t.urun ? '' : '<option value="">Seçilmedi</option>'}<optgroup label="Metreküp (m³) ile ölçülenler">${urunSecenek(false)}</optgroup><optgroup label="Ster ile ölçülenler">${urunSecenek(true)}</optgroup></select></div>
      <div style="margin-top:14px">${grupSec(t.grup, 'kubaj-grup')}</div>
      ${u.ster ? `<div class="iki" style="margin-top:14px">${sayiAlan('kubaj', 'en', 'İstif uzunluğu', 'metre', t.en)}${sayiAlan('kubaj', 'yuk', 'İstif yüksekliği', 'metre', t.yuk)}</div>
      <div class="iki">${sayiAlan('kubaj', 'boy', 'Odun boyu', 'metre', t.boy)}${adet('İstif sayısı')}</div>
      <p class="soluk" style="margin-top:8px">Ster = uzunluk × yükseklik × odun boyu. Yükseklik payını ölçüye katmayın.</p>${tur}`
      : `<div style="margin-top:14px">${olcuAlanlari('kubaj', t)}</div>
      ${u.sinif.length ? `<div class="iki">${adet('Adet')}<div class="alan"><label for="kubaj-sinif">Sınıf</label><select class="sc" id="kubaj-sinif" data-yol="kubaj" data-k="sinif"><option value="">Seçilmedi</option>${u.sinif.map(x => `<option ${x === t.sinif ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>${tur}` : `<div class="iki">${adet('Adet')}${tur}</div>`}
      <button type="button" class="kutucuk" data-e="kutu" data-yol="kubaj" data-k="kovuk" aria-pressed="${t.kovuk}"><i>✓</i><span>Kovuk ya da çürük düşülecek</span></button>
      ${t.kovuk ? sayiAlan('kubaj', 'k1', 'Kovuk çapı', 'cm', t.k1) + `<button type="button" class="kutucuk" data-e="kutu" data-yol="kubaj" data-k="iki" aria-pressed="${t.iki}"><i>✓</i><span>Öbür başta da görünüyor</span></button>` + (t.iki ? sayiAlan('kubaj', 'k2', 'Öbür baştaki kovuk çapı', 'cm', t.k2) : '<p class="soluk" style="margin-top:8px">Yalnızca bir başta görünen kovuğun yarısı alınır.</p>') : ''}`}
      <div id="kub-sonuc" aria-live="polite"></div></section>`;
  }
  /** Ürün değişince o ürünün alanları gelir; boyu tek olan üründe boy kendiliğinden yazılır. */
  function urunSec(ad) {
    const t = S.kubaj, u = urunBul(ad);
    t.urun = u.ad; if (!u.sinif.includes(t.sinif)) t.sinif = '';
    if (u.boy && u.boy[0] === u.boy[1]) t.boy = boyYaz(u.boy[0]);
    formCiz('kubaj'); $('#kubaj-urun').focus({ preventScroll: true });
  }
  /** Ölçü, ürünün standardı dışındaysa uyarır; listeye eklemeye engel olmaz. */
  function standartUyari(u, cap, boy) {
    const dis = (n, s) => s && (n < s[0] - 1e-9 || n > s[1] + 1e-9), arasi = (s, b) => s[0] === s[1] ? boyYaz(s[0]) + b : s[1] >= 99 ? 'en az ' + H.yaz(s[0]) + b : H.yaz(s[0]) + ' – ' + H.yaz(s[1]) + b;
    const l = []; if (cap != null && dis(cap, u.cap)) l.push('orta çap ' + arasi(u.cap, ' cm')); if (dis(boy, u.boy)) l.push('boy ' + arasi(u.boy, ' metre'));
    return l.length ? not('dikkat', `${esc(u.ad)} standardında ${l.join(', ')} olmalı.`) : '';
  }
  const kubajDugme = () => `<div class="dgmler ikili"><button type="button" class="dgm dolu" data-e="listeye-kubaj">${ik(S.duzelt ? 'check' : 'plus')}${S.duzelt ? 'Değişikliği kaydet' : 'Listeye ekle'}</button>${S.duzelt ? '<button type="button" class="dgm" data-e="duzelt-vazgec">Vazgeç</button>' : `<button type="button" class="dgm" data-e="paylas-sonuc">${ik('share-2')}Sonucu paylaş</button>`}</div>`;
  /** Hesap sayfasının altında listenin toplamı ve son eklenenler durur; art arda girişte sayfa değiştirmek gerekmez. */
  function sonEklenenler() {
    const yer = $('#kub-son'); if (!yer) return;
    yer.innerHTML = S.liste.length ? toplamKart(S.liste, S.baslik.ad || 'Liste toplamı') + `<div class="dgmler ikili" style="margin:0 0 12px"><button type="button" class="dgm" data-e="paylas-liste">${ik('share-2')}Listeyi paylaş</button><button type="button" class="dgm" data-e="kub-sekme" data-v="liste">Bütün liste</button></div><p class="grup-b">Son eklenenler</p>` + S.liste.slice(-5).reverse().map(satirKart).join('') : '';
  }
  let sonKubaj = null;
  function kubajHesapla() {
    const yer = $('#kub-sonuc'); if (!yer) return;
    const t = S.kubaj, o = H.Okuyucu(t);
    sonKubaj = null;
    const u = urunBul(t.urun);
    if (u.ster) {
      const en = o.sayi('en', 'istif uzunluğu', { enAz: 0.1, enCok: 200 }), yuk = o.sayi('yuk', 'istif yüksekliği', { enAz: 0.1, enCok: 10 }), sb = o.sayi('boy', 'odun boyu', H.BOY), n = o.sayi('adet', 'istif sayısı', { tam: true, enCok: 100000 });
      if (!o.tamam()) { yer.innerHTML = !t.en && !t.yuk ? '' : eksikYazi({ durum: o.hata.length ? 'hata' : 'eksik', mesaj: o.hata.length ? o.hata : o.eksik }); return; }
      sonKubaj = { grup: t.grup, tur: t.tur, urun: u.ad, sinif: '', cap: 0, en, yuk, boy: sb, adet: n };
      const bir = Object.assign({}, sonKubaj, { adet: 1 });
      yer.innerHTML = `<div class="olcu"><div><b>${m3(miktar(bir))} ster</b><span>Bir istif</span></div>${n > 1 ? `<div><b>${m3(miktar(sonKubaj))} ster</b><span>${sayi(n)} istif toplamı</span></div>` : ''}</div>${standartUyari(u, null, sb)}${kubajDugme()}`;
      return;
    }
    const [c1, c2] = H.capOku(o, { enAz: 1, enCok: 250 });
    const boy = o.sayi('boy', 'boy', H.BOY), ad = o.sayi('adet', 'adet', { tam: true, enCok: 100000 });
    const k1 = t.kovuk ? o.sayi('k1', 'kovuk çapı', { enCok: 250 }) : null, k2 = t.kovuk && t.iki ? o.sayi('k2', 'öbür baştaki kovuk çapı', { enCok: 250 }) : null;
    if (!o.tamam()) { yer.innerHTML = !t.cap1 && !t.cap2 && !t.boy ? '' : eksikYazi({ durum: o.hata.length ? 'hata' : 'eksik', mesaj: o.hata.length ? o.hata : o.eksik }); return; }
    const cap = H.ortaCap(c1, c2); let kov = null;
    if (t.kovuk) { kov = H.kovukDus(cap, boy, k1, k2); if (kov.cap <= 0) { yer.innerHTML = not('hata', 'Kovuk, orta çaptan büyük olamaz.'); return; } }
    const yc = kov ? kov.cap : cap, dm = H.hacimDm3(yc, boy);
    sonKubaj = { grup: t.grup, tur: t.tur, urun: u.ad, sinif: t.sinif, cap: yc, boy, adet: ad };
    yer.innerHTML = `<div class="olcu"><div><b>${yc} / ${boyYaz(boy)}</b><span>Yazılacak çap / boy</span></div><div><b>${m3(dm)} m³</b><span>Bir adet</span></div></div>
      ${ad > 1 ? `<div class="olcu"><div><b>${m3(dm * ad)} m³</b><span>${sayi(ad)} adet toplamı</span></div></div>` : ''}
      ${kov ? not('bilgi', `${m3(kov.brut)} − ${m3(kov.kovuk)} = ${m3(kov.gercek)} m³ gerçek hacim; kübaj tablosunda ${yc} / ${boyYaz(boy)} yazılır.`) : ''}
      ${standartUyari(u, cap, boy)}${kubajDugme()}`;
  }
  const turAd = x => x.tur || GRUP[x.grup] || '';
  /** Miktar binde bir olarak tutulur: m³ ürünlerde desimetreküp, ster ürünlerde sterin binde biri. */
  const miktar = x => (steri(x) ? Math.round(x.en * x.yuk * x.boy * 1000) : H.hacimDm3(x.cap, x.boy)) * x.adet;
  const miktarYaz = x => m3(miktar(x)) + (steri(x) ? ' ster' : ' m³');
  const adetYaz = x => sayi(x.adet) + (steri(x) ? ' istif' : ' adet');
  const urunAd = x => x.urun ? x.urun + (x.sinif ? ' · ' + x.sinif : '') : 'Ürün seçilmedi';
  const olcuAd = x => steri(x) ? `${boyYaz(x.en)} × ${boyYaz(x.yuk)} × ${boyYaz(x.boy)}` : `${x.cap} / ${boyYaz(x.boy)}`;
  const listeCubuk = () => `<button type="button" class="satir" data-e="listeler"><span class="kutu-i">${ik('layers')}</span><span class="orta"><b>${esc(S.baslik.ad || 'Adsız liste')}</b><span>${esc([S.baslik.firma, S.baslik.aciklama].filter(Boolean).join(' · ') || 'Ad ve alıcı yazmak, yeni liste açmak için dokunun')}</span><span>${S.arsiv.length ? S.arsiv.length + ' kayıtlı liste daha var' : ''}</span></span>${ik('chevron-right')}</button>`;
  function kubajListe() {
    if (!S.liste.length) return `${listeCubuk()}<section class="kart" style="text-align:center"><h2 style="justify-content:center">Liste boş</h2><p class="soluk">Kübaj hesabında “Listeye ekle” düğmesine basınca ölçüler burada birikir.</p><div class="dgmler"><button type="button" class="dgm dolu" data-e="kub-sekme" data-v="hesap">${ik('calculator')}Hesaplamaya başla</button></div></section>`;
    const tekil = f => [...new Set(S.liste.map(f).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr'));
    const ops = (l, d, bos) => `<option value="">${bos}</option>` + l.map(x => `<option ${x === d ? 'selected' : ''}>${esc(x)}</option>`).join('');
    const urunler = tekil(urunAd), turler = tekil(turAd);
    if (S.suz.urun && !urunler.includes(S.suz.urun)) S.suz.urun = '';
    if (S.suz.tur && !turler.includes(S.suz.tur)) S.suz.tur = '';
    return `${listeCubuk()}<div id="liste-toplam"></div><div class="ara-satir"><div class="ara-kutu">${ik('search')}<input id="liste-ara" type="search" autocomplete="off" placeholder="Ürün, çap, boy ya da tür" aria-label="Listede ara" value="${esc(S.suz.q)}"></div>
      <div class="iki" style="margin-bottom:12px"><select class="sc" data-suz="urun" aria-label="Ürüne göre süz">${ops(urunler, S.suz.urun, 'Bütün ürünler')}</select><select class="sc" data-suz="tur" aria-label="Ağaç türüne göre süz">${ops(turler, S.suz.tur, 'Bütün türler')}</select></div></div>
      <div id="suzgecler" class="suzgecler"></div><div id="liste-satir"></div>
      <div class="dgmler"><button type="button" class="dgm dolu" data-e="paylas-liste">${ik('share-2')}Paylaş</button><button type="button" class="dgm" data-e="excel">${ik('download')}Excel'e aktar</button><button type="button" class="dgm" data-e="yazdir">${ik('printer')}Yazdır</button><button type="button" class="dgm tehlike" data-e="liste-temizle">${ik('trash-2')}Listeyi temizle</button></div>
      <p class="soluk yazma" style="margin:12px 4px">Liste yalnızca bu cihazda durur. Kaybolmaması için Menü'den yedek alın.</p>`;
  }
  function suzulen() {
    const q = sade(S.suz.q).split(/\s+/).filter(Boolean);
    return S.liste.filter(x => {
      if (S.suz.urun && urunAd(x) !== S.suz.urun) return false;
      if (S.suz.tur && turAd(x) !== S.suz.tur) return false;
      const m = sade([x.cap || '', boyYaz(x.boy), x.cap + '/' + boyYaz(x.boy), steri(x) ? olcuAd(x) + ' ster' : '', turAd(x), GRUP[x.grup], urunAd(x)].join(' '));
      return q.every(p => m.includes(p));
    });
  }
  const SUTUN = [['cap', 'Çap (cm)', x => x.cap || 0], ['boy', 'Boy (metre)', x => x.boy], ['adet', 'Adet', x => x.adet], ['urun', 'Ürün', urunAd], ['tur', 'Ağaç türü', turAd], ['hacim', 'Miktar', miktar]];
  /** Süzülmüş liste; sütun seçilmişse ona göre, seçilmemişse en son eklenen üstte. */
  function siralanan() {
    const l = suzulen().reverse(), c = SUTUN.find(x => x[0] === S.sira.k);
    return c ? l.sort((a, b) => { const p = c[2](a), q = c[2](b); return S.sira.yon * (typeof p === 'number' ? p - q : String(p).localeCompare(String(q), 'tr')); }) : l;
  }
  /** Metreküp ile ster hiçbir yerde birbirine eklenmez. */
  const ozet = l => {
    const g = {}, o = { adet: 0, dm: 0, istif: 0, ster: 0 };
    l.forEach(x => { const a = urunAd(x), d = miktar(x), st = steri(x); g[a] = g[a] || { ad: a, urun: x.urun, sinif: x.sinif, st, adet: 0, mik: 0 }; g[a].adet += x.adet; g[a].mik += d; if (st) { o.istif += x.adet; o.ster += d; } else { o.adet += x.adet; o.dm += d; } });
    const sira = a => { const i = URUN.findIndex(u => u.ad === a.urun); return (i < 0 ? 99 : i) * 10 + (S3.indexOf(a.sinif) + 1 || 9); };
    o.g = Object.values(g).sort((a, b) => sira(a) - sira(b));
    return o;
  };
  const grupYaz = g => `${g.ad}: ${sayi(g.adet)} ${g.st ? 'istif' : 'adet'}, ${m3(g.mik)} ${g.st ? 'ster' : 'm³'}`;
  const toplamYaz = o => [[o.adet, o.dm, 'adet', 'm³'], [o.istif, o.ster, 'istif', 'ster']].filter(t => t[0]).map(t => [sayi(t[0]) + ' ' + t[2], m3(t[1]) + ' ' + t[3]]);
  const islem = (x, yazi) => `<button type="button" class="dgm kucuk" data-e="liste-duzelt" data-v="${esc(x.id)}" title="Düzelt" aria-label="${yazi} satırını düzelt">${ik('pencil')}</button><button type="button" class="dgm kucuk tehlike" data-e="liste-sil" data-v="${esc(x.id)}" title="Sil" aria-label="${yazi} satırını sil">${ik('trash-2')}</button>`;
  const satirKart = x => {
    const s = S3.indexOf(x.sinif) + 1;
    return `<div class="satir">${s ? rozet(s) : `<span class="kutu-i">${ik('cylinder')}</span>`}<span class="orta"><b>${olcuAd(x)} · ${adetYaz(x)}</b><span>${esc(urunAd(x))}</span><span>${esc(turAd(x))} · ${miktarYaz(x)}</span></span>${islem(x, olcuAd(x))}</div>`;
  };
  function toplamKart(l, ad) {
    const o = ozet(l), mk = l.filter(x => !steri(x)), ort = o.adet ? H.yaz(mk.reduce((a, x) => a + x.cap * x.adet, 0) / o.adet, 1) : '';
    return `<section class="toplam" aria-live="polite"><h2>${esc(ad)}</h2>${toplamYaz(o).map(([a, b]) => `<div class="b"><b>${a}</b><b>${b}</b></div>`).join('') || '<div class="b"><b>0 adet</b></div>'}${ort ? `<p class="soluk">Ortalama çap ${ort} cm</p>` : ''}${o.g.length ? `<ul>${o.g.map(g => `<li>${esc(grupYaz(g))}</li>`).join('')}</ul>` : ''}</section>`;
  }
  function listeCiz() {
    const yer = $('#liste-satir'); if (!yer) return;
    const l = siralanan(), suzuk = S.suz.q || S.suz.urun || S.suz.tur;
    $('#liste-toplam').innerHTML = toplamKart(l, suzuk ? 'Seçilenlerin toplamı' : S.baslik.ad || 'Genel toplam');
    $('#suzgecler').innerHTML = [['q', 'Arama', S.suz.q], ['urun', 'Ürün', S.suz.urun], ['tur', 'Tür', S.suz.tur]].filter(x => x[2]).map(([k, a, v]) => `<button type="button" class="pul" data-e="suz-kaldir" data-v="${k}" aria-label="${a} süzgecini kaldır">${a}: ${esc(v)}<i aria-hidden="true">✕</i></button>`).join('');
    yer.innerHTML = l.length ? `<div class="lt"><table><thead><tr><th scope="col"><span>Sıra</span></th>${SUTUN.map(([k, a]) => `<th scope="col" aria-sort="${S.sira.k === k ? (S.sira.yon > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-e="sirala" data-v="${k}">${a}${S.sira.k === k ? ik(S.sira.yon > 0 ? 'arrow-up' : 'arrow-down') : ''}</button></th>`).join('')}<th scope="col" class="islem"><span>İşlem</span></th></tr></thead><tbody>${l.map((x, i) => `<tr><td>${i + 1}</td><td>${steri(x) ? `İstif ${boyYaz(x.en)} × ${boyYaz(x.yuk)} metre` : x.cap}</td><td>${boyYaz(x.boy)}</td><td>${steri(x) ? adetYaz(x) : sayi(x.adet)}</td><td>${esc(urunAd(x))}</td><td>${esc(turAd(x))}</td><td>${miktarYaz(x)}</td><td class="islem">${islem(x, olcuAd(x))}</td></tr>`).join('')}</tbody></table></div>
      <div class="kartlar">${l.map(satirKart).join('')}</div>` : `<section class="kart" style="text-align:center"><p class="soluk">Aramaya uyan kayıt yok.</p><div class="dgmler"><button type="button" class="dgm" data-e="suz-temizle">Aramaları temizle</button></div></section>`;
  }
  function listeyeEkle(x) {
    if (S.duzelt) {
      const e = S.liste.find(y => y.id === S.duzelt); S.duzelt = null;
      if (e) { Object.assign(e, x); sakla('liste'); S.kubSekme = 'liste'; ciz(); bildir('Kayıt düzeltildi.'); return; }
    }
    S.liste = listeOku().length >= S.liste.length ? listeOku() : S.liste;   // başka sekmede eklenenler kaybolmasın
    S.liste.push(Object.assign({ id: kimlik(), z: Date.now() }, x));
    sakla('liste'); bildir(`${x.urun || 'Kayıt'} ${olcuAd(x)} listeye eklendi. Toplam ${S.liste.length} kayıt.`, 'Geri al', () => { S.liste.pop(); sakla('liste'); ciz(true); });
    const t = S.kubaj, ilk = steri(x) ? 'en' : 'cap1';   // ürün, tür ve boy kalır; sıradaki ölçü hemen yazılır
    (steri(x) ? ['en', 'yuk'] : ['cap1', 'cap2', 'k1', 'k2']).forEach(k => { t[k] = ''; }); t.adet = '1'; t.kovuk = t.iki = false;
    formCiz('kubaj'); sonEklenenler(); const g = $('#kubaj-' + ilk); if (g) g.focus();
  }
  const TBOY = [1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 7, 8];
  let tabloHtml = '';
  function kubajTablo() {
    if (!tabloHtml) {
      let s = ''; for (let c = 8; c <= 100; c++) s += `<tr><th scope="row">${c}</th>${TBOY.map(b => `<td>${sayi(H.hacimDm3(c, b))}</td>`).join('')}</tr>`;
      tabloHtml = `<section class="kart"><h2>Kübaj tablosu</h2><p class="soluk" style="margin-bottom:10px">Üstte boy (metre), solda kabuksuz orta çap (cm). Sonuç desimetreküptür; 1.000 desimetreküp 1 m³ eder.</p><div class="kubt" tabindex="0" role="region" aria-label="Kübaj tablosu"><table><thead><tr><th scope="col">Çap</th>${TBOY.map(b => `<th scope="col">${boyYaz(b)}</th>`).join('')}</tr></thead><tbody>${s}</tbody></table></div>${sayfaAlti('excel-tablo')}</section>`;
    }
    return tabloHtml;
  }
  const tarih = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear(); };
  const listeBasligi = () => S.baslik.ad || 'KÜBAJ LİSTESİ';
  function listeMetni(l) {
    const o = ozet(l), b = S.baslik;
    return [listeBasligi() + ' · ' + tarih()].concat(b.firma ? 'Alıcı / firma: ' + b.firma : [], b.aciklama ? 'Not: ' + b.aciklama : [], '', l.map((x, i) => `${i + 1}) ${urunAd(x)} · ${olcuAd(x)} · ${adetYaz(x)} · ${turAd(x)} · ${miktarYaz(x)}`), '', o.g.map(grupYaz), toplamYaz(o).map(t => 'GENEL TOPLAM: ' + t.join(', '))).join('\n');
  }
  const saat = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return p(d.getHours()) + ':' + p(d.getMinutes()); };
  const dosyaAdi = ek => 'OdunKusurlari_' + (ek ? ek + '_' : '') + tarih().replace(/\./g, '-') + '_' + saat().replace(':', '-');
  function indir(blob, ad) {
    const a = document.createElement('a'), u = URL.createObjectURL(blob);
    a.href = u; a.download = ad; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  }
  function excelVer(sayfalar) { indir(window.Excel.olustur(sayfalar), dosyaAdi() + '.xlsx'); bildir('Excel dosyası indirildi.'); }
  const met = (ad, tip, topla) => ({ ad, tip: tip || 'metin', topla });
  const yalin = s => String(s).replace(/<[^>]+>/g, '');
  /** m³ ve ster ürünler ayrı sayfadadır; son sayfa ürün ürün toplamdır. */
  function listeSayfalari(l) {
    const sayfa = [], ek = [S.baslik.firma, S.baslik.aciklama].filter(Boolean).map(x => ' · ' + x).join('');
    const mk = l.filter(x => !steri(x)), st = l.filter(steri), ortak = x => [x.urun || 'Seçilmedi', x.sinif || '–', GRUP[x.grup], x.tur || '–'];
    if (mk.length) sayfa.push({ ad: 'Metreküp ürünler', baslik: listeBasligi() + ek + ' · ' + tarih(), sutun: [met('Sıra', 'tam'), met('Ürün'), met('Sınıf'), met('Ağaç grubu'), met('Ağaç türü'), met('Çap (cm)', 'tam'), met('Boy (metre)', 'boy'), met('Adet', 'tam', true), met('Hacim (m³)', 'm3', true)],
      satir: mk.map((x, i) => [i + 1].concat(ortak(x), x.cap, x.boy, x.adet, miktar(x) / 1000)) });
    if (st.length) sayfa.push({ ad: 'Ster ürünler', baslik: listeBasligi() + ek + ' · ' + tarih(), sutun: [met('Sıra', 'tam'), met('Ürün'), met('Ağaç grubu'), met('Ağaç türü'), met('İstif uzunluğu (metre)', 'boy'), met('İstif yüksekliği (metre)', 'boy'), met('Odun boyu (metre)', 'boy'), met('İstif sayısı', 'tam', true), met('Miktar (ster)', 'm3', true)],
      satir: st.map((x, i) => [i + 1, x.urun, GRUP[x.grup], x.tur || '–', x.en, x.yuk, x.boy, x.adet, miktar(x) / 1000]) });
    sayfa.push({ ad: 'Ürün toplamları', baslik: 'ÜRÜN TOPLAMLARI · ' + listeBasligi() + ek + ' · ' + tarih(), sutun: [met('Ürün'), met('Sınıf'), met('Adet', 'tam', true), met('Hacim (m³)', 'm3', true), met('İstif sayısı', 'tam', true), met('Miktar (ster)', 'm3', true)],
      satir: ozet(l).g.map(g => [g.urun || 'Seçilmedi', g.sinif || '–'].concat(g.st ? ['–', '–', g.adet, g.mik / 1000] : [g.adet, g.mik / 1000, '–', '–'])) });
    return sayfa;
  }
  /** Telefonun paylaşma ekranını Excel dosyasıyla açar. Android'deki Chrome sitelerin Excel dosyası
      paylaşmasına izin vermez; orada dosya indirilir ve nasıl gönderileceği yazılır. */
  async function excelPaylas(l) {
    const blob = window.Excel.olustur(listeSayfalari(l)), ad = dosyaAdi() + '.xlsx', f = new File([blob], ad, { type: blob.type });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f], title: ad }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    indir(blob, ad);
    const p = perde('Excel dosyası indirildi', `<div class="m-ust"><h2>Excel dosyası indirildi</h2><button type="button" data-x="0" aria-label="Kapat">${ik('x')}</button></div>
      <p style="overflow-wrap:anywhere"><b>${esc(ad)}</b></p><p style="margin-top:8px">Bu tarayıcı Excel dosyasını doğrudan göndermeye izin vermiyor. Göndermek için WhatsApp ya da e-postada dosya ekleyin ve “İndirilenler” klasöründen bu dosyayı seçin.</p>
      <div class="dgmler"><button type="button" class="dgm dolu" data-x="0">Tamam</button><button type="button" class="dgm" data-m="yazi">${ik('share-2')}Yazı olarak paylaş</button></div>`, b => { if (b.dataset.m === 'yazi') { p.kapat(); paylas(listeMetni(l)); } });
  }
  /** Listeyi ya da tek bir hesabın sonucunu paylaşma penceresi */
  function paylasAc(l) {
    if (!l.length) { bildir('Paylaşılacak kayıt yok.'); return; }
    const o = toplamYaz(ozet(l)).map(t => t.join(' · ')).join('<br>'), b = (e, ikon, ad, alt) => `<button type="button" class="m-dugme" data-m="${e}"><span class="kutu-i">${ik(ikon)}</span><span>${ad}<small>${alt}</small></span></button>`;
    const p = perde('Paylaş', `<div class="m-ust"><h2>Paylaş</h2><button type="button" data-x="0" aria-label="Kapat">${ik('x')}</button></div><p style="margin-bottom:12px">${o}</p>
      <div class="m-izgara">${b('excel', 'download', 'Excel dosyası', 'Kenarlıklı, süzgeçli ve toplamlı liste')}${b('yazi', 'share-2', 'Yazı', 'WhatsApp ya da mesajda doğrudan okunur')}</div>`, d => { p.kapat(); if (d.dataset.m === 'excel') excelPaylas(l); else paylas(listeMetni(l)); });
  }
  /* ------------------------------ KAYITLI LİSTELER ------------------------------
     Açık liste S.liste, adı ve alıcısı S.baslik içindedir. Öbür listeler S.arsiv içinde bekler. */
  const bosBaslik = () => ({ ad: '', firma: '', aciklama: '' });
  const baslikSakla = () => { sakla('baslik'); sakla('arsiv'); sakla('liste'); };
  function arsiveKoy() { if (S.liste.length) S.arsiv.unshift(Object.assign({ id: kimlik(), z: Date.now(), kayit: S.liste }, S.baslik, { ad: S.baslik.ad || 'Liste ' + tarih() + ' ' + saat() })); }
  function listeDegis(kayit, baslik) { S.duzelt = null; S.suz = { q: '', urun: '', tur: '' }; S.liste = kayit; S.baslik = baslik; baslikSakla(); ciz(); }
  function listelerAc() {
    const alan = (k, ad) => `<div class="alan"><label for="lb-${k}">${ad}</label><div class="gir"><input id="lb-${k}" type="text" maxlength="60" autocomplete="off" value="${esc(S.baslik[k])}"></div></div>`;
    const satir = a => `<div class="satir"><span class="kutu-i">${ik('cylinder')}</span><span class="orta"><b>${esc(a.ad)}</b><span>${a.firma ? esc(a.firma) + ' · ' : ''}${a.kayit.length} kayıt</span><span>${toplamYaz(ozet(a.kayit)).map(t => t[1]).join(' · ')}</span></span><button type="button" class="dgm kucuk" data-m="ac" data-v="${esc(a.id)}">Aç</button><button type="button" class="dgm kucuk tehlike" data-m="sil" data-v="${esc(a.id)}" aria-label="${esc(a.ad)} listesini sil" title="Sil">${ik('trash-2')}</button></div>`;
    const p = perde('Listeler', `<div class="m-ust"><h2>Listeler</h2><button type="button" data-x="0" aria-label="Kapat">${ik('x')}</button></div>
      <h3>Açık liste (${S.liste.length} kayıt)</h3>${alan('ad', 'Liste adı')}${alan('firma', 'Alıcı ya da firma')}${alan('aciklama', 'Not')}
      <div class="dgmler"><button type="button" class="dgm dolu" data-m="kaydet">${ik('check')}Kaydet</button><button type="button" class="dgm" data-m="yeni">${ik('plus')}Yeni liste aç</button></div>
      <h3>Kayıtlı listeler</h3>${S.arsiv.map(satir).join('') || '<p class="soluk">Yeni liste açtığınızda şimdiki liste burada saklanır.</p>'}`, d => {
      const v = S.arsiv.find(x => x.id === d.dataset.v);
      ['ad', 'firma', 'aciklama'].forEach(k => { S.baslik[k] = $('#lb-' + k).value.trim(); });
      baslikSakla(); p.kapat();
      if (d.dataset.m === 'kaydet') { ciz(true); bildir('Liste bilgisi kaydedildi.'); }
      if (d.dataset.m === 'yeni') { arsiveKoy(); S.kubSekme = 'hesap'; listeDegis([], bosBaslik()); bildir('Yeni liste açıldı. Önceki liste “Listeler” içinde duruyor.'); }
      if (d.dataset.m === 'ac' && v) { S.arsiv = S.arsiv.filter(x => x !== v); arsiveKoy(); S.kubSekme = 'liste'; listeDegis(v.kayit, { ad: v.ad, firma: v.firma, aciklama: v.aciklama }); bildir(v.ad + ' açıldı.'); }
      if (d.dataset.m === 'sil' && v) sor('Liste silinsin mi?', `Emin misiniz? “${v.ad}” listesindeki ${v.kayit.length} kayıt silinecek ve geri getirilemeyecek.`, 'Evet, listeyi sil', () => { S.arsiv = S.arsiv.filter(x => x !== v); baslikSakla(); listelerAc(); });
    });
  }
  const EXCEL = {
    liste: () => { const l = siralanan(); if (l.length) excelVer(listeSayfalari(l)); else bildir('Excel\'e aktarılacak kayıt yok.'); },
    tablo: () => { const satir = []; for (let c = 8; c <= 100; c++) satir.push([c].concat(TBOY.map(b => H.hacimDm3(c, b)))); excelVer([{ ad: 'Kübaj tablosu', baslik: 'KÜBAJ TABLOSU · desimetreküp (1.000 desimetreküp = 1 m³)', sutun: [met('Çap (cm)', 'tam')].concat(TBOY.map(b => met(boyYaz(b) + ' metre', 'tam'))), satir }]); },
    kusur: () => excelVer(['ibreli', 'yaprakli'].map(g => ({ ad: GRUP[g], baslik: 'TOMRUK SINIF SINIRLARI · ' + GRUP[g].toLocaleUpperCase('tr'), sutun: [met('Kusur'), met('Ölçülen'), met('I. sınıf'), met('II. sınıf'), met('III. sınıf'), met('Açıklama')],
      satir: kusurlarG(g).filter(k => k.tablo[g]).flatMap(k => k.tablo[g].map(b => [kusurAd(k, g), b.b].concat(b.tek ? [b.tek, b.tek, b.tek] : b.s, [b.n || '']))) }))),
    standart: () => excelVer([{ ad: 'Ölçüler', baslik: 'ÜRÜN STANDARTLARI · ÖLÇÜLER', sutun: [met('Ürün'), met('Birim'), met('Özellik'), met('Değer')], satir: V.URUNLER.flatMap(u => u.bilgi.map(([a, b]) => [u.ad, u.birim, a, b])) },
      { ad: 'Gruplar ve kusurlar', baslik: 'ÜRÜN STANDARTLARI · GRUPLAR VE GÖRÜNÜŞ ÖZELLİKLERİ', sutun: [met('Ürün'), met('Tablo'), met('Konu'), met('Değer / I. sınıf'), met('II. sınıf')], satir: V.URUNLER.flatMap(u => (u.ek || []).flatMap(e => e.tablo.satir.map(r => [u.ad, e.b, r[0], yalin(r[1]), yalin(r[2] || '')]))) }])
  };
  /* ------------------------------ YEDEK ------------------------------ */
  function yedekAl() {
    indir(new Blob([JSON.stringify({ uygulama: 'odun-kusurlari', surum: self.SURUM.no, tarih: tarih() + ' ' + saat(), liste: S.liste, baslik: S.baslik, arsiv: S.arsiv }, null, 1)], { type: 'application/json' }), dosyaAdi('Yedek') + '.json');
    depo.koy('yedek', tarih() + ' ' + saat()); bildir('Yedek dosyası indirildi: ' + S.liste.length + ' kayıt' + (S.arsiv.length ? ', ' + S.arsiv.length + ' kayıtlı liste' : '') + '.');
  }
  /** Yedekteki her satır yeniden denetlenir; bozuk ya da yabancı veri listeye alınmaz. */
  function yedekOku(metin) {
    const y = JSON.parse(metin); if (!y || y.uygulama !== 'odun-kusurlari' || !Array.isArray(y.liste)) throw new Error('yabancı dosya');
    const arasi = (n, a, b) => typeof n === 'number' && n >= a && n <= b, kisa = m => String(m == null ? '' : m).slice(0, 40);
    
    const temiz = l => (Array.isArray(l) ? l : []).filter(x => x && GRUP[x.grup]).map(kayitCevir).filter(x => arasi(x.boy, 0.5, 40) && arasi(x.adet, 1, 100000) && Number.isInteger(x.adet) && (steri(x) ? arasi(x.en, 0.1, 200) && arasi(x.yuk, 0.1, 10) : arasi(x.cap, 1, 250)))
      .map(x => Object.assign({ id: kimlik(), z: Number(x.z) || Date.now(), grup: x.grup, tur: kisa(x.tur), urun: x.urun, sinif: x.sinif, boy: x.boy, adet: x.adet }, steri(x) ? { cap: 0, en: x.en, yuk: x.yuk } : { cap: x.cap }));
    return { tarih: kisa(y.tarih), liste: temiz(y.liste), baslik: basliklar(y.baslik), arsiv: (Array.isArray(y.arsiv) ? y.arsiv : []).filter(Boolean).map(a => Object.assign({ id: kimlik(), z: Number(a.z) || Date.now(), kayit: temiz(a.kayit) }, basliklar(a))).filter(a => a.kayit.length) };
  }
  function yedekSec() {
    const g = document.createElement('input'); g.type = 'file'; g.accept = '.json,application/json';
    g.onchange = async () => {
      const f = g.files[0]; if (!f) return;
      let y; try { y = yedekOku(await f.text()); } catch (e) { bildir('Bu dosya bu uygulamanın yedeği değil ya da bozuk.', 'Tekrar Dene', yedekSec); return; }
      sor('Yedek geri yüklensin mi?', `Emin misiniz? ${y.tarih} tarihli yedekteki ${y.liste.length} kayıt${y.arsiv.length ? ' ve ' + y.arsiv.length + ' kayıtlı liste' : ''} gelecek; şu anki ${S.liste.length} kayıt${S.arsiv.length ? ' ve ' + S.arsiv.length + ' kayıtlı liste' : ''} silinecek.`, 'Evet, geri yükle', () => {
        const eski = [S.liste, S.baslik, S.arsiv]; S.liste = y.liste; S.baslik = y.baslik; S.arsiv = y.arsiv; S.duzelt = null; baslikSakla(); S.kubSekme = 'liste'; git('kubaj'); ciz();
        setTimeout(() => bildir('Yedek geri yüklendi.', 'Geri al', () => { [S.liste, S.baslik, S.arsiv] = eski; baslikSakla(); ciz(); }), 50);
      });
    };
    g.click();
  }
  /* ------------------------------ MENÜ VE GÖRÜNÜM ------------------------------ */
  const genisEkran = matchMedia('(min-width:1000px)');
  function gorunumUygula() {
    const koyu = depo.al('gorunum', '') === 'koyu';
    if (koyu) document.documentElement.dataset.gorunum = 'koyu'; else delete document.documentElement.dataset.gorunum;
    document.documentElement.classList.toggle('menu-ust', genisEkran.matches || depo.al('menu', '') === 'ust');
    $('meta[name=theme-color]').content = koyu ? '#0F2A1F' : '#1B4332';
  }
  genisEkran.addEventListener('change', gorunumUygula);
  function menuIc() {
    const koyu = depo.al('gorunum', '') === 'koyu', ust = depo.al('menu', '') === 'ust', son = depo.al('yedek', '');
    const b = (e, ikon, ad, alt) => `<button type="button" class="m-dugme" data-m="${e}"><span class="kutu-i">${ik(ikon)}</span><span>${ad}<small>${esc(alt)}</small></span></button>`;
    return `<div class="m-ust"><h2>Menü</h2><button type="button" data-x="0" aria-label="Kapat">${ik('x')}</button></div>
      <div class="m-izgara">${b('yedek', 'save', 'Yedek al', son ? 'Son yedek: ' + son : 'Kübaj listesini dosyaya kaydeder')}${b('geri-yukle', 'upload', 'Yedekten geri yükle', 'Kaydettiğiniz dosyayı seçersiniz')}${b('yazdir', 'printer', 'Yazdır', 'Açık sayfayı yazdırır ya da PDF yapar')}</div>
      <h3>Görünüm ve Düzen</h3><div class="m-izgara">${b('gorunum', koyu ? 'sun' : 'moon', koyu ? 'Açık görünüme geç' : 'Koyu görünüme geç', koyu ? 'Güneş altında daha okunaklı' : 'Akşam ve karanlıkta göz yormaz')}${genisEkran.matches ? '' : b('menu-yeri', 'panel', ust ? 'Sayfa düğmelerini alta al' : 'Sayfa düğmelerini üste al', ust ? 'Tek elle kullanım için' : 'Ana Sayfa, Sınıf Bul, Kusurlar, Kübaj, Standartlar')}${koyu || ust ? b('varsayilan', 'undo', 'Varsayılana Dön', 'İlk görünümü geri getirir') : ''}</div>
      <p class="surum">v${self.SURUM.no} · ${esc(self.SURUM.tarih)}</p>`;
  }
  function menuAc() {
    const ac = kap => { kap.innerHTML = menuIc(); };
    const p = perde('Menü', menuIc(), b => {
      const e = b.dataset.m; if (!e) return;
      if (e === 'gorunum') depo.koy('gorunum', depo.al('gorunum', '') === 'koyu' ? '' : 'koyu');
      if (e === 'menu-yeri') depo.koy('menu', depo.al('menu', '') === 'ust' ? '' : 'ust');
      if (e === 'varsayilan') { depo.koy('gorunum', ''); depo.koy('menu', ''); }
      if (['gorunum', 'menu-yeri', 'varsayilan'].includes(e)) { gorunumUygula(); ac(p.kutu); (p.kutu.querySelector(`[data-m="${e}"]`) || p.kutu.querySelector('button')).focus(); return; }
      p.kapat();
      if (e === 'yedek') yedekAl(); if (e === 'geri-yukle') yedekSec(); if (e === 'yazdir') yazdir();
    });
  }
  /** Kapalı başlıklar kâğıda çıkmaz; hiçbiri açık değilse sayfadaki başlıkların tümü açılıp yazdırılır. */
  function yazdir() {
    const l = [...document.querySelectorAll('#sayfa details')], kapali = l.some(d => d.open) ? [] : l;
    kapali.forEach(d => { d.open = true; });
    const f = [...document.querySelectorAll('#sayfa img')]; f.forEach(i => { i.loading = 'eager'; });
    Promise.race([Promise.all(f.map(i => i.decode ? i.decode().catch(() => 0) : 0)), new Promise(r => setTimeout(r, 2500))]).then(() => { window.print(); kapali.forEach(d => { d.open = false; }); });
  }
  async function paylas(metin) {
    if (navigator.share) { try { await navigator.share({ text: metin }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(metin); bildir('Metin kopyalandı. İstediğiniz yere yapıştırın.'); }
    catch (e) {
      const t = document.createElement('textarea'); t.value = metin; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (h) { /* yoksay */ } t.remove();
      bildir(ok ? 'Metin kopyalandı. İstediğiniz yere yapıştırın.' : 'Bu tarayıcıda paylaşma ve kopyalama kapalı.');
    }
  }

  /* ------------------------------ KESİM ÖLÇÜLERİ ------------------------------ */
  function kesimCiz() {
    const yer = $('#kesim-olcu'); if (!yer) return;
    const n = H.sayiOku(S.kesimCap), tam = n >= 5 && n <= 250, c = x => tam ? H.yaz(x, 1).replace(',0', '') + ' cm' : '';
    if (n !== null && !tam) { yer.innerHTML = not('hata', 'Çapı cm olarak yazın (5 – 250).'); return; }
    yer.innerHTML = `<svg class="cizim" viewBox="0 0 360 290" role="img" aria-label="Devirme oyuğu, devirme kesişi ve kopma şeridi çizimi">
      <path d="M100 10V214Q98 240 70 256H290Q262 240 260 214V160L220 160 260 120V10Z" fill="#E4C79A" stroke="#5C3A21" stroke-width="3"/>
      <path d="M20 256H340" stroke="#5C3A21" stroke-width="3"/>
      <path d="M100 144H204" stroke="#14211A" stroke-width="5"/>
      <path d="M204 60V252M220 60V252" stroke="#0060A0" stroke-width="1.5" stroke-dasharray="4 3"/>
      <path d="M282 62h44m-12-9 12 9-12 9" fill="none" stroke="#14211A" stroke-width="3.5"/><text x="310" y="46" text-anchor="middle" font-size="12" font-weight="700">Devirme yönü</text>
      <path d="M264 120v40" stroke="#B84A00" stroke-width="2.5"/><path d="M220 170h40" stroke="#B84A00" stroke-width="2.5"/><path d="M92 144v16" stroke="#B84A00" stroke-width="2.5"/>
      <g font-weight="700" font-size="14"><circle cx="240" cy="186" r="11" fill="#fff" stroke="#14211A"/><text x="240" y="191" text-anchor="middle">1</text><circle cx="282" cy="140" r="11" fill="#fff" stroke="#14211A"/><text x="282" y="145" text-anchor="middle">2</text><circle cx="76" cy="152" r="11" fill="#fff" stroke="#14211A"/><text x="76" y="157" text-anchor="middle">3</text><circle cx="212" cy="44" r="11" fill="#fff" stroke="#14211A"/><text x="212" y="49" text-anchor="middle">4</text></g>
      <text x="180" y="280" text-anchor="middle" font-size="12">Oyuk açısı 45 derece</text></svg>
      <div class="ds">${[['1', 'Oyuk tabanı', 'Çapın dörtte biri', tam ? c(n / 4) : ''], ['2', 'Oyuk yüksekliği', 'Oyuk tabanı kadar', tam ? c(n / 4) : ''], ['3', 'Devirme kesişinin yüksekliği', 'Oyuk tabanından yukarıda, tabana paralel', '3 – 5 cm'], ['4', 'Kopma şeridi', 'Çapın onda biri kesilmeden bırakılır (TS 1214: 3 – 5 cm)', tam ? c(n / 10) : '']].map(r => `<div><span class="sira">${r[0]}</span><p>${r[1]}<small>${r[2]}</small></p><strong>${r[3]}</strong></div>`).join('')}</div>`;
  }

  /* ------------------------------ ARAMA ------------------------------ */
  const sade = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').toLocaleLowerCase('tr').replace(/[âîû]/g, c => ({ 'â': 'a', 'î': 'i', 'û': 'u' }[c])).replace(/[çğıöşü]/g, c => ({ 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u' }[c]));
  let dizin = null;
  function dizinKur() {
    const d = [], ekle = (ad, alt, git, ikon, metin, anahtar, islem) => d.push({ ad, alt, git, ikon, a: sade(ad + ' ' + (anahtar || '')), m: sade(metin), islem });
    ekle('Tomruğun Sınıfını Bul', 'Hesap', 'sinif', 'badge-check', 'sınıflandırma', 'sınıf kalite birinci ikinci üçüncü');
    ekle('Kübaj', 'Hesap', 'kubaj', 'cylinder', 'desimetreküp metreküp', 'hacim m3 küp hesap tablo liste ster istif ürün');
    V.KUSURLAR.forEach(k => ekle(k.ad, 'Kusur', 'kusurlar/' + k.id, k.ikon, [k.tanim, k.olcum].flat().join(' '), k.ara + ' ' + (k.adYap || '')));
    V.URUNLER.forEach(u => ekle(u.ad, 'Ürün standardı', 'standart/' + u.id, 'ruler', u.bilgi.flat().join(' ') + (u.not || '')));
    V.AGACLAR.forEach(a => ekle(a.ad, 'Ağaç türü · ' + GRUP[a.g], 'agac/' + a.id, a.g === 'ibreli' ? 'tree-pine' : 'tree-deciduous', a.dikili + a.tomruk));
    ekle('Kabuk payı', 'Ürün standartları', 'standart/kabuk', 'layers', V.KABUK.join(' '));
    V.OLCME.forEach((o, i) => ekle(o.b, 'Ölçme ve işaretleme', 'olcme/' + i, 'stamp', o.m.join(' ')));
    V.TERIMLER.forEach(t => ekle(t[0], 'Terim: ' + t[1], 'olcme/terim', 'book-open', t[1]));
    ekle('Kesim ve İş Güvenliği', 'Devirme ölçüleri, yön seçimi, önlemler', 'kesim', 'axe', JSON.stringify(V.KESIM), 'devirme oyuğu kama kopma şeridi güvenlik kesim tekniği');
    return d;
  }
  function araCiz() {
    const yer = $('#ara-sonuc'); if (!yer) return;
    dizin = dizin || dizinKur();
    const q = sade(S.q).trim().split(/\s+/).filter(Boolean);
    if (!q.length) { yer.innerHTML = `<p class="soluk" style="padding:8px 4px">Kusur, ürün, ağaç türü ya da terim yazın.</p>`; return; }
    const b = dizin.map(x => ({ x, p: q.every(p => x.a.includes(p)) ? (x.a.startsWith(q[0]) ? 3 : 2) : q.every(p => (x.a + ' ' + x.m).includes(p)) ? 1 : 0 })).filter(y => y.p).sort((a, c) => c.p - a.p).slice(0, 30);
    yer.innerHTML = b.length ? b.map(({ x }) => `<button type="button" class="satir" data-git="${x.git}"><span class="kutu-i">${ik(x.ikon)}</span><span class="orta"><b>${esc(x.ad)}</b><span>${esc(x.alt)}</span></span>${ik('chevron-right')}</button>`).join('') : `<p style="padding:8px 4px">“${esc(S.q)}” için sonuç bulunamadı. Daha kısa yazmayı deneyin.</p><button type="button" class="dgm kucuk" data-e="ara-temizle">Aramayı temizle</button>`;
  }

  /* ------------------------------ BİLDİRİM, SORU, FOTOĞRAF ------------------------------ */
  let bZaman = 0;
  function bildir(metin, dugme, is) {
    const b = $('#bildir'); b.innerHTML = `<div role="status"><span>${esc(metin)}</span>${dugme ? `<button type="button">${esc(dugme)}</button>` : ''}</div>`;
    if (dugme) b.querySelector('button').onclick = () => { b.innerHTML = ''; is(); };
    clearTimeout(bZaman); bZaman = setTimeout(() => { b.innerHTML = ''; }, dugme ? 6000 : 3500);
  }
  /** Ortak pencere: telefonda alttan, bilgisayarda ortada açılır. ESC, X ve dışına dokunma kapatır. */
  let perdeKapat = null;
  function perde(baslik, ic, tikla) {
    if (perdeKapat) perdeKapat();
    $('#bildir').innerHTML = '';
    const e = document.createElement('div'), onceki = document.activeElement, arka = ['#ust', '#sayfa', '#alt', '#serit'].map($);
    e.className = 'perde'; e.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${esc(baslik)}">${ic}</div>`;
    const tus = ev => { if (ev.key === 'Escape') kapat(); };
    const kapat = () => { document.removeEventListener('keydown', tus); arka.forEach(a => { a.inert = false; }); document.body.style.overflow = ''; e.remove(); perdeKapat = null; if (onceki && onceki.isConnected) onceki.focus({ preventScroll: true }); };
    e.onclick = ev => { const b = ev.target.closest('button'); if (ev.target === e || (b && b.dataset.x === '0')) kapat(); else if (b) tikla(b); };
    document.addEventListener('keydown', tus); arka.forEach(a => { a.inert = true; }); document.body.style.overflow = 'hidden'; document.body.appendChild(e); e.querySelector('button').focus();
    perdeKapat = kapat;
    return { kapat, kutu: e.firstElementChild };
  }
  function sor(baslik, metin, evet, is) {
    const p = perde(baslik, `<h2>${esc(baslik)}</h2><p>${esc(metin)}</p><div class="dgmler"><button type="button" class="dgm" data-x="0">Vazgeç</button><button type="button" class="dgm tehlike dolu">${esc(evet)}</button></div>`, () => { p.kapat(); is(); });
  }
  let fotoKapat = null;
  function buyut(f, y) {
    const e = document.createElement('div'); e.id = 'buyut'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', y);
    e.innerHTML = `<div><img src="foto/${f}.webp" alt="${esc(y)}"></div><p>${esc(y)}</p><nav><button type="button" class="dgm" data-x="y">Yakınlaştır</button><button type="button" class="dgm dolu" data-x="k">Kapat</button></nav>`;
    const onceki = document.activeElement, img = e.querySelector('img');
    const tus = ev => { if (ev.key === 'Escape') fotoKapat(); };
    fotoKapat = () => { document.removeEventListener('keydown', tus); document.body.style.overflow = ''; e.remove(); fotoKapat = null; if (onceki && onceki.isConnected) onceki.focus(); };
    e.onclick = ev => { const b = ev.target.closest('[data-x]'); if (b && b.dataset.x === 'k') fotoKapat(); else if (ev.target === img || b) e.querySelector('[data-x=y]').textContent = img.classList.toggle('yakin') ? 'Uzaklaştır' : 'Yakınlaştır'; };
    document.addEventListener('keydown', tus); document.body.style.overflow = 'hidden'; document.body.appendChild(e); e.querySelector('[data-x=k]').focus();
  }

  /* ------------------------------ GEZİNME ------------------------------ */
  const yol = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  let ileri = false;
  const git = y => { if (yol().join('/') !== y) { ileri = true; location.hash = '#/' + y; } else window.scrollTo(0, 0); };
  let sonYol = null; const konum = {};
  function ciz(koru) {
    const y = yol(), ad = Object.prototype.hasOwnProperty.call(SAYFA, y[0]) ? y[0] : 'ana';
    if (ad === 'agac' && y[1]) { const a = V.AGACLAR.find(x => x.id === y[1]); if (a) S.agac = a.g; }
    const s = SAYFA[ad](y[1]) || SAYFA.ana(), anahtar = y.join('/');
    const kayma = window.scrollY, yeni = anahtar !== sonYol;
    const sf = $('#sayfa'); sf.innerHTML = s.html; sf.classList.toggle('cubuklu', !!s.serit); $('#serit').hidden = !s.serit;
    $('#baslik').textContent = s.ad; document.title = (ad === 'ana' ? '' : s.ad + ' · ') + 'Odun Kusurları ve Standardizasyon';
    $('#geri').hidden = $('#kapat').hidden = ad === 'ana';
    document.querySelectorAll('#alt button').forEach(b => { if (b.dataset.git === ad) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (s.sonra) s.sonra();
    window.scrollTo(0, yeni && !koru ? (konum[anahtar] && geriGidiyor ? konum[anahtar] : 0) : kayma);
    if (['agac', 'standart', 'kusurlar', 'olcme'].includes(ad) && y[1] && yeni && !geriGidiyor) { const d = $('#' + ad[0] + '-' + CSS.escape(y[1])); if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); } }
    sonYol = anahtar; geriGidiyor = false;
  }
  let geriGidiyor = false;
  const yigin = [];
  window.addEventListener('scroll', () => { if (sonYol !== null && yol().join('/') === sonYol) konum[sonYol] = window.scrollY; }, { passive: true });
  window.addEventListener('hashchange', () => {
    $('#bildir').innerHTML = ''; if (fotoKapat) fotoKapat(); if (perdeKapat) perdeKapat();
    const y = yol().join('/');
    if (!ileri && yigin.length > 1 && yigin[yigin.length - 2] === y) { yigin.pop(); geriGidiyor = true; } else yigin.push(y);
    ileri = false;
    ciz();
  });
  function geri() {
    if (yigin.length > 1) { history.back(); return; }
    const y = yol(); y.pop(); location.replace('#/' + y.join('/'));
  }

  /* ------------------------------ DOKUNMA VE YAZMA ------------------------------ */
  function hedef(y) {
    if (y === 'tomruk') return S.tomruk;
    if (y === 'kubaj') return S.kubaj;
    const p = y.split('.');
    if (p[0] === 'tk') return S.tomruk.kusurlar[p[1]] || {};
    if (p[0] === 'tekil') return tekilAl(p[1]);
    return null;
  }
  function hesapla(y) {
    if (y === 'kubaj') { sakla('kubaj'); kubajHesapla(); } else if (y === 'tomruk' || y.startsWith('tk.')) { sakla('tomruk'); tomrukHesapla(); } else if (y.startsWith('tekil.')) tekilHesapla(y.slice(6));
  }
  /** Seçim değişince yalnızca ilgili formu yeniden çizer; sayfa yerinden oynamaz. */
  function formCiz(y) {
    if (y === 'kubaj') { $('#kub-ic').innerHTML = kubajForm(); } else if (y.startsWith('tk.')) { $('#kusur-formlari').innerHTML = kusurFormlari(); } else if (y.startsWith('tekil.')) { const id = y.slice(6); document.querySelector(`[data-tf="${id}"]`).innerHTML = kusurAlanlari(kusurBul(id), tekilAl(id), S.grup, y); }
    hesapla(y);
  }
  function listeEkle(y, k) {
    const h = hedef(y), ham = h['_' + k], n = H.sayiOku(ham), gir = document.getElementById(y + '-' + k);
    if (n === null) { if (gir) gir.focus(); return; }
    if (Number.isNaN(n) || n <= 0 || n > 200) { bildir('cm olarak bir sayı yazın (örnek: 8 ya da 8,5).'); if (gir) gir.focus(); return; }
    h[k] = (Array.isArray(h[k]) ? h[k] : []).concat(H.yaz(n)); h['_' + k] = '';
    if (gir) { gir.value = ''; gir.focus(); }
    const p = document.querySelector(`[data-pul="${y}|${k}"]`); if (p) p.innerHTML = pullar(y, k, h[k]);
    hesapla(y);
  }
  /** Çürük ve kovuk aynı baştaysa baş çapı ikinci kez yazdırılmaz. */
  function basTasi(id) {
    const ku = S.tomruk.kusurlar, es = id === 'kovuk' ? ku.curuk : id === 'curuk' ? ku.kovuk : null;
    if (es && ku[id]) ['basK', 'basI'].forEach(k => { if (!ku[id][k] && es[k]) ku[id][k] = es[k]; });
  }
  /** Ölçüler yalnızca "Yeni tomruk" düğmesiyle temizlenir; menüde gezinmek yazılanı silmez. */
  function tomrukYenile() {
    const eski = S.tomruk;
    if (!eski.cap1 && !eski.cap2 && !eski.boy && !Object.keys(eski.kusurlar).length) { const i = $('#tomruk-cap1'); if (i) i.focus(); return; }
    S.tomruk = yeniTomruk(eski.grup); S.tomruk.tur = eski.tur; sakla('tomruk'); ciz(); window.scrollTo(0, 0);
    bildir('Yeni tomruk için ölçüler temizlendi.', 'Geri al', () => { S.tomruk = eski; sakla('tomruk'); if (yol()[0] === 'sinif') ciz(true); });
  }
  function suzTemizle() { S.suz = { q: '', urun: '', tur: '' }; ciz(true); }
  const EYLEM = {
    'grup': v => { S.grup = v; sakla('grup'); if (yol()[0] === 'kusurlar' && yol()[1]) { history.replaceState(null, '', '#/kusurlar'); yigin[yigin.length - 1] = 'kusurlar'; } ciz(true); },
    'kub-ac': v => { S.kubSekme = v; git('kubaj'); },
    'agac-grup': v => { S.agac = v; if (yol()[1]) { history.replaceState(null, '', '#/agac'); yigin[yigin.length - 1] = 'agac'; } ciz(true); },
    'tomruk-grup': v => { const t = S.tomruk; if (t.grup === v) return; t.grup = v; t.tur = ''; sakla('tomruk'); ciz(true); },
    'kubaj-grup': v => { const t = S.kubaj; if (t.grup === v) return; t.grup = v; t.tur = ''; formCiz('kubaj'); },
    'kusur-sec': v => {
      const ku = S.tomruk.kusurlar, eski = ku[v];
      if (eski) { delete ku[v]; if (Object.keys(eski).length) bildir(kusurBul(v).ad + ' çıkarıldı.', 'Geri al', () => { ku[v] = eski; sakla('tomruk'); if (yol()[0] === 'sinif') ciz(true); }); } else { ku[v] = {}; basTasi(v); }
      sakla('tomruk'); ciz(true);
      if (!eski) { const f = $('#kf-' + v); if (f) f.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    },
    'kutu': (v, b) => { const h = hedef(b.dataset.yol); h[b.dataset.k] = !h[b.dataset.k]; formCiz(b.dataset.yol); odakla(b); },
    'sec': (v, b) => { hedef(b.dataset.yol)[b.dataset.k] = v; if (b.dataset.yol.startsWith('tk.')) basTasi(b.dataset.yol.slice(3)); formCiz(b.dataset.yol); odakla(b); },
    'ekle': (v, b) => listeEkle(b.dataset.yol, b.dataset.k),
    'sil-pul': (v, b) => { const y = b.dataset.yol, k = b.dataset.k, h = hedef(y); h[k].splice(+v, 1); document.querySelector(`[data-pul="${y}|${k}"]`).innerHTML = pullar(y, k, h[k]); hesapla(y); },
    'kub-sekme': v => { $('#bildir').innerHTML = ''; S.kubSekme = v; ciz(); window.scrollTo(0, 0); },
    'listeye-kubaj': () => { if (sonKubaj) { listeyeEkle(sonKubaj); const s = document.querySelector('[data-e=kub-sekme][data-v=liste]'); if (s) s.textContent = 'Liste (' + S.liste.length + ')'; } },
    'liste-sil': v => { const i = S.liste.findIndex(x => x.id === v); if (i < 0) return; if (S.duzelt === v) S.duzelt = null; const [x] = S.liste.splice(i, 1); sakla('liste'); ciz(true); bildir('Satır silindi.', 'Geri al', () => { S.liste.splice(i, 0, x); sakla('liste'); ciz(true); }); },
    'liste-temizle': () => sor('Liste temizlensin mi?', 'Emin misiniz? ' + S.liste.length + ' kaydın tamamı silinecek ve geri getirilemeyecek. Gerekiyorsa önce Menü\'den yedek alın.', 'Evet, hepsini sil', () => { S.liste = []; S.duzelt = null; S.suz = { q: '', urun: '', tur: '' }; sakla('liste'); ciz(); }),
    'paylas-liste': () => paylasAc(siralanan()), 'paylas-sonuc': () => sonKubaj && paylasAc([sonKubaj]), 'listeler': listelerAc,
    'excel': () => EXCEL.liste(), 'excel-tablo': () => EXCEL.tablo(), 'excel-kusur': () => EXCEL.kusur(), 'excel-standart': () => EXCEL.standart(),
    'yazdir': yazdir, 'menu': menuAc, 'yeni-tomruk': tomrukYenile,
    'sirala': k => { S.sira = S.sira.k !== k ? { k, yon: 1 } : S.sira.yon > 0 ? { k, yon: -1 } : { k: '', yon: 1 }; listeCiz(); const b = document.querySelector(`[data-e=sirala][data-v=${k}]`); if (b) b.focus({ preventScroll: true }); },
    'suz-kaldir': k => { S.suz[k] = ''; ciz(true); }, 'suz-temizle': suzTemizle,
    'ara-temizle': () => { S.q = ''; const i = $('#ara'); i.value = ''; i.focus(); araCiz(); },
    'liste-duzelt': v => { const x = S.liste.find(y => y.id === v); if (!x) return; S.duzelt = v; S.kubaj = Object.assign(yeniKubaj(x.grup), { tur: x.tur, urun: x.urun, sinif: x.sinif, en: x.en ? boyYaz(x.en) : '', yuk: x.yuk ? boyYaz(x.yuk) : '', cap1: x.cap ? String(x.cap) : '', cap2: x.cap ? String(x.cap) : '', boy: boyYaz(x.boy), adet: String(x.adet) }); S.kubSekme = 'hesap'; ciz(); window.scrollTo(0, 0); bildir('Kaydı düzeltip “Değişikliği kaydet”e basın.'); },
    'duzelt-vazgec': () => { S.duzelt = null; S.kubSekme = 'liste'; ciz(); },
    'buyut': (v, b) => buyut(v, b.dataset.y),
    'sonuca-git': () => { const s = $('#sonuc-kart'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    'geri': geri
  };
  function odakla(b) { const s = `[data-e="${b.dataset.e}"][data-yol="${b.dataset.yol}"][data-k="${b.dataset.k}"]` + (b.dataset.v != null ? `[data-v="${b.dataset.v}"]` : ''); const y = document.querySelector(s); if (y) y.focus({ preventScroll: true }); }

  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-git],[data-e]'); if (!b) return;
    if (b.dataset.git != null) { if (b.dataset.g) S.grup = b.dataset.g; git(b.dataset.git); return; }
    const f = EYLEM[b.dataset.e]; if (f) f(b.dataset.v, b);
  });
  // Açık bırakılan standart pencereleri, başka sayfadan geri dönünce açık kalır
  document.addEventListener('toggle', ev => { if (ev.target.id && /^[skh]-/.test(ev.target.id)) S.acik[ev.target.id] = ev.target.open; }, true);
  document.addEventListener('input', ev => {
    const e = ev.target;
    if (e.id === 'ara') { S.q = e.value; araCiz(); return; }
    if (e.id === 'liste-ara') { S.suz.q = e.value; listeCiz(); return; }
    if (e.dataset.suz) { S.suz[e.dataset.suz] = e.value; listeCiz(); return; }
    if (e.dataset.yol === 'kesim') { S.kesimCap = e.value; kesimCiz(); return; }
    if (e.id === 'kubaj-urun') { urunSec(e.value); return; }
    if (e.dataset.yol) { const h = hedef(e.dataset.yol); if (h) { h[e.dataset.k] = e.value; hesapla(e.dataset.yol); } }
  });
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Enter' || ev.target.tagName !== 'INPUT') return;
    ev.preventDefault();
    const e = ev.target;
    if (e.dataset.liste) { listeEkle(e.dataset.yol, e.dataset.liste); return; }
    const l = [...(e.closest('details') || $('#sayfa')).querySelectorAll('input:not([readonly])')], s = l[l.indexOf(e) + 1];
    if (s && e.dataset.yol) s.focus(); else e.blur();
  });
  // Aynı uygulama başka sekmede açıksa liste iki yerde de aynı kalsın
  window.addEventListener('storage', ev => { if (ev.key === 'odk.liste') { S.liste = listeOku(); if (yol()[0] === 'kubaj' && S.kubSekme === 'liste') ciz(true); } });

  /* ------------------------------ BAŞLANGIÇ ------------------------------ */
  gorunumUygula();
  yigin.push(yol().join('/'));
  ciz();
  if ('serviceWorker' in navigator && window.isSecureContext) {
    // Yeni sürüm arkada inince haber verilir; ölçü yazılırken sayfa kendiliğinden yenilenmez
    const vardi = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (vardi) bildir('Uygulamanın yeni sürümü hazır.', 'Yenile', () => location.reload()); });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { /* çevrimdışı kullanım yoksa uygulama yine çalışır */ });
  }
})();
