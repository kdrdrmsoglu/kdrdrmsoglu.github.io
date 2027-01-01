/* DEPO HARİTASI otomatik testleri. Çalıştırma: node depo-haritasi/testler/test.js
   Sayfanın kendi kodunu sahte bir tarayıcıda çalıştırır; sunucuya bağlanmaz, hiçbir kaydı değiştirmez. */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const KLASOR = path.join(__dirname, '..'), html = fs.readFileSync(path.join(KLASOR, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(KLASOR, 'sw.js'), 'utf8');

const bos = () => new Proxy(function () { }, { get: (h, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : k === 'length' ? 0 : k === Symbol.iterator ? () => [][Symbol.iterator]() : bos(), set: () => true, apply: () => bos(), construct: () => bos() });
const depo = {}; let dolu = false;
const ortam = {
  console, Promise, setTimeout: () => 0, setInterval: () => 0, clearTimeout() { }, clearInterval() { }, URLSearchParams, URL, AbortController, performance,
  localStorage: { getItem: k => k in depo ? depo[k] : null, setItem(k, v) { if (dolu) throw new Error('dolu'); depo[k] = String(v); }, removeItem(k) { delete depo[k]; }, key: () => null, length: 0 },
  sessionStorage: bos(), document: bos(), navigator: { onLine: false, userAgent: '' }, location: { search: '', pathname: '/', origin: 'http://test', href: '' }, history: bos(), L: bos(), fetch: () => Promise.reject(new Error('ağ yok')),
  addEventListener() { }, matchMedia: () => ({ matches: false, addEventListener() { } }), innerWidth: 390, innerHeight: 800, requestAnimationFrame() { }
};
ortam.window = ortam; ortam.self = ortam; vm.createContext(ortam);
const betikler = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
betikler.forEach(b => vm.runInContext(b, ortam));
const c = kod => vm.runInContext(kod, ortam), js = kod => JSON.parse(c('JSON.stringify(' + kod + ')'));

let gecen = 0; const kalan = [], isler = [];
const test = (ad, f) => isler.push([ad, f]);

test('Sürüm numaraları birbirini tutuyor', () => {
  const s = html.match(/SURUM: 'v(\d+) · \d{2}\.\d{2}\.\d{4}'/)[1];
  assert.equal(sw.match(/ONBELLEK_SURUMU = 'depo-haritasi-v(\d+)'/)[1], s);
  assert.equal(sw.match(/sef-plani\.json\?s=\d+/)[0], html.match(/sef-plani\.json\?s=\d+/)[0]);
});
test('İstif listesi: işlem ve filtre düğmeleri açılır kutularda, fark yokken ORBİS bilgisi tek satır', () => {
  ['liste-hizli', 'liste-islem', 'liste-sutun'].forEach(k => assert.ok(html.includes('class="liste-acilir hidden" id="' + k + '"')));
  const r = o => c('raporInce(' + JSON.stringify(Object.assign({ ozet: { sonKontrolMs: 1, sonKontrol: '29.12.2026 21:55' }, farkSayisi: 0, kapatilan: 0, haritadaYokSayisi: 0 }, o)) + ')');
  assert.ok(r({}).includes('ORBİS ile fark yok')); assert.equal(r({ farkSayisi: 1 }), ''); assert.equal(r({ kapatilan: 1 }), ''); assert.equal(r({ ozet: null }), '');
});
test('Önbellek listesindeki bütün dosyalar klasörde var', () => {
  [...sw.match(/HAZIR_DOSYALAR = \[([\s\S]*?)\]/)[1].matchAll(/'\.\/([^']*)'/g)].map(m => m[1].split('?')[0]).filter(Boolean).forEach(d => assert.ok(fs.existsSync(path.join(KLASOR, d)), d));
});
test('Plan dosyası okunuyor', () => { JSON.parse(fs.readFileSync(path.join(KLASOR, 'sef-plani.json'), 'utf8')); });
test('Tarayıcının onay ve uyarı kutuları kullanılmıyor', () => { betikler.forEach(b => assert.ok(!/(^|[^\w.'])(alert|confirm)\(/m.test(b))); });
test('Simgeler tek tip çizgi: emoji yok, kullanılan her simge tanımlı', () => {
  const h = fs.readFileSync(path.join(KLASOR, 'index.html'), 'utf8'), var_ = new Set([...h.matchAll(/<symbol id="(i-[a-z-]+)"/g)].map(x => x[1]));
  assert.deepEqual([...new Set([...h.matchAll(/href="#(i-[a-z-]+)"/g)].map(x => x[1]))].filter(x => !var_.has(x)), []);
  assert.deepEqual(h.match(/[\u{1F000}-\u{1FAFF}\u23F0-\u23F3\u2795\u2702\u2708\u270F]/gu) || [], []);
});
test('İstif numarasında nokta gösterilmiyor, barkod bilgisi korunuyor', () => {
  assert.equal(c("noSade('.1001.')"), '1001'); assert.equal(c("noSade('1001')"), '1001');
  assert.equal(c("barkodluMu({numara:'.1001.'})"), true); assert.equal(c("barkodluMu({numara:'1001'})"), false);
  assert.equal(c("noktasiz('.1001. numaralı istif zaten var.')"), '1001 numaralı istif zaten var.');
});
test('Tarihler iki yazılışta da aynı okunuyor', () => {
  assert.equal(c("zamanOku('2026-12-22 14:05')"), c("zamanOku('22.12.2026 14:05')")); assert.equal(c("zamanOku('22/12/2026')"), c("zamanOku('2026-12-22')")); assert.equal(c("zamanOku('')"), 0);
});
test('Geçmişte aynı numaralı eski yılın kayıtları görünmüyor', () => {
  const l = js("gecmisOlaylari({numara:'5',olusturma:'2026-05-01 10:00',olusturan:'A'},[{tarih:'2025-03-01 09:00',islem:'İstif silindi'},{tarih:'2026-06-01 09:00',islem:'İstif güncellendi'}])");
  assert.deepEqual(l.map(x => x.ad), ['İstif güncellendi', 'Haritaya eklendi']);
});
const hazirla = () => { c("kuyrukYaz([]); oturum={rol:'kullanici',oturum:'x',yetkiler:{}}; veri=Object.assign(veri||{},{istifler:[{id:'S1',numara:'1',yil:2026,enlem:41,boylam:34,not:'eski'}]})"); ortam.navigator.onLine = true; };
test('Bekleyen ekleme ile sonraki düzenlemesi tek kayıtta birleşiyor', () => {
  hazirla(); c("kuyrugaEkle({id:'YEREL1',numara:'7',yil:2026,enlem:41,boylam:34}); kuyrugaEkle({id:'YEREL1',numara:'8',yil:2026,enlem:41,boylam:34})");
  const q = js('kuyruk()'); assert.equal(q.length, 1); assert.equal(q[0].ek.istif.numara, '8'); assert.equal(q[0].ek.istif.id, ''); assert.ok(/^[a-z0-9]{12,40}$/.test(q[0].ek.istemciNo));
});
test('Hafıza doluysa kayıt sessizce kaybolmuyor', () => { hazirla(); dolu = true; try { assert.equal(c("kuyrugaEkle({id:'',numara:'9',yil:2026})"), false); } finally { dolu = false; } });
test('Bekleyen taşıma yalnız konumu değiştiriyor', () => {
  hazirla(); c("kuyrugaEkle({id:'S1',numara:'1',yil:2026,enlem:42,boylam:35,not:'benim'},true); veri.istifler[0].not='başkasının'; kuyrukUygula()");
  const s = js('veri.istifler[0]'); assert.equal(s.enlem, 42); assert.equal(s.not, 'başkasının');
});
test('Kontrol paneli eski rapordan değil güncel istiflerden hesaplanıyor', () => {
  c(`HK.rapor={tarih:'2026-12-22 00:15:00',tamamiNakledildi:[],kismen:[],ebatEksik:[{yil:'2026',numara:'5',barkod:'Barkodsuz',grup:'Haritada var'}]};
    veri.istifler=[{id:'A',numara:'5',yil:2026,durum:'sevk',adet:39,kalanAdet:0,saha:{asama:2,esas:'STOK TAKİP (ETB)',orbisEski:true,kaynaklar:[{asama:2,kalanAdet:0},{asama:3,kalanAdet:39,kalanHacim:9}]},orbis:{}},
      {id:'B',numara:'.6.',yil:2026,durum:'yarim',adet:20,kalanAdet:7,kalanHacim:2},{id:'C',numara:'7',yil:2026,durum:'sevk',adet:9,orbis:{onayBekliyor:true,anahtar:'K7'}}]`);
  const r = js('hkGuncelRapor()'); assert.deepEqual(r.kismen.map(x => [x.numara, x.kalanAdet]), [['6', 7]]); assert.equal(r.ebatEksik.length, 0);
});
test('Yarım giden istif "Kısmen nakledildi"de; tamamı giden hiçbir bölümde beklemiyor', () => {
  const s = (id, no, adet, kalan) => ({ id, numara: no, yil: 2026, durum: kalan ? 'yarim' : 'sevk', adet, kalanAdet: kalan, kalanHacim: kalan / 3, saha: { asama: 2, orbisEski: true, kaynaklar: [{ asama: 2, kalanAdet: kalan }, { asama: 3, kalanAdet: adet, kalanHacim: adet / 3 }] }, orbis: { anahtar: 'K' + no } });
  c('veri.istifler=' + JSON.stringify([s('A', '1888', 106, 26), s('B', '530', 47, 0)])); const r = js('nakilBolumleri()');
  assert.deepEqual(js('veri.istifler.filter(gidenMi).map(x=>x.numara)'), ['530']); assert.deepEqual(r.kismen.map(x => [x.numara, x.kalanAdet]), [['1888', 26]]);
});
test('Kalan yalnız ORBİS ve ETB\'den: bölme planı ve "ETB bekleniyor" yazmıyor', () => {
  c(`veri.istifler=[{id:'A',numara:'5',yil:2026,durum:'yarim',adet:30,hacim:9,kalanAdet:10,kalanHacim:3,orbis:{sonKontrol:'25.12.2026 20:38'},saha:{asama:2,esas:'STOK TAKİP (ETB)',tarih:'26.12.2026 10:00',uyari:'',etbEksik:0,orbisEski:true,kaynaklar:[{asama:2,kaynak:'STOK TAKİP (ETB)',tarih:'26.12.2026 10:00',kalanAdet:10,kalanHacim:3,etbSayisi:1,sevkAdet:20},{asama:3,kaynak:'ORBİS',tarih:'25.12.2026 20:38',kalanAdet:30,kalanHacim:9}]}}]`);
  assert.equal(c('asamaYazisi(asamaBilgisi(veri.istifler[0]))'), "ETB'lere göre · son ETB 26.12.2026 10:00");
  assert.equal(c("asamaYazisi({asama:3,tarih:'25.12.2026 20:38'})"), "ORBİS'e göre · 25.12.2026 20:38");
  assert.ok(/ORBİS listesi bundan önce alındı/.test(c('kalanKutusu(veri.istifler[0])')));
  assert.deepEqual(Object.keys(js('canliBolumler()')), ['etbEksik', 'asamaUyari']);
  betikler.forEach(b => assert.ok(!/bölme planı|ETB bekleniyor|etbBekleniyor/i.test(b)));
  // Bölünmüş ama ETB'si yüklenmemiş istifin kalan dosyası tam miktarla karşılaştırılıp yanlış uyarı vermiyor
  assert.equal(c("ebatFarki({numara:'5',yil:2026,durum:'aktif',adet:30,hacim:9,orbis:{sonKontrol:'x'}},{ad:'5 KALAN.xlsx',klasor:'DEPODA KALAN - EBATLAR'},[{adet:10,m3:3}])"), null);
});
test('Ebatı eksik listesinde alan şirket yazıyor', () => {
  c(`HK.rapor={tarih:'2026-12-22 17:51:00',ebatEksik:[{yil:'2026',numara:'5',barkod:'Barkodsuz',grup:'Haritada var',alan:''},{yil:'2026',numara:'6',barkod:'Barkodlu',grup:'Haritada yok',alan:''},{yil:'2026',numara:'7',barkod:'Barkodlu',grup:'Haritada yok',alan:''}]}; ES.veri=null;
    veri.istifler=[{id:'A',numara:'5',yil:2026,durum:'yarim',orbis:{alan:'FİRMA A'}}]; veri.orbisOzet={sonKontrolMs:1,haritadaYok:[{yil:2026,numara:'6',barkod:'Barkodlu',adet:3,hacim:1,alan:'FİRMA B'}]}`);
  assert.deepEqual(js('ebatEksikGuncel()').map(x => [x.alan, x.alanKaynak]), [['FİRMA A', 'ORBİS'], ['FİRMA B', 'ORBİS'], ['', '']]);
  assert.deepEqual(js('hkGuncelRapor().kismen').map(x => [x.alan, x.alanKaynak]), [['FİRMA A', 'ORBİS']]);
  c('HK.rapor=null; veri.orbisOzet=null');
});
test('E-Satış: giden istif uyarı sayılmıyor', () => {
  c(`HK.rapor={arsivlenenler:[{numara:'784',barkod:'Barkodlu',dikkat:false}]}; ES.veri={ihaleler:[{ihaleId:'1',ihaleTarihi:'24/11/2026'},{ihaleId:'2',ihaleTarihi:'30/12/2026'}],partiler:[]};
    veri.istifler=[]; veri.orbisOzet={sonKontrolMs:new Date(2026,11,22).getTime(),haritadaYok:[{numara:'990',barkod:'Barkodlu'}]}`);
  const e = (no, yer, ih) => js(`esatisEsle({istifNo:'${no}',satisYeri:'TARAKÇI ${yer}',ihaleId:'${ih}',adet:1,miktar:1})`).k;
  assert.deepEqual([e('784', 'BR SD', 1), e('778', 'BR SD', 1), e('990', 'BR SD', 1), e('5', 'SD', 2)], ['gitti', 'gitti', 'kayitsiz', 'yok']);
  c("ES.veri.partiler=[{istifNo:'9',satisYeri:'BR',ihaleId:'1',adet:5,miktar:1},{istifNo:'9',satisYeri:'BR',ihaleId:'2',adet:4,miktar:1}]; veri.istifler=[{id:'x',numara:'.9.',yil:2026,adet:4,hacim:1}]");
  assert.deepEqual(js('ES.veri.partiler.map(p=>esatisEsle(p).k)'), ['yeniden', 'tutuyor']);
  c('ES.veri=null; HK.rapor=null; veri.orbisOzet=null');
});
test('Ebatı eksik: sonradan eklenen dosya doğru klasör, yıl ve barkodla eşleşiyor', () => {
  const u = (x, klasor, ad) => js('ebatUygun(' + JSON.stringify(Object.assign({ yil: '2026', numara: '430', barkod: 'Barkodlu', grup: 'Haritada yok' }, x)) + ',' + JSON.stringify({ klasor, ad }) + ')');
  const y = { grup: 'Yarım istif · DEPODA KALAN - EBATLAR klasöründe kalan ebatı yok' }, K = 'DEPODA KALAN - EBATLAR', B = '2026 Yılı Barkodlu ( 1-500 )', S = '2026 Yılı ( 1-500 )';
  assert.deepEqual([u(y, K, '430.xlsx'), u(y, K, '430 KALAN.xlsx'), u(y, B, '430.xlsx'), u(y, K, '1430.xlsx'), u(y, K, '431 430.xlsx')], [true, true, false, false, false]);
  assert.deepEqual([u({}, B, '430.xlsx'), u({}, S, '430ebat.xlsx'), u({ barkod: 'Barkodsuz' }, S, '430ebat.xlsx'), u({ yil: '2027' }, B, '430.xlsx'), u({}, K, '430.xlsx')], [true, false, true, false, true]);
});
test('Kafa karıştıran yazılar: nakil satış listesinden, kazananı belli satışta ✕ yok', () => {
  const y = o => js('satisYazisiOrbis(' + JSON.stringify({ orbis: o }) + ')');
  assert.equal(y({ durum: 'Kısmen Nakledildi', nakil: 'Tamamı Nakledildi', satisTarihi: '31.08.2026' }), 'Nakledildi · satış tarihi 31.08.2026');
  assert.equal(y({ durum: 'İhalesi Yapıldı - Satışı Gerçekleşti', nakil: 'Kısmen Nakledildi' }), 'Kısmen nakledildi');
  assert.equal(y({ durum: 'İhalesi Yapıldı - Satışı Gerçekleşti', nakil: 'Nakil başlamadı', satisTarihi: '1.1.2026' }), 'İhalesi yapıldı, satışı gerçekleşti · 1.1.2026');
  assert.equal(y({ durum: 'İhaleden Çıkarıldı', nakil: 'Kısmen Nakledildi' }), 'İhaleden çıkarıldı');
  const d = 'İhalesi Yapıldı - Satışı Gerçekleşmedi';
  assert.ok(/satış tarihi bekleniyor$/.test(y({ durum: d, alan: 'A' })) && !/bekleniyor/.test(y({ durum: d })));
  assert.ok(!c('satisSimge(SATIS_YOK)').includes('✕'));
  assert.deepEqual(js("[{durum:'Kısmen Nakledildi',nakil:'Tamamı Nakledildi'},{durum:'Yeni İstif',nakil:'Nakil başlamadı'}].map(o=>nakilFarkli({orbis:o}))"), [true, false]);
  assert.equal(c("ihaleYazisi('İhalesi yapıldı, satılmadı · Kayın')"), 'İhalesi yapıldı, satış tarihi bekleniyor · Kayın');
});
test('Son ORBİS listesinden düşen istif uyarı veriyor, aynı miktardaki numarayı söylüyor', () => {
  const eski = { v: js('veri.istifler'), o: js('veri.orbisOzet||null') }, T = Date.parse('2026-12-24T15:02:25Z');
  const kur = (yok, dusen) => c('veri.istifler=' + JSON.stringify([{ id: 'D', numara: '1927', barkod: 'Barkodsuz', yil: 2026, enlem: 42, boylam: 35, durum: 'aktif', adet: 118, hacim: 17.459, olusturma: '2026-12-23 15:25:33', orbis: { cins: 'Kayın Kağıtlık', sonKontrol: 'x', kontrolMs: T } }]) +
    ';veri.orbisOzet=' + JSON.stringify({ sonKontrolMs: T, sonKontrol: 'x', haritadaYok: yok, haritadaYokSayisi: yok.length, listeDisi: dusen }) + ";yerelYaz('farkGorulen',null)"), not = () => js('orbisRaporu().bulunamayan.map(x=>x.not)');
  const es = no => ({ yil: 2026, numara: no, barkod: 'Barkodsuz', adet: 118, hacim: 17.459, aciklama: 'Yeni istif · Kayın Kağıtlık' }), D = [{ yil: 2026, numara: '1927', barkod: 'Barkodsuz', son: '23.12.2026' }];
  kur([es('1924')], D); assert.ok(/en son 23.12.2026.*1924 ile aynı/.test(not()[0])); assert.ok(/listesinde yok/.test(c('asamaYazisi(asamaBilgisi(veri.istifler[0]))')));
  c("yerelYaz('farkGorulen',orbisRaporu().bulunamayan.map(farkAnahtari));veri.istifler[0].orbis.sonKontrol='y'"); assert.equal(c('orbisRaporu().farkSayisi'), 0);   // kapatılan uyarı sonraki yüklemede geri gelmez
  kur([es('1924'), es('1925')], D); assert.ok(!/ile aynı/.test(not()[0]));
  kur([], [Object.assign({}, D[0], { barkod: 'Barkodlu' })]); assert.deepEqual(not(), []);
  c("yerelYaz('farkGorulen',null);veri.istifler=" + JSON.stringify(eski.v) + ';veri.orbisOzet=' + JSON.stringify(eski.o));
});
test('Aynı istif sayımlarda bir kez sayılıyor, fazla ebat dosyası sayılmıyor; taşınan ebat dosyası söyleniyor', () => {
  const x = (no, b) => ({ yil: '2026', numara: no, barkod: b || 'Barkodsuz' });
  assert.ok(/2 istif bakılacak/.test(c('hkBakilacak(' + JSON.stringify({ haritadaYok: [x('5')], ebatEksik: [x('5'), x('5', 'Barkodlu')], fazlaEbat: [x('9')] }) + ')')));
  assert.equal(c("yapilacakSay([{l:[{no:'5',yil:2026,bk:false}]},{l:[{no:'5',yil:2026,bk:false},{no:'5',yil:2026,bk:true}]}])"), 2);
  const e = (b, yil) => c("ebatYokYazisi({numara:'190',yil:2026,barkod:'Barkodsuz'}," + JSON.stringify({ tasinan: [{ yil: yil || '2026', barkod: b, ad: '190.xlsx', nakil: true, tarih: '24.12.2026' }] }) + ')');
  assert.ok(/24.12.2026 tarihinde GİDEN EBATLAR/.test(e('Barkodsuz'))); assert.ok(/bulunamadı/.test(e('Barkodlu')) && /bulunamadı/.test(e('Barkodsuz', '2025')));
  assert.ok(/bulunamadı/.test(c("ebatYokYazisi({numara:'190',yil:2026},{dosyalar:[]})")));   // eski sunucu
});
test('ORBİS\'te tamamı nakledilmiş yeni pin için "bulunamadı" değil gerçek neden yazılıyor', () => {
  const T = Date.parse('2026-12-24T15:02:25Z'), eski = { v: js('veri.istifler'), o: js('veri.orbisOzet||null'), h: js('HK.rapor||null'), r: js('oturum') };
  const pin = (id, no, yil) => ({ id, numara: no, yil, enlem: 42, boylam: 35, durum: 'aktif', olusturma: '2026-12-24 10:24:47' });
  const NAKIL = "ORBİS'e göre 2026 barkodsuz 1894 numaralı istifin tamamı nakledilmiş, ama bu pin haritaya yeni eklendi.";
  const kur = (l, b) => c("oturum={rol:'yonetici',oturum:'x',yetkiler:{}};veri.istifler=" + JSON.stringify(l) + ';veri.orbisOzet={sonKontrolMs:' + T + ",sonKontrol:'x'};HK.rapor=" + JSON.stringify({ tarih: '2026-12-24 18:03:02', belirsiz: b })), not = () => js('orbisRaporu().bulunamayan.map(x=>x.not)');
  const satir = { haritaId: 'P', yil: 2026, numara: '1894', barkod: 'Barkodsuz', grup: NAKIL };
  c("yerelYaz('farkGorulen',null)");
  kur([pin('P', '1894', 2026)], [satir]); assert.ok(/tamamı nakledilmiş/.test(not()[0]) && !/bulunamadı/.test(not()[0])); assert.equal(c('orbisRaporu().farkSayisi'), 1);
  assert.ok(c('raporAcik=true,raporKutusu(orbisRaporu())').includes('kontrol edilecek')); assert.ok(!c('raporKutusu(orbisRaporu())').includes('son ORBİS listesinde yok')); c('raporAcik=false');
  kur([pin('P', '1894', 2026)], [Object.assign({}, satir, { grup: 'Aynı numaralı birden fazla istif var' })]); assert.equal(not()[0], 'Aynı numaralı birden fazla istif var');
  const eskiPin = (id, no, yil) => Object.assign(pin(id, no, yil), { olusturma: '2026-10-01 10:24:47' });
  kur([eskiPin('P', '1894', 2027)], [satir]); assert.equal(not()[0], 'ORBİS listelerinde hiç bulunamadı');   // yılı sonradan düzeltildi: eski neden geçersiz
  kur([eskiPin('P', '1894', 2026)], []); assert.equal(not()[0], 'ORBİS listelerinde hiç bulunamadı');
  c('veri.istifler=' + JSON.stringify(eski.v) + ';veri.orbisOzet=' + JSON.stringify(eski.o) + ';HK.rapor=' + JSON.stringify(eski.h) + ';oturum=' + JSON.stringify(eski.r));
});
test('İstifi bulunamayan kalan ebat dosyası yıllar birleşince tek satırda kalıyor', () => {
  const d = (id, ek) => Object.assign({ id, numara: '1894', yil: '', barkod: '', ad: '1894 KALAN.xlsx', kalanEbati: true, elle: true }, ek), r = l => ({ yil: '2026', fazlaEbat: l });
  const b = js('hkRaporBirlestir(' + JSON.stringify([r([d('F')]), r([d('F'), d('G')]), r([d('F'), d('H', { kalanEbati: false }), d('H', { kalanEbati: false })])]) + ').fazlaEbat.map(x=>x.id)');
  assert.deepEqual(b, ['F', 'G', 'H', 'H']);
});
test('ORBİS farkı: kapatılan uyarı kapalı kalıyor, yeni fark çıkınca geri geliyor', () => {
  const ist = (id, no, son, ms) => ({ id, numara: no, yil: 2025, enlem: 42, boylam: 35, durum: 'aktif', olusturma: '2026-01-01 10:00', orbis: { sonKontrol: son, kontrolMs: ms } });
  const kur = (l, ms) => c('veri.istifler=' + JSON.stringify(l) + ';veri.orbisOzet={sonKontrolMs:' + ms + ",sonKontrol:'x'}"), say = () => js('(r=>[r.farkSayisi,r.kapatilan,r.bulunamayan.length])(orbisRaporu())');
  const C = ms => ist('C', '9', 'x', ms), eski = { v: js('veri.istifler'), o: js('veri.orbisOzet||null') }, T = Date.parse('2026-12-22T20:18:00Z'), A = ist('A', '2581', '22.12.2026 17:52', T - 2e7), B = ist('B', '7', '22.12.2026 17:52', T - 2e7);
  c("yerelYaz('farkGorulen',null)"); kur([A, C(T)], T); assert.deepEqual(say(), [1, 0, 1]); assert.ok(c('raporKutusu(orbisRaporu())').includes('Uyarıyı kapat'));
  c("yerelYaz('farkGorulen',orbisRaporu().bulunamayan.map(farkAnahtari))"); assert.deepEqual(say(), [0, 1, 1]); assert.equal(c('raporKutusu(orbisRaporu())'), '');
  kur([A, C(T + 9e7)], T + 9e7); assert.deepEqual(say(), [0, 1, 1]);
  kur([A, B, C(T + 9e7)], T + 9e7); assert.deepEqual(say(), [1, 1, 2]);
  kur([ist('A', '2581', '24.12.2026 10:00', T + 1e8), C(T + 3e8)], T + 3e8); assert.deepEqual(say(), [1, 0, 1]);
  // 2025 listesi yüklenmedi, yalnız 2026 yeniden denetlendi: 2025 istifi fark sayılmaz
  const D = Object.assign(ist('D', '598', 'x', T), { yil: 2026 }); c("yerelYaz('farkGorulen',null)"); kur([A, D], T); assert.deepEqual(say(), [0, 0, 0]);
  // 2025 denetlendi ve kontrol "listede yok" dedi: fark sayılır
  c("personel=()=>true;HK.rapor={tarih:'2026-12-22 23:59:00',bilgiEksik:[{haritaId:'A'}]}"); assert.deepEqual(say(), [1, 0, 1]); c('HK.rapor=null');
  c("yerelYaz('farkGorulen',null);veri.istifler=" + JSON.stringify(eski.v) + ';veri.orbisOzet=' + JSON.stringify(eski.o));
});
test('Silinen istif, silmeden önce istenmiş eski listeyle geri gelmiyor', () => {
  c("silinenler.clear();silinenler.set('S1',0);silinenler.set('S2',1000)");
  const say = an => js("silinenleriAyikla([{id:'S1'},{id:'S2'},{id:'S3'}]," + an + ").map(x=>x.id)");
  assert.deepEqual(say(900), ['S3']); assert.deepEqual(say(1100), ['S2', 'S3']);   // sonradan istenen liste geçerlidir (çöp kutusundan geri alma)
  c('silinenler.clear()');
});
test('Depo sınırına uzaklık: içeride 0, uzakta metre', () => {
  assert.equal(c('sinirdanUzaklik([41.9505,34.7605])'), 0); assert.ok(c('sinirdanUzaklik([41.96,34.78])') > 1000);
});
test('Depo dışında telefon konumuyla kayıt engelleniyor', () => {
  c('sefPlaniVerisi=null'); const k = (n, d) => c('konumSorunu(' + JSON.stringify(n) + ',' + d + ')');
  assert.equal(k([41.9505, 34.7605], 8), ''); assert.ok(/^Depoya .* uzaktasınız/.test(k([42.05, 34.85], 8))); assert.ok(/^Depoya/.test(k([42.05, 34.85], 100)));
  assert.ok(/net değil/.test(k([41.9505, 34.7605], 100)));
  const g = Math.min(...js('AYARLAR.DEPO_CEVRESI').map(q => q[0])), b = js('AYARLAR.DEPO_CEVRESI').find(q => q[0] === g)[1], asagi = m => [g - m / 110540, b];
  assert.equal(k(asagi(150), 8), ''); assert.ok(/^Depoya/.test(k(asagi(260), 8)));   // sınır 200 metre
});
test('Gidilen rota: kendine yakın geçen yolda ileri atlamıyor', () => {
  c('nav.rota=[[41.95,34.76],[41.95,34.762],[41.9501,34.762],[41.9501,34.76]];nav.kum=adimlariCikar(nav.rota).kum;nav.gidilen=20');
  const m = c('rotadakiYer([41.95006,34.7604]).m'); assert.ok(m > 20 && m < 60, 'bulunan: ' + m); c('nav.rota=[];nav.kum=[];nav.gidilen=0');
});
test('Satış durumu ORBİS\'in yedi durumunu aynen gösteriyor', () => {
  const g = (durum, ek) => c('satisYazisi(' + JSON.stringify(Object.assign({ orbis: { durum, satisTarihi: '' } }, ek)) + ')');
  assert.deepEqual(['Yeni İstif', 'İhaleye Eklendi', 'İhalesi Yapıldı - Satışı Gerçekleşti', 'İhalesi Yapıldı - Satışı Gerçekleşmedi', 'Nakledildi', 'Kısmen Nakledildi', 'İhaleden Çıkarıldı'].map(x => g(x)),
    ['Yeni istif', 'İhaleye eklendi', 'İhalesi yapıldı, satışı gerçekleşti', 'İhalesi yapıldı, satışı gerçekleşmedi', 'Nakledildi', 'Kısmen nakledildi', 'İhaleden çıkarıldı']);
  assert.equal(c("satisYazisi({orbis:{durum:'Kısmen Nakledildi',satisTarihi:'01.12.2026'}})"), 'Kısmen nakledildi · satış tarihi 01.12.2026');
  assert.equal(g('Yeni İstif', { esatis: { ihaleTarihi: '23.12.2026' } }), 'İhalesi yapıldı, satışı gerçekleşti · 23.12.2026 (kaynak: E-SATIŞ)');
  assert.equal(c('satisYazisi({})'), 'ORBİS verisi yok'); assert.equal(g('Başka Durum'), 'Başka Durum');
});
test('Satılıp bekleyen istifler alıcıya göre, en uzun bekleyen üstte', () => {
  const eski = js('veri.istifler'), g = n => { const t = new Date(Date.now() - n * 864e5); return [t.getDate(), t.getMonth() + 1, t.getFullYear()].map(x => String(x).padStart(2, '0')).join('.'); };
  const S = (id, durum, alan, gun, ek) => Object.assign({ id, numara: '.' + id + '.', yil: 2026, durum: 'aktif', adet: 10, hacim: 5, orbis: { durum, alan, satisTarihi: gun === null ? '' : g(gun) } }, ek), VAR = 'İhalesi Yapıldı - Satışı Gerçekleşti';
  c('veri.istifler=' + JSON.stringify([S('1', VAR, 'A LTD', 3), S('2', VAR, 'B  LTD', 90), S('3', VAR, 'b ltd', 10), S('4', 'Kısmen Nakledildi', 'A LTD', 40, { durum: 'yarim', kalanAdet: 4, kalanHacim: 2 }),
    S('5', 'Yeni İstif', '', null), S('6', 'İhalesi Yapıldı - Satışı Gerçekleşmedi', '', null), S('7', VAR, 'A LTD', 99, { durum: 'sevk' }), S('8', 'Yeni İstif', '', null, { esatis: { kazanan: 'C LTD', onayTarihi: g(0) } })]));
  const l = js('satilanGruplari("")'); assert.deepEqual(l.map(x => [x.ad, x.gun, x.l.map(y => y.no).join()]), [['B LTD', 90, '2,3'], ['A LTD', 40, '4,1'], ['C LTD', 0, '8']]);
  assert.equal(l[1].adet, 14); assert.equal(l[1].m3, 7); assert.equal(js('satilanGruplari("c ltd")').length, 1); assert.equal(js('satilanTablosu()').length, 6);
  assert.deepEqual(js("(t=>[t.l,t.top])(satilanSirketTablosu(satilanGruplari('')))"), [[['B LTD', 2, 20, 10], ['A LTD', 2, 14, 7], ['C LTD', 1, 10, 5]], ['Toplam', 5, 44, 22]]);
  c('sbTarihSec(1)'); assert.deepEqual(js('satilanGruplari("").map(x=>x.ad+x.l.length)'), ['A LTD1', 'C LTD1']);   // son 7 gün: bugün satılan da, 3 gün önce satılan da var
  c("SB.bas='';SB.bit=sbAraliklar()[2][1]"); assert.deepEqual(js('satilanGruplari("").map(x=>x.ad+x.l.length)'), ['B LTD1', 'A LTD1']); assert.equal(js('satilanTablosu()').length, 3); c("SB.bas=SB.bit=''");
  c('veri.istifler=' + JSON.stringify(eski));
});
test('Boş yerler: iki sıralı parselde boşluk ve sığacak istif sayısı', () => {
  // 65 m uzunluğunda, 20 m eninde parsel: sıra başına en çok 9-10 istif; yön harita açısına göre (ekranda yatay)
  const a = c('AYARLAR.HARITA_ACISI') * Math.PI / 180, k = 111320 * Math.cos(41.95 * Math.PI / 180), n = (t, v) => [41.95 + (t * Math.sin(a) + v * Math.cos(a)) / 110540, 34.76 + (t * Math.cos(a) - v * Math.sin(a)) / k];
  const dik = (g, y) => [n(0, 0), n(g, 0), n(g, y), n(0, y)], S = (t, v, durum) => { const q = n(t, v); return { enlem: q[0], boylam: q[1], durum: durum || 'aktif' }; };
  const h = (p, l) => js('bosYerHesapla(' + JSON.stringify([{ ad: 'X', noktalar: p }]) + ',' + JSON.stringify(l) + ')')[0], bas = dik(65, 20);
  let r = h(bas, []); assert.equal(r.durum, 'bos'); assert.equal(r.yer, 18); assert.equal(r.bosluk.length, 2);
  assert.equal(h(bas, [S(30, 2, 'sevk')]).sayi, 0); assert.equal(h(bas, [S(30, -30)]).sayi, 0); assert.equal(h(bas, [S(30, -3)]).sayi, 1);
  const alt = Array.from({ length: 10 }, (_, i) => S(3.25 + i * 6.5, 2)), ust = Array.from({ length: 10 }, (_, i) => S(3.25 + i * 6.5, 11));
  r = h(bas, alt); assert.equal(r.yer, 9); assert.ok(Math.abs(r.oran - .5) < .01); assert.equal(r.bosluk.length, 1);
  const orta = r.bosluk[0].noktalar.reduce((x, q) => x + ((q[0] - 41.95) * 110540 * Math.cos(a) - (q[1] - 34.76) * k * Math.sin(a)) / 4, 0); assert.ok(Math.abs(orta - 15) < .5, 'boşluk üst sırada olmalı: ' + orta);
  assert.equal(r.istifli.length, 1); assert.equal(h(bas, []).istifli.length, 0); assert.equal(h(bas, [S(30, 2)]).istifli.length, 1);
  r = h(bas, alt.concat(ust)); assert.equal(r.durum, 'dolu'); assert.equal(r.yer, 0);
  assert.equal(h(dik(65, 60), alt).durum, 'buyuk');
  // Konumu olan her istifin yeri çizilir: sıralı, geniş, hesaplanmayan parselde ve parsel dışında
  const yerler = (ad, p, l) => js('(l=>l[0].tek.length+"+"+l.disi.length)(bosYerHesapla(' + JSON.stringify([{ ad, noktalar: p }]) + ',' + JSON.stringify(l) + '))'), dort = [S(30, 2), S(31, 2), S(30, -3), S(30, -30), S(20, 5, 'sevk')];
  assert.equal(yerler('X', bas, dort), '3+1'); assert.equal(yerler('A14', dik(65, 60), dort), '3+1'); assert.equal(yerler('C1', dik(65, 60), dort), '3+1');
  // Geniş parsel: 80 x 60 m boş alan 4800 m²; istif ve içinden geçen yol yerden düşer, dar aralık sayılmaz
  const hg = (l, yol) => js('bosYerHesapla(' + JSON.stringify([{ ad: 'C1', noktalar: dik(80, 60) }]) + ',' + JSON.stringify(l) + ',' + JSON.stringify(yol || []) + ')')[0];
  r = hg([]); assert.equal(r.durum, 'bos'); assert.ok(Math.abs(r.yer - 56) <= 1, 'yer ' + r.yer); const bosAlan = r.alan;
  r = hg([S(40, 30)]); assert.equal(r.durum, 'cok'); assert.equal(r.istifli.length, 1); assert.ok(Math.abs(bosAlan - r.alan - 64) <= 17, 'alan ' + r.alan);
  assert.ok(hg([S(40, 30), S(53, 30)]).alan < r.alan - 64); assert.ok(hg([], [{ noktalar: [n(0, 30), n(80, 30)] }]).alan < bosAlan - 400);
  r = hg([], [{ noktalar: [n(-20, -2), n(100, -2)] }]); assert.equal(r.alan, bosAlan); assert.equal(r.yol.length, 0);
});
test('Alıcı adıyla arama: Türkçe harf farkı yok, nakledilen ve misafir hariç', () => {
  const eski = js('veri.istifler'), S = (id, alan, ek) => Object.assign({ id, numara: id, yil: 2026, durum: 'aktif', orbis: { alan } }, ek);
  c("oturum={rol:'kullanici',yetkiler:{}};veri.istifler=" + JSON.stringify([S('1', 'IŞIK ORMAN ÜRÜNLERİ'), S('2', 'Işık  Orman Ürünleri'), S('3', 'ÇINAR İNŞAAT'), S('4', 'ÇINAR İNŞAAT', { durum: 'sevk' }), S('5', '')]));
  const a = q => js('araAlici(' + JSON.stringify(q) + ')').map(x => [x.ad, x.l.map(s => s.id).join()]);
  assert.deepEqual(a('isik orman'), [['IŞIK ORMAN ÜRÜNLERİ', '1,2']]); assert.deepEqual(a('İnşaat çın'), [['ÇINAR İNŞAAT', '3']]); assert.deepEqual(a('insaat'), a('İNŞAAT')); assert.deepEqual([a('1034'), a('o'), a('yok')], [[], [], []]);
  c("oturum.rol='misafir'"); assert.deepEqual(a('orman'), []);
  c("oturum.rol='kullanici';veri.istifler=" + JSON.stringify(eski));
});
test('Şirket süzgeci: satış, tam ya da yarım ve en çok m³ olan boy birlikte uygulanır', () => {
  assert.equal(c('enCokBoy([{boy:2,m3:5},{boy:2.5,m3:4},{boy:3,m3:3},{boy:3,m3:4},{boy:4,m3:1}])'), 3);
  const eski = js('veri.istifler'), S = (id, ek, d) => Object.assign({ id, numara: id, yil: 2026, durum: 'aktif', enlem: 41.95, boylam: 34.76, adet: 10, hacim: 5, orbis: { alan: 'ÇINAR İNŞAAT', durum: d || 'İhalesi yapıldı, satışı gerçekleşti' } }, ek);
  c("oturum={rol:'kullanici',yetkiler:{ebat:true}};veri.istifler=" + JSON.stringify([S('1'), S('2', { durum: 'yarim', kalanAdet: 4 }), S('3', {}, 'İhalesi yapıldı, satışı gerçekleşmedi'), S('4', { durum: 'sevk' }), S('5', { enlem: null })]));
  const b = o => { c('Object.assign(suz,{k:"cinar insaat",satis:null,istif:null,boy:null},' + JSON.stringify(o) + ');suzKur()'); const r = js('yalniz.slice()').join(); c('yalniz=null'); return r; }, V = c('SATIS_VAR');
  c("veri.istifler.forEach((s,i)=>{if(i<2)BOYLAR.d[s.id]={i:boyImza(s),b:[3,2.5][i],t:Date.now()}})");
  assert.deepEqual([b({}), b({ satis: V }), b({ satis: V, istif: 'Yarım' }), b({ istif: 'Tam' }), b({ boy: 3 }), b({ boy: 2.5, istif: 'Tam' })], ['1,2,3', '1,2', '2', '1,3', '1', '']);
  assert.equal(c('boyOkunan(veri.istifler[2])'), null); c('veri.istifler[1].kalanAdet=3'); assert.equal(c('boyOkunan(veri.istifler[1])'), null);   // istif değişince boy yeniden okunur
  c("BOYLAR.d={};Object.assign(suz,{k:'',boy:null,istif:null,satis:null});oturum.rol='kullanici';veri.istifler=" + JSON.stringify(eski));
});
test('Hazır boy listesi: doğru dosya seçiliyor, ortak ya da başka yılın dosyası alınmıyor', () => {
  const eski = js('veri.istifler'), S = (id, ek) => Object.assign({ id, numara: id, yil: 2026, durum: 'aktif', enlem: 41.95, boylam: 34.76, adet: 10, hacim: 5 }, ek), F = (ad, klasor, boy, adet, m3) => ({ ad, klasor, boy, adet, m3 });
  c("oturum={rol:'kullanici',yetkiler:{ebat:true}};BOYLAR.d={};veri.istifler=" + JSON.stringify([S('1'), S('2', { durum: 'yarim', kalanAdet: 4, kalanHacim: 2 }), S('3'), S('4'), S('5', { durum: 'yarim', kalanAdet: 4, kalanHacim: 2 })]));
  c('boyListeUygula(' + JSON.stringify([F('1.xlsx', '2025 EBATLAR', 9, 10, 5), F('1.xlsx', '2026 Yılı Barkodlu (1-500)', 8, 10, 5), F('1 2026.xlsx', '2026 EBATLAR', 3, 10, 5), F('2.xlsx', '2026 EBATLAR', 7, 10, 5), F('2 KALAN.xlsx', 'DEPODA KALAN - EBATLAR', 2.5, 4, 2), F('3-4.xlsx', '2026 EBATLAR', 4, 20, 10), F('4.xlsx', '2026 EBATLAR', 6, 9, 5), F('5 KALAN.xlsx', 'DEPODA KALAN - EBATLAR', 4, 6, 3)]) + ')');
  assert.deepEqual(js('veri.istifler.map(boyOkunan)'), [3, 2.5, null, 6, null]);
  c("BOYLAR.d={};oturum.rol='kullanici';veri.istifler=" + JSON.stringify(eski));
});
test('Favoriler yakından uzağa sıralanıyor, yeri olmayan sonda', () => {
  const eski = js('veri.istifler'); c("oturum={rol:'kullanici',yetkiler:{}};veri.istifler=[{id:'U',numara:'1',enlem:41.9512,boylam:34.7605},{id:'Y',numara:'2',enlem:41.9506,boylam:34.7605},{id:'N',numara:'3',enlem:null,boylam:null},{id:'X',numara:'4',enlem:41.9505,boylam:34.7605}]");
  c("FAV.d={liste:['U','Y','N','SİLİNMİŞ'],bekleyen:{}};canli.okuma={_ms:Date.now(),coords:{latitude:41.9505,longitude:34.7605}}"); const l = () => js('favSirali().map(x=>x.s.id)');
  assert.deepEqual(l(), ['Y', 'U', 'N']); c('canli.okuma.coords.latitude=41.9513'); assert.deepEqual(l(), ['U', 'Y', 'N']); assert.equal(c('favBaslangic().kapi'), false);
  c('canli.okuma.coords.latitude=42.05'); assert.equal(c('favBaslangic().kapi'), true);
  c("FAV.d.bekleyen={X:true,U:false}"); assert.deepEqual(l().sort(), ['N', 'X', 'Y']); c("__p=personel;personel=()=>false"); assert.deepEqual(l(), []); c('personel=__p');
  c("canli.okuma=null;oturum.rol='kullanici';veri.istifler=" + JSON.stringify(eski));
});
test('Favori: gönderilirken yapılan değişiklik kaybolmuyor, bağlantı yoksa bekliyor', async () => {
  hazirla(); c("FAV.d={liste:[],bekleyen:{}};FAV.gidiyor=false;__i=[];__eskiApi=api;api=(i,e)=>{__i.push(e);if(__i.length===1)FAV.d.bekleyen.A=false;return Promise.resolve({favoriler:__i.length===1?['A']:[]})};FAV.d.bekleyen={A:true}");
  await c('favGonder()'); await new Promise(r => setImmediate(r)); assert.deepEqual(js('__i.map(x=>[x.ekle,x.cikar])'), [[['A'], []], [[], ['A']]]); assert.deepEqual(js('FAV.d'), { liste: [], bekleyen: {} });
  c("api=()=>Promise.reject(Object.assign(new Error('ağ'),{baglanti:true}));FAV.d.bekleyen={B:true}"); await c('favGonder()'); assert.deepEqual(js('FAV.d.bekleyen'), { B: true });
  c("favAl(['Z'],FAV.ms-1)"); assert.deepEqual(js('FAV.d.liste'), []); await new Promise(r => setImmediate(r)); c("favAl(['Z'],Date.now()+1)"); assert.deepEqual(js('FAV.d.liste'), ['Z']);
  c("api=__eskiApi;FAV.d={liste:[],bekleyen:{}}");
});
test('İstifi bul: yön yazısı ve yakınlık durumu', () => {
  assert.deepEqual([0, 350, 45, -45, 90, 270, 140, 220, 180].map(a => c('bulYonYazi(' + a + ')')), ['önünüzde', 'önünüzde', 'sağ önünüzde', 'sol önünüzde', 'sağınızda', 'solunuzda', 'sağ arkanızda', 'sol arkanızda', 'arkanızda']);
  const h = (m, d, e) => c('bulHali(' + m + ',' + d + ',' + JSON.stringify(e || '') + ')');
  assert.deepEqual([h(42, 4), h(14, 4), h(6, 4), h(5, 4), h(9, 10), h(12, 10)], ['uzak', 'yakin', 'yakin', 'vardi', 'vardi', 'yakin']);
  assert.equal(h(12, 4, 'vardi'), 'vardi'); assert.equal(h(14, 4, 'vardi'), 'yakin'); assert.equal(h(18, 4, 'yakin'), 'yakin'); assert.equal(h(18, 4, 'uzak'), 'uzak');
});
test('İstifi bul: yalnız gidilen istifte, 30 metrede bir kez açılıyor', () => {
  const eski = js('veri.istifler'); c("oturum={rol:'kullanici',yetkiler:{}};__e=bulEngel;__a=bulAc;__u=bulUyar;bulUyar=()=>{};__ac=[];bulAc=id=>{__ac.push(id)};bulEngel=()=>false;yalniz=null;bul.id=null;bul.kapali.clear();bul.gezilen.clear();yerelYaz('duzen',null)");
  c("veri.istifler=[{id:'H',numara:'1',yil:2026,durum:'aktif',enlem:41.95,boylam:34.76},{id:'F',numara:'2',yil:2026,durum:'aktif',enlem:41.95,boylam:34.76}]");
  const git = (m, d) => js('(bul.okuma=null,canli.okuma={_ms:Date.now(),coords:{latitude:' + (41.95 + m / 111195) + ',longitude:34.76,accuracy:' + (d || 5) + '}},__ac.length=0,bulKonum(canli.okuma),__ac)');
  assert.deepEqual(git(10), []);   // seçilmemiş istifin yanından geçiliyor
  c("nav.aktif=true;nav.hedefId='H';nav.depoDisi=false;nav.ciziliyor=false");
  assert.deepEqual(git(32), []); assert.deepEqual(git(28), ['H']); assert.deepEqual(git(28, 60), []);
  c("bul.kapali.add('H')"); assert.deepEqual(git(20), []); assert.deepEqual(git(50), []); assert.deepEqual(git(20), ['H']);
  c('duzenYaz({bul:false})'); assert.deepEqual(git(20), []); c("yerelYaz('duzen',null)");
  c("nav.aktif=false;FAV.d={liste:['F'],bekleyen:{}};yalniz=null"); assert.deepEqual(git(20), []);
  c("yalniz=['F'];yalniz.fav=new Map([['F',1]])"); assert.deepEqual(git(20), ['F']); c("bul.gezilen.add('F')"); assert.deepEqual(git(20), []);
  c("bulEngel=__e;bulAc=__a;bulUyar=__u;yalniz=null;nav.hedefId=null;canli.okuma=null;bul.okuma=null;bul.gezilen.clear();bul.kapali.clear();FAV.d={liste:[],bekleyen:{}};veri.istifler=" + JSON.stringify(eski));
});
test('Yakındaki istifler: en yakın üç istif, nakledilen ve yeri olmayan çıkmaz, sıra konum oynayınca değişmez', () => {
  const i = (id, m, x) => Object.assign({ id, numara: id, yil: 2026, durum: 'aktif', enlem: 41.95 + m / 111195, boylam: 34.76 }, x);
  const sec = (l, duran) => js('yakinSec(' + JSON.stringify(l) + ',[41.95,34.76],' + JSON.stringify(duran || []) + ').map(x=>x.s.id)');
  const l = [i('D', 40), i('B', 12), i('S', 1, { durum: 'sevk' }), i('Y', 0, { enlem: '', boylam: '' }), i('A', 10), i('C', 30)];
  assert.deepEqual(sec(l), ['A', 'B', 'C']); assert.deepEqual(sec([i('C', 30), i('D', 28), i('A', 1), i('B', 2)], ['A', 'B', 'C']), ['A', 'B', 'C']);
  assert.deepEqual(sec([i('C', 30), i('D', 26), i('A', 1), i('B', 2)], ['A', 'B', 'C']), ['A', 'B', 'D']);
});
test('Yakındaki istifler: barkod ve yıl yalnız aynı numaradan iki tane varsa yazar, misafire alıcı sözü yazılmaz', () => {
  const eski = js('veri.istifler'), P = (id, no, bk, yil) => ({ id, numara: no, barkod: bk, yil, durum: 'aktif', hacim: 12.5, enlem: 41.95, boylam: 34.76 });
  const h = (rol, i) => c("oturum={rol:'" + rol + "',yetkiler:{}};yakinHtml({s:veri.istifler[" + i + "],m:18.4})");
  c('veri.istifler=' + JSON.stringify([P('a', '7', 'Barkodlu', 2026), P('b', '7', 'Barkodsuz', 2026), P('c', '8', 'Barkodsuz', 2026), P('d', '8', 'Barkodsuz', 2027)]));
  assert.ok(/>barkodlu</.test(h('kullanici', 0)) && /12,500 m³/.test(h('kullanici', 0)) && />18 m</.test(h('kullanici', 0)) && /Alıcısı yok/.test(h('kullanici', 0)));
  assert.ok(!/barkodsuz/.test(h('kullanici', 2)) && /2026/.test(h('kullanici', 2))); c('var _p=personel;personel=()=>false'); assert.ok(!/Alıcı/.test(h('misafir', 0))); c('personel=_p');
  c('veri.istifler=' + JSON.stringify(eski));
});
test('Sesli yol gösterme: ilk söz numarayla, sonra yaklaştıkça ya da yön değişince; varışta bir kez', () => {
  const s = (e, y) => c('bulSoz(' + JSON.stringify(e) + ',' + JSON.stringify(Object.assign({ no: '1131', m: 41, a: 90, hal: 'uzak', net: true, ms: 100000 }, y)) + ')');
  const son = { m: 41, a: 90, hal: 'uzak', ms: 90000 };
  assert.equal(s({}, {}), '1131, 40 metre, sağınızda.'); assert.equal(s({}, { a: null }), '1131, 40 metre.');
  assert.equal(s(son, { m: 36 }), ''); assert.equal(s(son, { m: 30 }), '30 metre, sağınızda.'); assert.equal(s(son, { m: 30, ms: 92000 }), '');
  assert.equal(s(son, { a: 65 }), ''); assert.equal(s(son, { a: 5 }), '40 metre, önünüzde.'); assert.equal(s(Object.assign({}, son, { a: 350 }), { a: 10 }), '');
  assert.equal(s(son, { net: false }), 'Konum net değil, birkaç saniye bekleyin.'); assert.equal(s({ hal: 'zayif', ms: 1 }, { net: false }), ''); assert.equal(s({ hal: 'zayif', ms: 99000 }, {}), '1131, 40 metre, sağınızda.');
  assert.equal(s(son, { hal: 'vardi', m: 4, ms: 90500 }), 'Buradasınız. İstif 1131. Numarayı kontrol edin.'); assert.equal(s({ hal: 'vardi', m: 4, a: 0, ms: 1 }, { hal: 'vardi', m: 5 }), '');
});
test('Pusula gerçek kuzeye göre okunuyor', () => {
  assert.equal(c('pusulaAcisi({webkitCompassHeading:90})'), 96.5); assert.equal(c('pusulaAcisi({webkitCompassHeading:-1})'), null); assert.equal(c('pusulaAcisi({alpha:10,absolute:false})'), null); assert.equal(c('pusulaAcisi({alpha:0,absolute:true})'), 6.5);
});
test('Söylenen sayılar rakama çevriliyor', () => {
  const s = (t, no, yil) => { const x = js('sozCoz(' + JSON.stringify(t) + ')'); assert.deepEqual([t, x.no, x.yil], [t, no, yil || null]); };
  s('istif kırk iki', '42'); s('İstif 42', '42'); s('dokuz yüz yetmiş iki', '972'); s('bin otuz iki', '1032'); s('dokuz yedi iki', '972'); s('9 7 2', '972'); s('bir sıfır üç iki', '1032'); s('10 32', '1032'); s('1.032', '1032');
  s('iki bin yirmi altı dokuz yüz yetmiş iki', '972', 2026); s('2026 yılı 972', '972', 2026); s("972'yi göster", '972'); s('yüz', '100'); s('bin yüz on bir', '1111'); s('bin', '1000'); s('iki bin', '2000'); s('beş bin', '5000'); s('yüzkırkbeş', '145'); s('on', '10'); s('2 bin 26', '2026'); s('bin sekiz yüz doksan beş', '1895');
});
test('Sesle arama numarayı, cinsi ve alıcıyı buluyor', () => {
  const eski = js('veri.istifler'); c("oturum={rol:'kullanici',yetkiler:{}};veri.istifler=[{id:'1',numara:'42',yil:2026,durum:'aktif',agacTuru:'Göknar',urunCinsi:'Kağıtlık Odun'},{id:'2',numara:'.972.',yil:2026,durum:'aktif',agacTuru:'Göknar',urunCinsi:'3. Sınıf Normal Boy Tomruk',orbis:{alan:'KIRK ORMAN'}},{id:'3',numara:'972',yil:2025,durum:'aktif',agacTuru:'Kayın',urunCinsi:'Kâğıtlık Odun'},{id:'4',numara:'7',yil:2026,durum:'sevk',agacTuru:'Göknar',urunCinsi:'Kağıtlık Odun'}]");
  const g = (...t) => { const b = js('sesliBul(' + JSON.stringify(t) + ')'); return b && [b.q, b.no.map(x => x.id).join()]; }, k = q => js('araBul(' + JSON.stringify(q) + ').gruplar').map(x => x.l.map(s => s.id).join());
  assert.deepEqual(g('istif kırk iki'), ['42', '1']); assert.deepEqual(g('istif kırk üç', 'istif kırk iki'), ['42', '1']); assert.deepEqual(g('dokuz yüz yetmiş iki'), ['972', '2,3']); assert.deepEqual(g('iki bin yirmi beş dokuz yüz yetmiş iki'), ['2025 972', '3']);
  assert.deepEqual(g('972 barkodsuz')[1], '3'); assert.deepEqual(g('olmayan söz'), null);
  assert.deepEqual(k('göknar kağıtlık'), ['1']); assert.deepEqual(k('kağıtlık'), ['1', '3']); assert.deepEqual(k('göknar üçüncü sınıf tomruk'), ['2']); assert.deepEqual(k('kırk orman'), ['2']); assert.deepEqual(js("araBul('istif 42').no").map(x => x.id), ['1']);
  const q = g('972 barkodsuz 2025')[0]; assert.deepEqual(js('araBul(' + JSON.stringify(q) + ').no').map(x => x.id), ['3']);
  c("oturum.rol='misafir'"); assert.deepEqual(k('kırk orman'), []); assert.deepEqual(k('göknar kağıtlık'), ['1']); c("oturum.rol='kullanici';veri.istifler=" + JSON.stringify(eski));
});
const api = f => { ortam.__api = f; c('api=(i,e)=>i==="istifKaydet"?__api(e):Promise.reject(Object.assign(new Error("ağ"),{baglanti:true}))'); };
const red = y => Promise.reject(Object.assign(new Error('red'), { yanit: y }));
test('Kuyruk başkasının değişikliğini sormadan ezmiyor', async () => {
  hazirla(); const g = []; api(e => { g.push(e); return red({ degismis: true }); }); c("kuyrugaEkle({id:'S1',numara:'1',yil:2026,not:'benim'})"); await c('kuyruguGonder()');
  assert.equal(g[0].zorla, false); const q = js('kuyruk()'); assert.equal(q.length, 1); assert.equal(q[0].tur, 'degismis');
});
test('Taşıma, sunucudaki son bilgilerin üstüne yalnız konumu yazıyor', async () => {
  hazirla(); const g = []; api(e => { g.push(e); return g.length === 1 ? red({ degismis: true, guncel: { id: 'S1', not: 'başkasının', degistirme: 'z' } }) : Promise.resolve({ istif: e.istif }); });
  c("kuyrugaEkle({id:'S1',numara:'1',yil:2026,enlem:42,boylam:35,not:'benim'},true)"); await c('kuyruguGonder()');
  assert.equal(g[1].istif.not, 'başkasının'); assert.equal(g[1].istif.enlem, 42); assert.equal(js('kuyruk()').length, 0);
});
test('Bağlantı koparsa kuyruk olduğu gibi duruyor', async () => {
  hazirla(); api(() => Promise.reject(Object.assign(new Error('ağ'), { baglanti: true }))); c("kuyrugaEkle({id:'',numara:'1',yil:2026}); kuyrugaEkle({id:'',numara:'2',yil:2026})"); await c('kuyruguGonder()');
  assert.equal(js('kuyruk()').filter(x => !x.sorun).length, 2);
});

test('Yazdır düğmeleri tek yerden geçiyor; bilgisayarda tarayıcı, iPhone\'da PDF', () => {
  assert.equal((html.match(/window\.print\(\)/g) || []).length, 1);
  c("var __b=0,__p=0;window.print=()=>__b++;pdfPenceresi=()=>__p++"); const eski = ortam.navigator.userAgent;
  c("yazdirAc('x')"); assert.deepEqual(js('[__b,__p]'), [1, 0]); ortam.navigator.userAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'; c("yazdirAc('x')"); ortam.navigator.userAgent = eski; assert.deepEqual(js('[__b,__p]'), [1, 1]);
});

test('Aynı numaralı öteki istif söyleniyor, nakledilen sayılmıyor', () => {
  const eski = js('veri.istifler'), kur = (...l) => c('veri.istifler=' + JSON.stringify(l.map((x, i) => Object.assign({ id: 'I' + i, numara: '898', yil: 2026, durum: 'aktif', enlem: 41.95, boylam: 34.76, _parsel: 'B7' }, x)))), k = () => c('ikizKutusu(veri.istifler[0])');
  kur({}, { numara: '1898' }, { durum: 'sevk', numara: '.898.' }); assert.equal(k(), '');
  kur({}, { numara: '.898.', _parsel: 'C3' }); assert.match(k(), /Bu istif: barkodsuz, B7 parselinde/); assert.match(k(), /Öteki: barkodlu, C3 parselinde/); assert.match(k(), /İkisini haritada göster/); assert.doesNotMatch(k(), /iki kez/);
  kur({}, { yil: 2027, enlem: '', boylam: '' }); assert.match(k(), /Öteki: 2027 yılı, barkodsuz, haritada yeri seçilmemiş/); assert.doesNotMatch(k(), /haritada göster/);
  kur({}, {}); assert.match(k(), /iki kez eklenmiş/);
  c('veri.istifler=' + JSON.stringify(eski));
});
test('Yer mesajında alıcı ve fiyat yok, kalan miktar yazıyor', () => {
  const s = { id: 'A', numara: '.1250.', yil: 2026, durum: 'yarim', adet: 84, hacim: 16.42, kalanAdet: 51, kalanHacim: 9.902, agacTuru: 'Göknar', urunCinsi: 'Tomruk', _parsel: 'B7', enlem: 41.95, boylam: 34.76, orbis: { alan: 'KIRK ORMAN' }, esatis: { kazanan: 'KIRK ORMAN', tutar: 5 } };
  assert.equal(c('yerMesaji(' + JSON.stringify(s) + ')'), 'TARAKÇI Orman Deposu\nİstif 1250 (2026, barkodlu)\nYeri: B7 parseli\nGöknar Tomruk\n51 adet · 9,902 m³\nYol tarifi: https://www.google.com/maps/dir/?api=1&destination=41.95,34.76');
  assert.match(c('yerGonderDugme(' + JSON.stringify(s) + ')'), /href="whatsapp:\/\/send\?text=TARAK/);   // bilgisayar; telefonda wa.me kalır
  assert.match(html, /if \(!SES_TELEFON\) return '<a[^\n]*whatsapp:[^\n]*\n[^\n]*https:\/\/wa\.me/);
  assert.equal(c('yerGonderDugme(' + JSON.stringify(Object.assign({}, s, { durum: 'sevk' })) + ')'), ''); assert.doesNotMatch(c('yerGonderDugme(' + JSON.stringify(Object.assign({}, s, { enlem: 42.1 })) + ')'), /wa\.me|whatsapp:/);
});
test('Ebat toplamı: adet birebir, m³ yuvarlama payıyla; kalan dosyası kalanla karşılaştırılıyor', () => {
  const T = { id: 'A', numara: '1006', yil: 2026, durum: 'aktif', adet: 97, hacim: 14.602, orbis: { sonKontrol: 'x' } }, Y = Object.assign({}, T, { durum: 'yarim', kalanAdet: 23, kalanHacim: 10.983 });
  const f = (s, ad, klasor, adet, m3) => js('ebatFarki(' + JSON.stringify(s) + ',' + JSON.stringify({ ad, klasor }) + ',' + JSON.stringify([{ adet, m3 }]) + ')'), Q = '2026 Yılı ( 1001-1500 )', K = 'DEPODA KALAN - EBATLAR';
  assert.equal(f(T, '1006.xlsx', Q, 97, 14.602), null); assert.equal(f(T, '1006.xlsx', Q, 97, 14.7), null);
  assert.equal(f(T, '1006.xlsx', Q, 94, 14.128), "Ebat dosyasında 94 adet, ORBİS'te 97 adet var. Dosya 3 adet eksik.");
  assert.equal(f(T, '1006.xlsx', Q, 97, 15.602), "Ebat dosyasında 15,602 m³, ORBİS'te 14,602 m³ var. Dosya 1,000 m³ fazla.");
  assert.equal(f(Y, '1006 KALAN.xlsx', K, 23, 10.983), null); assert.match(f(Y, '1006 KALAN.xlsx', K, 97, 14.602), /ORBİS'e göre depoda 23 adet var. Dosya 74 adet fazla/); assert.equal(f(Y, '1006.xlsx', Q, 97, 14.602), null);
  assert.equal(f(T, '1006-1007.xlsx', Q, 5, 1), null); assert.match(f(T, '2026 1006 (2).xlsx', Q, 5, 1), /5 adet/); assert.equal(f({ id: 'B', numara: '7', yil: 2026, durum: 'aktif' }, '7.xlsx', Q, 5, 1), null);
});

test('Haritadan silinmiş defter satırları ayrı bölümde, yılların raporu birleşince kaybolmuyor', () => {
  const x = (yil, numara) => ({ anahtar: 'T-' + yil + '-' + numara, haritaId: 'P' + numara, yil, numara, barkod: 'Barkodsuz', cins: 'Kayın', adet: 155, m3: 22.788, kalanAdet: 0, kalanM3: 0, defterDurumu: 'Depoda', grup: 'ORBİS: tamamı nakledildi' });
  const r = js('hkRaporBirlestir(' + JSON.stringify([{ yil: '2027', pinsiz: [x('2027', '11')], arsivDoldurulan: [] }, { yil: '2026', pinsiz: [x('2026', '1894')], arsivDoldurulan: [{ yil: '2026', numara: '1138' }] }]) + ')');
  assert.deepEqual(r.pinsiz.map(y => y.numara), ['11', '1894']); assert.equal(r.arsivDoldurulan.length, 1);
  assert.match(c('hkBakilacak(' + JSON.stringify(r) + ')'), /2 istif/); assert.equal(js("HK_BOLUMLER.filter(b=>b.k==='pinsiz')").length, 1);
});

test('ORBİS\'te henüz olmayan yeni pin uyarı değil bekleyen kayıt, yıllar birleşince bir kez yazılıyor', () => {
  const x = { anahtar: 'T', haritaId: 'P1', yil: '2026', numara: '9995', barkod: 'Barkodsuz', cins: '', adet: 0, m3: 0, grup: "ORBİS'te henüz yok" };
  const r = js('hkRaporBirlestir(' + JSON.stringify([{ yil: '2027', orbisteYok: [x], numaraDegisen: [] }, { yil: '2026', orbisteYok: [x], numaraDegisen: [{ yil: '2026', numara: '1927', yeniNumara: '1924', barkod: 'Barkodsuz' }] }]) + ')');
  assert.equal(r.orbisteYok.length, 1); assert.equal(r.numaraDegisen.length, 1); r.numaraDegisen = []; assert.match(c('hkBakilacak(' + JSON.stringify(r) + ')'), /sorun yok/);
  const eski = { o: js('oturum'), i: js('veri.istifler'), z: js('veri.orbisOzet||null') }, gun = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 19);
  const p = n => ({ id: 'P1', numara: '9995', yil: 2026, enlem: 41.95, boylam: 34.76, durum: 'aktif', olusturma: gun(n) });
  const say = () => js('(r=>[r.farkSayisi,r.bekleyen.length])(orbisRaporu())');
  c("oturum={rol:'yonetici',yetkiler:{}};yerelYaz('farkGorulen',null);HK.rapor=" + JSON.stringify(r) + ';veri.orbisOzet={sonKontrolMs:' + Date.now() + ",sonKontrol:'x'};veri.istifler=[" + JSON.stringify(p(2)) + ']'); assert.deepEqual(say(), [0, 1]);
  c("VK.sonuc={zaman:'2026-12-27 14:00',bolumler:[{k:'dusen',ad:'x',l:[]}]}"); assert.match(c('veriKontrolIcerik()'), /ORBİS verisi bekleniyor: 9995 \(2026, barkodsuz\)/); c('VK.sonuc=null');
  c('veri.istifler=[' + JSON.stringify(p(40)) + ']'); assert.deepEqual(say(), [1, 0]);
  c('HK.rapor=null;oturum=' + JSON.stringify(eski.o) + ';veri.istifler=' + JSON.stringify(eski.i) + ';veri.orbisOzet=' + JSON.stringify(eski.z));
});

test('Aynı ORBİS dosyası yeniden yüklenince uyarı çıkmıyor; yeni ihale sınırı listenin zamanı', () => {
  assert.ok(!/es geçil/.test(c('hkYukle_.toString()'))); const eski = js('veri.orbisOzet||null');
  c('veri.orbisOzet={sonKontrolMs:500,listeMs:200}'); assert.equal(js('orbisListeMs()'), 200); c('veri.orbisOzet={sonKontrolMs:500}'); assert.equal(js('orbisListeMs()'), 500);
  c('veri.orbisOzet=' + JSON.stringify(eski));
});

test('ORBİS yüklemesi dört listeye içeriğinden ayrılıyor; eksik ve aynı liste yalnız uyarı veriyor', () => {
  const eski = js('veri.istifler'), ist = (ad, d, y, n) => ({ tur: 'istif', ad, satirlar: Array.from({ length: n }, (_, i) => [d, y + '/' + (i + 1), '', '', '5', '1', '', '9', String(i + 1), d === 'BR' ? '01.12.2026' : '02.12.2026', 'A']) });
  const sat = (ad, t, n) => ({ tur: 'satis', ad, satirlar: Array.from({ length: n }, (_, i) => ['9', String(i + 1), String(i + 1), String(100 + i), t, 'A', '', '5', '5', '1', '1']) });
  const ayir = (l, onceki, gun) => js('hkListeAyir(' + JSON.stringify(l) + ',' + JSON.stringify(onceki || null) + ',' + JSON.stringify(gun || '2026-12-27') + ')'), uyari = l => js('hkListeUyarilari(' + JSON.stringify(l) + ')');
  const BR = ist('a', 'BR', 2026, 9), SD = ist('b', 'SD', 2026, 12), sBR = sat('c', '01.12.2026', 9), sSD = sat('d', '02.12.2026', 12);
  let r = ayir([sSD, BR, sBR, SD]); assert.deepEqual(r.dosya, { 'istif|BR': ['a'], 'istif|SD': ['b'], 'satis|BR': ['c'], 'satis|SD': ['d'] }); assert.deepEqual(uyari(r), []);
  r = ayir([BR, SD, sBR, Object.assign({}, SD, { ad: 'b2' })]); assert.deepEqual(uyari(r), ['EKSİK LİSTE: SATIŞ SD YÜKLENMEDİ', 'AYNI LİSTE 2 KEZ YÜKLENDİ: İSTİF DURUM DETAYI SD (b, b2)']);
  // Eksik olan aynı gün ayrıca yüklenince uyarı kalkar; ertesi gün ya da baştan yüklemede önceki sayılmaz
  c("veri.istifler=[{id:'P',numara:'3',yil:2026,orbis:{satisTarihi:'02.12.2026',partiNo:'3'}}]");
  assert.deepEqual(uyari(ayir([sSD], r)), []); assert.equal(uyari(ayir([sSD], r, '2026-12-28')).length, 1); assert.match(uyari(ayir([BR, SD, sBR], ayir([BR, SD, sBR, sSD])))[0], /SATIŞ SD/);
  // Ayrı yılların dosyaları aynı liste değildir; tanınamayan satış listesi eksik diye yazılmaz
  assert.deepEqual(uyari(ayir([BR, SD, ist('e', 'SD', 2025, 5), sBR, sSD])), []); c('veri.istifler=[]'); assert.deepEqual(uyari(ayir([sSD, BR, ist('b', 'SD', 2025, 0)])), ['EKSİK LİSTE: İSTİF DURUM DETAYI SD YÜKLENMEDİ', 'SATIŞ BR Mİ SATIŞ SD Mİ ANLAŞILAMADI: d']);
  c('veri.istifler=' + JSON.stringify(eski));
});

test('"Pazarlıkta" ve "İhaleden Çıkarıldı" alıcı sayılmıyor; sonraki ihale satılmadıysa eski alıcı da yazılmıyor', () => {
  ['Pazarlıkta', 'PAZARLIKTA', 'İhaleden Çıkarıldı', 'Satılmadı', '', null].forEach(x => assert.equal(js('esSatildi(' + JSON.stringify(x) + ')'), false, x)); ['PAZARCI ORMAN LTD.', 'İPEK KERESTE'].forEach(x => assert.equal(js('esSatildi(' + JSON.stringify(x) + ')'), true, x));
  const eski = { o: js('oturum'), i: js('veri.istifler'), z: js('veri.orbisOzet||null') }, p = (ihaleId, istifNo, kazanan) => ({ ihaleId, istifNo, satisYeri: 'TARAKÇI SD', kazanan, adet: 5, miktar: 2, partiNo: '1', tutar: 1 });
  const h = (ihaleId, t) => ({ ihaleId, ihaleNo: 'N' + ihaleId, ihaleTarihi: t, onayTarihi: t }), s = (id, numara) => ({ id, numara, yil: 2026, durum: 'aktif', adet: 5, hacim: 2 });
  c("oturum={rol:'yonetici',yetkiler:{}};veri.orbisOzet=null;veri.istifler=" + JSON.stringify([s('A', '9001'), s('B', '9002')]) + ';ES.veri=' + JSON.stringify({ ihaleler: [h('1', '01/12/2026'), h('2', '20/12/2026')], partiler: [p('1', '9001', 'ABC'), p('2', '9001', 'Pazarlıkta'), p('2', '9002', 'XYZ'), p('2', '9003', 'İhaleden Çıkarıldı')] }) + ';esatisUygula()');
  assert.deepEqual(js("veri.istifler.map(x=>[alanSirket(x),x.esatis?1:0,x.esIhale?x.esIhale.kazanan:''])"), [['', 0, 'Pazarlıkta'], ['XYZ', 1, '']]);
  assert.deepEqual(js("yokListesi().map(x=>[x.numara,x.alan,x.alanKaynak,x.grup])"), [['9003', '', '', 'E-Satış ihalesi · İhaleden Çıkarıldı']]);
  c('ES.veri=null;oturum=' + JSON.stringify(eski.o) + ';veri.istifler=' + JSON.stringify(eski.i) + ';veri.orbisOzet=' + JSON.stringify(eski.z));
});

test('"Bu istif mi?": ORBİS eşi yalnız yıl, numara ve barkod birebir tutunca bulunuyor; yoksa numara sonra sorulmak üzere ayrılıyor', async () => {
  const eski = { o: js('oturum'), i: js('veri.istifler'), z: js('veri.orbisOzet||null') };
  c("oturum={rol:'yonetici',yetkiler:{}};yerelYaz('sorulacak',null);veri.istifler=[];veri.orbisOzet={haritadaYok:[{yil:2026,numara:'9100',barkod:'Barkodsuz',adet:12,hacim:3.5,aciklama:'Kayın'}]};");
  assert.equal(js("orbisEsi('9100',2026,false)").adet, 12); ["'9100',2027,false", "'9100',2026,true", "'9101',2026,false"].forEach(x => assert.equal(js('orbisEsi(' + x + ')'), null));
  c('__sor=sor;__q="";sor=async y=>{__q=y;return false}');
  assert.equal(await c("yeniIstifSor('9100',2026,false)"), false); assert.match(c('__q'), /9100 \(2026, barkodsuz\)[\s\S]*Adet: 12[\s\S]*3,500 m³/); assert.equal(js("yerelOku('sorulacak',null)"), null);
  assert.equal(await c("yeniIstifSor('9101',2026,false)"), true); assert.equal(js("yerelOku('sorulacak',[])").length, 1);
  c("sor=__sor;yerelYaz('sorulacak',null);oturum=" + JSON.stringify(eski.o) + ';veri.istifler=' + JSON.stringify(eski.i) + ';veri.orbisOzet=' + JSON.stringify(eski.z));
});

test('Veri kontrolü: sorunlular ve temizler ayrı, sunucudan gelen yazı güvenli', () => {
  c("VK.sonuc={zaman:'2026-12-25 10:00:00',bolumler:[{k:'iki',ad:'İki kez',ne:'x',l:[{id:'',no:'<b>1',yil:2026,bk:true,not:'n'}]},{k:'yer',ad:'Yeri yanlış',ne:'y',l:[]}]}");
  const h = c('veriKontrolIcerik()'); assert.match(h, /&lt;b&gt;1/); assert.match(h, /✓ Yersiz ya da depo dışında duran istif yok/); assert.equal(js('vkSay()'), 1); c('VK.sonuc=null');
});

test('Devir listesi: satılmayan yıl bitince devir, yıl içinde satılan değil; sonraki yıl satılan devir', () => {
  const eski = { o: js('oturum'), i: js('veri.istifler') }, o = (d, t) => ({ durum: d, satisTarihi: t, sonKontrol: 'x' }), s = (id, yil, t, ek) => Object.assign({ id, numara: id, yil, durum: 'aktif', adet: 5, hacim: 2, orbis: o(t ? 'İhalesi Yapıldı - Satışı Gerçekleşti' : 'Yeni İstif', t || '') }, ek);
  c("oturum={rol:'yonetici',yetkiler:{}};veri.istifler=" + JSON.stringify([s('1', 2026, ''), s('2', 2026, '31.12.2026'), s('3', 2026, '01.01.2027'), s('4', 2027, ''), s('5', 2026, '20.12.2026', { durum: 'yarim' }), s('6', 2026, '', { durum: 'sevk' })]));
  assert.deepEqual(js("devirSatirlari('olacak',2026).map(x=>x.no)"), ['1', '3']); assert.deepEqual(js("devirSatirlari('devir',2026).map(x=>x.no)"), []);
  assert.deepEqual(js("devirSatirlari('devir',2027).map(x=>x.no)"), ['1', '3']); assert.deepEqual(js("devirSatirlari('olacak',2027).map(x=>x.no)"), ['4']);
  c('oturum=' + JSON.stringify(eski.o) + ';veri.istifler=' + JSON.stringify(eski.i));
});

test('Devirde yalnız ORBİS satış tarihi sayılır: ihalesi 2026\'da yapılıp 01.01.2027\'de satılan istif 2026 devri', () => {
  const m = (o, ek) => js('devirMi(' + JSON.stringify(Object.assign({ yil: 2026, durum: 'aktif', orbis: o }, ek)) + ',2027)'), yok = 'İhalesi Yapıldı - Satışı Gerçekleşmedi', var_ = 'İhalesi Yapıldı - Satışı Gerçekleşti';
  ['Yeni İstif', 'İhaleye Eklendi', 'İhaleden Çıkarıldı', yok].forEach(d => assert.equal(m({ durum: d }), true, d));
  assert.equal(m({ durum: var_, satisTarihi: '20.12.2026', nakil: 'Nakil Başlamadı' }), false); assert.equal(m({ durum: var_, satisTarihi: '31.12.2026' }), false); assert.equal(m({ durum: var_, satisTarihi: '01.01.2027' }), true);
  assert.equal(m({ durum: yok }, { esatis: { ihaleTarihi: '29/12/2026', onayTarihi: '30/12/2026' } }), true);   // E-Satış satış tarihi değildir, ORBİS beklenir
  assert.equal(m({ durum: var_, satisTarihi: '' }, { durum: 'yarim' }), false); assert.equal(m({ durum: var_, satisTarihi: '05.01.2027' }, { durum: 'yarim' }), true);
  assert.equal(js("durumAdi({durum:'devir',yil:2026})"), '2026 devri'); assert.equal(js("durumAdi({durum:'aktif',yil:2026})"), js("AYARLAR.DURUM_GORUNUMU.aktif.ad"));
});

test('Ne değişti: yeni yükleme üste gelir, boş yüklemeler birikmez, eski sunucuda liste bozulmaz', () => {
  const d = n => ({ satilan: Array(n).fill({ yil: 2026, numara: '1' }), satilanSayi: n }), e = (l, x, z) => js('degisimEkle(' + JSON.stringify(l) + ',' + JSON.stringify(x) + ",['a'],'" + z + "')");
  let l = e([], d(2), 'z1'); l = e(l, d(0), 'z2'); l = e(l, d(0), 'z3'); assert.deepEqual(l.map(x => x.zaman), ['z3', 'z1']); assert.deepEqual(e(l, null, 'z4').length, 2);
  assert.match(c('degisenOzet(' + JSON.stringify(l[1]) + ')'), /^2 yeni satılan$/); assert.match(c('degisenOzet(' + JSON.stringify(l[0]) + ')'), /değişen istif yok/);
});

test('Sade yazılar: ORBİS tarihi kartta bir kez, zamanlayıcıların hepsi, ebatın nedeni', () => {
  const s = (saha, orbis) => 'asamaKisa(' + JSON.stringify({ id: 'k', numara: '1', saha, orbis }) + ')', o = { sonKontrol: '25.12.2026 23:51' };
  assert.equal(c(s({ asama: 3, tarih: '25.12.2026 20:56' }, o)), "ORBİS'e göre"); assert.match(c(s({ asama: 3, tarih: '25.12.2026 20:56' })), /20:56/);
  assert.equal(c(s({ asama: 2, tarih: '26.12.2026 10:00' }, o)), "ETB'lere göre · son ETB 26.12.2026 10:00");
  const z = js("zamanlayiciSatirlari({ayarlar:{ozetSaati:19},zamanlayicilar:{ozet:true,copTemizle:true},zamanlayiciAyar:{yedek:false,bekleyen:true,kontrol:true}})");
  assert.equal(z.length, 6); assert.match(z[1], /^✕ Gece yedeği.*kapalı/); assert.match(z[4], /^✓ Uzun bekleyen/);
  assert.equal(c("ebatNedeni({grup:'Haritada var'})"), 'Ebat dosyası yok'); assert.match(c("ebatNedeni({grup:'Haritada yok · 2026 yılının ebat klasörü yok'})"), /kaydı ve ebat dosyası yok · 2026/);
  assert.match(c("ihaleYazisi('Satışı yapıldı, satış listesinde yok')"), /^Satışı yapıldı, nakil bilgisi bekleniyor$/);
});

test('Menü: her düğmenin simgesi ayrı, kısa yazılar eski sözcüklerle de bulunur, hızlı işlemler arama kutusundan ayrı durur', () => {
  c("oturum = { oturum: 'x', ad: 'D', rol: 'yonetici', bitis: Date.now() + 9e8, yetkiler: {} }");
  try {
    const l = js('menuOgeleri()'), g = l.filter(x => !x.ic);
    assert.equal(new Set(g.map(x => x.i)).size, g.length, 'aynı simge: ' + g.map(x => x.i).sort()); g.forEach(x => assert.ok(html.includes('<symbol id="i-' + x.i + '"'), x.i));
    assert.match(l.find(x => x.k === 'gorunum').bul, /mikrofon/); assert.match(l.find(x => x.k === 'vk').bul, /hata var mı/);
    assert.ok(!/<div class="menu-alt"><div class="menu-hizli"/.test(html));
  } finally { c('oturum = null'); }
});

test('Telegram paneli: uygulama adı yalnız özel sohbette, kurallar hedef hedef ayrı, geçmişte arama', () => {
  assert.equal(c("tgBaslikla('DEPO HARİTASI · Duyuru',false)"), 'Duyuru'); assert.equal(c("tgBaslikla('Duyuru',true)"), 'DEPO HARİTASI · Duyuru');
  c("TG.p={hedefler:[{id:'a',olaylar:['eklendi']},{id:'b',olaylar:[]}],olaylar:[{k:'eklendi',ad:'İstif eklendiğinde'}],botlar:[]};TG.kural={b:['silindi']}");
  assert.deepEqual(js('tgKural()'), { a: ['eklendi'], b: ['silindi'] }); assert.deepEqual(js('tgKayitliKural()'), { a: ['eklendi'], b: [] });
  const l = "[{tarih:'26.12.2026 19:00',hedef:'Grup',olay:'eklendi',bot:'Depo',sonuc:'hata',sebep:'Bot gruptan çıkarılmış'},{tarih:'26.12.2026 20:00',hedef:'Kanal',olay:'mesaj',bot:'Depo',sonuc:'gonderildi',sebep:''}]";
  assert.equal(js('tgGecmisSuz(' + l + ",'ÇIKARILMIŞ','','')").length, 1); assert.equal(js('tgGecmisSuz(' + l + ",'','gonderildi','')")[0].hedef, 'Kanal'); assert.equal(js('tgGecmisSuz(' + l + ",'istif eklen','','mesaj')").length, 0);
  assert.equal(betikler.join('').match(/\d{6,}:[A-Za-z0-9_-]{30,}/), null);   // bot anahtarı sayfada durmaz
  c('TG.p=null;TG.kural=null');
});

test('Yeni istif: önceki, bu ve gelecek yıl seçilebilir', () => {
  const y = new Date().getFullYear(); assert.deepEqual(js('hizliYilSecenekleri()'), [y - 1, y, y + 1]);
});

/* Hızlı gönder: İSTİF BÖLÜCÜ'nün sahte cevaplarıyla denenir, gerçek gruba bir şey gitmez */
const hgKur = cevap => {
  const giden = []; ortam.navigator.onLine = true;
  ortam.fetch = async (u, o) => { const g = JSON.parse(o.body); giden.push(g); const y = g.islem === 'hizliGecis' ? { ok: true, bolucuAdresi: 'http://bolucu', gecis: 'G' + giden.length } : (cevap && await cevap(g, giden)) || ({ hizliGiris: { ok: true, oturum: 'B' + giden.length }, hizliHedef: { ok: true, hedefler: ['Sevkiyat'] }, hizliAra: { ok: true, istifler: [{ kod: 'BR|2026', depoAdet: 10, depoM3: 2 }] }, hizliGonder: { ok: true, kayit: 1, eksik: [] } })[g.islem] || { ok: true, degismedi: true }; if (y === 'yok') throw new Error('ağ'); return { json: async () => y }; };
  c("oturum={rol:'kullanici',oturum:'x',ad:'Deneme',yetkiler:{}}; hgUnut(); hgSifirla(); veri.istifler=[]; yerelYaz('hgSon',null); sor=async()=>true; api=async(i,ek)=>(await fetch('',{body:JSON.stringify(Object.assign({islem:i},ek))})).json()"); return giden;
};
const hgDoldur = no => c(`(async()=>{HG.ara.no='${no}';HG.plaka='06 abc 1';HG.sofor='Ad';await hgHedef();await hgAra()})()`), hgSon = () => { ortam.fetch = () => Promise.reject(new Error('ağ')); ortam.navigator.onLine = false; };
test('Hızlı gönder kullanıcı ve yönetici girişinde çıkıyor, misafir ve şirkette çıkmıyor', () => {
  [['kullanici', 1], ['yonetici', 1], ['firma', 0], ['misafir', 0]].forEach(([r, n]) => { c(`oturum={rol:'${r}',oturum:'x',ad:'A',yetkiler:{}}`); assert.equal(c("menuOgeleri().filter(x=>x.k==='hizligonder').length"), n, r); assert.equal(c('hgVar()'), !!n); });
});
test('Hızlı gönder: tek istif kendiliğinden, iki istifte kullanıcı seçiyor; depodan çıkan seçilmiyor', async () => {
  hgKur(); await hgDoldur('961'); assert.equal(c('HG.secili.kod'), 'BR|2026');
  hgKur(g => g.islem === 'hizliAra' && { ok: true, istifler: [{ kod: 'BR|2026' }, { kod: 'SD|2026' }, { kod: 'SD|2025', gitti: true }] }); await hgDoldur('961');
  assert.equal(c('HG.secili'), null); c('hgSec(2)'); assert.equal(c('HG.secili'), null); c('hgSec(1)'); assert.equal(c('HG.secili.kod'), 'SD|2026'); hgSon();
});
test('Hızlı gönder: bulunamayan istif barkod ve yıl birlikte işaretlenmeden seçilmiş sayılmıyor', async () => {
  const giden = hgKur(g => g.islem === 'hizliAra' && { ok: false, hata: 'ORBİS açılamadı' }); await hgDoldur('77'); assert.equal(c('HG.ara.durum'), 'elle');
  c("hgElle('barkod','SD')"); assert.equal(c('HG.secili'), null); c("hgElle('yil',2025)"); await c('hgGonder()');
  assert.deepEqual(giden.find(g => g.islem === 'hizliGonder').istifler, [{ no: '77', kod: 'SD|2025', elle: true, yine: false }]); hgSon();
});
test('Hızlı gönder: cevap gelmezse aynı, hata gelirse yeni tek numarası kullanılıyor', async () => {
  let hal = 'yok'; const giden = hgKur(g => g.islem === 'hizliGonder' && (hal === 'tamam' ? null : hal === 'hata' ? { ok: false, hata: 'olmadı' } : 'yok')), g = () => giden.filter(x => x.islem === 'hizliGonder').map(x => x.tek);
  await hgDoldur('961'); await c('hgGonder()'); assert.equal(g().length, 2); assert.ok(c('!!HG.bekleyen'));
  hal = 'hata'; await c('hgGonder()'); assert.equal(new Set(g()).size, 1); assert.equal(c('HG.bekleyen'), null);
  hal = 'tamam'; await c('hgGonder()'); assert.equal(new Set(g()).size, 2); assert.ok(c('!!HG.sonuc')); hgSon();
});
test('Hızlı gönder: daha önce verilen istif ancak uyarı görüldükten sonra yine ile gidiyor', async () => {
  const giden = hgKur((g, l) => g.islem === 'hizliGonder' && l.filter(x => x.islem === 'hizliGonder').length === 1 ? { ok: true, uyari: [{ no: '961', kod: 'BR|2026', at: '2026-12-26 10:00', araclar: ['06 X 1'] }] } : null);
  await hgDoldur('961'); await c('hgGonder()'); assert.equal(c('HG.sonuc'), null); assert.match(c('hgAltYaz(1)'), /Yine de gönder/); await c('hgGonder()');
  assert.deepEqual(giden.filter(x => x.islem === 'hizliGonder').map(x => x.istifler[0].yine), [false, true]); assert.ok(c('!!HG.sonuc')); hgSon();
});
test('Hızlı gönder: İSTİF BÖLÜCÜ oturumu bitince bir kez yenileniyor, haritadan çıkılmıyor', async () => {
  let bitti = true; const giden = hgKur(g => { if (g.islem === 'hizliAra' && bitti) { bitti = false; return { ok: false, oturumBitti: true, hata: 'bitti' }; } }); await hgDoldur('961');
  assert.equal(c('HG.secili.kod'), 'BR|2026'); assert.equal(giden.filter(g => g.islem === 'hizliGecis').length, 2); assert.equal(c('rolu()'), 'kullanici');
  assert.ok(!Object.values(depo).some(v => /"B\d+"/.test(v)));   // oturum anahtarı cihaza yazılmaz
  hgKur(g => g.islem === 'hizliAra' && { ok: false, oturumBitti: true, hata: 'bitti' }); await hgDoldur('961'); assert.equal(c('HG.ara.durum'), 'elle'); hgSon();
});
test('Hızlı gönder: cevabı kaybolan ama ulaşan mesaj ikinci kez gitmiyor', async () => {
  for (const son of [{ ok: false, hata: 'Bu mesaj zaten gönderildi.' }, { ok: true, uyari: [{ no: '961', kod: 'BR|2026', at: '27.12.2026 00:01', araclar: ['06 ABC 1'] }] }]) {
    let k = 0; const giden = hgKur(g => g.islem === 'hizliGonder' && (++k === 1 ? 'yok' : son)); await hgDoldur('0961'); await c('hgGonder()');
    assert.ok(c('HG.sonuc&&HG.sonuc.onceki')); assert.equal(c('HG.bekleyen'), null); assert.equal(giden.filter(g => g.islem === 'hizliGonder').length, 2); hgSon();
  }
  let k = 0; hgKur(g => g.islem === 'hizliGonder' && (++k === 1 ? 'yok' : { ok: true, uyari: [{ no: '961', kod: 'BR|2026', araclar: ['34 X 9'] }] })); await hgDoldur('961'); await c('hgGonder()'); assert.equal(c('HG.sonuc'), null); hgSon();
});
test('Hızlı gönder: plaka ve şoför adı büyük harfe çevriliyor', async () => {
  [['57ee307', '57 EE 307'], ['57-ee-307', '57 EE 307'], ['06 ti 1234', '06 TI 1234'], ['34 abı 12', '34 ABI 12'], ['ab 1234  cd', 'AB 1234 CD'], ['', '']].forEach(([g, b]) => assert.equal(c('hgBuyuk.plaka(' + JSON.stringify(g) + ')'), b));
  assert.equal(c("hgBuyuk.sofor(' emre  dincel ')"), 'EMRE DİNCEL'); assert.equal(c("hgBuyuk.sofor('ışıl çağrı')"), 'IŞIL ÇAĞRI');
  const giden = hgKur(); await hgDoldur('961'); c("HG.plaka='57ee307'; HG.sofor='emre dincel'"); await c('hgGonder()');
  const g = giden.find(x => x.islem === 'hizliGonder'); assert.equal(g.plaka, '57 EE 307'); assert.equal(g.sofor, 'EMRE DİNCEL'); hgSon();
});
const hgPlakaDene = async p => { c(`hgPlakaYaz({value:'${p}'})`); c("hemen('hg-sofor')"); await new Promise(o => setImmediate(o)); await new Promise(o => setImmediate(o)); };
const hgSoforSay = giden => giden.filter(g => g.islem === 'hizliSofor').map(g => g.plaka);
test('Hızlı gönder: şoför adı plakadan doluyor, plaka değişince siliniyor, elle yazılan ad değişmiyor', async () => {
  const giden = hgKur(g => g.islem === 'hizliSofor' && { ok: true, plaka: '', sofor: g.plaka === '57EE307' ? 'Emre Dincel' : g.plaka === '06ABC12' ? 'AYŞE IŞIK' : '' }), ad = () => js('[HG.sofor,HG.soforOto]');
  await hgPlakaDene('57 e'); assert.deepEqual(hgSoforSay(giden), []);   // plaka tamamlanmadı
  await hgPlakaDene('57ee307'); assert.deepEqual(ad(), ['EMRE DİNCEL', true]);
  await hgPlakaDene('57-EE-307'); assert.deepEqual(hgSoforSay(giden), ['57EE307']); assert.deepEqual(ad(), ['EMRE DİNCEL', true]);   // aynı plaka
  await hgPlakaDene('06abc12'); assert.deepEqual(ad(), ['AYŞE IŞIK', true]);
  c("hgPlakaYaz({value:'06abc1'})"); assert.deepEqual(ad(), ['', false]);
  await hgPlakaDene('34 abc 123'); assert.deepEqual(ad(), ['', false]);   // kayıt yok
  await hgPlakaDene('57ee307'); c('hgSoforSil()'); assert.deepEqual(ad(), ['', false]); await hgPlakaDene('57 EE 307'); assert.deepEqual(ad(), ['', false]);
  c("HG.sofor='ELLE YAZILAN'; hgSoforOto(false)"); await hgPlakaDene('06abc12'); assert.deepEqual(ad(), ['ELLE YAZILAN', false]); hgSon();
});
test('Hızlı gönder: geç kalan şoför cevabı ve hata yok sayılıyor, biten oturum bir kez yenileniyor', async () => {
  const bekle = () => new Promise(o => setImmediate(o)), ad = () => js('[HG.sofor,HG.soforOto,HG.hata]'); let ac;
  hgKur(async g => { if (g.islem !== 'hizliSofor') return; if (g.plaka === '57EE307') await new Promise(o => { ac = o; }); return { ok: true, sofor: g.plaka === '57EE307' ? 'ESKİ' : '' }; });
  await hgPlakaDene('57ee307'); await hgPlakaDene('06abc12'); ac(); await bekle(); await bekle(); assert.deepEqual(ad(), ['', false, '']);
  await hgPlakaDene('57ee307'); c("HG.sofor='YAZDIM'"); ac(); await bekle(); await bekle(); assert.deepEqual(ad(), ['YAZDIM', false, '']);
  for (const y of [{ ok: false, hata: 'İstek geçersiz.' }, 'yok']) { hgKur(g => g.islem === 'hizliSofor' && y); await hgPlakaDene('57ee307'); await bekle(); assert.deepEqual(ad(), ['', false, '']); }
  let bitti = true; const giden = hgKur(g => { if (g.islem === 'hizliSofor') { if (bitti) { bitti = false; return { ok: false, hata: 'x', oturumBitti: true }; } return { ok: true, sofor: 'EMRE' }; } });
  await hgPlakaDene('57ee307'); for (let i = 0; i < 5; i++) await bekle(); assert.deepEqual(ad(), ['EMRE', true, '']); assert.equal(giden.filter(g => g.islem === 'hizliGiris').length, 2);
  const m = hgKur(); c("oturum={rol:'misafir',oturum:'x',ad:'A',yetkiler:{}}"); await hgPlakaDene('57ee307'); assert.deepEqual(m, []);
  assert.ok(!Object.values(depo).some(d => /EMRE|57 ?EE ?307/.test(d))); hgSon();   // cihazda saklanmıyor
});
test('Hızlı gönder: plakanın bir kısmı yazılınca kayıtlı plakalar öneriliyor', async () => {
  const L = [['57 EE 307', 'EMRE DİNCEL'], ['57 EE 12', 'A B'], ['57 EK 1', 'C D'], ['57 EA 1', 'E F'], ['57 EB 1', 'G H'], ['57 AB 1', 'I J']].map(([plaka, sofor]) => ({ plaka, sofor }));
  const giden = hgKur(g => g.islem === 'plakaListe' ? { ok: true, plakalar: L } : g.islem === 'hizliSofor' && { ok: true, sofor: '' }), say = () => giden.filter(g => g.islem === 'plakaListe').length, l = () => js('hgOneriler().map(x=>x.plaka)');
  await hgPlakaDene('5'); assert.equal(say(), 0); await hgPlakaDene('57'); await hgTur(); assert.equal(say(), 1); assert.equal(l().length, 4); await hgPlakaDene('ek'); assert.deepEqual(l(), ['57 EK 1']);
  await hgPlakaDene('57 e'); assert.deepEqual(l(), ['57 EE 307', '57 EE 12', '57 EK 1', '57 EA 1']); await hgPlakaDene('57ee3'); assert.deepEqual(l(), ['57 EE 307']); assert.equal(say(), 1);
  c('hgOneriSec(0)'); assert.deepEqual(js('[HG.plaka,HG.sofor,HG.soforOto]'), ['57 EE 307', 'EMRE DİNCEL', true]); assert.deepEqual(l(), []); assert.deepEqual(hgSoforSay(giden), []);
  await hgPlakaDene('57 ek'); assert.equal(c('HG.sofor'), ''); c("HG.sofor='ELLE'; hgSoforOto(false); hgOneriSec(0)"); assert.deepEqual(js('[HG.plaka,HG.sofor,HG.soforOto]'), ['57 EK 1', 'ELLE', false]);
  for (const y of [{ ok: false, hata: 'İstek geçersiz.' }, 'yok']) { const g = hgKur(x => x.islem === 'plakaListe' && y); await hgPlakaDene('57 e'); await hgPlakaDene('57 ee'); assert.deepEqual(l(), []); assert.equal(c('HG.hata'), ''); assert.equal(g.filter(x => x.islem === 'plakaListe').length, 1); }
  hgSon();
});
test('Hızlı gönder: plaka ve şoför yazılmadan gönderilmiyor', async () => {
  const giden = hgKur(); await hgDoldur('961'); c("HG.sofor=''"); await c('hgGonder()'); assert.match(c('HG.hata'), /Şoförün/); assert.ok(!giden.some(g => g.islem === 'hizliGonder')); hgSon();
});
const hgTur = async () => { for (let i = 0; i < 12; i++) await new Promise(o => setImmediate(o)); };
const HG_YEREL = "veri.istifler=[{id:'a',numara:'.961.',yil:2026,durum:'depoda',adet:12,hacim:3,urunCinsi:'Tomruk',enlem:null},{id:'b',numara:'962',yil:2026,durum:'depoda',adet:5,hacim:1,enlem:null},{id:'c',numara:'963',yil:2026,durum:'sevk',adet:5,hacim:1,enlem:null}]";
test('Hızlı gönder: haritadaki istif cevap beklenmeden görünür, cevap gelmeden gönderilemez', async () => {
  let ac; const giden = hgKur(async g => { if (g.islem !== 'hizliAra') return; await new Promise(o => { ac = o; }); return { ok: true, istifler: [{ kod: 'BR|2026', depoAdet: 7, depoM3: 2 }] }; }); c(HG_YEREL);
  c("HG.plaka='06 abc 1';HG.sofor='Ad';HG.ara.no='961'"); await c('hgHedef()'); c('hgAra()'); await hgTur();
  assert.deepEqual(js('[HG.secili.kod,HG.secili.depoAdet,HG.secili.yerel]'), ['BR|2026', 12, true]); assert.match(c('hgAltYaz(1)'), /disabled.*Kontrol ediliyor/); await c('hgGonder()');
  c('HG.ekli.push(HG.secili);HG.secili=null;HG.sira++;HG.ara={no:"",durum:"",liste:[]}'); ac(); await hgTur();
  assert.deepEqual(js('[HG.ekli[0].depoAdet,HG.ekli[0].yerel||0,HG.ekli[0].sorun||0]'), [7, 0, 0]); assert.ok(!/disabled/.test(c('hgAltYaz(1)'))); assert.ok(!giden.some(g => g.islem === 'hizliGonder')); hgSon();
});
test('Hızlı gönder: haritada görünüp depodan çıkmış ya da kontrol edilemeyen istif gönderilemez', async () => {
  for (const [y, s] of [[{ ok: true, istifler: [{ kod: 'BR|2026', gitti: true }] }, /Depodan çıkmış/], [{ ok: true, istifler: [] }, /bulunamadı/], ['yok', /Kontrol edilemedi/]]) {
    let ac; const giden = hgKur(async g => { if (g.islem !== 'hizliAra') return; await new Promise(o => { ac = o; }); return y; }); c(HG_YEREL);
    c("HG.plaka='06 abc 1';HG.sofor='Ad';HG.ara.no='961'"); await c('hgHedef()'); c('hgAra()'); await hgTur(); c('HG.ekli.push(HG.secili);HG.secili=null;HG.sira++;HG.ara={no:"",durum:"",liste:[]}'); ac(); await hgTur();
    assert.match(c('HG.ekli[0].sorun'), s); assert.match(c('hgAltYaz(1)'), /hg-gonder"[^>]*disabled/); await c('hgGonder()'); assert.ok(!giden.some(g => g.islem === 'hizliGonder')); hgSon();
  }
});
test('Hızlı gönder: cevapta aynı numaradan başka istif çıkarsa kendiliğinden seçim kalkar, dokunulan kalır', async () => {
  for (const [dokun, b] of [[0, null], [1, 'BR|2026']]) {
    let ac; hgKur(async g => { if (g.islem !== 'hizliAra') return; await new Promise(o => { ac = o; }); return { ok: true, istifler: [{ kod: 'SD|2026' }, { kod: 'BR|2026' }] }; }); c(HG_YEREL);
    c("HG.ara.no='961'; hgAra()"); await hgTur(); if (dokun) c('hgSec(0);HG.secili||hgSec(0)'); ac(); await hgTur(); assert.equal(c('HG.secili&&HG.secili.kod'), b); hgSon();
  }
  hgKur(); c(HG_YEREL); assert.deepEqual(js("hgYerel('963')"), []); hgSon();   // tamamı giden istif haritadan gösterilmez
});
test('Hızlı gönder: giriş yalnız son 14 günde kullanan için önceden yapılır, çıkışta unutulur', async () => {
  const giden = hgKur(), g = () => giden.filter(x => x.islem === 'hizliGiris').length; c('hgHazirla()'); await hgTur(); assert.equal(g(), 0);
  c("hgSonYaz({t:Date.now()-15*864e5})"); c('hgHazirla()'); await hgTur(); assert.equal(g(), 0);
  await c('hgHedef()'); assert.equal(g(), 1); assert.deepEqual(js('hgSonOku().grup'), ['Sevkiyat']); c('hgUnut()'); c('hgHazirla()'); await hgTur(); assert.equal(g(), 2); await hgDoldur('961'); assert.equal(g(), 2);
  c("oturum.ad='Başkası'"); assert.deepEqual(js('hgSonOku()'), {}); hgSon();
});
test('Hızlı gönder: öneri listesindeki plakanın şoförü sorulmadan dolar', async () => {
  const giden = hgKur(g => g.islem === 'plakaListe' && { ok: true, plakalar: [{ plaka: '57 EE 307', sofor: 'EMRE DİNCEL' }] });
  await hgPlakaDene('57'); await hgTur(); await hgPlakaDene('57ee307'); assert.equal(c('HG.sofor'), 'EMRE DİNCEL'); assert.deepEqual(hgSoforSay(giden), []);
  c('hgSifirla()'); await hgPlakaDene('57'); await hgPlakaDene('57 e'); assert.equal(giden.filter(g => g.islem === 'plakaListe').length, 1); assert.equal(c('hgOneriler().length'), 1); c('hgUnut()'); assert.deepEqual(js('HG.plakalar.liste'), []); hgSon();
});
test('Plaka önerisi: liste cihazda durur, başkasına gösterilmez, çıkışta silinir', async () => {
  let ac = null; const giden = hgKur(async g => { if (g.islem !== 'plakaListe') return; if (ac) await new Promise(o => { ac = o; }); return { ok: true, plakalar: [{ plaka: '57 AC 307', sofor: 'EMRE DİNCEL' }] }; });
  c('hgPlakaHazirla()'); await hgTur(); assert.equal(giden.filter(g => g.islem === 'plakaListe').length, 1);
  c("HG.plakaKim='';hgSifirla()"); ac = () => { }; c("hgPlakaYaz({value:'57ac'})"); assert.deepEqual(js('hgOneriler().map(x=>x.plaka)'), ['57 AC 307']);   // yeniden açılışta cevap beklenmez
  c("_ad=oturum.ad;oturum.ad='Başkası'"); assert.deepEqual(js('hgPlakalar().liste'), []); c('oturum.ad=_ad'); assert.equal(js('hgPlakalar().liste.length'), 1);
  c('hgUnut()'); assert.ok(!Object.values(depo).some(d => /EMRE/.test(d))); hgSon();
});
test('Hızlı gönder: en çok 20 istif', async () => {
  hgKur(); await hgDoldur('961'); c("HG.ekli=Array.from({length:19},(_,i)=>({no:String(i),kod:'BR|2026'})); hgEkle()"); assert.equal(c('HG.ekli.length'), 19); c('HG.ekli.pop(); hgEkle()'); assert.equal(c('HG.ekli.length'), 19); hgSon();
});

/* Ortak sayım */
test('Ortak sayım: herkesin işareti birleşiyor, ikinci "Yok" kesinleştiriyor, geri alma yalnız kişinin işaretini kaldırıyor', () => {
  const son = (l, b) => js('[...osKatla(' + JSON.stringify(l) + ",'Ali'," + JSON.stringify(b || []) + ').values()].map(x=>[x.id,x.son.kim,x.son.kod,x.ikinci])'), r = (id, kim, kod, ms) => [id, '1', kim, kod, 20, 5, 5, ms, null, ''];
  assert.deepEqual(son([r('S1', 'Ali', 'yok', 1), r('S1', 'Veli', 'yok', 2)]), [['S1', 'Veli', 'yok', ['Ali']]]);
  assert.deepEqual(son([r('S1', 'Ali', 'yok', 1), r('S1', 'Veli', 'yok', 2), r('S1', 'Veli', 'geri', 3)]), [['S1', 'Ali', 'yok', []]]);
  assert.deepEqual(son([r('S1', 'Ali', 'yok', 5), r('S1', 'Veli', 'yerinde', 2)]), [['S1', 'Ali', 'yok', []]]);   // geç gelen eski işaret yenisinin yerine geçmez
  assert.deepEqual(son([r('S1', 'Ali', 'yok', 1), r('S1', 'K', 'kaldir', 2)]), []); assert.equal(son([r('S1', 'Ali', 'yok', 1), r('S1', 'K', 'kaldir', 2), r('S1', 'K', 'kaldirGeri', 3)]).length, 1);
  assert.deepEqual(son([r('S1', 'Veli', 'yok', 9e15)], [{ id: 'S1', numara: '1', sonuc: 'yerinde', ms: 5 }]), [['S1', 'Ali', 'yerinde', []]]);   // telefonun saati geri olsa da
});
test('Ortak sayım: işaretler doğru sayıma ve kişiye yazılıyor, kişisel sayım bozulmuyor', async () => {
  sayimKur(); ortam.navigator.onLine = false; c("SAYIM.sunucu=[]; yerelYaz('sayim',{bas:1,sonuc:{S2:{s:'yerinde',ms:5}},bekleyen:[]}); OS.d=null; osAl({acik:{id:'Sabc123',bas:1,baslatan:'K',dagitim:{a:['A1']}},ben:'A'})");
  try {
    c("sayimIsaretle('S1','adet:7')"); assert.deepEqual(js("sayimOku().bekleyen.map(x=>[x.id,x.sonuc,x.sid])"), [['S1', 'adet:7', 'Sabc123']]); assert.deepEqual(js("yerelOku('sayim').bekleyen"), []); assert.deepEqual(js('osParselleri(osOku())'), ['A1']);
    c("oturum.ad='B'"); assert.equal(js('acikSayim()'), null); c("oturum.ad='A'"); assert.equal(c('sayimBekleyen()'), 1);   // aynı telefondaki başka kişi bu işaretleri kendi adıyla göndermez
    c("osAl({acik:null})"); assert.equal(c('sayimOku().sonuc.S2.s'), 'yerinde'); assert.equal(c('sayimBekleyen()'), 1);
  } finally { c("osAl({acik:null}); yerelYaz(osAnahtar(),null); yerelYaz('sayimOrtak',null); OS.d=null"); }
});

/* Sayım işaretini geri alma */
const sayimKur = () => { c("oturum={rol:'kullanici',oturum:'x',ad:'A',yetkiler:{}}; veri=Object.assign(veri||{},{istifler:[{id:'S1',numara:'.4.',yil:2027,enlem:41,boylam:34},{id:'S2',numara:'5',yil:2027,enlem:41,boylam:34}]}); SAYIM.sunucu=[{id:'S1',sonuc:'yanlis',ms:1000,kim:'K'},{id:'S2',sonuc:'yok',ms:1000,kim:'K'}]; SAYIM.gidiyor=false; yerelYaz('sayim',null)"); };
const sorunlar = () => js('sayimSorunlari().map(x=>x.s.id)');
test('Sayım işareti kaldırılınca istif listeden çıkıyor, internet yokken de geri gelmiyor', async () => {
  sayimKur(); ortam.navigator.onLine = false; assert.deepEqual(sorunlar(), ['S1', 'S2']);
  await c("sayimListedenKaldir(['S1'])"); assert.deepEqual(sorunlar(), ['S2']);
  c("SAYIM.sunucu=[{id:'S1',sonuc:'yanlis',ms:1000}]"); assert.deepEqual(sorunlar(), []);   // sunucu eski işareti yeniden getirse de
  assert.deepEqual(js("sayimOku().bekleyen"), [{ id: 'S1', numara: '4', sonuc: 'kaldir' }]);
});
test('Hızlı gönder: seçim yeniden basınca kalkıyor, cevap gelince kendiliğinden geri seçilmiyor', async () => {
  hgKur(); await hgDoldur('961'); assert.equal(c('HG.secili.kod'), 'BR|2026'); assert.match(c('hgBulunanYaz()'), /✓ Seçildi/);
  c('hgSec(HG.ara.liste.findIndex(x=>x.kod===HG.secili.kod))'); assert.equal(c('HG.secili'), null); assert.ok(!/Seçildi/.test(c('hgBulunanYaz()'))); assert.match(c('hgBulunanYaz()'), /hg-sec">Seç</); hgSon();
});
test('Sahada sayım: işaretler ve not sırayla geri alınıyor, geçersiz kalanlar listede görünmüyor', async () => {
  sayimKur(); ortam.navigator.onLine = false; c("SAYIM.sunucu=[]; yerelYaz('sayim',{bas:1,sonuc:{S2:{s:'yerinde',ms:5}},bekleyen:[]})");
  const isl = () => js("sayimIslemleri().map(x=>x.tur+x.id+':'+x.once+'>'+x.yeni)");
  assert.deepEqual(isl(), ['isaretS2:>yerinde']);   // eski sürümde konan işaret de geri alınabilir
  c("sayimIsaretle('S1','yerinde')"); await new Promise(r => setTimeout(r, 3)); c("sayimIsaretle('S1','yok')");
  assert.deepEqual(isl(), ['isaretS1:yerinde>yok', 'isaretS2:>yerinde']);
  await c("sayimIslemGeri('isaret','S1')"); assert.deepEqual(isl()[0], 'isaretS1:>yerinde'); assert.equal(c("sayimOku().sonuc.S1.s"), 'yerinde');
  await c("sayimIslemGeri('isaret','S1')"); assert.deepEqual(isl(), ['isaretS2:>yerinde']); assert.equal(c("sayimOku().sonuc.S1"), undefined);
  c("veri.istifler[0].not='ıslak'; _y=sayimOku(); sayimIslemYaz(_y,{id:'S1',tur:'not',once:'',yeni:'ıslak'}); yerelYaz('sayim',_y)"); assert.equal(isl()[0], 'notS1:>ıslak');
  c("veri.istifler[0].not='başkası yazdı'"); assert.deepEqual(isl(), ['isaretS2:>yerinde']);
});
test('Sayım işareti kaldırma sunucuya gidiyor; yeniden işaretlenen istif yine görünüyor', async () => {
  sayimKur(); ortam.navigator.onLine = true; c("var _g=[]; var _api=api; api=async(i,ek)=>{_g.push([i,ek]);return {}}");
  try {
    c("yerelYaz('sayim',{bas:1,sonuc:{S1:{s:'yanlis',ms:2000}},bekleyen:[]})"); await c("sayimListedenKaldir(['S1','S2'])");
    assert.deepEqual(js("_g.find(x=>x[0]==='sayimKaydet')[1].kayitlar.map(k=>k.id+k.sonuc)"), ['S1kaldir', 'S2kaldir']); assert.deepEqual(js('sayimOku().bekleyen'), []); assert.deepEqual(js('sayimOku().sonuc'), {});
    c("SAYIM.sunucu=[{id:'S1',sonuc:'kaldir',ms:3000}]"); assert.deepEqual(sorunlar(), []);
    c("sayimIsaretle('S1','yok')"); assert.deepEqual(sorunlar(), ['S1']);
  } finally { c('api=_api'); ortam.navigator.onLine = false; }
});

/* Yer değiştirmeyi ve nakil onayını geri alma */
const geriKur = f => { ortam.navigator.onLine = true; c("oturum={rol:'yonetici',oturum:'x',ad:'A',yetkiler:{}}; kuyrukYaz([]); yerelYaz('eskiYerler',null); veri=Object.assign(veri||{},{parseller:[],istifler:[{id:'S1',numara:'4',yil:2027,enlem:41,boylam:34}]}); var _a2=api; var _y=[];"); ortam._f = f || (() => ({})); c("api=async(i,ek)=>{_y.push([i,ek]);if(i==='istifKaydet'){const r=_f(i,ek);if(r&&r.hata)throw r.hata;return {istif:Object.assign({},ek.istif)}}const r=_f(i,ek);if(r&&r.hata)throw r.hata;return r}"); };
const geriBitir = () => c('api=_a2; kuyrukYaz([])');
test('Taşınan istif eski yerine geri alınıyor; sonra yeniden taşındıysa eski kayıt kullanılmıyor', async () => {
  geriKur(); try {
    await c('hizliTasi(veri.istifler[0],[41.5,34.5])'); assert.deepEqual(js('eskiYer(veri.istifler[0])'), [41, 34]);
    c("tasimaGeriAl('S1')"); await new Promise(r => setImmediate(r)); assert.deepEqual(js('[veri.istifler[0].enlem,veri.istifler[0].boylam]'), [41, 34]);
    assert.equal(c('_y.length'), 2); assert.equal(c('_y[1][1].tasima'), true); assert.equal(c('eskiYer(veri.istifler[0])'), null);
    await c('hizliTasi(veri.istifler[0],[41.5,34.5])'); c('veri.istifler[0].enlem=42'); assert.equal(c('eskiYer(veri.istifler[0])'), null);
  } finally { geriBitir(); }
});
test('Parsele oturtulmuş istif geri alınınca gösterilen değil kayıtlı eski yerine dönüyor', async () => {
  geriKur(); try { c('Object.assign(veri.istifler[0],{_hamEnlem:41.1,_hamBoylam:34.1})'); await c('hizliTasi(veri.istifler[0],[41.5,34.5])'); assert.deepEqual(js('yerelOku("eskiYerler").S1.eski'), [41.1, 34.1]); } finally { geriBitir(); }
});
const reddet = y => ({ hata: Object.assign(new Error('olmadı'), { yanit: y || {} }) }), kopuk = () => ({ hata: Object.assign(new Error('ağ'), { baglanti: true }) });
test('Sunucunun kabul etmediği yer değişikliği kaybolmuyor, karar bekliyor', async () => {
  geriKur(() => reddet()); try { await c('hizliTasi(veri.istifler[0],[41.5,34.5])'); assert.equal(c('veri.istifler[0].enlem'), 41.5); const q = js('kuyruk()'); assert.equal(q.length, 1); assert.equal(q[0].sorun, 'olmadı'); assert.equal(q[0].ek.istif.enlem, 41.5); } finally { geriBitir(); }
});
test('Not ve düzenleme beklemeden görünüyor; yanıt gelene kadar telefonda duruyor', async () => {
  geriKur(); try {
    c("var _ver; api=(i,ek)=>{_y.push([i,ek]);return new Promise(r=>{_ver=()=>r({istif:Object.assign({},ek.istif,{degistirme:'t'+_y.length})})})}");
    c("veri.istifler[0].degistirme='t0'; istifKaydet(Object.assign({},veri.istifler[0],{not:'bir'}),'ok')"); assert.equal(c('veri.istifler[0].not'), 'bir'); assert.equal(js('kuyruk()')[0].ek.istif.not, 'bir');
    // ilk kayıt yoldayken yapılan ikinci değişiklik de gider ve kendi kaydımızla çakışmaz
    c("istifKaydet(Object.assign({},veri.istifler[0],{not:'iki'}),'ok')"); assert.equal(js('kuyruk()').length, 2); assert.equal(c('_y.length'), 1);
    c('_ver()'); await new Promise(r => setImmediate(r)); assert.equal(c('veri.istifler[0].not'), 'iki'); assert.equal(c('_y.length'), 2); assert.deepEqual(js('[_y[1][1].istif.not,_y[1][1].istif.degistirme]'), ['iki', 't1']);
    c('_ver()'); await new Promise(r => setImmediate(r)); assert.equal(js('kuyruk()').length, 0); assert.deepEqual(js('[veri.istifler[0].not,veri.istifler[0].degistirme]'), ['iki', 't2']);
  } finally { geriBitir(); }
});
test('Kaydederken bağlantı koparsa değişiklik bekleyen kayıtlarda kalıyor', async () => {
  geriKur(kopuk); try { await c("istifKaydet(Object.assign({},veri.istifler[0],{not:'yeni'}),'ok')"); const q = js('kuyruk()'); assert.equal(q.length, 1); assert.equal(q[0].ek.istif.not, 'yeni'); assert.ok(!q[0].sorun && !q[0].hemen); assert.equal(c('veri.istifler[0].not'), 'yeni'); } finally { geriBitir(); }
});
test('Haritada olan başka bir numara yazılırsa sunucunun sorusu bekleniyor', () => {
  geriKur(); try { c("veri.istifler.push({id:'S2',numara:'5',yil:2027,enlem:41,boylam:34},{id:'S3',numara:'4',yil:2026,enlem:41,boylam:34})");
    assert.equal(c("arkadaKaydedilir(Object.assign({},veri.istifler[0],{numara:'5'}))"), -1); assert.equal(c("arkadaKaydedilir(Object.assign({},veri.istifler[0],{numara:'6'}))"), 0); assert.equal(c("arkadaKaydedilir(Object.assign({},veri.istifler[0],{not:'x'}))"), 0); assert.equal(c("arkadaKaydedilir({numara:'9'})"), -1); } finally { geriBitir(); }
});
test('Kayıttan önce istenmiş eski liste yeni bilginin üstüne yazmıyor', () => {
  geriKur(); try { c("sonKayitlar.clear(); sonKayitYaz(Object.assign({},veri.istifler[0],{not:'yeni'})); veri.imza='a'; sonKayitlariKoru(Date.now()-5000)"); assert.deepEqual(js('[veri.istifler[0].not,veri.imza]'), ['yeni', '']);
    c("veri.istifler[0].not='daha yeni'; sonKayitlariKoru(Date.now()+1)"); assert.equal(c('veri.istifler[0].not'), 'daha yeni'); assert.equal(c('sonKayitlar.size'), 0); } finally { geriBitir(); }
});
test('Hazır ebatlar: doğru dosyalar bulunuyor, çıkışta siliniyor', () => {
  const eski = js('veri.istifler'); c("oturum={rol:'kullanici',ad:'A',oturum:'x',yetkiler:{ebat:true}};veri.istifler=[{id:'S1',numara:'972',yil:2026,durum:'aktif',enlem:41,boylam:34,adet:5,hacim:1.5}];BOYLAR.d={}");
  c("hazirKur(7,[['a',1,'972.xlsx','2026 EBATLAR',[20,3,2,500,25,4,3,1000]],['b',2,'1972.xlsx','X',[20,3,1,1]],['c',3,'972 KALAN.xls','DEPODA KALAN',0]])");
  assert.deepEqual(js('hazirDosyalar(veri.istifler[0]).map(d=>d.id)'), ['c', 'a']); assert.equal(c("hazirVar({id:'a',zaman:1})"), true); assert.equal(c("hazirVar({id:'a',zaman:2})"), false); assert.equal(c("hazirVar({id:'c',zaman:3})"), false);
  assert.deepEqual(js('hazirSatirlar(HAZIR.l[0][4])'), [{ cap: 20, boy: 3, adet: 2, m3: .5 }, { cap: 25, boy: 4, adet: 3, m3: 1 }]); assert.equal(c('boyOkunan(veri.istifler[0])'), 4);
  c("oturum.ad='B'"); assert.deepEqual(js('hazirDosyalar(veri.istifler[0])'), []); c('hazirUnut();BOYLAR.d={}'); assert.equal(c('HAZIR.l.length'), 0); c('veri.istifler=' + JSON.stringify(eski));
});
test('Nakil onayı geri alınıyor; alınamayan istif listede kalıyor', async () => {
  geriKur((i, ek) => i === 'hkGeriAl' && ek.anahtar === 'B' ? { hata: new Error('Arşivde bu istif bulunamadı.') } : { sonuc: { ok: true } });
  try {
    c("HK.geri={l:['A','B'],ad:'2 istif'}; HK.onaylanan=[{anahtar:'A'},{anahtar:'B'}]; var _v=veriYenile; veriYenile=async()=>{}"); await c('hkGeriAl(HK.geri.l)');
    assert.deepEqual(js("_y.filter(x=>x[0]==='hkGeriAl').map(x=>x[1].anahtar)"), ['A', 'B']); assert.deepEqual(js('HK.geri.l'), ['B']); assert.deepEqual(js('HK.onaylanan.map(x=>x.anahtar)'), ['B']);
  } finally { c('veriYenile=_v; HK.geri=null; HK.onaylanan=null'); geriBitir(); }
});
test('Tamamı giden istif onaysız arşive geçiyor; geri alınan ve kısmen giden kalıyor, taşınmayan yeniden istenmiyor', async () => {
  const s = (a, ek, o) => Object.assign({ id: a, numara: a, yil: 2026, durum: 'sevk', adet: 9, kalanAdet: 0, orbis: Object.assign({ anahtar: a }, o) }, ek);
  const l = [s('1', {}, { onayBekliyor: true }), s('2', { saha: { orbisEski: true } }), s('3', {}, { onayBekliyor: true, geriAlindi: true }), s('4', { kalanAdet: 4, saha: { orbisEski: true } }), s('5', {}, { onayBekliyor: true })];
  geriKur(i => ({ sonuc: i === 'hkOtoArsiv' ? { gecen: [{ anahtar: '1', numara: '1' }, { anahtar: '2', numara: '2', etb: true }] } : {} }));
  try {
    c('var _v=veriYenile,_vi=veri.istifler; veriYenile=async()=>{}; otoArsiv.denenen=null; otoArsiv._hata=0; veri.istifler=' + JSON.stringify(l)); await c('otoArsiv()'); await c('otoArsiv()');
    assert.equal(js("_y.filter(x=>x[0]==='hkOtoArsiv').length"), 1); assert.deepEqual(js('veri.istifler.map(x=>x.id)'), ['3', '4', '5']); assert.deepEqual(js('HK.geri.l'), ['1', '2']);
  } finally { c('veriYenile=_v; veri.istifler=_vi; HK.geri=null; otoArsiv.denenen=null; silinenler.clear()'); geriBitir(); }
});
test('İstif kontrol paneli: kalkan bölümler yok, eşleşmeyen istif nedeniyle tek bölümde', () => {
  assert.deepEqual(js("HK_BOLUMLER.map(b=>b.k)"), ['haritadaYok', 'kismen', 'bilgiEksik', 'ebatEksik', 'duzeltilen', 'orbisteYok', 'numaraDegisen', 'pinsiz']);
  c("var _r=HK.rapor,_vi=veri.istifler; veri.istifler=[{id:'A',numara:'5',yil:2026}]; HK.rapor={belirsiz:[{haritaId:'A',yil:'2026',numara:'5',barkod:'Barkodsuz',grup:'birden fazla eşi var'},{haritaId:'SILINDI',yil:'2026',numara:'6',barkod:'Barkodsuz',grup:'x'}],bilgiEksik:[{yil:'2026',numara:'7',barkod:'Barkodlu'}]}");
  try { assert.deepEqual(js('hkGuncelRapor().bilgiEksik.map(x=>[x.numara,x.grup])'), [['5', 'birden fazla eşi var'], ['7', 'Yüklenen ORBİS listelerinde yok.']]); } finally { c('HK.rapor=_r; veri.istifler=_vi'); }
});

// Bildirimdeki "Geri al"a basar (sahte ekranda düğme yok, toast yakalanır)
const geriYakala = () => c("var _t=toast, _geri=null, _yazi=[]; toast=(t,e,g)=>{_yazi.push(t);if(g)_geri=g}"), geriBas = async () => { assert.ok(c('!!_geri'), 'Geri al yok'); await c('Promise.resolve(_geri())'); await new Promise(r => setImmediate(r)); }, geriBirak = () => c('toast=_t');
test('Sayım işareti bildirimdeki Geri al ile önceki hâline dönüyor', async () => {
  sayimKur(); ortam.navigator.onLine = false; geriYakala(); try {
    c("yerelYaz('sayim',{bas:1,sonuc:{},bekleyen:[]}); SAYIM.sunucu=[{id:'S2',sonuc:'yok',ms:1000}]");
    c("sayimIsaretle('S1','yok')"); assert.deepEqual(sorunlar().sort(), ['S1', 'S2']); await c("sayimIslemGeri('isaret','S1')"); assert.deepEqual(sorunlar(), ['S2']);
    c("sayimIsaretle('S2','yerinde')"); assert.deepEqual(sorunlar(), []); await c("sayimIslemGeri('isaret','S2')"); assert.deepEqual(js('sayimSorunlari().map(x=>x.sonuc)'), ['yok']);
    await c("sayimListedenKaldir(['S2'])"); assert.deepEqual(sorunlar(), []); await geriBas(); assert.deepEqual(js('sayimSorunlari().map(x=>x.sonuc)'), ['yok']);
    c('var _s=sor; sor=async()=>true'); await c('sayimYeni()'); assert.deepEqual(js('sayimOku().sonuc'), {}); await geriBas(); assert.equal(c('sayimOku().sonuc.S2.s'), 'yok'); c('sor=_s');
  } finally { geriBirak(); }
});
test('Silinen istif Geri al ile haritaya dönüyor', async () => {
  geriKur(); geriYakala(); try { c('var _v2=veriYenile; veriYenile=async()=>{}'); await c('istifSilGonder(veri.istifler[0])'); assert.equal(c('veri.istifler.length'), 0); await geriBas(); assert.equal(c('veri.istifler.length'), 1); assert.ok(js('_y.map(x=>x[0])').includes('silmeGeriAl')); assert.equal(c("silinenler.has('S1')"), false); } finally { c('veriYenile=_v2'); geriBirak(); geriBitir(); }
});
test('Düzenlenen istif Geri al ile önceki bilgilerine dönüyor', async () => {
  geriKur(); geriYakala(); try { c("veri.istifler[0].not='eski'"); await c("istifKaydet(Object.assign({},veri.istifler[0],{not:'yeni',adet:9}),'ok')"); assert.equal(c('veri.istifler[0].not'), 'yeni'); await geriBas(); assert.equal(c('veri.istifler[0].not'), 'eski'); assert.equal(c('veri.istifler[0].adet'), undefined); } finally { geriBirak(); geriBitir(); }
});
test('Favori ve ORBİS farkı uyarısı Geri al ile dönüyor', async () => {
  geriKur(); geriYakala(); try {
    c("FAV.d={liste:['S1'],bekleyen:{}}; FAV.gidiyor=true; var _eskiSor=sor; sor=async()=>false"); await c("favDegis(['S1'],false)"); assert.equal(c("favMi('S1')"), true); c('sor=async()=>true'); await c("favDegis(['S1'],false)"); c('sor=_eskiSor'); assert.equal(c("favMi('S1')"), false); await geriBas(); assert.equal(c("favMi('S1')"), true);
    c("yerelYaz('farkGorulen',['x']); farkKapat()"); assert.deepEqual(js("yerelOku('farkGorulen')"), []); await geriBas(); assert.deepEqual(js("yerelOku('farkGorulen')"), ['x']);
  } finally { c("FAV.gidiyor=false; FAV.d={liste:[],bekleyen:{}}; yerelYaz('farkGorulen',null)"); geriBirak(); geriBitir(); }
});
test('Hızlı gönder: göndermeden önce geri alınamayacağı söyleniyor, Vazgeç deyince gitmiyor', async () => {
  const giden = hgKur(); await hgDoldur('961'); c('var _soru=""; sor=async y=>{_soru=y;return false}'); await c('hgGonder()'); assert.match(c('_soru'), /geri alınamaz/); assert.ok(!giden.some(g => g.islem === 'hizliGonder')); hgSon();
});

// İstif notları: menüdeki liste ve düzenleme
const notKur = () => { geriKur(); c("veri.istifler=[{id:'S1',numara:'.12.',yil:2026,enlem:41,boylam:34,not:'Yol kenarı ıslak'},{id:'S2',numara:'3',yil:2026,enlem:41,boylam:34,not:'  '},{id:'S3',numara:'5',yil:2026,enlem:41,boylam:34,not:'Kabuklu'}]; NT.ara=''; var _d=document; var _al={'if-kaydet':null,'nt-yazi':{value:''},'nt-durum':{textContent:''}}; document=new Proxy(_d,{get:(h,k)=>k==='getElementById'?i=>i in _al?_al[i]:(i==='nt-liste'?null:_d.getElementById(i)):h[k]}); var _is=istifSec, _sec=0; istifSec=()=>{_sec++}"); }, notSon = () => { c('document=_d; istifSec=_is; NT.ara=\'\''); geriBitir(); };
test('İstif notları: yalnız notu olan istifler, aramada numara ve not metni bulunuyor', () => {
  notKur(); try {
    assert.deepEqual(js('notlarSuzulmus().map(s=>s.id)'), ['S3', 'S1']); c("NT.ara='ISLAK'"); assert.deepEqual(js('notlarSuzulmus().map(s=>s.id)'), ['S1']); c("NT.ara='12'"); assert.deepEqual(js('notlarSuzulmus().map(s=>s.id)'), ['S1']);
    assert.ok(c("menuOgeleri().some(x=>x.k==='notlar')")); c("oturum.rol='firma'; var _p=personel; personel=()=>false"); assert.ok(!c("menuOgeleri().some(x=>x.k==='notlar')")); c('personel=_p');
  } finally { notSon(); }
});
test('İstif notu listeden değişiyor, yalnız not alanı değişiyor, Geri al ile dönüyor', async () => {
  notKur(); geriYakala(); try {
    c("NT.liste=true; NT.id='S1'; NT.ilk='Yol kenarı ıslak'; _al['nt-yazi'].value=' Kurudu '"); const once = js('veri.istifler[0]'); await c('notKaydet()');
    assert.deepEqual(js("_y.filter(x=>x[0]==='istifKaydet').map(x=>x[1].istif)"), [Object.assign(once, { not: 'Kurudu' })]); assert.equal(c('_sec'), 0);
    await geriBas(); assert.equal(c('veri.istifler[0].not'), 'Yol kenarı ıslak');
    c("_y.length=0; _al['nt-yazi'].value='Yol kenarı ıslak'"); await c('notKaydet()'); assert.equal(c('_y.length'), 0);
    c("_al['nt-yazi'].value=''"); await c('notKaydet()'); assert.equal(c('veri.istifler[0].not'), ''); assert.match(c('_yazi[_yazi.length-1]'), /notu silindi/); await geriBas(); assert.equal(c('veri.istifler[0].not'), 'Yol kenarı ıslak');
  } finally { geriBirak(); notSon(); }
});
test('Yazarken başkasının değiştirdiği not sorulmadan ezilmiyor', async () => {
  notKur(); try { c("NT.liste=true; NT.id='S1'; NT.ilk='eski'; _al['nt-yazi'].value='benim'; var _s=sor, _soru=''; sor=async y=>{_soru=y;return false}"); await c('notKaydet()'); assert.match(c('_soru'), /Yol kenarı ıslak/); assert.equal(c('_y.length'), 0); assert.equal(c('veri.istifler[0].not'), 'Yol kenarı ıslak'); } finally { c('sor=_s'); notSon(); }
});
test('"Bulunduğum yere taşı" yalnız "Yerini değiştir" penceresinde', () => {
  assert.equal((html.match(/konumaTasi\(\\''/g) || []).length, 1);
  const f = html.slice(html.indexOf('function tasimaSec('), html.indexOf('const sur = '));
  assert.match(f, /onclick="konumaTasi/); assert.doesNotMatch(f, /konumDegistir\(id\)/);
});

test('Düzenle penceresinde not alanı yok, kaydedince istifin notu kalıyor', async () => {
  geriKur(); const deger = { 'if-no': '4', 'if-agac': 'Kayın', 'if-urun': '', 'if-hacim': '', 'if-adet': '9', 'if-yil': '2027', 'if-durum': 'aktif', 'if-parsel': 'A1' }, al = {}; Object.keys(deger).forEach(k => { al[k] = { value: deger[k] }; }); al['if-barkod'] = { value: '0', dataset: { ilk: '0' } }; al['if-kaydet'] = null; al['nt-liste'] = null;
  try {
    c("veri.istifler[0].not='kalsın'; var _html='', _pa=pencereAc; pencereAc=h=>{_html=h}; istifFormu('S1'); pencereAc=_pa"); assert.ok(!/if-not|textarea/.test(c('_html'))); assert.match(c('_html'), /if-adet/);
    ortam._al = al; c("var _d=document; document=new Proxy(_d,{get:(h,k)=>k==='getElementById'?i=>i in _al?_al[i]:_d.getElementById(i):h[k]})"); await c("istifFormuKaydet('S1',null)"); await new Promise(r => setImmediate(r));
    const g = js("_y.filter(x=>x[0]==='istifKaydet')[0][1].istif"); assert.equal(g.not, 'kalsın'); assert.equal(g.adet, 9);
  } finally { c('document=_d'); geriBitir(); }
});

test('Uydu karoları birbirinin üstüne taşıyor (arada siyah çizgi kalmasın)', () => {
  const f = html.slice(html.indexOf('const UYDU_KARO'), html.indexOf('function planGoster('));
  assert.match(f, /UYDU_KARO = 256 \+ [1-4];/); assert.match(f, /style\.width = t\.style\.height = UYDU_KARO/); assert.match(f, /t\.width = t\.height = Math\.round\(UYDU_KARO \*/); assert.match(f, /std\(ox \+ UYDU_KARO, oy \+ UYDU_KARO\)/);
});

test('Filtre: kısmen nakledilen satışta değil durumdadır, satış değişince durum temizlenir, ORBİS verisi olmayanlar ayrı seçilir', () => {
  c('_v=veri;_h=haritaVerisiniUygula;haritaVerisiniUygula=()=>{}');
  try {
    c("veri=Object.assign({},_v,{istifler:[{id:1,numara:'1',yil:2026,barkod:'Barkodlu',durum:'yarim',agacTuru:'Kayın',adet:5,hacim:2,orbis:{durum:'İhalesi yapıldı, satışı gerçekleşti',nakil:'Kısmen nakledildi'}},{id:2,numara:'2',yil:2026,barkod:'Barkodsuz',durum:'devir',agacTuru:'Göknar',adet:5,hacim:3,orbis:{durum:'İhalesi yapıldı, satışı gerçekleşmedi'}},{id:3,numara:'3',yil:2027,barkod:'Barkodsuz',durum:'aktif',agacTuru:'Göknar',adet:5,hacim:4}]});filtre=bosFiltre()");
    assert.equal(c("satisGrubu(veri.istifler[0])===SATIS_VAR"), true);
    c("filtre.satis=[SATIS_VAR];filtre.durum=['yarim']"); assert.equal(c("gorunenler().map(s=>s.id).join()"), '1');
    c("filtreDegis('satis',SATIS_YOK)"); assert.equal(c("filtre.durum.length+':'+gorunenler().map(s=>s.id).join()"), '0:2'); assert.equal(c("filtreAnaSatirlar().includes('katman-durum')"), false);
    c("filtre=bosFiltre();filtreDegis('durum',ORBIS_YOK)"); assert.equal(c("gorunenler().map(s=>s.id).join()"), '3');
    assert.equal(c("excelTumuSayfalari(veri.istifler).map(s=>s.ad).join('|')"), 'Tümü|Satışı gerçekleşti|Satışı gerçekleşmedi|Yeni istif|Kısmen nakledilenler|Devir istifleri|ORBİS verisi yok|Özet|Cinslere göre özet');
  } finally { c('veri=_v;haritaVerisiniUygula=_h;filtre=bosFiltre()'); }
});

test('Satış no üstteki aramada çıkmıyor, filtrede satışın istifleri kalıyor', () => {
  const eski = js('veri.istifler'); c("oturum={rol:'yonetici',ad:'A',oturum:'x',yetkiler:{}};filtre=bosFiltre();veri.istifler=[['a','972','4512'],['b','4512','9'],['c','5','4512'],['d','6','']].map(([id,numara,satisNo])=>({id,numara,yil:2026,durum:'aktif',enlem:41,boylam:34,orbis:{satisNo,satisTarihi:'28.12.2026',alan:'X'}}))");
  const bul = q => js('(r=>[r.no.map(s=>s.id),r.gruplar.length])(araBul(' + JSON.stringify(q) + '))'), gor = () => c('veri.istifler.filter(s=>filtreUyar(s)).map(s=>s.id).join("")');
  assert.deepEqual(bul('4512'), [['b'], 0]); assert.deepEqual(bul('9'), [[], 0]);
  c("filtreDegis('satisno','4512')"); assert.equal(gor(), 'ac'); c("filtreDegis('satisno','9')"); assert.equal(gor(), 'abc'); c("filtreDegis('satisno',null)"); assert.equal(gor(), 'abcd');
  assert.ok(c('filtreCipleri()') === ''); c('filtre=bosFiltre();veri.istifler=' + JSON.stringify(eski));
});
test('Devir filtresi: olan ve olmayan, aynı yılın ikisi birlikte seçilmiyor', () => {
  const eski = js('veri.istifler'), y = c('BUGUN_YIL'), a = y - 1 + '', b = y - 2 + '';
  c('filtre=bosFiltre();veri.istifler=' + JSON.stringify([['a', y - 1, ''], ['b', y - 2, ''], ['c', y, ''], ['d', y - 1, '28.12.' + a], ['e', y - 1, '01.01.' + y]].map(([id, yil, t]) => ({ id, numara: id, yil, durum: id === 'e' ? 'yarim' : 'aktif', orbis: { satisTarihi: t } }))));
  const sec = l => c('filtre.devir=' + JSON.stringify(l) + ';veri.istifler.filter(s=>filtreUyar(s)).map(s=>s.id).join("")');
  assert.equal(sec([a + '+']), 'ae'); assert.equal(sec([a + '-']), 'bcd'); assert.equal(sec([a + '+', b + '+']), 'abe'); assert.equal(sec([a + '-', b + '-']), 'cd');
  c("filtreDegis('devir','" + a + "+')"); assert.deepEqual(js('filtre.devir'), [b + '-', a + '+']); c('filtre=bosFiltre();veri.istifler=' + JSON.stringify(eski));
});
test('Filtre: Ctrl ile barkod, satış ve durumda birden çok seçenek seçiliyor, Shift aralığı seçiyor', () => {
  c("_v=veri;_h=haritaVerisiniUygula;haritaVerisiniUygula=()=>{};filtre=bosFiltre();filtreSon={}");
  try {
    c("filtreDegis('barkod','Barkodlu',{})"); c("filtreDegis('barkod','Barkodsuz',{ctrlKey:true})"); assert.deepEqual(js('filtre.barkod'), ['Barkodlu', 'Barkodsuz']);
    c("filtreDegis('barkod','Barkodlu',{ctrlKey:true})"); assert.deepEqual(js('filtre.barkod'), ['Barkodsuz']);
    c("filtreDegis('barkod','Barkodlu',{metaKey:true});filtreDegis('barkod','Barkodlu',{})"); assert.deepEqual(js('filtre.barkod'), ['Barkodlu']);
    c("filtreDegis('barkod','Barkodlu',{})"); assert.deepEqual(js('filtre.barkod'), []);
    c("filtreDegis('satis',SATIS_YOK,{});filtreDegis('satis',SATIS_VAR,{ctrlKey:true})"); assert.equal(c('filtre.satis.length'), 2); assert.ok(c("filtreAnaSatirlar().includes('filtre-durum')"));
    c("filtreDegis('parsel','A3',{});filtreSirasi.parsel=['A1','A2','A3','A4'];filtreDegis('parsel','A1',{shiftKey:true})"); assert.deepEqual(js('filtre.parsel').sort(), ['A1', 'A2', 'A3']);
    c("filtreDegis('alan','X');filtreDegis('alan','Y')"); assert.deepEqual(js('filtre.alan'), ['Y']);
  } finally { c('veri=_v;haritaVerisiniUygula=_h;filtre=bosFiltre();filtreSon={}'); }
});
test('Klavye: tuş adı olmayan olay (otomatik doldurma) hata vermiyor', () => { assert.equal(c('kisayolTusu({})'), false); });
test('Konum: tek akış paylaşılıyor, yerinde dururken ortalanıyor, yürürken son konum geçerli', () => {
  c("_D=Date.now;_t=1e12;Date.now=()=>_t;_ac=0;_kap=0;navigator.geolocation={watchPosition:(o,h)=>{_o=o;_h2=h;return ++_ac},clearWatch(){_kap++}};_ver=(la,lo,a,h)=>_o({coords:{latitude:la,longitude:lo,accuracy:a,speed:h===undefined?0:h,heading:null},timestamp:_t})");
  try {
    c("_a=[];_1=konumIzle(p=>_a.push(1));_2=konumIzle(p=>_a.push(2))"); assert.equal(c('_ac'), 1);
    c("_ver(41.95,34.761,5)"); assert.deepEqual(js('_a'), [1, 2]); assert.equal(c('konumSimdi().net'), false); assert.equal(c('konumDurumu(konumSimdi()).tur'), 'bekle');
    c("_t+=3000;_ver(41.95001,34.761,5)"); assert.equal(c('konumSimdi().net'), true); assert.ok(Math.abs(c('konumSimdi().n[0]') - 41.950005) < 1e-6); assert.equal(c('konumSimdi().m'), 5);
    c("_t+=1000;_ver(41.95002,34.761,5,1.3)"); assert.equal(c('konumSimdi().n[0]'), 41.95002);
    c("_t+=1000;_ver(41.96,34.77,400)"); assert.equal(c('konumSimdi().n[0]'), 41.95002);   // birden kabalaşan konum hemen kullanılmaz
    c("konumBirak(_1)"); assert.equal(c('_kap'), 0); c("konumBirak(_2)"); assert.equal(c('_kap'), 1); assert.equal(c('konumKaynak.w'), null);
    c("_k=m=>({n:[41.95,34.761],m,ms:_t,net:true})"); assert.deepEqual([4, 12, 22, 60, 900].map(m => c('konumDurumu(_k(' + m + ')).tur')), ['iyi', 'iyi', 'zayif', 'kotu', 'kotu']);
    assert.equal(c("konumDurumu({n:[41.98,34.8],m:4,ms:_t,net:true}).tur"), 'kotu'); assert.equal(c("konumDurumu(null,true).baslik"), 'Konum izni kapalı');
    c("_t+=20001;konumKaynak.bas=_t-1000"); assert.equal(c("konumDurumu({n:[41.95,34.761],m:4,ms:_t-16000,net:true}).tur"), 'bekle');
    c("_iz=0;konumIzle(()=>{},e=>_iz=e.code);_h2({code:1})"); assert.equal(c('_iz'), 1); assert.equal(c('konumKaynak.w===null&&!konumKaynak.dinleyen.size'), true);
  } finally { c("Date.now=_D;delete navigator.geolocation;konumKaynak.gecmis=[];konumKaynak.dinleyen.clear();konumKaynak.w=null;konumKaynak.son=null"); }
});
test('Filtre: ürün cinsi nevi, sınıf, boy ve kalınlığa ayrılıyor', () => {
  const g = u => c('(x=>[x.nevi,x.sinif,x.olcu].join("|"))(urunParcala({urunCinsi:' + JSON.stringify(u) + '}))');
  assert.equal(g('Tomruk (3.Sn.Nb.Kl.)'), 'Tomruk|3. sınıf|Normal boy, kalın'); assert.equal(g('Tomruk (3.Sn.Kb.İn.)'), 'Tomruk|3. sınıf|Kısa boy, ince');
  assert.equal(g('Tomruk (3.Sn.Kb.Paç.)'), 'Tomruk|3. sınıf|Kısa boy, Paç'); assert.equal(g('Kağıtlık Odun'), 'Kağıtlık Odun||'); assert.equal(g('Kağıtlık odun'), 'Kağıtlık Odun||'); assert.equal(g(''), 'Belirtilmemiş||');
});

test('Telefonda istif listesi: kapalı satır iki satır, kalan yalnız kısmen nakledilende, sıralanan bilgi görünür', () => {
  const y = (e) => c('listeKisa(' + JSON.stringify(Object.assign({ id: 'K1', numara: '1130', yil: 2026, barkod: 'Barkodsuz', agacTuru: 'Göknar', urunCinsi: 'Tomruk (3.Sn.Nb.Kl.)', adet: 24, hacim: 12.5, durum: 'aktif', orbis: { alan: 'ÖRNEK A.Ş.', partiNo: '7' } }, e)) + ',false)');
  assert.match(y({}), /1130.*2026 · Barkodsuz.*12,500 m³.*Göknar Tomruk · ÖRNEK<\//); assert.ok(!/Kalan|Parti/.test(y({})));
  assert.match(y({ durum: 'yarim', kalanHacim: 4.2, kalanAdet: 9 }), /Kalan 4,200 m³/); assert.match(y({ numara: '<b>x' }), /&lt;b&gt;x/i);
  c("listeSira={alan:'parti',yon:1}"); assert.match(y({}), /Parti numarası: 7/); c("listeSira={alan:'numara',yon:1}");
});
test('Excel\'den toplu yükleme: istif yıl, numara ve barkodla birlikte eşleşiyor', () => {
  const y = new Date().getFullYear(), m = [{ numara: '12', yil: y - 1 }, { numara: '12', yil: y }, { numara: '.12.', yil: y }, { numara: '30', yil: y - 1 }, { numara: '.40.', yil: y }, { numara: '50', yil: y }];
  const g = (...l) => js('topluEsle(' + JSON.stringify(l.map(x => ({ numara: x[0], yil: x[1], barkod: x[2] }))) + ',' + JSON.stringify(m) + ')');
  assert.deepEqual(g(['12', y - 1, 'Barkodsuz'], ['12', y, 'Barkodsuz'], ['.12.', y, 'Barkodlu']), { var: 3, belirsiz: [] });
  assert.deepEqual(g(['30', y, 'Barkodsuz'], ['99', '', ''], ['50', y, 'Barkodlu']), { var: 0, belirsiz: [] });   // başka yılın, başka barkodun istifi: yenidir
  assert.deepEqual(g(['12', y, ''], ['30', '', 'Barkodsuz'], ['40', y, '']), { var: 0, belirsiz: ['12', '30', '40'] }); assert.equal(g(['50', '', '']).var, 1);
});

test('Kısa listede şirket adı ilk iş sözcüğüne kadar; şahıs adı ve karışabilecek adlar tam', () => {
  const y = a => c('sirketKisa(' + JSON.stringify(a) + ')');
  assert.equal(y('ÖRNEK ORMAN ÜRÜNLERİ SANAYİ VE TİCARET LTD. ŞTİ.'), 'ÖRNEK ORMAN'); assert.equal(y('Örnek Kereste San. ve Tic. A.Ş.'), 'Örnek Kereste'); assert.equal(y('ÖRNEK OR. ÜR.İ İNŞ. PAZ'), 'ÖRNEK');
  assert.equal(y('DENEME GRUP MADENCİLİK İNŞAAT'), 'DENEME GRUP MADENCİLİK'); assert.equal(y('DENEME UZUN GRUP MADENCİLİK İNŞAAT'), 'DENEME UZUN GRUP'); ['ALİ AŞIK', 'AHMET SAVE', 'AYŞE NUR ÖRNEK', ''].forEach(a => assert.equal(y(a), a));
  const eski = c('JSON.stringify(veri.istifler)'), s = (id, alan) => ({ id, numara: id, yil: 2026, barkod: 'Barkodsuz', durum: 'aktif', orbis: { alan } });
  c('veri.istifler=' + JSON.stringify([s('1', 'ÖRNEK ORMAN ÜRÜNLERİ LTD.'), s('2', 'ÖRNEK ORMAN NAKLİYAT A.Ş.'), s('3', 'DENEME KERESTE LTD.')]));
  assert.equal(c("sirketListede('ÖRNEK ORMAN ÜRÜNLERİ LTD.')"), 'ÖRNEK ORMAN ÜRÜNLERİ LTD.'); assert.equal(c("sirketListede('DENEME KERESTE LTD.')"), 'DENEME KERESTE'); c('veri.istifler=' + eski);
});
test('Aramada istek: iş ve süzme anlaşılıyor, numara, alıcı ve cins araması bozulmuyor', () => {
  const eski = c('JSON.stringify(veri.istifler)'), o = (durum, alan, t, no) => ({ durum, alan, satisTarihi: t || '', satisNo: no || '' });
  const s = (id, numara, yil, barkod, agacTuru, urunCinsi, orbis, ek) => Object.assign({ id, numara, yil, barkod, agacTuru, urunCinsi, orbis, durum: 'aktif', enlem: 41, boylam: 34, _parsel: 'A3' }, ek);
  const Y = c('BUGUN_YIL') - 1, VAR = 'İhalesi yapıldı, satışı gerçekleşti', YOK = 'İhalesi yapıldı, satışı gerçekleşmedi';
  c('oturum={rol:"yonetici",oturum:"x",yetkiler:{}};yalniz=null;secili=null;veri.istifler=' + JSON.stringify([
    s('1', '1131', Y, 'Barkodsuz', 'Göknar', 'Kağıtlık Odun', o('Yeni istif')), s('2', '1131', Y, 'Barkodlu', 'Göknar', 'Tomruk (3.Sn.Nb.Kl.)', o(VAR, 'ÖRNEK ORMAN LTD.', '28.12.' + Y, '4501')),
    s('3', '42', Y - 1, 'Barkodsuz', 'Kayın', 'Tomruk (2.Sn.Ub.İn.)', o(YOK), { _parsel: 'B12' }), s('4', '77', Y, 'Barkodsuz', 'Sarıçam', 'Yakacak Odun', o(VAR, 'YENİ DENEME A.Ş.', '28.12.' + Y), { durum: 'yarim', enlem: '', boylam: '' })]));
  const k = q => js('(k=>k&&{is:k.is&&k.is.ad,l:k.l.map(s=>s.id).sort().join(""),f:k.f,y:k.yazi,b:k.bilinmeyen,e:k.engel,li:k.liste})(komutCoz(' + JSON.stringify(q) + '))'), f = q => { const x = k(q); return x && x.f && x.l; }, i = q => { const x = k(q); return x && x.is ? x.is + ':' + x.l : null; };
  assert.equal(i('42 gönder'), 'Hızlı gönder:3'); assert.equal(i('kırk iki numaralı istifi gönder'), 'Hızlı gönder:3'); assert.equal(i("1131'i gönder"), 'Hızlı gönder:12'); assert.equal(i('1131 barkodlu ebatları'), 'Ebatlar:2'); assert.equal(i('42 için not yaz'), 'Not:3'); assert.equal(i('1.131 ebat'), 'Ebatlar:12');
  assert.equal(i('42 yol tarifi'), 'Depo içi yol tarifi:3'); assert.ok(k('77 yol tarifi').e); assert.equal(i('42 böl'), 'Böl:3'); assert.equal(k('42 sil'), null); assert.equal(k('42 yerini gönder'), null); assert.equal(k('9999 gönder'), null); assert.equal(k('ebat'), null);
  c('yalniz=["3"]'); assert.equal(i('ebat'), 'Ebatlar:3'); c('yalniz=null');
  assert.equal(f(Y + ' barkodsuz satılmamış göknar'), '1'); assert.equal(k(Y + ' barkodsuz satılmamış göknar').y, Y + ' · Barkodsuz · Satılmamış · Göknar'); assert.equal(f('satılmamış'), '13'); assert.equal(f('satılmış olmayan barkodsuz'), '13'); assert.equal(f('satılmış göknarlar'), '2'); assert.equal(f('satışı gerçekleşmeyen istifler'), '3');
  assert.equal(f('barkodlu olmayan göknar'), '1'); assert.equal(f('göknar ve kayın barkodsuz'), '13'); assert.equal(f('barkodsuz kağıtlık odun'), '1'); assert.equal(f('barkodsuz çam'), '4'); assert.equal(f('üçüncü sınıf barkodlu'), '2'); assert.equal(f('uzun boy ince'), '3'); assert.equal(f('a3 parseli'), '124'); assert.equal(f('b 12'), '3'); assert.equal(f('yarım istifler'), '4');
  assert.deepEqual(k(Y + ' devri olmayan').f, { devir: [Y + '-'] }); assert.deepEqual(k(Y + ' devri').f, { devir: [Y + '+'] }); assert.equal(f('örnek orman ' + Y), '2'); assert.equal(f(Y + ' yılı'), '124'); assert.equal(k('satılmış göknar listele').li, true); assert.equal(f('iki bin yirmi ' + 'altı yılı').length, Y === 2026 ? 3 : Y === 2027 ? 1 : 0);
  assert.deepEqual(k(Y + ' göknar mavi').b, ['mavi']);
  ['1131', String(Y), Y + ' 1131', '1131, 42', 'göknar', 'göknar kağıtlık', 'örnek orman', 'yeni deneme', 'göknar olmayan', '1131 göknar', 'merhaba', '4501 satış'].forEach(q => assert.equal(k(q), null, q));
  c('oturum={rol:"misafir",oturum:"x",yetkiler:{}}'); assert.equal(k('42 gönder').e, 'Bu işlem için yetkiniz yok.'); assert.equal(k('örnek barkodlu'), null);   // misafire alıcı adı aranmaz
  c('oturum={rol:"kullanici",oturum:"x",yetkiler:{}};veri.istifler=' + eski);
});
test('Birkaç numara birlikte aranıyor; yıllı arama ve tek numara eskisi gibi', () => {
  const eski = c('JSON.stringify(veri.istifler)'), p = (id, numara, yil) => ({ id, numara, yil, barkod: 'Barkodsuz', durum: 'aktif', enlem: 41.95, boylam: 34.76 });
  c('veri.istifler=' + JSON.stringify([p('A', '1131', 2026), p('B', '1140', 2026), p('C', '1140', 2027), p('D', '2026', 2026)]));
  const b = q => js('(x=>({no:x.no.map(s=>s.id),coklu:!!x.coklu,yok:x.yok||[]}))(araBul(' + JSON.stringify(q) + '))');
  assert.deepEqual(b('1131, 1140 1150'), { no: ['A', 'C', 'B'], coklu: true, yok: ['1150'] }); assert.deepEqual(b('1131 ve 2026 1140').no, ['A', 'B']);
  assert.deepEqual(b('2026 1140'), { no: ['B'], coklu: false, yok: [] }); assert.deepEqual(b('1131'), { no: ['A'], coklu: false, yok: [] }); assert.equal(b('77, 78').no.length, 0);
  c('veri.istifler=' + eski);
});
test('İstif fotoğrafları yalnız depo kullanıcısına ve yöneticiye görünür; gönderilmeyen fotoğraf listede ve bekleyenlerde kalır', () => {
  const o = c('JSON.stringify(oturum)'), eski = c('JSON.stringify(veri.istifler)');
  c("veri.istifler=[{id:'F1',numara:'12',yil:2027,not:''},{id:'F2',numara:'13',yil:2027,not:''}]; FT.l={F1:[['abc','02.01.2027 10:00','Ali']]}; oturum={rol:'kullanici',ad:'Veli',oturum:'x',yetkiler:{}};var _pf=personel;personel=()=>/^(kullanici|yonetici)$/.test(rolu())");
  assert.equal(c("fotolari('F1').length"), 1); assert.match(c('notKutusu(veri.istifler[0])'), /data-foto="abc"/); assert.match(c('notKutusu(veri.istifler[1])'), /hidden/); assert.deepEqual(js('notluIstifler().map(s=>s.id)'), ['F1']);
  c("fotoKuyrukYaz([{no:'def',istif:'F2',numara:'13',yil:2027,zaman:1}])"); assert.equal(c("fotolari('F2')[0].bekliyor"), true); assert.match(c('fotoBekleyenKutusu(fotoKuyrugu()[0])'), /İstif 13/);
  c("fotoListeAl({F2:[['def','','Veli']]},Date.now()+1)"); assert.equal(c("fotolari('F2').length"), 1); assert.equal(c("fotolari('F1').length"), 0);
  ['misafir', 'firma'].forEach(r => { c("oturum.rol='" + r + "'"); assert.equal(c("fotolari('F2').length"), 0); assert.equal(c('notKutusu(veri.istifler[1])'), ''); assert.equal(c('fotoKuyrugu().length'), 0); });
  c("oturum.rol='kullanici'; fotoKuyrukYaz([]); fotoUnut()"); assert.equal(c("fotolari('F2').length"), 0);
  c('personel=_pf'); c('oturum=' + o); c('veri.istifler=' + eski);
});
test('Geçmiş: süre aralıkları, nakil haritası toplamları, geçmiş günün istifleri ve eski yerler', () => {
  const eski = c('JSON.stringify([veri.istifler,veri.parseller||[]])'), P = (ad, e) => ({ ad, noktalar: [[e, 34], [e, 34.001], [e + .001, 34.001], [e + .001, 34]] });
  assert.deepEqual(js("gecAralik('hafta','2027-01-02')"), ['2026-12-28', '2027-01-03']); assert.deepEqual(js("gecAralik('ay','2026-12-05')"), ['2026-12-01', '2026-12-31']); assert.deepEqual(js("gecAralik('hafta','2026-12-28')"), ['2026-12-28', '2027-01-03']);
  c('veri.parseller=' + JSON.stringify([P('A1', 41), P('B1', 41.01)]));
  c("veri.istifler=[{id:'K',numara:'5',yil:2026,enlem:41.0105,boylam:34.0005,durum:'aktif',adet:10,hacim:10,kalanAdet:10,kalanHacim:10,olusturma:'2026-12-17 21:36:50'}]");
  c("gec.d={liste:[{id:'G',numara:'7',yil:2026,enlem:41.0005,boylam:34.0005,adet:20,hacim:20,giris:'2026-12-17 21:36',cikis:'nakil',cikisGun:'2026-12-28',barkod:'Barkodsuz'},{id:'X',numara:'9',yil:2026,enlem:41.0005,boylam:34.0005,adet:1,hacim:1,giris:'2026-12-17 21:36',cikis:'nakil',cikisGun:''}],hareket:{K:[['2026-12-17 21:36',41.0005,34.0005],['2026-12-26 10:00',41.0105,34.0005]]},nakil:new Map([['G',[{g:'2026-12-25',adet:8,m3:8},{g:'2026-12-28',adet:12,m3:12}]],['?77',[{g:'2026-12-28',adet:3,m3:3}]]])};gec.d.idler=new Map(gec.d.liste.map(s=>[s.id,s]))");
  assert.deepEqual(js("(T=>[T.m3,T.etb,T.yokM3,T.liste.map(x=>[x.ad,x.m3])])(gecIsiHesap('ay','2026-12-10'))"), [23, 3, 3, [['A1', 20]]]); assert.deepEqual(js("gecIsiHesap('gun','2026-12-25').liste.map(x=>x.m3)"), [8]);
  assert.deepEqual(js("gecGunListesi('2026-12-25').map(x=>[x.s.numara,x.parsel,x.adet,x.yarim])"), [['5', 'A1', 10, false], ['7', 'A1', 12, true]]);
  assert.deepEqual(js("gecGunListesi('2026-12-24').map(x=>[x.s.numara,x.adet])"), [['5', 10], ['7', 20]]); assert.deepEqual(js("gecGunListesi('2026-12-28').map(x=>[x.s.numara,x.parsel])"), [['5', 'B1']]);
  assert.equal(c("gecParsel(41.00103,34.0005)"), 'A1'); assert.equal(c("gecParsel(41.005,34.0005)"), 'Parsel dışı');
  c('gec.d=null;[veri.istifler,veri.parseller]=' + eski);
});

(async () => {
  for (const [ad, f] of isler) { try { await f(); gecen++; console.log('✓ ' + ad); } catch (e) { kalan.push(ad); console.log('✕ ' + ad + '\n    ' + e.message); } }
  console.log('\n' + gecen + ' geçti, ' + kalan.length + ' kaldı'); process.exit(kalan.length ? 1 : 0);
})();
