/* =============================================================================
   FOTOĞRAFTAN ÇAP ÖLÇME
   1) Uzunluğu bilinen bir şeyin (metre, çıta) üzerine çizgi çekilir ve kaç cm olduğu yazılır.
   2) Her tomruğun başında bir kenardan karşı kenara çizgi çekilir; çap bu orandan bulunur.
   Tek parmak ya da fare çizer; iki parmak ya da fare tekerleği yakınlaştırır.
   Fotoğraf kaydedilmez ve hiçbir yere gönderilmez.
   ============================================================================= */
window.Foto = (function () {
  'use strict';
  const uz = c => Math.hypot(c.x2 - c.x1, c.y2 - c.y1);

  function ac(tuval, resim, degisti) {
    const g = tuval.getContext('2d'), parmak = new Map();
    let olcek = 1, dx = 0, dy = 0, cizilen = null, tutus = null, referans = null, daireler = [], gorunen = null;
    const W = resim.width, H = resim.height;

    function sigdir() {
      const k = tuval.getBoundingClientRect(), o = window.devicePixelRatio || 1;
      if (!k.width || !k.height) return;
      tuval.width = Math.round(k.width * o); tuval.height = Math.round(k.height * o);
      gorunen = { w: k.width, h: k.height, o };
      olcek = Math.min(k.width / W, k.height / H); dx = (k.width - W * olcek) / 2; dy = (k.height - H * olcek) / 2;
      ciz();
    }
    const yer = e => { const k = tuval.getBoundingClientRect(); return { x: e.clientX - k.left, y: e.clientY - k.top }; };
    const resme = p => ({ x: (p.x - dx) / olcek, y: (p.y - dy) / olcek });
    const cm = c => referans ? uz(c) / uz(referans) * referans.cm : 0;

    function yazi(m, x, y) {
      const b = 14 / olcek; g.font = `700 ${b}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = g.measureText(m).width + b * .7;
      g.fillStyle = 'rgba(10,29,21,.85)'; g.fillRect(x - w / 2, y - b * .75, w, b * 1.5);
      g.fillStyle = '#fff'; g.fillText(m, x, y);
    }
    function ciz() {
      if (!gorunen) return;
      const o = gorunen.o;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tuval.width, tuval.height);
      g.setTransform(olcek * o, 0, 0, olcek * o, dx * o, dy * o);
      g.drawImage(resim, 0, 0);
      g.lineWidth = 3 / olcek;
      const daire = c => { g.strokeStyle = '#34D399'; g.beginPath(); g.arc((c.x1 + c.x2) / 2, (c.y1 + c.y2) / 2, uz(c) / 2, 0, 7); g.stroke(); };
      const cizgi = c => { g.strokeStyle = '#FBBF24'; g.beginPath(); g.moveTo(c.x1, c.y1); g.lineTo(c.x2, c.y2); g.stroke(); };
      if (referans) { cizgi(referans); yazi(Hesap.capYaz(referans.cm) + ' cm', (referans.x1 + referans.x2) / 2, (referans.y1 + referans.y2) / 2); }
      daireler.forEach(c => { daire(c); yazi(Hesap.capYaz(Math.round(cm(c) * 10) / 10), (c.x1 + c.x2) / 2, (c.y1 + c.y2) / 2); });
      if (cizilen) { if (referans) daire(cizilen); cizgi(cizilen); }
    }

    function basla(e) {
      e.preventDefault(); try { tuval.setPointerCapture(e.pointerId); } catch (h) { /* yoksay */ }
      parmak.set(e.pointerId, yer(e));
      if (parmak.size === 1) { const p = resme(yer(e)); cizilen = { x1: p.x, y1: p.y, x2: p.x, y2: p.y }; }
      else { cizilen = null; tutus = ikili(); ciz(); }
    }
    function ikili() { const [a, b] = [...parmak.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, u: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; }
    function yakinlas(p, kat) {
      const enAz = Math.min(gorunen.w / W, gorunen.h / H), y = Math.min(enAz * 12, Math.max(enAz, olcek * kat));
      dx = p.x - (p.x - dx) * y / olcek; dy = p.y - (p.y - dy) * y / olcek; olcek = y;
    }
    function oyna(e) {
      if (!parmak.has(e.pointerId)) return;
      parmak.set(e.pointerId, yer(e));
      if (parmak.size === 1 && cizilen) { const p = resme(yer(e)); cizilen.x2 = p.x; cizilen.y2 = p.y; ciz(); }
      else if (parmak.size === 2) { const t = ikili(); dx += t.x - tutus.x; dy += t.y - tutus.y; yakinlas(t, t.u / tutus.u); tutus = t; ciz(); }
    }
    function birak(e) {
      if (!parmak.delete(e.pointerId)) return;
      if (parmak.size === 2) tutus = ikili();
      const c = cizilen; cizilen = null;
      if (c && e.type === 'pointerup' && uz(c) * olcek > 10) {
        if (referans) daireler.push(c); else referans = Object.assign(c, { cm: 100 });
        degisti();
      }
      ciz();
    }
    tuval.addEventListener('pointerdown', basla);
    tuval.addEventListener('pointermove', oyna);
    ['pointerup', 'pointercancel'].forEach(t => tuval.addEventListener(t, birak));
    tuval.addEventListener('wheel', e => { e.preventDefault(); yakinlas(yer(e), e.deltaY < 0 ? 1.15 : 1 / 1.15); ciz(); }, { passive: false });
    const izle = new ResizeObserver(sigdir); izle.observe(tuval);

    return {
      referansVar: () => !!referans,
      referansCm: n => { if (referans) { referans.cm = n; ciz(); } },
      caplar: () => daireler.map(cm),
      geriAl: () => { if (daireler.length) daireler.pop(); else referans = null; ciz(); degisti(); },
      kapat: () => { izle.disconnect(); if (resim.close) resim.close(); }
    };
  }

  /** Dosyayı, telefonun yön bilgisine uyarak ve en çok 2400 noktaya küçülterek açar. */
  async function resimAc(dosya) {
    const adres = URL.createObjectURL(dosya);
    try {
      const r = new Image(); r.src = adres; await r.decode();
      const k = Math.min(1, 2400 / Math.max(r.naturalWidth, r.naturalHeight)), t = document.createElement('canvas');
      t.width = Math.round(r.naturalWidth * k); t.height = Math.round(r.naturalHeight * k);
      t.getContext('2d').drawImage(r, 0, 0, t.width, t.height);
      return t;
    } finally { URL.revokeObjectURL(adres); }
  }
  return { ac, resimAc };
})();
