/* Portal sekmeleri otomatik testi. Çalıştırma: node testler/portal-sekmeler.js   (Playwright ve Chromium gerekir)
   Site dosyaları diskten, sunucu yanıtları örnek verilerle verilir; gerçek sunucuya bağlanmaz, hiçbir kaydı değiştirmez. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const { chromium } = require('playwright');
const KOK = path.join(__dirname, '..'), SITE = 'https://kdrdrmsoglu.github.io', CEKIM = process.env.CEKIM || '';
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/json', '.json': 'application/json' };
const BELIRTEC = 'ornek.belirtec_0123456789012345678901234567';
const kayitlar = [{ etbNo: '1', istifNo: '10' }, { etbNo: '2', istifNo: '11' }];
let kayitHata = false; const cagrilar = [];
/* Örnek uygulama: bir form, bir arama kutusu, kaydet düğmesi */
const ORNEK = ad => `<!doctype html><html><head><title>${ad}</title></head><body><h1>${ad}</h1><input id="ara" placeholder="Ara"><form id="f" onsubmit="event.preventDefault();cagir('saveData',document.getElementById('mevki').value)"><input id="mevki" placeholder="Mevki"><button>Kaydet</button></form>
<script>function cagir(fn,x){google.script.run.withSuccessHandler(()=>{document.title='tamam'}).withFailureHandler(()=>{document.title='hata'})[fn]('${BELIRTEC}',x)}cagir('loadData');</script></body></html>`;

