/* =============================================================================
   ODUN KUSURLARI VE STANDARDİZASYON — BİLGİ DOSYASI
   Ekranda görünen bütün bilgi metinleri buradadır. Bir yazıyı değiştirmek için
   yalnızca tırnak içindeki metni değiştirin. Sınıf hesabının kuralları "hesap.js"
   dosyasındadır; buradaki tabloyu değiştirmek hesabı DEĞİŞTİRMEZ.

   Tablolarda s: [ 'I. sınıf', 'II. sınıf', 'III. sınıf' ] sırası kullanılır.
   ============================================================================= */
window.Veri = (function () {
  'use strict';
  const VAR = 'Bulunabilir.', YOK = 'Bulunmaz.';
  const bas = (n, ek) => ({ k: 'bas' + (n || ''), ad: 'Kusurun bulunduğu baştaki çap', birim: 'santimetre', t: 'sayi', ek });
  const boy = { k: 'boy', ad: 'Tomruk boyu', birim: 'metre', t: 'sayi', ortak: true };

  /* ---------------------------------------------------------------- KUSURLAR */
  const KUSURLAR = [
    {
      id: 'kovuk', ad: 'Çürük ve Kovuk', ikon: 'disc', no: { ibreli: 1, yaprakli: 1 }, ara: 'çürüklük ardak delik boşluk halka',
      kisa: 'Başlarda, öz odunda ve diri odunda',
      tanim: ['<b>Çürüklük:</b> Odunu bozan mantarlar yüzünden sertliği azalmış, rengi değişmiş odun kısmıdır.', '<b>Kovuk:</b> Odunun mantarlar yüzünden tamamen çürüyüp boşalmasıyla oluşan boşluktur.'],
      olcum: ['Kusurun olduğu baştaki tomruk çapını ölçün.', 'Çürük ya da kovuk kısmın çapını ölçün. Yuvarlak değilse çapraz iki ölçünün ortalamasını alın.', 'Çürük alanı baş alanına oranlayın: (çürük çapı × çürük çapı) ÷ (baş çapı × baş çapı) × 100', 'Oran sınırı geçiyorsa dıştan sağlam odun halkasının en ince yerini ölçün.'],
      ornek: 'Baş çapı 40, kovuk çapı 14 santimetre ise: 14×14 ÷ (40×40) × 100 = %12 kovukluk.',
      foto: [['kovuk-hesap', 'Kovuk: baş çapı 40, kovuk çapı 14 santimetre'], ['curuk-hesap', 'Çürüklük: baş çapı 35, çürük çapı 10 santimetre'], ['kovuk', 'Kovuk'], ['curuk', 'Çürüklük'], ['kovuk-dus', 'Kovuk düşülünce 40/3 tomruk 37/3 yazılır']],
      tablo: {
        ibreli: [{ b: 'Çürük ve kovuk alanının baş alanına oranı (bir yerde bulunmak koşulu ile)', s: ['%5\'ini geçemez.', '%10\'unu geçemez. Dıştan en az 15 santimetre sağlam odun halkası varsa bu oranı aşabilir.', '%20\'sini geçemez. Dıştan en az 12 santimetre sağlam odun halkası varsa bu oranı aşabilir.'] }],
        yaprakli: [{ b: 'Çürük ve kovuk alanının enine kesit alanına oranı', s: [YOK, '%10\'unu geçemez.', 'Alanlar toplamı %20\'sini geçemez.'] }]
      },
      not: { yaprakli: 'Eğitim notunda yapraklı için de halka kuralı yazıyor (II. sınıfta 15, III. sınıfta 12 santimetre). Görünüş Özellikleri kartında bu kural yok. 310 sayılı Tebliğ ekindeki şartname de kayında halkası en az 12 santimetre olan içi çürük gövdenin tomruk olarak değerlendirileceğini söyler.' },
      alan: [
        { ...bas(1), ad: 'Baş çapı' },
        { k: 'd1', ad: 'Kovuk ya da çürük çapı', birim: 'santimetre', t: 'liste', ipucu: 'Birden fazlaysa hepsini ekleyin' },
        { k: 'halka1', ad: 'Sağlam halkanın en ince yeri (biliniyorsa)', birim: 'santimetre', t: 'sayi', istege: true },
        { k: 'ikinci', ad: 'Öbür başta da kovuk ya da çürük görünüyor', t: 'kutu' },
        { ...bas(2), ad: '2. baş çapı', eger: 'ikinci' },
        { k: 'd2', ad: '2. baştaki kovuk ya da çürük çapı', birim: 'santimetre', t: 'liste', eger: 'ikinci' },
        { k: 'halka2', ad: '2. başta sağlam halkanın en ince yeri (biliniyorsa)', birim: 'santimetre', t: 'sayi', istege: true, eger: 'ikinci' }
      ]
    },
    {
      id: 'renklenme', ad: 'Renklenme', adYap: 'Renklenme ve Ardaklanma', ikon: 'palette', no: { ibreli: 2, yaprakli: 2 }, ara: 'ardak mavi renk leke mavileşme',
      kisa: 'Başlarda',
      tanim: ['<b>Öz odun renklenmesi:</b> Ağaç büyürken odunun sertliği azalmadan öz odunda oluşan anormal renktir.', '<b>Diri odun renklenmesi:</b> Devrilmiş ağaçta, odunu bozmadan yalnızca rengini değiştiren mantarların etkisidir.', '<b>Mavi renklenme:</b> İğne yapraklıların diri odununun mavi-griden siyaha kadar renk almasıdır.', '<b>Diğer renklenme:</b> Diri odunun kahverengi, pembe, sarı ya da turuncu renk almasıdır.'],
      olcum: ['Baş çapını ve renkli kısmın çapını ölçün.', 'Alan oranını hesaplayın: (renkli çap × renkli çap) ÷ (baş çapı × baş çapı) × 100'],
      ornek: 'Baş çapı 50, renkli çap 15 santimetre ise: 15×15 ÷ (50×50) × 100 = %9.',
      foto: [['renklenme', 'Öz odun renklenmesi']],
      tablo: {
        ibreli: [{ b: 'Renkli alanın baş alanına oranı', s: ['Mavi renklenme bulunabilir. Diğer renklenmelerin alanı %10\'unu geçemez.', VAR, VAR] }],
        yaprakli: [{ b: 'Renkli ya da ardaklı alanın enine kesit alanına oranı', s: ['%5\'ini geçemez.', '%10\'unu geçemez.', '%20\'sini geçemez.'] }]
      },
      alan: [
        { k: 'tur', ad: 'Renklenmenin türü', t: 'sec', sec: [['mavi', 'Mavi renklenme'], ['diger', 'Diğer renklenme']], grup: 'ibreli' },
        { ...bas(''), ad: 'Baş çapı', eger: v => v._g === 'yaprakli' || v.tur === 'diger' },
        { k: 'd', ad: 'Renkli alanın çapı', birim: 'santimetre', t: 'liste', ipucu: 'Birden fazlaysa hepsini ekleyin', eger: v => v._g === 'yaprakli' || v.tur === 'diger' }
      ]
    },
    {
      id: 'gobek', ad: 'Göbek (Kızılyürek)', ikon: 'circle-dot', no: { yaprakli: 3 }, ara: 'kızıl yürek yalancı öz',
      kisa: 'Yalnızca yapraklı tomrukta',
      tanim: ['Yapraklı tomruğun ortasında görülen kırmızımsı göbek oluşumudur. Üç sınıfta da bulunabilir, sınıfı düşürmez.'],
      olcum: ['Ölçülmez.'], foto: [],
      tablo: { yaprakli: [{ b: 'Göbek (kızılyürek)', s: [VAR, VAR, VAR] }] }, alan: []
    },
    {
      id: 'budak', ad: 'Budaklar', ikon: 'target', no: { ibreli: 3, yaprakli: 4 }, ara: 'dal sağlam çürük özürlü',
      kisa: 'Yanal yüzün her metre uzunluğunda',
      tanim: ['Odunun içinde kalan dal kısmıdır.', '<b>Sağlam budak:</b> Çürük olmayan ya da mantara rağmen sertliğini kaybetmemiş budaktır.', '<b>Özürlü budak:</b> Çürüme yüzünden çevresinden yumuşak olan, çürüklüğü budak kesitinin yaklaşık üçte birini geçmeyen budaktır.', '<b>Çürük budak:</b> Çürüklüğü budak kesitinin yaklaşık üçte birini geçen budaktır.', '<b>Büyüklüğüne göre:</b> Nokta budak en çok 1, küçük budak 1–2, orta budak 2–4, iri budak 4 santimetreden büyüktür.'],
      olcum: ['Tomruğun en budaklı 1 metrelik kısmını seçin.', 'Açık budağın, gövde odunundan ayırt edilebilen en dar yerini ölçün. Küsurat dikkate alınmaz.', 'Kapalı budak ölçülmez, yalnızca bulunup bulunmadığı belirtilir.', 'Çapları toplayın; sağlamları ve çürükleri ayrı yazın.'],
      foto: [['budak-hesap', 'Açık budağın en dar yeri ölçülür: 10 santimetre'], ['budak-cizim', 'Budak çapının ölçülmesi'], ['budak', 'Açık budak']],
      tablo: {
        ibreli: [
          { b: 'a) Sağlam budaklar', n: 'Çapı 3 santimetreden küçük budaklar dikkate alınmaz.', s: ['Çapı 10 santimetreyi geçen budak bulunmaz. Çapları toplamı 15 santimetreyi geçemez.', 'Çapı 15 santimetreyi geçen budak bulunmaz. Çapları toplamı 30 santimetreyi geçemez.', 'Tek budak çapı sınırsızdır. Çapları toplamı 60 santimetreyi geçemez.'] },
          { b: 'b) Çürük ve özürlü budaklar', n: 'Çapı 1 santimetreden küçük budaklar dikkate alınmaz.', s: [YOK, 'Çapları toplamı 10 santimetreyi geçemez.', 'Çapları toplamı 20 santimetreyi geçemez.'] },
          { b: 'c) Sağlam budaklarla birlikte çürük ve özürlü', n: 'Sağlamda 3, çürük ve özürlüde 1 santimetreden küçükler dikkate alınmaz.', s: ['Çürük ve özürlü bulunmaz. Sağlam budaklar (a) bendindeki ölçülerde bulunabilir.', 'Çapları toplamı 12 santimetreyi geçemez.', 'Çapları toplamı 25 santimetreyi geçemez.'] }],
        yaprakli: [
          { b: 'a) Sağlam budaklar', n: 'Çapı 5 santimetreden küçük budaklar dikkate alınmaz.', s: ['Çapı 15 santimetreye kadar 1 adet bulunabilir. Birden fazlaysa çapları toplamı 15 santimetreyi geçemez.', 'Çapı 20 santimetreye kadar 1 adet bulunabilir. Birden fazlaysa çapları toplamı 20 santimetreyi geçemez.', 'Çapı 25 santimetreye kadar 1 adet bulunabilir. Birden fazlaysa çapları toplamı 30 santimetreyi geçemez.'] },
          { b: 'b) Özürlü ve çürük budaklar', n: 'Çapı 3 santimetreden küçük budaklar dikkate alınmaz.', s: [YOK, '10 santimetreye kadar 1 adet ya da çapları toplamı 10 santimetreyi geçmeyen birden fazla budak bulunabilir.', '15 santimetreye kadar 1 adet ya da çapları toplamı 15 santimetreyi geçmeyen birden fazla budak bulunabilir.'] },
          { b: 'c) Sağlam budaklarla birlikte özürlü ve çürük', n: 'Sağlamda 5, özürlü ve çürükte 3 santimetreden küçükler dikkate alınmaz.', s: ['Çürük ve özürlü bulunmaz. Sağlam budaklar (a) bendindeki ölçülerde bulunabilir.', '(b) bendindeki ölçüler de aranır; çapları toplamı 20 santimetreyi geçemez.', '(b) bendindeki ölçüler de aranır; çapları toplamı 35 santimetreyi geçemez.'] }]
      },
      not: { yaprakli: 'III. sınıfta tek sağlam budak sınırı Görünüş Özellikleri kartında 25, eğitim notunda 30 santimetredir. Hesaplamada 25 kullanılır.' },
      alan: [
        { k: 'saglam', ad: 'Sağlam budakların çapları', birim: 'santimetre', t: 'liste', ipucu: 'En budaklı 1 metrede, her budağı ekleyin', istege: true },
        { k: 'curuk', ad: 'Çürük ve özürlü budakların çapları', birim: 'santimetre', t: 'liste', ipucu: 'Aynı 1 metrede, her budağı ekleyin', istege: true }
      ]
    },
    {
      id: 'catlak', ad: 'Çatlaklar', ikon: 'zap', no: { ibreli: 4, yaprakli: 5 }, ara: 'yarık kuruma çevre öz halka don yıldız soğanlık yıldırım',
      kisa: 'Çevre, öz, halka ve don çatlağı',
      tanim: ['Odun liflerinin boy yönünde birbirinden ayrılmasıyla oluşan aralıktır.', '<b>Çevre (kuruma) çatlağı:</b> Kururken oluşan, başta görünüp yanal yüzeye de geçen çatlaktır.', '<b>Öz çatlağı:</b> Özden başlayıp çevreye doğru giden çatlaktır.', '<b>Halka çatlağı (soğanlık):</b> Yıllık halkalara paralel oluşan çatlaktır.', '<b>Don çatlağı:</b> Şiddetli donun oluşturduğu, gövdede dışa doğru çıkıntı yapan çatlaktır.', '<b>Yıldız çatlağı:</b> Özden en az üç yöne uzayan çatlaktır.'],
      olcum: ['<b>Çevre çatlağı:</b> En uzun çatlağın uzunluğunu tomruk boyuna, baştaki en derin çatlağın derinliğini o baştaki çapa oranlayın. Çatlak boyları toplanmaz.', '<b>Öz çatlağı:</b> En geniş yerini ölçün.', '<b>Halka çatlağı:</b> En küçük genişliğini dıştan dışa ölçün.', '<b>Don çatlağı:</b> Başta görünen en geniş yerini ölçün.', 'Yıldız çatlağı ve çevreye ulaşmayan kuruma çatlakları ölçülmez. Yanal yüzey çatlakları dikkate alınmaz.'],
      ornek: 'Baş çapı 40, çatlak derinliği 20 santimetre ise: 20 ÷ 40 × 100 = %50.',
      foto: [['catlak-hesap', 'Çatlak derinliği 20, baş çapı 40 santimetre: %50'], ['catlak-cizim', 'Çatlakların ölçülmesi'], ['catlak', 'Kuruma çatlağı']],
      tablo: {
        ibreli: [
          { b: 'a) Yanal yüzey çatlakları', tek: 'Dikkate alınmaz. Başlarda görülen derin çatlaklar çevre çatlağı sayılır.' },
          { b: 'b) Çevre çatlağı — uzunluğu / tomruk boyu', s: ['%20\'yi geçemez.', '%25\'i geçemez.', '%50\'yi geçemez.'] },
          { b: 'b) Çevre çatlağı — derinliği / tomruk çapı', s: ['%20\'yi geçemez.', '%50\'yi geçemez.', 'Bulunduğu baştaki çap kadar olabilir.'] },
          { b: 'c) Öz çatlağı', s: ['Genişliği 1 santimetreyi geçemez.', VAR, VAR] },
          { b: 'd) Halka çatlağı', s: [YOK, YOK, VAR] },
          { b: 'e) Don çatlağı', s: [YOK, VAR, VAR] }],
        yaprakli: [
          { b: 'a) Yanal yüzey çatlakları', tek: 'Dikkate alınmaz.' },
          { b: 'b) Çevre çatlağı — uzunluğu / tomruk boyu', s: ['%20\'yi geçemez.', '%25\'i geçemez.', '%50\'yi geçemez.'] },
          { b: 'b) Çevre çatlağı — derinliği / tomruk çapı', s: ['%10\'u geçemez.', '%20\'yi geçemez.', '%50\'yi geçemez.'] },
          { b: 'c) Öz çatlağı — en büyük genişliği', s: ['2 santimetreyi geçemez.', '3 santimetreyi geçemez.', '4 santimetreyi geçemez.'] },
          { b: 'd) Halka çatlağı', s: [YOK, YOK, VAR] },
          { b: 'e) Don çatlağı', s: [YOK, VAR, VAR] }]
      },
      not: { ibreli: 'Don çatlağı eğitim notunda hiçbir sınıfta bulunmaz diye yazıyor. Burada Görünüş Özellikleri kartı esas alındı.', yaprakli: 'Don çatlağı eğitim notunda hiçbir sınıfta bulunmaz diye yazıyor. Burada Görünüş Özellikleri kartı esas alındı.' },
      alan: [
        { k: 'cevre', ad: 'Çevre (kuruma) çatlağı var', t: 'kutu' },
        { k: 'uz', ad: 'En uzun çatlağın uzunluğu', birim: 'santimetre', t: 'sayi', eger: 'cevre' },
        { ...boy, eger: 'cevre' },
        { k: 'der', ad: 'Baştaki en derin çatlağın derinliği', birim: 'santimetre', t: 'sayi', eger: 'cevre' },
        { ...bas(''), ad: 'O baştaki çap', eger: 'cevre' },
        { k: 'oz', ad: 'Öz çatlağı var', t: 'kutu' },
        { k: 'ozgen', ad: 'Öz çatlağının en geniş yeri', birim: 'santimetre', t: 'sayi', eger: 'oz' },
        { k: 'halka', ad: 'Halka çatlağı var', t: 'kutu' },
        { k: 'don', ad: 'Don çatlağı var', t: 'kutu' }
      ]
    },
    {
      id: 'egrilik', ad: 'Eğrilik', ikon: 'spline', no: { ibreli: 5, yaprakli: 6 }, ara: 'eğri basit bileşik birleşik kamburluk',
      kisa: 'Basit ve bileşik eğrilik',
      tanim: ['Tomruğun uzunluk ekseninin doğrudan sapmasıdır.', '<b>Basit eğrilik:</b> Tek yöne sapmadır.', '<b>Bileşik eğrilik:</b> Birden fazla yöne sapmadır. Eğriler aynı düzlemde ya da farklı düzlemde olabilir.'],
      olcum: ['<b>Basit eğrilik:</b> En fazla sapan yerin derinliğini ölçün, tomruk boyuna oranlayın.', '<b>Bileşik eğrilik:</b> Her eğriyi ayrı ölçün ve tomruğun tamamına değil, yalnızca o eğri kısmın boyuna oranlayın.'],
      ornek: 'Basit: sapma 10 santimetre, boy 3 metre → 10 ÷ 300 × 100 = %3,3. Bileşik: 2 metrelik kısımda 10 santimetre sapma → 10 ÷ 200 × 100 = %5.',
      foto: [['basit-egrilik-hesap', 'Basit eğrilik: 300 santimetre boyda 10 santimetre sapma'], ['bilesik-egrilik-hesap', 'Bileşik eğrilik: her eğri kendi boyuna oranlanır'], ['basit-egrilik', 'Basit eğrilik'], ['bilesik-egrilik', 'Bileşik eğrilik']],
      tablo: {
        ibreli: [{ b: 'a) Basit eğrilik', s: ['%2\'yi geçemez.', '%4\'ü geçemez.', '%6\'yı geçemez.'] }, { b: 'b) Bileşik eğrilik — tek düzlemde', s: [YOK, 'Eğriliklerden biri %3\'ü, diğeri %1\'i geçemez.', 'Her ikisi ayrı ayrı %6\'yı geçemez.'] }, { b: 'b) Bileşik eğrilik — farklı düzlemde', s: [YOK, YOK, YOK] }],
        yaprakli: [{ b: 'a) Basit eğrilik', s: ['%2\'yi geçemez.', '%4\'ü geçemez.', '%5\'i geçemez.'] }, { b: 'b) Bileşik eğrilik — tek düzlemde', s: [YOK, 'Eğriliklerden biri %3\'ü, diğeri %1\'i geçemez.', 'Her ikisi ayrı ayrı %5\'i geçemez.'] }, { b: 'b) Bileşik eğrilik — farklı düzlemde', s: [YOK, YOK, YOK] }]
      },
      alan: [
        { k: 'tur', ad: 'Eğriliğin türü', t: 'sec', sec: [['basit', 'Basit (tek yöne)'], ['tek', 'Bileşik, tek düzlemde'], ['farkli', 'Bileşik, farklı düzlemde']] },
        { k: 'h', ad: 'En büyük sapma', birim: 'santimetre', t: 'sayi', eger: v => v.tur === 'basit' },
        { ...boy, eger: v => v.tur === 'basit' },
        { k: 'h1', ad: '1. eğrinin sapması', birim: 'santimetre', t: 'sayi', eger: v => v.tur === 'tek' },
        { k: 'l1', ad: '1. eğri kısmın boyu', birim: 'metre', t: 'sayi', eger: v => v.tur === 'tek' },
        { k: 'h2', ad: '2. eğrinin sapması', birim: 'santimetre', t: 'sayi', eger: v => v.tur === 'tek' },
        { k: 'l2', ad: '2. eğri kısmın boyu', birim: 'metre', t: 'sayi', eger: v => v.tur === 'tek' }
      ]
    },
    {
      id: 'lif', ad: 'Lif Kıvrıklığı', ikon: 'rotate-3d', no: { ibreli: 6, yaprakli: 7 }, ara: 'burukluk burma spiral',
      kisa: 'En kıvrık 1 metrede',
      tanim: ['Burukluk da denir. Liflerin, uzunluk eksenine paralel gitmeyip gövdenin çevresinde helezon (spiral) şeklinde dönmesidir.'],
      olcum: ['Yanal yüzeyde en çok kıvrıklık gösteren 1 metrelik kısmı seçin.', 'Lif yönünün, eksene paralel doğrudan kaç santimetre saptığını ölçün.', '1 metrede 1 santimetre sapma %1 demektir.'],
      foto: [['lif-hesap', 'En kıvrık 1 metrede sapma ölçülür'], ['lif-cizim', '100 santimetrede lif sapması'], ['lif-kivrikligi', 'Lif kıvrıklığı']],
      tablo: { ibreli: [{ b: '1 metrede sapma', s: ['%5\'i geçemez.', '%10\'u geçemez.', '%20\'yi geçemez.'] }], yaprakli: [{ b: '1 metrede sapma', s: ['%5\'i geçemez.', '%10\'u geçemez.', '%20\'yi geçemez.'] }] },
      alan: [{ k: 's', ad: 'En kıvrık 1 metredeki sapma', birim: 'santimetre', t: 'sayi' }]
    },
    {
      id: 'ur', ad: 'Ur ve Benzeri Şişkinlik', ikon: 'circle', no: { yaprakli: 8 }, ara: 'yumru şişkinlikler',
      kisa: 'Yalnızca yapraklı tomrukta',
      tanim: ['Virüslerin ağaçta yaptığı zarar sonucu gövdede oluşan ur ve şişkinliklerdir.'], olcum: ['Ölçülmez; bulunup bulunmadığına bakılır.'],
      foto: [['ur', 'Gövdede ur']],
      tablo: { yaprakli: [{ b: 'Ur ve benzeri şişkinlik', s: [YOK, VAR, VAR] }] }, alan: []
    },
    {
      id: 'delik', ad: 'Böcek Delikleri', ikon: 'bug', no: { ibreli: 7, yaprakli: 9 }, ara: 'böcek kurt yeniği galeri delikler',
      kisa: 'Yanal yüzün her metre uzunluğunda',
      tanim: ['Böceklerin odunda açtığı delik ve galerilerdir.', '<b>Derinliğine göre:</b> Yüzeysel delik en çok 5 milimetre, sığ delik en çok 15 milimetre, derin delik 15 milimetreden çok içeri girer.', '<b>Çapına göre:</b> Küçük delik 3 milimetre ve altı, büyük delik 3 milimetreden geniştir.'],
      olcum: ['Deliklerin en yoğun olduğu 1 metreyi seçin.', 'Derin delikleri küçük ve büyük diye ayırıp sayın.'],
      foto: [],
      tablo: {
        ibreli: [{ b: 'a) Yüzeysel ve sığ böcek deliği', s: [VAR, VAR, VAR] }, { b: 'b) Derin küçük böcek deliği', s: ['En çok 3 tane bulunabilir.', 'En çok 6 tane bulunabilir.', 'Sınırsızdır.'] }, { b: 'c) Derin büyük böcek deliği', s: [YOK, 'En çok 5 tane bulunabilir.', 'Sınırsızdır.'] }],
        yaprakli: [{ b: 'a) Yüzeysel ve sığ böcek deliği', s: [VAR, VAR, VAR] }, { b: 'b) Derin küçük böcek deliği', s: ['En çok 3 tane bulunabilir.', 'En çok 6 tane bulunabilir.', 'Sınırsızdır.'] }, { b: 'c) Derin büyük böcek deliği', s: [YOK, 'En çok 5 tane bulunabilir.', 'Sınırsızdır.'] }]
      },
      alan: [
        { k: 'kucuk', ad: 'Derin küçük delik sayısı (çapı 3 milimetre ve altı)', birim: 'tane', t: 'sayi', istege: true, tam: true },
        { k: 'buyuk', ad: 'Derin büyük delik sayısı (çapı 3 milimetreden geniş)', birim: 'tane', t: 'sayi', istege: true, tam: true },
        { k: 'sig', ad: 'Yalnızca yüzeysel ya da sığ delik var', t: 'kutu' }
      ]
    },
    {
      id: 'yara', ad: 'Yaralar', ikon: 'bandage', no: { ibreli: 8, yaprakli: 10 }, ara: 'yara izi kapalı yara',
      kisa: 'Yara izi ve kapalı yara',
      tanim: ['<b>Yara izi:</b> Ağaç büyürken yüzeyde çöküntü biçiminde oluşan, çoğunlukla kabuksuz kısımdır.', '<b>Kapalı yara:</b> Üzeri odunla örtülmüş yaradır.'],
      olcum: ['Yaranın en büyük uzunluğunu ve derinliğini ölçün. Genişlik dikkate alınmaz.', 'Derinliği, yaranın olduğu yerdeki çapa; uzunluğu, tomruk boyuna oranlayın.'],
      ornek: 'Yara boyu 1 metre, tomruk 3 metre: %33. Derinlik 5, çap 40 santimetre: %12,5.',
      foto: [['yara-hesap', 'Yara boyu 1 metre, derinliği 5 santimetre'], ['yara', 'Yara izi']],
      tablo: {
        ibreli: [{ b: 'a) Yara izi — derinliği / çap', s: ['%5\'i geçemez.', '%10\'u geçemez.', '%20\'yi geçemez.'] }, { b: 'a) Yara izi — uzunluğu / tomruk boyu', s: ['%10\'u geçemez.', '%20\'yi geçemez.', '%50\'yi geçemez.'] }, { b: 'b) Kapalı yara', s: [YOK, VAR, VAR] }],
        yaprakli: [{ b: 'a) Yara izi — derinliği / çap', s: ['%5\'i geçemez.', '%10\'u geçemez.', '%20\'yi geçemez.'] }, { b: 'a) Yara izi — uzunluğu / tomruk boyu', s: ['%20\'yi geçemez.', '%25\'i geçemez.', '%50\'yi geçemez.'] }, { b: 'b) Kapalı yara', s: [YOK, VAR, VAR] }]
      },
      alan: [
        { k: 'izi', ad: 'Yara izi (açık yara) var', t: 'kutu' },
        { k: 'der', ad: 'Yaranın derinliği', birim: 'santimetre', t: 'sayi', eger: 'izi' },
        { k: 'cap', ad: 'Yaranın olduğu yerdeki çap', birim: 'santimetre', t: 'sayi', eger: 'izi' },
        { k: 'uz', ad: 'Yaranın uzunluğu', birim: 'santimetre', t: 'sayi', eger: 'izi' },
        { ...boy, eger: 'izi' },
        { k: 'kapali', ad: 'Kapalı yara var', t: 'kutu' }
      ]
    },
    {
      id: 'ickabuk', ad: 'İç Kabuk', ikon: 'layers', no: { ibreli: 9, yaprakli: 11 }, ara: 'kabuk kalıntısı',
      kisa: 'Odunun içinde kalan kabuk',
      tanim: ['Yara kapanırken odunun içinde kalan ölü kabuk kısmıdır.', '<b>Açık iç kabuk:</b> Yanal yüzeyde ya da hem yanal yüzeyde hem başta görünür.', '<b>Kapalı iç kabuk:</b> Yalnızca başta görünür.'],
      olcum: ['En büyük genişliğini dıştan dışa ölçün, bulunduğu baştaki çapa oranlayın.'], foto: [],
      tablo: { ibreli: [{ b: 'Genişliği / baştaki tomruk çapı', s: ['%5\'ini geçemez.', '%10\'unu geçemez.', VAR] }], yaprakli: [{ b: 'İç kabuk', s: [YOK, YOK, VAR] }] },
      alan: [{ k: 'gen', ad: 'İç kabuğun en büyük genişliği', birim: 'santimetre', t: 'sayi', grup: 'ibreli' }, { ...bas(''), ad: 'Baş çapı', grup: 'ibreli' }]
    },
    {
      id: 'ikizoz', ad: 'İkiz Öz', ikon: 'blend', no: { yaprakli: 12 }, ara: 'çift öz ikiz özlülük çatal',
      kisa: 'Yalnızca yapraklı tomrukta sınır var',
      tanim: ['Çatal gövdelerde, çatala yakın kesitte iki ayrı özün ve iki ayrı yıllık halka sisteminin görülmesidir.'], olcum: ['Ölçülmez; bulunup bulunmadığı belirtilir.'],
      foto: [['ikiz-oz', 'İkiz özlülük']],
      tablo: { yaprakli: [{ b: 'İkiz öz', s: [YOK, VAR, VAR] }] },
      not: { yaprakli: 'Eğitim notu: tel direğinde bulunmaz, II. sınıf maden direğinde ve III. sınıf tomrukta bulunabilir.' }, alan: []
    },
    {
      id: 'olukluluk', ad: 'Olukluluk', ikon: 'waves', no: { yaprakli: 13 }, ara: 'oluk girinti gürgen',
      kisa: 'Boyuna girinti ve çıkıntı',
      tanim: ['Yanal yüzeyde, uzunluk ekseni yönünde uzanan doğal girinti ve çıkıntılardır. Gürgende sık görülür.'],
      olcum: ['Kalın başta en derin oluğun derinliğini ölçün, girintinin en çok olduğu yerdeki çapa oranlayın.'],
      ornek: 'Çap 40, oluk derinliği 4 santimetre: 4 ÷ 40 × 100 = %10.',
      foto: [['olukluluk', 'Çap 40, oluk 4 santimetre: %10']],
      tablo: { yaprakli: [{ b: 'Oluk derinliği', s: ['Girintinin en çok olduğu yerdeki çapın onda birini geçmemek üzere bulunabilir.', VAR, VAR] }] },
      alan: [{ k: 'der', ad: 'En derin oluğun derinliği', birim: 'santimetre', t: 'sayi' }, { k: 'cap', ad: 'Oluğun olduğu yerdeki çap', birim: 'santimetre', t: 'sayi' }]
    },
    /* Tomruk sınıfı tablosunda yer almayan ölçümler */
    {
      id: 'koniklik', ad: 'Koniklik', ikon: 'cone', diger: true, ara: 'kamçı kuyruk incelme tel direği maden direği', kisa: 'Kamçı kuyrukluk; direklerde aranır',
      tanim: ['Yuvarlak odunun kalın ve ince başı arasındaki çap farkının fazla olmasıdır.'],
      olcum: ['Kalın ve ince baş çaplarının farkını boya oranlayın.', '<b>Tel direğinde:</b> Dipten 1,50 metredeki çap ile tepe çapının farkı, direk boyuna oranlanır; en çok %1,5 olabilir.', '<b>Maden direğinde:</b> Her metrede I. sınıfta en çok 1, II. sınıfta en çok 1,5 santimetre incelebilir.'],
      ornek: 'Kalın baş 90, ince baş 60, boy 300 santimetre: (90 − 60) ÷ 300 × 100 = %10.',
      foto: [['koniklik-hesap', 'Koniklik hesabı'], ['koniklik', 'Koniklik']], tablo: {},
      alan: [{ k: 'urun', ad: 'Neyi ölçüyorsunuz?', t: 'sec', sec: [['', 'Tomruk'], ['tel', 'Tel direği'], ['maden', 'Maden direği']] }, { k: 'a', ad: v => v.urun === 'tel' ? 'Dipten 1,50 metredeki çap' : 'Kalın baş çapı', birim: 'santimetre', t: 'sayi' }, { k: 'b', ad: v => v.urun === 'tel' ? 'Tepe çapı' : 'İnce baş çapı', birim: 'santimetre', t: 'sayi' }, { ...boy, ad: 'Boy' }]
    },
    {
      id: 'ovallik', ad: 'Ovallik', ikon: 'move-diagonal', diger: true, ara: 'elips yassı', kisa: 'Kesitin elips biçiminde olması',
      tanim: ['Enine kesitin elips biçiminde, birbirine dik çaplarının farklı olmasıdır.'], olcum: ['Ovalliğin en çok olduğu başta en büyük ve en küçük çapı ölçün; farkı alın ya da farkı ortalama çapa oranlayın.'],
      foto: [['ovallik', 'Birbirine dik iki çap ölçülür']], tablo: {},
      alan: [{ k: 'a', ad: 'En büyük çap', birim: 'santimetre', t: 'sayi' }, { k: 'b', ad: 'En küçük çap', birim: 'santimetre', t: 'sayi' }]
    },
    {
      id: 'eksantrik', ad: 'Eksantrik Büyüme', ikon: 'git-merge', diger: true, ara: 'özün merkezden kayması', kisa: 'Özün merkezden kayması',
      tanim: ['Kesitte özün, olması gereken merkezden uzaklaşmasıdır.'], olcum: ['Özün merkezden ne kadar kaydığını ölçün, ortalama çapa oranlayın.', 'Tel direğinde %15\'i geçemez. Maden direğinde I. sınıfta çapın onda birini geçemez, II. sınıfta olabilir.'],
      ornek: 'Çaplar 50 ve 30 (ortalama 40), kayma 5 santimetre: 5 ÷ 40 × 100 = %12,5.',
      foto: [['eksantrik', 'Öz merkezden uzaklaşabilir']], tablo: {},
      alan: [{ k: 'k', ad: 'Özün merkezden kayması', birim: 'santimetre', t: 'sayi' }, { k: 'a', ad: 'En büyük çap', birim: 'santimetre', t: 'sayi' }, { k: 'b', ad: 'En küçük çap', birim: 'santimetre', t: 'sayi' }]
    }
  ];

  /* ---------------------------------------------------------------- STANDARTLAR */
  const tbl = (bas, satir) => ({ tablo: { bas, satir } });
  const URUNLER = [
    { id: 'tomruk', ad: 'Tomruk', birim: 'm³', foto: ['tomruk'], bilgi: [['Çap', 'Kabuksuz orta çap en az 21 santimetre, 1 santimetre basamakla'], ['Boy', 'En az 1,50 metre, 10 santimetre basamakla'], ['Baş kesme payı', '3 – 5 santimetre fazlası bırakılır, hacme katılmaz'], ['Sınıf', 'I, II ve III. sınıf']],
      ek: [{ b: 'Boy grupları', ...tbl(['Grup', 'Boy (metre)'], [['Kısa', '1,50 – 2,90'], ['Normal', '3,00 – 5,40'], ['Uzun', '5,50 ve daha yukarı'], ['Çok uzun', '8,50 ve daha yukarı']]) }, { b: 'Çap grupları', ...tbl(['Grup', 'Kabuksuz orta çap (santimetre)'], [['İnce', '21 – 29'], ['Orta', '30 – 39'], ['Kalın', '40 – 49'], ['Çok kalın', '50 ve daha yukarı']]) }],
      not: 'Türk Standardı tanımında en az çap 19 santimetredir; Orman Genel Müdürlüğü uygulamasında 21 santimetre ve üzeri tomruk sayılır.' },
    { id: 'maden', ad: 'Maden Direği', birim: 'm³', foto: ['maden-diregi'], bilgi: [['Çap', 'Kabuksuz orta çap 8 – 20 santimetre, 1 santimetre basamakla'], ['Boy', '1,50 – 6,00 metre'], ['Boy toleransı', 'Artı eksi 3 santimetre'], ['Sınıf', 'I ve II. sınıf']],
      ek: [{ b: 'Boy grupları', ...tbl(['Grup', 'Boy (metre)'], [['Kısa (K.)', '1,50 – 2,00'], ['Normal (N.)', '2,50 – 3,00 – 3,50 – 4,00'], ['Uzun (U.)', '4,50 – 5,00 – 5,50 – 6,00']]) }, { b: 'Çap grupları', ...tbl(['Grup', 'Kabuksuz orta çap (santimetre)'], [['İnce', '8 – 12'], ['Orta', '13 – 16'], ['Kalın', '17 – 20']]) },
        { b: 'Görünüş özellikleri', ...tbl(['Kusur', 'I. sınıf', 'II. sınıf'], [
          ['Çürük, kovuk', 'Bulunmaz.', 'Bulunmaz. Ardak başlangıcı bulunabilir.'], ['Renklenme', 'Kırmızı ve beyaz renklenme bulunmaz, mavi renklenme olabilir.', 'Bulunabilir.'],
          ['Sağlam budak (her metrede)', 'Çapları toplamı 30 santimetreyi geçmez. Bir çevrede toplanan budakların çapları toplamı, oradaki çevrenin üçte birini geçemez.', 'Çapları toplamı 40 santimetreyi geçmez. Bir çevrede toplananlar, oradaki çevrenin yarısını geçemez.'],
          ['Özürlü ve düşen budak', 'Bulunmaz.', 'Bulunmaz.'],
          ['Çevre ve öz çatlağı', 'Genişliği 1 santimetreyi, uzunluğu boyun %3\'ünü geçmeyen çevre çatlağı; baştaki çapın dörtte birini geçmeyen öz çatlağı bulunabilir.', 'Genişliği 1,5 santimetreyi, uzunluğu boyun %5\'ini geçmeyen çevre çatlağı; baştaki çapın üçte birini geçmeyen öz çatlağı bulunabilir.'],
          ['Yüzeysel çatlak', 'Derinliği 2 santimetreyi geçmez.', 'Bulunabilir.'], ['Halka, yıldırım, don çatlağı', 'Bulunmaz.', 'Halka çatlağının çapı, baştaki direk çapının dörtte birini geçemez. Yıldırım ve don çatlağı bulunmaz.'],
          ['Eğrilik', 'İki taraflı eğrilik bulunmaz. Bir taraflı eğrilik boyun %2\'sini geçemez.', 'İki taraflı eğrilik bulunabilir, her biri boyun %2\'sini geçemez. Bir taraflı eğrilik %4\'ü geçemez.'],
          ['Lif kıvrıklığı (her metrede)', '8 santimetreyi geçemez.', '10 santimetreyi geçemez.'], ['Koniklik (her metrede)', '1 santimetreden çok olamaz.', '1,5 santimetreden çok olamaz.'], ['İkiz özlülük', 'Bulunmaz.', 'Bulunabilir.'],
          ['Eksantrik büyüme', 'Baştaki çapın onda birinden çok olamaz.', 'Olabilir.'], ['Kurt yeniği ve benzeri delikler (her metrede)', 'Bulunmaz.', 'Derinliği direk çapının onda birini geçemez.']]) }],
      not: 'Dağınık sağlam budaklar ince çap grubunda 4, orta çap grubunda 5, kalın çap grubunda 6 santimetreye kadar kusur sayılmaz. Çapı 1 santimetreye kadar dağınık özürlü budaklar ve kabuk böceği yiyintileri kusur sayılmaz. Bir direkte, eğrilik ve lif kıvrıklığı bulunmamak koşulu ile I. sınıfta en çok 3, II. sınıfta en çok 5 kusur birlikte bulunabilir.' },
    { id: 'tel', ad: 'Tel Direği', birim: 'm³', foto: [], bilgi: [['Çap', 'Tepe çapı en az 11 santimetre'], ['Boy', 'En az 7,00 metre, 50 santimetre basamakla'], ['Boy toleransı', 'Eksi 7,5 – artı 15 santimetre'], ['Koniklik', 'En çok %1,5 (1,50 metredeki çap ile tepe çapının farkı ÷ boy)'], ['Sınıf', 'Kalite sınıfı yoktur, baş kesme payı bırakılmaz']],
      ek: [{ b: 'Boya göre en az tepe çapı', ...tbl(['Boy (metre)', 'Grup', 'Tepe çapı (santimetre)'], [['7,00', 'Normal', '11'], ['8,00', 'Normal', '12'], ['9,00', 'Normal', '13'], ['10,00 – 11,00', 'Uzun', '13'], ['12,00 – 13,00', 'Uzun', '14'], ['14,00 – 16,00', 'Uzun', '15'], ['17,00 – 22,00', 'Uzun', '16']]) },
        { b: 'Görünüş özellikleri', ...tbl(['Kusur', 'Sınır'], [
          ['Çürük ve kovuk', 'Bulunmamalıdır.'], ['Renklenme', 'Bulunabilir.'], ['Sağlam ve kaynamış budak', 'Dağılmış budakların çapı 7,5 santimetreden büyük olmamalı; her metrede toplam (kusurlu ve düşen budaklar dahil) 65 santimetreyi geçmemelidir.'], ['Kusurlu ve düşen budak (her metrede)', 'Bulunduğu yerdeki direk çapının beşte birini geçmemelidir.'],
          ['Halka çatlağı, kalın uçta', 'Dipten 1 metreden fazla uzanmayan halka çatlağı bulunabilir. Çevreye 5 santimetreden yakınsa 50 santimetreden fazla uzanmamalı, aralığı 3 milimetreyi geçmemelidir.'], ['Halka çatlağı, ince uçta', 'Çapı, bu uçtaki çapın yarısından büyük olmamalıdır.'],
          ['Çevre ve öz çatlağı', 'Bulunduğu yerdeki direk çapının yirmide birinden geniş, beşte birinden derin; direk boyunun onda birinden uzun olmamalıdır.'], ['Yıldırım ve don çatlağı', 'Bulunmamalıdır.'],
          ['Bir taraflı eğrilik', '1,50 metredeki çap ile ince ucu birleştiren doğruya en büyük açıklık, boyu 12 metreye kadar olanlarda 15, 12 metre ve üzerinde 20 santimetreyi geçmemelidir.'], ['İki taraflı eğrilik', '1,50 metredeki kesitin ortası ile tepe kesitinin ortasını birleştiren doğru tamamen direğin içinde kalmalıdır.'],
          ['Lif kıvrıklığı', '%15\'i geçmemelidir.'], ['Böcek deliği', 'Yüzeysel delikler dikkate alınmaz. Dağılmış küçük delikler bulunabilir, derinlikleri direk çapının yarısından çok olmamalıdır.'],
          ['Yaralar ve anormal kabuk', 'Derinliği direk çapının beşte birini, genişliği yirmide birini geçmeyen, uzunlukları toplamı en çok 70 santimetre olan dağılmış yaralar bulunabilir.'], ['Eksantrik büyüme', 'Uçlarda çapın %15\'ini geçmemelidir.'], ['İki özlülük', 'Bulunmamalıdır.'], ['Basınç odunu', 'Uç kesitlerde dıştan öze doğru 2,5 santimetrelik kısımda bulunmamalıdır.'], ['Çekme odunu', 'Uç kesitlerde dıştan öze doğru 25 santimetrelik kısımda bulunmamalıdır.']]) }],
      not: 'Çekme odunu için kaynakta 25 santimetre yazıyor; basınç odunundaki 2,5 gibi olması beklenir, yazım hatası olabilir. Kullanmadan önce TS 56 standardına bakın.' },
    { id: 'sanayi-kalin', ad: 'Kalın Sanayi Odunu', birim: 'm³', foto: ['sanayi-odunu'], bilgi: [['Çap', 'Kabuksuz orta çap 15 santimetre ve yukarı'], ['Boy', '1,00 – 1,40 metre, 10 santimetre basamakla'], ['Sınıf', 'Sınıf ayrımı yoktur']], not: 'Görünüş özellikleri, o türün kerestelik tomruk standardındaki gibidir; yalnızca sınıf ayrımı yapılmaz.' },
    { id: 'sanayi-ince', ad: 'İnce Sanayi Odunu', birim: 'ster', foto: [], bilgi: [['Çap', 'Kabuklu orta çap 5 – 15 santimetre'], ['Boy', '1,00 metre'], ['Sınıf', 'Sınıf ayrımı yoktur']] },
    { id: 'sanayi-yarma', ad: 'Yarma Sanayi Odunu', birim: 'ster', foto: ['yarma-olcum'], bilgi: [['Kalınlık', 'Yarılmış parçanın orta yerindeki kalınlık en az 10 santimetre'], ['Boy', '1,00 metre'], ['Sınıf', 'Sınıf ayrımı yoktur']] },
    { id: 'kagitlik', ad: 'Kâğıtlık Odun', birim: 'm³', foto: [], bilgi: [['Nedir', 'Yapacak vasfında olup tomruk, direk ya da sanayi odunu olarak değerlendirilemeyen odundur'], ['Boy', '1,50 – 6,00 metre, 10 santimetre basamakla'], ['Boy toleransı', 'Artı eksi 5 santimetre, baş kesme payı bırakılmaz']] },
    { id: 'kagitlik-kabuklu', ad: 'Kabuklu Kâğıtlık Odun', birim: 'ster', foto: [], bilgi: [['Çap', 'Orta çap 10 – 35 santimetre'], ['Boy', '1,00 metre'], ['Boy toleransı', 'Artı eksi 5 santimetre']] },
    { id: 'talas', ad: 'Talaş Odunu', birim: 'ster', foto: [], bilgi: [['Çap', 'Kabuksuz orta çap 10 – 40 santimetre'], ['Boy', '1,00 ya da 2,00 metre'], ['Boy toleransı', 'Artı eksi 10 santimetre']],
      ek: [{ b: 'Görünüş özellikleri', ...tbl(['Kusur', 'Sınır'], [['Çürük ve kovuk', 'Bulunamaz.'], ['Dış ve iç kabuk', 'Bulunabilir.'], ['Budak', 'Boyun her 50 santimetresinde düşen ve kaynamış nokta budaklar kusur sayılmaz. En çok 3 santimetre çapında 2 tane budak bulunabilir.'], ['Eğrilik', 'Bir taraflı eğrilik %2\'yi geçmez, iki taraflı eğrilik bulunamaz.'], ['Çatlak', 'Boyuna çatlak bulunabilir.'], ['Lif kıvrıklığı', '%10\'u geçemez.'], ['Olukluluk, ikiz öz, eksantrik büyüme', 'Bulunabilir.'], ['Yaralar', 'Yüzeysel yaralar bulunabilir.'], ['Ur ve çatal', 'Bulunamaz.']]) }] },
    { id: 'lif-yonga', ad: 'Lif-Yonga Odunu', birim: 'ster', foto: ['lif-yonga'], bilgi: [['Çap', 'Kabuksuz ince uç çapı 8 – 20 santimetre'], ['Boy', '1,00 metre (yuvarlak ya da yarma)'], ['Boy toleransı', 'Artı eksi 10 santimetre']],
      ek: [{ b: 'Görünüş özellikleri', ...tbl(['Kusur', 'Sınır'], [['Çürük ve kovuk', 'Bulunamaz; temizleme sonucu kalan yüzeysel çürük izleri bulunabilir.'], ['Dış ve iç kabuk, budak', 'Bulunabilir.'], ['Eğrilik', 'Bir taraflı ve iki taraflı eğrilik %10\'u geçemez.'], ['Çatlak, lif kıvrıklığı, olukluluk', 'Bulunabilir.'], ['İkiz öz, eksantrik büyüme, yaralar', 'Bulunabilir.'], ['Ur ve çatal', 'Bulunamaz.']]) }] },
    { id: 'sirik', ad: 'Sırık', birim: 'ster', foto: [], bilgi: [['Çap', 'Kabuklu orta çap 5 – 8 santimetre'], ['Boy', '2,00 – 10,00 metre, 50 santimetre basamakla'], ['Boy toleransı', 'Artı eksi 10 santimetre']] },
    { id: 'cubuk', ad: 'Çubuk', birim: 'ster', foto: [], bilgi: [['Çap', 'Kabuklu orta çap 1 – 4 santimetre'], ['Boy', '1,00 – 6,00 metre, 50 santimetre basamakla'], ['Boy toleransı', 'Artı eksi 20 santimetre']] },
    { id: 'yakacak', ad: 'Yakacak Odun', birim: 'ster', foto: [], bilgi: [['Nedir', 'Endüstriyel odun sınıfına girmeyen uç, dal ve üretim artıklarından elde edilen odundur'], ['Çap', 'Kabuklu orta çap 5 santimetreden çok']] }
  ];

  /* ---------------------------------------------------------------- AĞAÇ TÜRLERİ */
  const AGACLAR = [
    { id: 'saricam', ad: 'Sarıçam', g: 'ibreli', dikili: 'Alt gövde gri-kahve çatlaklı; üst gövde ve dallar tilki sarısı, ince levhalar halinde soyulur. İğneleri ikili, kısa (4 – 7 santimetre) ve mavimsi yeşildir.', tomruk: 'Reçine kanalları belirgindir. Açık sarımsı diri odun ile kırmızımsı kahverengi öz odun kolay ayrılır. Güçlü reçine kokar. Üst gövde kabuğunun sarı oluşuyla diğer çamlardan ayrılır.' },
    { id: 'karacam', ad: 'Karaçam', g: 'ibreli', dikili: 'Gövdenin tepesine kadar kalın, derin çatlaklı ve koyu boz kabukludur. İğneleri ikili, uzun (8 – 15 santimetre), sert ve batıcıdır.', tomruk: 'İri reçine kanalları vardır. Diri odunu geniş, öz odunu koyu kırmızı-kahvedir. Kabuğu sarıçamdan daha kalındır.' },
    { id: 'kizilcam', ad: 'Kızılçam', g: 'ibreli', dikili: 'Kızılımsı gri, derin yarıklı kabukludur. İğneleri ikili, uzun (10 – 18 santimetre), ince ve açık yeşildir. Kozalakları uzun süre ağaçta kalır.', tomruk: 'Reçine kanalı boldur. Yaz odunu halkası kalın, öz odunu kızıl-kahvedir. Genellikle iri budaklıdır.' },
    { id: 'ladin', ad: 'Doğu Ladini', g: 'ibreli', dikili: 'İnce pullu kızıl-kahve kabukludur. İğneleri tek tek, dört köşeli, çok kısa (6 – 10 milimetre) ve koyu yeşildir. Kozalakları aşağı sarkar.', tomruk: 'Öz odun ile diri odun arasında renk farkı yoktur; açık krem-beyaz ve parlaktır. Küçük reçine kanalları ve hafif reçine kokusuyla göknardan ayrılır.' },
    { id: 'goknar', ad: 'Göknar', g: 'ibreli', dikili: 'Gençken düzgün gümüşi gri kabuğunda reçine kabarcıkları bulunur. İğneleri yassı, ucu küttür; altında iki beyaz çizgi vardır. Kozalakları yukarı dik durur.', tomruk: 'Reçine kanalı yoktur ve reçine kokmaz. Öz odun ile diri odun arasında renk farkı yoktur; mat, beyazımsı grimsidir.' },
    { id: 'sedir', ad: 'Toros Sediri', g: 'ibreli', dikili: 'İğneleri kısa sürgünlerde 20 – 40 adetlik demetler halindedir. Yaşlı ağaçta tepe şemsiye gibi yayılır. Kozalakları fıçı biçiminde ve diktir.', tomruk: 'Normal reçine kanalı yoktur. Açık sarı diri odun ile pembemsi kızıl-kahve öz odun ayrılır. Güçlü, hoş kokusuyla tanınır.' },
    { id: 'kayin', ad: 'Doğu Kayını', g: 'yaprakli', dikili: 'Yaşlanınca da gümüşi gri, pürüzsüz ve ince kabukludur. Yaprakları elips biçiminde, kenarı hafif dalgalıdır.', tomruk: 'Açık pembemsi krem renktedir. Kısa, koyu, mercimek biçimli öz ışınları net görülür. Yaşlı gövdede ortada kızılyürek bulunabilir. Ardaklanmaya karşı çok hassastır.' },
    { id: 'mese', ad: 'Meşe', g: 'yaprakli', dikili: 'Kalın, derin çatlaklı koyu gri-kahve kabukludur. Yaprakları loblu, meyvesi palamuttur.', tomruk: 'İlkbahar odununda çıplak gözle görülen iri gözenek halkaları ve çok kalın, parlak öz ışınları vardır. Kestaneden bu öz ışınlarıyla ayrılır.' },
    { id: 'gurgen', ad: 'Gürgen', g: 'yaprakli', dikili: 'Gri-yeşilimsi düzgün kabukludur; gövdesi boyuna oluklu ve kaslı görünür. Yaprakları çift dişli, damarları paraleldir.', tomruk: 'Enine kesiti tam yuvarlak değil, dalgalı ve olukludur. Grimsi beyazdır; öz odun ile diri odun farkı yoktur.' },
    { id: 'kestane', ad: 'Anadolu Kestanesi', g: 'yaprakli', dikili: 'Yaşlı gövdenin kabuğu helezon biçiminde kıvrılan derin çatlaklıdır. Yaprakları mızrak biçiminde ve testere dişlidir.', tomruk: 'Meşe gibi iri gözenek halkaları vardır ama kalın, parlak öz ışınları yoktur. Diri odunu çok dardır.' },
    { id: 'kavak', ad: 'Kavak', g: 'yaprakli', dikili: 'Gençken beyazımsı gri, düzgün ve baklava biçimli izleri olan kabukludur. Yaprakları uzun, yassı saplıdır; rüzgârda titrer.', tomruk: 'Beyazımsı krem renktedir. Gözenek ve öz ışınları çıplak gözle seçilmez. Çok yumuşaktır, tırnakla iz bırakılabilir.' },
    { id: 'disbudak', ad: 'Dişbudak', g: 'yaprakli', dikili: 'Gençken yeşilimsi gri, yaşlanınca sık ve ağ gibi çatlaklıdır. Kışın tomurcukları siyahtır; yaprakları bileşiktir.', tomruk: 'Gözenek halkalıdır ama kalın öz ışını yoktur. Krem ile açık kahve arası renklidir; diri odunu geniştir.' },
    { id: 'kizilagac', ad: 'Kızılağaç', g: 'yaprakli', dikili: 'Koyu gri-kahve, plakalı kabukludur. Dere kenarlarında yetişir; kışın dallarında küçük koyu kozalakçıklar kalır.', tomruk: 'Taze kesildiğinde açık renkli olan odun, havayla temas edince kısa sürede kızıl-turuncuya döner.' }
  ];

  /* ---------------------------------------------------------------- ÖLÇME KURALLARI VE TERİMLER */
  const OLCME = [
    { b: 'Orta çap nasıl ölçülür?', m: ['Boyun tam orta yerinden, uzunluk eksenine dik ve çapraz iki ölçü alınır; ortalaması bulunur.', 'Kabuklu ölçüldüyse kabuk payı düşülür.', 'Küsurat, yarım santimetreden büyük olsa bile dikkate alınmaz.', 'Orta yerde budak, ur ya da yara varsa bu yere en yakın, iki yanındaki kusursuz yerlerden ölçülüp ortalaması alınır.', 'Ölçülen yer işaretlenir.'] },
    { b: 'Kabuk payı', m: ['İbreli tomruk kabuksuz ölçülür, kabuk payı düşülmez.', 'Yapraklı tomruk ve kalın çaplı sanayi odunu kabuklu ölçülür, 2 santimetre düşülür (310 sayılı Tebliğ eki şartname, madde 8).', 'Kabuk kalınlığı yörede tecrübeyle bulunmuşsa o değere itibar edilir.', 'Eğitim notunda 30 santimetrenin altında 1, üstünde 2 santimetre yazar.', 'Kuruma payı düşülmez.'] },
    { b: 'Boy nasıl ölçülür?', m: ['İki baş arasındaki en kısa uzaklık ölçülür.', 'Baş kesme payı (3 – 5 santimetre) boy ölçüsüne ve hacme katılmaz. Bu payın dışında kalan uzunluğa anma boyu denir.', 'Bölme sırasında kesim, gövdeye dik yapılır; diklikten sapma baştaki çapın %10\'unu geçmez.'] },
    { b: 'Hacim ve alan hesabı', m: ['<b>Hacim</b> = 0,785 × çap × çap × boy (çap ve boy metre, sonuç m³).', '<b>Baş alanı</b> = 0,785 × çap × çap.', 'Örnek: 40 santimetre çap, 3 metre boy → 0,377 m³ (377 desimetreküp).'] },
    { b: 'Kovuk nasıl düşülür?', m: ['Kovuk iki başta aynı çaptaysa o çap, farklıysa ortalaması alınır.', 'Kovuk yalnızca bir başta görünüyorsa görünen çapın yarısı alınır.', 'Tomruk hacminden kovuk hacmi çıkarılır; kalan hacme kübaj tablosunda denk gelen çap tomruğa yazılır.', 'Örnek: 40/3 tomrukta 14 santimetre kovuk → 377 − 46 = 331 desimetreküp → tomruğa 37/3 yazılır.'] },
    { b: 'Tomruğun başına ne yazılır?', foto: 'isaretleme', m: ['Kalın başa sırayla: Devlet orman damgası, memurun harf çekici, sınıfı, çapı, boyu, TS numarası ve barkod.', 'Sınıf boyası: I. sınıf mavi, II. sınıf kırmızı, III. sınıf siyah.', 'Ürünlere sıra numarası yazılmaz.'] }
  ];
  const TERIMLER = [
    ['Yuvarlak odun', 'Kesiti, boyunca yaklaşık daire olan odundur.'], ['Öz', 'Kesitin ortasında, ilk yıllık halkanın merkezindeki yumuşak kısımdır.'], ['Öz odun', 'Kesitte görünen, doğal olarak renkli kısımdır.'], ['Diri odun', 'Öz odunu çevreleyen açık renkli kısımdır.'],
    ['Kusur', 'Odunun, kullanılacağı yer için uygun olan kaliteden ayrılmasıdır.'], ['Anma boyu', 'Baş kesme payı dışında, kayda geçen boydur.'], ['Baş kesme payı (uç payı)', 'Taşıma ve depolamada başlarda oluşacak zarara karşı bırakılan fazlalıktır.'], ['Ardaklanma', 'Kayında önce renk değişimi ve boğulma, sonra şeritler halinde beyaz çürüklük oluşmasıdır.'], ['Mamul damga', 'Emval istif yerine taşınmadan önce vurulan damgadır.']
  ];
  const ARDAK = ['Kesim, ısının düşük olduğu kış aylarında yapılır.', 'Kesimden sonra hemen (1 – 2 gün içinde) iki başa, budak ve çatlak yerlerine ardak önleyici madde sürülür.', 'Sürütme ve taşımada kabuğu zedelenen yerlere de sürülür.', 'Ürün bozulmadan satılmaya çalışılır. Doğrudan güneş ardaklanmayı hızlandırır.'];

  /* ---------------------------------------------------------------- KESİM TEKNİĞİ VE İŞ GÜVENLİĞİ */
  const KESIM = {
    yapma: ['Çok rüzgârlı havada', 'Görüş mesafesi iki ağaç boyundan az olduğunda: sis, kar, tipi', 'Karanlıkta', 'Şiddetli donda'],
    once: ['Kesim TS 1214 standardına göre, mesleki yeterlilik belgesi olan kişilerce yapılır.', 'Şartname imzalanmadan ve saha teslimi yapılmadan işe başlanmaz.', 'Sahadan enerji ya da telefon hattı geçiyorsa ilgili kuruma haber verilir, önlem aldırılır. Bölme kenarındaki yolda trafik güvenliği sağlanır.', 'Kesim alanına giden yollara, kesim yerinden 50 – 100 metre uzağa, kenarı 50 santimetre, sarı üzerine siyah “KESİM ALANIDIR” yazılı üçgen levha konur. Levhalar tutanağa bağlanır, koordinatıyla fotoğraflanır.', 'Kesim alanına girilmemesi için çevre köylere ilanen duyuru yazısı yazılır.', 'Uyarı ve kontrol listeleri yükleniciye imzalatılır, iş başı eğitimi yapılır.', 'Budanması gereken azman ağaçlar kesimden önce budanır.'],
    sirada: ['Kaçış yönü önceden belirlenir, kaçış yolu ve çalışma alanı temizlenir.', 'Ağacın dibi iyice temizlenir; böylece kütük yüksek kalmaz.', 'Çalışanlar arasındaki güvenli mesafe korunur, kişisel koruyucu donanım kullanılır.', 'Doruksayan (asılı kalan) ağaç kurtarılmadan başka ağaç kesilmez.'],
    yon: ['Önce insan: kimseye tehlike oluşturmayacak yön seçilir.', 'Gençliğe, kesilen gövdeye, enerji ve telefon hattına, yola zarar vermemelidir.', 'Tepe yapısına, gövde eğimine, rüzgâra, sürütme yoluna ve araziye uygun olmalıdır.', 'Zorunluluk yoksa doğal devirme yönü seçilir. Başka yöne devrilecekse mutlaka kama kullanılır. Mümkün olmayan yön zorlanmaz.', 'Damgada devirme yönü belirlenmişse ona uyulur.'],
    adim: [
      ['Devirme oyuğu tabanı', 'Devirme yönünde, çapın beşte biri ile üçte biri arasında (genellikle dörtte biri) kadar kesilir. Damga ve numara dipte kalır.'],
      ['Devirme oyuğu yüksekliği', 'Taban derinliği kadar olur. Böylece oyuk açısı 45 derece çıkar.'],
      ['Yan kesişler', 'Bırakılacak kopma şeridinin iki yanında 3 santimetrelik diri odun kesişi yapılır.'],
      ['Devirme kesişi', 'Tam ters taraftan, oyuk tabanından çapın onda biri kadar yüksekten yapılır.'],
      ['Kopma şeridi', 'Kesiş, devirme oyuğuna çapın onda biri kalınca durdurulur. Bu şerit kesilmez.'],
      ['Kama', 'Ağaç kamalar yardımıyla devrilir.']],
    not: '310 sayılı Tebliğ eki şartname devirme kesişini “oyuk tabanından 3 – 5 santimetre yükseklikten” diye tarif eder; eğitim notu çapın onda birini söyler.'
  };

  /* ---------------------------------------------------------------- KAYNAKLAR ARASINDAKİ FARKLAR */
  const FARKLAR = [
    ['Don çatlağı (II. ve III. sınıf)', 'Kart: bulunabilir', 'Eğitim notu: bulunmaz', 'Kart'],
    ['Yapraklıda 15 / 12 santimetre sağlam halka kuralı', 'Kart: yok', 'Eğitim notu: var', 'Kart; halka yeterliyse ayrıca uyarı çıkar'],
    ['Yapraklı III. sınıf, tek sağlam budak', 'Kart: 25 santimetre', 'Eğitim notu: 30 santimetre', 'Kart'],
    ['Yapraklı kabuk payı', 'Tebliğ: 2 santimetre', 'Eğitim notu: 30 santimetre altında 1, üstünde 2', 'Tebliğ; hesapta değiştirebilirsiniz'],
    ['Renklenme oranı', 'Kart: alan oranı', 'Eğitim notu resmi: çap oranı (28 ÷ 53)', 'Alan oranı'],
    ['Devirme kesişinin yüksekliği', 'Tebliğ: 3 – 5 santimetre', 'Eğitim notu: çapın onda biri', 'İkisi de gösterilir']
  ];
  const KAYNAKLAR = ['Kerestelik İğne Yapraklı ve Yapraklı Tomruk Görünüş Özellikleri kartları', 'Odun Kusurları ve Standardizasyon, Ağaç Kesim Tekniği ve İş Güvenliği eğitim notu (fotoğraflar bu nottandır)', '310 sayılı Oduna Dayalı Orman Ürünlerinin Üretim İşlerine Ait Tebliğ ve ekleri'];

  return { KUSURLAR, URUNLER, AGACLAR, OLCME, TERIMLER, ARDAK, KESIM, FARKLAR, KAYNAKLAR };
})();