(async () => {
  const t = await chromium.launch();
  const ac = async (w, h, dokun) => {
    const c = await t.newContext({ viewport: { width: w, height: h }, hasTouch: !!dokun, isMobile: !!dokun, locale: 'tr-TR' });
    await c.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.origin === SITE) {
        let f = path.join(KOK, decodeURIComponent(u.pathname)); if (f.endsWith(path.sep)) f += 'index.html';
        return fs.existsSync(f) ? r.fulfill({ contentType: TUR[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' });
      }
      if (u.hostname === 'script.google.com' && r.request().method() === 'POST') {
        const g = JSON.parse(r.request().postData()); let y = { ok: true, sonuc: null };
        if (g.kopru === 'sayfa') y = { ok: true, html: ORNEK('ÖRNEK') };
        else { cagrilar.push(g.fn); if (g.fn === 'loadData') y.sonuc = { role: 'admin', data: JSON.stringify({ records: kayitlar }) }; if (g.fn === 'saveData' && kayitHata) y = { ok: false, hata: 'olmadı' }; }
        return r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(y) });
      }
      return u.protocol === 'data:' || u.protocol === 'blob:' ? r.continue() : r.abort();
    });
    const s = await c.newPage(); s.setDefaultTimeout(5000); s.hatalar = [];
    s.on('pageerror', e => s.hatalar.push(String(e))); s.on('dialog', d => { s.hatalar.push('tarayıcı kutusu: ' + d.message()); d.dismiss(); });
    await s.clock.install(); await s.goto(SITE + '/');
    s.uyg = id => s.click('#appButtons [data-app-id="' + id + '"]');
    s.sek = async (is, id) => s.click('#tabsPanel [data-is="' + is + '"]' + (id ? '[data-id="' + id + '"]' : '') + ' >> visible=true');
    s.cek = async ad => CEKIM && await new Promise(r => setTimeout(r, 250)) === undefined && s.screenshot({ path: path.join(CEKIM, ad + '.png') });
    s.ileri = async ms => { await s.clock.runFor(ms); await new Promise(r => setTimeout(r, 120)); };
    return s;
  };
  const stok = s => s.frames().find(f => f.url().includes('/stok-takip/'));
  const metin = (s, k) => s.locator(k).innerText();
  const dene = async (ad, f) => { await f(); console.log('✓ ' + ad); };

  const s = await ac(1366, 768);
  await dene('Açık uygulama yokken çubuk ve sayaç görünmez', async () => assert(!await s.isVisible('#appBar')));
  await s.uyg('stok'); await stok(s).waitForSelector('#mevki');
  await s.click('#abEv'); await s.uyg('suc'); await s.click('#abEv'); await s.uyg('harita');
  await dene('Sayaç ve simgeler', async () => { assert.equal(await metin(s, '#abCount'), '3'); assert.equal(await s.locator('#abRay .sk-ray').count(), 3); assert.equal(await s.locator('#abRay .on').getAttribute('data-id'), 'harita'); });
  await dene('Liste son kullanılana göre: önceki en üstte, ekrandaki sonda', async () => {
    await s.click('#abTabs'); assert.deepEqual(await s.$$eval('#tabsPanel .tp-go', l => l.map(x => x.dataset.id)), ['suc', 'stok', 'harita']); await s.cek('pc-liste');
    await s.keyboard.press('Escape'); assert(!await s.isVisible('#tabsPanel'));
  });
  await dene('Arama kutusu "Kaydedilmedi" saymaz, form sayar', async () => {
    await s.click('#abRay [data-id=stok]'); await stok(s).fill('#ara', 'x'); await stok(s).locator('#ara').press('a'); await s.ileri(500);
    assert.equal(await s.locator('#abRay .sk-yarim').count(), 0);
    await stok(s).click('#mevki'); await s.keyboard.type('Gökçe'); await s.ileri(500); assert.equal(await s.locator('#abRay [data-id=stok] .sk-yarim').count(), 1);
  });
  await dene('Kaydetme başarısızsa işaret kalır, başarılıysa kalkar', async () => {
    kayitHata = true; await stok(s).click('button'); await stok(s).waitForFunction(() => document.title === 'hata'); await s.ileri(500); assert.equal(await s.locator('#abRay .sk-yarim').count(), 1);
    kayitHata = false; await stok(s).click('button'); await stok(s).waitForFunction(() => document.title === 'tamam'); await s.ileri(500); assert.equal(await s.locator('#abRay .sk-yarim').count(), 0);
  });
  await dene('Kapatırken listede sorulur, yarım iş varsa açıkça yazar', async () => {
    await stok(s).click('#mevki'); await s.keyboard.type(' 2'); await s.ileri(500);
    await s.click('#abTabs'); assert.match(await metin(s, '#tabsPanel'), /Kaydedilmedi/); await s.sek('yenile'); assert.match(await metin(s, '.tp-sor'), /Yenilensin mi/); await s.sek('vazgec');
    await s.sek('kapatSor', 'stok'); assert.match(await metin(s, '.tp-sor'), /işiniz kaybolur/); await s.sek('vazgec'); assert.equal(await metin(s, '#abCount'), '3');
  });
  await dene('Yeni kayıt sayısı: ilk okuma başlangıçtır, sonradan eklenen sayılır, dönünce kalkar ve Yenile düğmesi çıkar', async () => {
    await s.sek('kapat'); await stok(s).click('button'); await s.ileri(600);
    await s.click('#abTabs'); await s.sek('git', 'harita'); const n = () => cagrilar.filter(x => x === 'loadData').length, ilk = n();
    await s.ileri(20000); assert.equal(n(), ilk); await s.ileri(45000); await s.ileri(100); assert.equal(n(), ilk + 1); assert.equal(await s.locator('.sk-yeni').count(), 0);
    kayitlar.push({ etbNo: '3', istifNo: '12' }, { etbNo: '4', istifNo: '12' }); await s.ileri(11 * 60000); await s.ileri(100);
    assert.equal(await metin(s, '#abRay [data-id=stok] .sk-yeni'), '2'); await s.click('#abTabs'); assert.match(await metin(s, '#tabsPanel'), /2 yeni/); await s.cek('pc-yeni'); await s.sek('kapat');
    await s.click('#abRay [data-id=stok]'); assert.equal(await s.locator('.sk-yeni').count(), 0); assert.match(await metin(s, '#toast'), /2 yeni kayıt var/); await s.click('#toast button'); for (let i = 0; i < 40 && !stok(s); i++) await new Promise(r => setTimeout(r, 50)); await stok(s).waitForSelector('#mevki'); assert(!await s.isVisible('#toast'));
  });
  await dene('DEPO HARİTASI yeni istifi cihazdaki kayıttan sayar', async () => {
    const yaz = l => s.frames().find(f => f.url().includes('/depo-haritasi/')).evaluate(l => localStorage.setItem('depoHarita.veri', JSON.stringify({ istifler: l })), l);
    await s.click('#abRay [data-id=harita]'); await yaz([{ yil: 2026, numara: '5', barkod: '' }]); await s.click('#abRay [data-id=stok]'); await s.ileri(1500);
    await yaz([{ yil: 2026, numara: '5', barkod: '' }, { yil: 2027, numara: '5', barkod: '' }]); await new Promise(r => setTimeout(r, 200)); assert.equal(await metin(s, '#abRay [data-id=harita] .sk-yeni'), '1');
  });
  await dene('Tam ekran: çubuk gizlenir, tutamakla ve geri tuşuyla döner', async () => {
    await s.click('#abTabs'); await s.sek('tam'); await s.ileri(300); assert(!await s.isVisible('#appBar')); assert.equal((await s.locator('#appFrames').boundingBox()).y, 0); await s.cek('pc-tam');
    await s.click('#tamCik'); await s.ileri(300); assert(await s.isVisible('#appBar')); assert((await s.locator('#appFrames').boundingBox()).y > 50);
    await s.click('#abTabs'); await s.sek('tam'); await s.ileri(300); await s.goBack(); await s.ileri(300); assert(await s.isVisible('#appBar')); assert.equal(await s.locator('#appFrames iframe.on').count(), 1);
  });
  await dene('İnternet kesilince şerit çıkar, gelince kalkar; haritada çift şerit olmaz', async () => {
    await s.context().setOffline(true); await s.waitForSelector('#agBant', { state: 'visible' }); assert.equal(Math.round((await s.locator('#agBant').boundingBox()).width), 1366); await s.cek('pc-internet');
    await s.click('#abRay [data-id=harita]'); assert(!await s.isVisible('#agBant')); await s.context().setOffline(false); await s.click('#abRay [data-id=stok]'); await s.waitForSelector('#agBant', { state: 'hidden' });
  });
  await dene('Sık kullanılan uygulama başta', async () => {
    await s.click('#abTabs'); for (const _ of [1, 2]) { await s.sek('ac', 'kadro'); await s.click('#abTabs'); await s.sek('kapatSor', 'kadro'); await s.sek('kapatEvet'); if (!await s.isVisible('#tabsPanel')) await s.click('#abTabs'); }
    assert.equal(await s.locator('#tabsPanel .tp-ac').first().getAttribute('data-id'), 'kadro');
  });
  await dene('Sayfa yenilenince açık uygulamalar ve sıra korunur', async () => {
    await s.sek('kapat'); await s.click('#appButtons [data-app-id=suc]'); await s.reload(); assert.equal(await metin(s, '#abCount'), '3'); assert.equal(await metin(s, '#abTitle'), 'SUÇ TUTANAĞI'); });
  await dene('Hepsini kapat sorar, sonra ana ekrana döner', async () => { await s.click('#abTabs'); await s.sek('hepsiSor'); await s.sek('hepsiEvet'); assert(!await s.isVisible('#appBar')); assert(await s.isVisible('#portalLogo')); });
  assert.deepEqual(s.hatalar, []);

  for (const g of [390, 360]) {
    const m = await ac(g, 800, true);
    await dene('Telefon ' + g + ': taşma yok, liste tam ekran, aşağı çekince kapanır', async () => {
      await m.evaluate(() => localStorage.setItem('portalAnaYonetici', JSON.stringify({ belirtec: 'AY1.a.b', bitis: Date.now() + 3600000, eposta: 'ornek' }))); await m.reload();
      await m.uyg('stok'); await m.click('#abEv'); await m.uyg('kusur'); await m.click('#abEv'); await m.uyg('harita'); await m.cek('tel-' + g);
      const tasma = () => m.evaluate(() => [...document.querySelectorAll('#appBar>*, #tabsPanel *')].filter(x => x.getClientRects().length && (x.getBoundingClientRect().right > innerWidth + 1 || x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline')).map(x => x.id || x.className));
      assert.deepEqual(await tasma(), []); await m.click('#abTabs'); await m.ileri(300); await m.cek('tel-liste-' + g); assert.deepEqual(await tasma(), []);
      const k = await m.locator('#tabsPanel').boundingBox(); assert.equal(Math.round(k.y), 0); assert.equal(Math.round(k.height), 800);
      const kucuk = await m.$$eval('#appBar button, #tabsPanel button', l => l.filter(x => x.getClientRects().length).map(x => x.getBoundingClientRect()).filter(r => r.width < 44 || r.height < 44).length); assert.equal(kucuk, 0);
      const c = await m.context().newCDPSession(m), par = (type, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 150, y }] });
      await par('touchStart', 60); for (const y of [80, 100]) await par('touchMove', y); await par('touchEnd'); assert(await m.isVisible('#tabsPanel'), 'kısa çekmede kapanmaz');
      await m.ileri(1000); await par('touchStart', 60); for (const y of [80, 140, 220, 260]) await par('touchMove', y); await par('touchEnd'); assert(!await m.isVisible('#tabsPanel'));
      await m.click('#abTabs'); await m.goBack(); await m.ileri(100); assert(!await m.isVisible('#tabsPanel')); assert.equal(await metin(m, '#abTitle'), 'DEPO HARİTASI');
    });
    assert.deepEqual(m.hatalar, []);
  }
  await t.close(); console.log('Hepsi geçti.');
})().catch(e => { console.error('✗', e); process.exit(1); });
