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
  const bas = (n, ek) => ({ k: 'bas' + (n || ''), ad: 'Kusurun bulunduğu baştaki çap', birim: 'cm', t: 'sayi', ek });
  const boy = { k: 'boy', ad: 'Tomruk boyu', birim: 'metre', t: 'sayi', ortak: true };

  /* ---------------------------------------------------------------- KUSURLAR */
  const KUSURLAR = [
    {
      id: 'curuk', ad: 'Çürük', ikon: 'disc', g: ['ibreli', 'yaprakli'], ara: 'çürüklük ardak halka',
      kisa: 'Yumuşamış, rengi değişmiş odun',
      tanim: ['Odunu bozan mantarlar yüzünden sertliği azalmış, rengi değişmiş odun kısmıdır. Odun yerindedir ama yumuşamıştır.'],
      olcum: ['Çürüğün olduğu başın çapını ölçün.', 'Çürük kısmın çapını ölçün. Yuvarlak değilse dikey ve yatay iki ölçünün ortalamasını alın.', 'Oran: (çürük çapı × çürük çapı) ÷ (baş çapı × baş çapı) × 100', 'Oran sınırı geçiyorsa dıştan sağlam odun halkasının en ince yerini ölçün.', 'Çürük, kovuğun çevresindeyse yalnızca “Çürük” seçin ve kovuğu da içine alan toplam çapı yazın.'],
      ornek: 'Baş çapı 35, çürük çapı 10 cm ise: 10×10 ÷ (35×35) × 100 = %8 çürüklük.',
      foto: [['curuk-hesap', 'Çürüklük: baş çapı 35, çürük çapı 10 cm'], ['curuk', 'Çürüklük']],
      tablo: {
        ibreli: [{ b: 'Çürük alanının baş alanına oranı', n: 'Aynı başta hem çürük hem kovuk varsa alanları toplanır.', s: ['%5\'ini geçemez.', '%10\'unu geçemez. Dıştan en az 15 cm sağlam odun halkası varsa bu oranı aşabilir.', '%20\'sini geçemez. Dıştan en az 12 cm sağlam odun halkası varsa bu oranı aşabilir.'] }],
        yaprakli: [{ b: 'Çürük alanının baş alanına oranı', n: 'Aynı başta hem çürük hem kovuk varsa alanları toplanır.', s: [YOK, '%10\'unu geçemez. Dıştan en az 15 cm sağlam odun halkası varsa bu oranı aşabilir.', '%20\'sini geçemez. Dıştan en az 12 cm sağlam odun halkası varsa bu oranı aşabilir.'] }]
      },
      alan: [
        { k: 'yer', ad: 'Çürük nerede görünüyor?', t: 'sec', yatay: true, sec: [['kalin', 'Kalın başta'], ['ince', 'İnce başta'], ['iki', 'İki başta']] },
        { k: 'basK', ad: 'Kalın baş çapı', birim: 'cm', t: 'sayi', eger: v => v.yer === 'iki' || v.yer === 'kalin' },
        { k: 'dK', ad: 'Kalın başta çürük çapı', birim: 'cm', t: 'liste', ipucu: 'Birden fazlaysa hepsini ekleyin', eger: v => v.yer === 'iki' || v.yer === 'kalin' },
        { k: 'halkaK', ad: 'Kalın başta sağlam halkanın en ince yeri (biliniyorsa)', birim: 'cm', t: 'sayi', istege: true, eger: v => v.yer === 'iki' || v.yer === 'kalin' },
        { k: 'basI', ad: 'İnce baş çapı', birim: 'cm', t: 'sayi', eger: v => v.yer === 'iki' || v.yer === 'ince' },
        { k: 'dI', ad: 'İnce başta çürük çapı', birim: 'cm', t: 'liste', ipucu: 'Birden fazlaysa hepsini ekleyin', eger: v => v.yer === 'iki' || v.yer === 'ince' },
        { k: 'halkaI', ad: 'İnce başta sağlam halkanın en ince yeri (biliniyorsa)', birim: 'cm', t: 'sayi', istege: true, eger: v => v.yer === 'iki' || v.yer === 'ince' }
      ]
    },
    {
      id: 'kovuk', ad: 'Kovuk', ikon: 'circle-dashed', g: ['ibreli', 'yaprakli'], ara: 'delik boşluk oyuk halka',
      kisa: 'Odunun çürüyüp boşalması',
      tanim: ['Odunun mantarlar yüzünden tamamen çürüyüp boşalmasıyla oluşan boşluktur.'],
      olcum: ['Kovuğun olduğu başın çapını ölçün.', 'Kovuğun çapını ölçün. Yuvarlak değilse dikey ve yatay iki ölçünün ortalamasını alın.', 'Oran: (kovuk çapı × kovuk çapı) ÷ (baş çapı × baş çapı) × 100', 'Oran sınırı geçiyorsa dıştan sağlam odun halkasının en ince yerini ölçün.'],
      ornek: 'Baş çapı 40, kovuk çapı 14 cm ise: 14×14 ÷ (40×40) × 100 = %12 kovukluk.',
      foto: [['kovuk-hesap', 'Kovuk: baş çapı 40, kovuk çapı 14 cm'], ['kovuk', 'Kovuk'], ['kovuk-dus', 'Kovuk düşülünce 40/3 tomruk 37/3 yazılır']],
      tablo: {
        ibreli: [{ b: 'Kovuk alanının baş alanına oranı', n: 'Aynı başta hem çürük hem kovuk varsa alanları toplanır.', s: ['%5\'ini geçemez.', '%10\'unu geçemez. Dıştan en az 15 cm sağlam odun halkası varsa bu oranı aşabilir.', '%20\'sini geçemez. Dıştan en az 12 cm sağlam odun halkası varsa bu oranı aşabilir.'] }],
        yaprakli: [{ b: 'Kovuk alanının baş alanına oranı', n: 'Aynı başta hem çürük hem kovuk varsa alanları toplanır.', s: [YOK, '%10\'unu geçemez. Dıştan en az 15 cm sağlam odun halkası varsa bu oranı aşabilir.', '%20\'sini geçemez. Dıştan en az 12 cm sağlam odun halkası varsa bu oranı aşabilir.'] }]
      },
      alan: [
        { k: 'yer', ad: 'Kovuk nerede görünüyor?', t: 'sec', yatay: true, sec: [['kalin', 'Kalın başta'], ['ince', 'İnce başta'], ['iki', 'İki başta']] },
        { k: 'basK', ad: 'Kalın baş çapı', birim: 'cm', t: 'sayi', eger: v => v.yer === 'iki' || v.yer === 'kalin' },
        { k: 'dK', ad: 'Kalın başta kovuk çapı', birim: 'cm', t: 'liste', ipucu: 'Birden fazlaysa hepsini ekleyin', eger: v => v.yer === 'iki' || v.yer === 'kalin' },
        { k: 'halkaK', ad: 'Kalın başta sağlam halkanın en ince yeri (biliniyorsa)', birim: 'cm', t: 'sayi', istege: true, eger: v => v.yer === 'iki' || v.yer === 'kalin' },
        { k: 'basI', ad: 'İnce baş çapı', birim: 'cm', t: 'sayi', eger: v => v.yer === 'iki' || v.yer === 'ince' },
        { k: 'dI', ad: 'İnce başta kovuk çapı', birim: 'cm', t: 'liste', ipucu: 'Birden fazlaysa hepsini ekleyin', eger: v => v.yer === 'iki' || v.yer === 'ince' },
        { k: 'halkaI', ad: 'İnce başta sağlam halkanın en ince yeri (biliniyorsa)', birim: 'cm', t: 'sayi', istege: true, eger: v => v.yer === 'iki' || v.yer === 'ince' }
      ]
    },
    {
      id: 'renklenme', ad: 'Renklenme', adYap: 'Renklenme ve Ardaklanma', ikon: 'palette', g: ['ibreli', 'yaprakli'], ara: 'ardak mavi renk leke mavileşme',
      kisa: 'Başlarda',
      tanim: ['<b>Öz odun renklenmesi:</b> Ağaç büyürken odunun sertliği azalmadan öz odunda oluşan anormal renktir.', '<b>Diri odun renklenmesi:</b> Devrilmiş ağaçta, odunu bozmadan yalnızca rengini değiştiren mantarların etkisidir.', '<b>Mavi renklenme:</b> İğne yapraklıların diri odununun mavi-griden siyaha kadar renk almasıdır.', '<b>Diğer renklenme:</b> Diri odunun kahverengi, pembe, sarı ya da turuncu renk almasıdır.'],
      olcum: ['Baş çapını ve renkli kısmın çapını ölçün.', 'Alan oranını hesaplayın: (renkli çap × renkli çap) ÷ (baş çapı × baş çapı) × 100'],
      ornek: 'Baş çapı 50, renkli çap 15 cm ise: 15×15 ÷ (50×50) × 100 = %9.',
      foto: [['renklenme', 'Öz odun renklenmesi']],
      tablo: {
        ibreli: [{ b: 'Renkli alanın baş alanına oranı', s: ['Mavi renklenme bulunabilir. Diğer renklenmelerin alanı %10\'unu geçemez.', VAR, VAR] }],
        yaprakli: [{ b: 'Renkli ya da ardaklı alanın enine kesit alanına oranı', s: ['%5\'ini geçemez.', '%10\'unu geçemez.', '%20\'sini geçemez.'] }]
      },
      alan: [
        { k: 'tur', ad: 'Baş kesitinde hangi rengi görüyorsunuz?', t: 'sec', sec: [['mavi', 'Yalnızca mavi', 'Mavi, gri ya da siyaha çalan leke. Sınıfı düşürmez, ölçmeniz gerekmez.', 'renk-mavi'], ['diger', 'Mavi dışında bir renk', 'Kahverengi, pembe, sarı ya da turuncu leke. Alanı ölçülür. Mavi de varsa yalnızca mavi olmayan kısmı ölçün.', 'renk-diger']], grup: 'ibreli' },
        { ...bas(''), ad: 'Baş çapı', eger: v => v._g === 'yaprakli' || v.tur === 'diger' },
        { k: 'd', ad: v => v._g === 'ibreli' ? 'Mavi olmayan lekenin çapı' : 'Renkli alanın çapı', birim: 'cm', t: 'liste', ipucu: 'Birden fazlaysa hepsini ekleyin', eger: v => v._g === 'yaprakli' || v.tur === 'diger' }
      ]
    },
    {
      id: 'gobek', ad: 'Göbek (Kızılyürek)', ikon: 'circle-dot', g: ['yaprakli'], ara: 'kızıl yürek yalancı öz',
      kisa: 'Yalnızca yapraklı tomrukta',
      tanim: ['Yapraklı tomruğun ortasında görülen kırmızımsı göbek oluşumudur. Üç sınıfta da bulunabilir, sınıfı düşürmez.'],
      olcum: ['Ölçülmez.'], foto: [],
      tablo: { yaprakli: [{ b: 'Göbek (kızılyürek)', s: [VAR, VAR, VAR] }] }, alan: []
    },
    {
      id: 'budak', ad: 'Budaklar', ikon: 'target', g: ['ibreli', 'yaprakli'], ara: 'dal sağlam çürük özürlü',
      kisa: 'Yanal yüzün her metre uzunluğunda',
      tanim: ['Odunun içinde kalan dal kısmıdır.', '<b>Sağlam budak:</b> Çürük olmayan ya da mantara rağmen sertliğini kaybetmemiş budaktır.', '<b>Özürlü budak:</b> Çürüme yüzünden çevresinden yumuşak olan, çürüklüğü budak kesitinin yaklaşık üçte birini geçmeyen budaktır.', '<b>Çürük budak:</b> Çürüklüğü budak kesitinin yaklaşık üçte birini geçen budaktır.', '<b>Büyüklüğüne göre:</b> Nokta budak en çok 1, küçük budak 1–2, orta budak 2–4, iri budak 4 cm\'den büyüktür.'],
      olcum: ['Tomruğun en budaklı 1 metrelik kısmını seçin.', 'Açık budağın, gövde odunundan ayırt edilebilen en dar yerini ölçün. Küsurat dikkate alınmaz.', 'Kapalı budak ölçülmez, yalnızca bulunup bulunmadığı belirtilir.', 'Çapları toplayın; sağlamları ve çürükleri ayrı yazın.'],
      foto: [['budak-hesap', 'Açık budağın en dar yeri ölçülür: 10 cm'], ['budak-cizim', 'Budak çapının ölçülmesi'], ['budak', 'Açık budak']],
      tablo: {
        ibreli: [
          { b: 'a) Sağlam budaklar', n: 'Çapı 3 cm\'den küçük budaklar dikkate alınmaz.', s: ['Çapı 10 cm\'yi geçen budak bulunmaz. Çapları toplamı 15 cm\'yi geçemez.', 'Çapı 15 cm\'yi geçen budak bulunmaz. Çapları toplamı 30 cm\'yi geçemez.', 'Tek budak çapı sınırsızdır. Çapları toplamı 60 cm\'yi geçemez.'] },
          { b: 'b) Çürük ve özürlü budaklar', n: 'Çapı 1 cm\'den küçük budaklar dikkate alınmaz.', s: [YOK, 'Çapları toplamı 10 cm\'yi geçemez.', 'Çapları toplamı 20 cm\'yi geçemez.'] },
          { b: 'c) Sağlam budaklarla birlikte çürük ve özürlü', n: 'Sağlamda 3, çürük ve özürlüde 1 cm\'den küçükler dikkate alınmaz.', s: ['Çürük ve özürlü bulunmaz. Sağlam budaklar (a) bendindeki ölçülerde bulunabilir.', 'Çapları toplamı 12 cm\'yi geçemez.', 'Çapları toplamı 25 cm\'yi geçemez.'] }],
        yaprakli: [
          { b: 'a) Sağlam budaklar', n: 'Çapı 5 cm\'den küçük budaklar dikkate alınmaz.', s: ['Çapı 15 cm\'ye kadar 1 adet bulunabilir. Birden fazlaysa çapları toplamı 15 cm\'yi geçemez.', 'Çapı 20 cm\'ye kadar 1 adet bulunabilir. Birden fazlaysa çapları toplamı 20 cm\'yi geçemez.', 'Çapı 25 cm\'ye kadar 1 adet bulunabilir. Birden fazlaysa çapları toplamı 30 cm\'yi geçemez.'] },
          { b: 'b) Özürlü ve çürük budaklar', n: 'Çapı 3 cm\'den küçük budaklar dikkate alınmaz.', s: [YOK, '10 cm\'ye kadar 1 adet ya da çapları toplamı 10 cm\'yi geçmeyen birden fazla budak bulunabilir.', '15 cm\'ye kadar 1 adet ya da çapları toplamı 15 cm\'yi geçmeyen birden fazla budak bulunabilir.'] },
          { b: 'c) Sağlam budaklarla birlikte özürlü ve çürük', n: 'Sağlamda 5, özürlü ve çürükte 3 cm\'den küçükler dikkate alınmaz.', s: ['Çürük ve özürlü bulunmaz. Sağlam budaklar (a) bendindeki ölçülerde bulunabilir.', '(b) bendindeki ölçüler de aranır; çapları toplamı 20 cm\'yi geçemez.', '(b) bendindeki ölçüler de aranır; çapları toplamı 35 cm\'yi geçemez.'] }]
      },
      alan: [
        { k: 'saglam', ad: 'Sağlam budakların çapları', birim: 'cm', t: 'liste', ipucu: 'En budaklı 1 metrede, her budağı ekleyin', istege: true },
        { k: 'curuk', ad: 'Çürük ve özürlü budakların çapları', birim: 'cm', t: 'liste', ipucu: 'Aynı 1 metrede, her budağı ekleyin', istege: true }
      ]
    },
    {
      id: 'catlak', ad: 'Çatlaklar', ikon: 'zap', g: ['ibreli', 'yaprakli'], ara: 'yarık kuruma çevre öz halka don yıldız soğanlık yıldırım',
      kisa: 'Çevre, öz, halka ve don çatlağı',
      tanim: ['Odun liflerinin boy yönünde birbirinden ayrılmasıyla oluşan aralıktır.', '<b>Çevre (kuruma) çatlağı:</b> Kururken oluşan, başta görünüp yanal yüzeye de geçen çatlaktır.', '<b>Öz çatlağı:</b> Özden başlayıp çevreye doğru giden çatlaktır.', '<b>Halka çatlağı (soğanlık):</b> Yıllık halkalara paralel oluşan çatlaktır.', '<b>Don çatlağı:</b> Şiddetli donun oluşturduğu, gövdede dışa doğru çıkıntı yapan çatlaktır.', '<b>Yıldız çatlağı:</b> Özden en az üç yöne uzayan çatlaktır.'],
      olcum: ['<b>Çevre çatlağı:</b> En uzun çatlağın uzunluğunu tomruk boyuna, baştaki en derin çatlağın derinliğini o baştaki çapa oranlayın. Çatlak boyları toplanmaz.', '<b>Öz çatlağı:</b> En geniş yerini ölçün.', '<b>Halka çatlağı:</b> En küçük genişliğini dıştan dışa ölçün.', '<b>Don çatlağı:</b> Başta görünen en geniş yerini ölçün.', 'Yıldız çatlağı ve çevreye ulaşmayan kuruma çatlakları ölçülmez. Yanal yüzey çatlakları dikkate alınmaz.'],
      ornek: 'Baş çapı 40, çatlak derinliği 20 cm ise: 20 ÷ 40 × 100 = %50.',
      foto: [['catlak-hesap', 'Çatlak derinliği 20, baş çapı 40 cm: %50'], ['catlak-cizim', 'Çatlakların ölçülmesi'], ['catlak', 'Kuruma çatlağı']],
      tablo: {
        ibreli: [
          { b: 'a) Yanal yüzey çatlakları', tek: 'Dikkate alınmaz. Başlarda görülen derin çatlaklar çevre çatlağı sayılır.' },
          { b: 'b) Çevre çatlağı — uzunluğu / tomruk boyu', s: ['%20\'yi geçemez.', '%25\'i geçemez.', '%50\'yi geçemez.'] },
          { b: 'b) Çevre çatlağı — derinliği / tomruk çapı', s: ['%20\'yi geçemez.', '%50\'yi geçemez.', 'Bulunduğu baştaki çap kadar olabilir.'] },
          { b: 'c) Öz çatlağı', s: ['Genişliği 1 cm\'yi geçemez.', VAR, VAR] },
          { b: 'd) Halka çatlağı', s: [YOK, YOK, VAR] },
          { b: 'e) Don çatlağı', s: [YOK, VAR, VAR] }],
        yaprakli: [
          { b: 'a) Yanal yüzey çatlakları', tek: 'Dikkate alınmaz.' },
          { b: 'b) Çevre çatlağı — uzunluğu / tomruk boyu', s: ['%20\'yi geçemez.', '%25\'i geçemez.', '%50\'yi geçemez.'] },
          { b: 'b) Çevre çatlağı — derinliği / tomruk çapı', s: ['%10\'u geçemez.', '%20\'yi geçemez.', '%50\'yi geçemez.'] },
          { b: 'c) Öz çatlağı — en büyük genişliği', s: ['2 cm\'yi geçemez.', '3 cm\'yi geçemez.', '4 cm\'yi geçemez.'] },
          { b: 'd) Halka çatlağı', s: [YOK, YOK, VAR] },
          { b: 'e) Don çatlağı', s: [YOK, VAR, VAR] }]
      },
      alan: [
        { k: 'cevre', ad: 'Çevre (kuruma) çatlağı var', t: 'kutu' },
        { k: 'uz', ad: 'En uzun çatlağın uzunluğu', birim: 'cm', t: 'sayi', eger: 'cevre' },
        { ...boy, eger: 'cevre' },
        { k: 'der', ad: 'Baştaki en derin çatlağın derinliği', birim: 'cm', t: 'sayi', eger: 'cevre' },
        { ...bas(''), ad: 'O baştaki çap', eger: 'cevre' },
        { k: 'oz', ad: 'Öz çatlağı var', t: 'kutu' },
        { k: 'ozgen', ad: 'Öz çatlağının en geniş yeri', birim: 'cm', t: 'sayi', eger: 'oz' },
        { k: 'halka', ad: 'Halka çatlağı var', t: 'kutu' },
        { k: 'don', ad: 'Don çatlağı var', t: 'kutu' }
      ]
    },
    {
      id: 'egrilik', ad: 'Eğrilik', ikon: 'spline', g: ['ibreli', 'yaprakli'], ara: 'eğri basit bileşik birleşik kamburluk',
      kisa: 'Tek yöne ya da iki yöne eğri tomruk',
      tanim: ['Tomruğun uzunluk ekseninin doğrudan sapmasıdır.', '<b>Basit eğrilik:</b> Tomruk yay gibi tek yöne eğridir.', '<b>Bileşik eğrilik, tek düzlemde:</b> Tomruk S harfi gibi iki yöne eğridir ama yere düz yatar.', '<b>Bileşik eğrilik, farklı düzlemde:</b> İki yöne eğridir ve yere düz yatmaz, bir yeri havada kalır.'],
      olcum: ['<b>Tek yöne eğriyse:</b> İki baş arasına ip gerin. İple tomruk arasındaki en büyük açıklığı ölçün ve tomruk boyuna oranlayın.', '<b>İki yöne eğriyse:</b> Her eğri için ayrı ip gerin. Açıklığı tomruğun tamamına değil, yalnızca o eğrinin boyuna oranlayın.'],
      ornek: 'Basit: sapma 10 cm, boy 3 metre → 10 ÷ 300 × 100 = %3,3. Bileşik: 2 metrelik kısımda 10 cm sapma → 10 ÷ 200 × 100 = %5.',
      foto: [['basit-egrilik-hesap', 'Basit eğrilik: 300 cm boyda 10 cm sapma'], ['bilesik-egrilik-hesap', 'Bileşik eğrilik: her eğri kendi boyuna oranlanır'], ['basit-egrilik', 'Basit eğrilik'], ['bilesik-egrilik', 'Bileşik eğrilik']],
      tablo: {
        ibreli: [{ b: 'a) Basit eğrilik', s: ['%2\'yi geçemez.', '%4\'ü geçemez.', '%6\'yı geçemez.'] }, { b: 'b) Bileşik eğrilik — tek düzlemde', s: [YOK, 'Eğriliklerden biri %3\'ü, diğeri %1\'i geçemez.', 'Her ikisi ayrı ayrı %6\'yı geçemez.'] }, { b: 'b) Bileşik eğrilik — farklı düzlemde', s: [YOK, YOK, YOK] }],
        yaprakli: [{ b: 'a) Basit eğrilik', s: ['%2\'yi geçemez.', '%4\'ü geçemez.', '%5\'i geçemez.'] }, { b: 'b) Bileşik eğrilik — tek düzlemde', s: [YOK, 'Eğriliklerden biri %3\'ü, diğeri %1\'i geçemez.', 'Her ikisi ayrı ayrı %5\'i geçemez.'] }, { b: 'b) Bileşik eğrilik — farklı düzlemde', s: [YOK, YOK, YOK] }]
      },
      alan: [
        { k: 'tur', ad: 'Tomruk hangisine benziyor?', t: 'sec', sec: [['basit', 'Tek yöne eğri', 'Yay gibi (basit eğrilik)', 'egri-basit'], ['tek', 'İki yöne eğri, yere düz yatıyor', 'S harfi gibi (tek düzlemde bileşik eğrilik)', 'egri-tek'], ['farkli', 'İki yöne eğri, yere düz yatmıyor', 'Bir yeri havada kalıyor (farklı düzlemde bileşik eğrilik)', 'egri-farkli']] },
        { t: 'cizim', cizim: 'olc-basit', eger: v => v.tur === 'basit' },
        { t: 'cizim', cizim: 'olc-tek', eger: v => v.tur === 'tek' },
        { k: 'h', ad: 'A: İple tomruk arasındaki en büyük açıklık', birim: 'cm', t: 'sayi', eger: v => v.tur === 'basit' },
        { ...boy, eger: v => v.tur === 'basit' },
        { k: 'h1', ad: 'A: 1. eğrinin açıklığı', birim: 'cm', t: 'sayi', eger: v => v.tur === 'tek' },
        { k: 'l1', ad: 'B: 1. eğrinin boyu', birim: 'metre', t: 'sayi', eger: v => v.tur === 'tek' },
        { k: 'h2', ad: 'C: 2. eğrinin açıklığı', birim: 'cm', t: 'sayi', eger: v => v.tur === 'tek' },
        { k: 'l2', ad: 'D: 2. eğrinin boyu', birim: 'metre', t: 'sayi', eger: v => v.tur === 'tek' }
      ]
    },
    {
      id: 'lif', ad: 'Lif Kıvrıklığı', ikon: 'rotate-3d', g: ['ibreli', 'yaprakli'], ara: 'burukluk burma spiral',
      kisa: 'En kıvrık 1 metrede',
      tanim: ['Burukluk da denir. Liflerin, uzunluk eksenine paralel gitmeyip gövdenin çevresinde helezon (spiral) şeklinde dönmesidir.'],
      olcum: ['Yanal yüzeyde en çok kıvrıklık gösteren 1 metrelik kısmı seçin.', 'Lif yönünün, eksene paralel doğrudan kaç cm saptığını ölçün.', '1 metrede 1 cm sapma %1 demektir.'],
      foto: [['lif-hesap', 'En kıvrık 1 metrede sapma ölçülür'], ['lif-cizim', '100 cm\'de lif sapması'], ['lif-kivrikligi', 'Lif kıvrıklığı']],
      tablo: { ibreli: [{ b: '1 metrede sapma', s: ['%5\'i geçemez.', '%10\'u geçemez.', '%20\'yi geçemez.'] }], yaprakli: [{ b: '1 metrede sapma', s: ['%5\'i geçemez.', '%10\'u geçemez.', '%20\'yi geçemez.'] }] },
      alan: [{ k: 's', ad: 'En kıvrık 1 metredeki sapma', birim: 'cm', t: 'sayi' }]
    },
    {
      id: 'ur', ad: 'Ur ve Benzeri Şişkinlik', ikon: 'circle', g: ['yaprakli'], ara: 'yumru şişkinlikler',
      kisa: 'Yalnızca yapraklı tomrukta',
      tanim: ['Virüslerin ağaçta yaptığı zarar sonucu gövdede oluşan ur ve şişkinliklerdir.'], olcum: ['Ölçülmez; bulunup bulunmadığına bakılır.'],
      foto: [['ur', 'Gövdede ur']],
      tablo: { yaprakli: [{ b: 'Ur ve benzeri şişkinlik', s: [YOK, VAR, VAR] }] }, alan: []
    },
    {
      id: 'delik', ad: 'Böcek Delikleri', ikon: 'bug', g: ['ibreli', 'yaprakli'], ara: 'böcek kurt yeniği galeri delikler',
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
      id: 'yara', ad: 'Yaralar', ikon: 'bandage', g: ['ibreli', 'yaprakli'], ara: 'yara izi kapalı yara',
      kisa: 'Yara izi ve kapalı yara',
      tanim: ['<b>Yara izi:</b> Ağaç büyürken yüzeyde çöküntü biçiminde oluşan, çoğunlukla kabuksuz kısımdır.', '<b>Kapalı yara:</b> Üzeri odunla örtülmüş yaradır.'],
      olcum: ['Yaranın en büyük uzunluğunu ve derinliğini ölçün. Genişlik dikkate alınmaz.', 'Derinliği, yaranın olduğu yerdeki çapa; uzunluğu, tomruk boyuna oranlayın.'],
      ornek: 'Yara boyu 1 metre, tomruk 3 metre: %33. Derinlik 5, çap 40 cm: %12,5.',
      foto: [['yara-hesap', 'Yara boyu 1 metre, derinliği 5 cm'], ['yara', 'Yara izi']],
      tablo: {
        ibreli: [{ b: 'a) Yara izi — derinliği / çap', s: ['%5\'i geçemez.', '%10\'u geçemez.', '%20\'yi geçemez.'] }, { b: 'a) Yara izi — uzunluğu / tomruk boyu', s: ['%10\'u geçemez.', '%20\'yi geçemez.', '%50\'yi geçemez.'] }, { b: 'b) Kapalı yara', s: [YOK, VAR, VAR] }],
        yaprakli: [{ b: 'a) Yara izi — derinliği / çap', s: ['%5\'i geçemez.', '%10\'u geçemez.', '%20\'yi geçemez.'] }, { b: 'a) Yara izi — uzunluğu / tomruk boyu', s: ['%20\'yi geçemez.', '%25\'i geçemez.', '%50\'yi geçemez.'] }, { b: 'b) Kapalı yara', s: [YOK, VAR, VAR] }]
      },
      alan: [
        { k: 'izi', ad: 'Yara izi (açık yara) var', t: 'kutu' },
        { k: 'der', ad: 'Yaranın derinliği', birim: 'cm', t: 'sayi', eger: 'izi' },
        { k: 'cap', ad: 'Yaranın olduğu yerdeki çap', birim: 'cm', t: 'sayi', eger: 'izi' },
        { k: 'uz', ad: 'Yaranın uzunluğu', birim: 'cm', t: 'sayi', eger: 'izi' },
        { ...boy, eger: 'izi' },
        { k: 'kapali', ad: 'Kapalı yara var', t: 'kutu' }
      ]
    },
    {
      id: 'ickabuk', ad: 'İç Kabuk', ikon: 'layers', g: ['ibreli', 'yaprakli'], ara: 'kabuk kalıntısı',
      kisa: 'Odunun içinde kalan kabuk',
      tanim: ['Yara kapanırken odunun içinde kalan ölü kabuk kısmıdır.', '<b>Açık iç kabuk:</b> Yanal yüzeyde ya da hem yanal yüzeyde hem başta görünür.', '<b>Kapalı iç kabuk:</b> Yalnızca başta görünür.'],
      olcum: ['En büyük genişliğini dıştan dışa ölçün, bulunduğu baştaki çapa oranlayın.'], foto: [],
      tablo: { ibreli: [{ b: 'Genişliği / baştaki tomruk çapı', s: ['%5\'ini geçemez.', '%10\'unu geçemez.', VAR] }], yaprakli: [{ b: 'İç kabuk', s: [YOK, YOK, VAR] }] },
      alan: [{ k: 'gen', ad: 'İç kabuğun en büyük genişliği', birim: 'cm', t: 'sayi', grup: 'ibreli' }, { ...bas(''), ad: 'Baş çapı', grup: 'ibreli' }]
    },
    {
      id: 'ikizoz', ad: 'İkiz Öz', ikon: 'blend', g: ['yaprakli'], ara: 'çift öz ikiz özlülük çatal',
      kisa: 'Yalnızca yapraklı tomrukta sınır var',
      tanim: ['Çatal gövdelerde, çatala yakın kesitte iki ayrı özün ve iki ayrı yıllık halka sisteminin görülmesidir.'], olcum: ['Ölçülmez; bulunup bulunmadığı belirtilir.'],
      foto: [['ikiz-oz', 'İkiz özlülük']],
      tablo: { yaprakli: [{ b: 'İkiz öz', s: [YOK, VAR, VAR] }] },
      not: { yaprakli: 'Tel direğinde ve I. sınıf maden direğinde de bulunmaz.' }, alan: []
    },
    {
      id: 'olukluluk', ad: 'Olukluluk', ikon: 'waves', g: ['yaprakli'], ara: 'oluk girinti gürgen',
      kisa: 'Boyuna girinti ve çıkıntı',
      tanim: ['Yanal yüzeyde, uzunluk ekseni yönünde uzanan doğal girinti ve çıkıntılardır. Gürgende sık görülür.'],
      olcum: ['Kalın başta en derin oluğun derinliğini ölçün, girintinin en çok olduğu yerdeki çapa oranlayın.'],
      ornek: 'Çap 40, oluk derinliği 4 cm: 4 ÷ 40 × 100 = %10.',
      foto: [['olukluluk', 'Çap 40, oluk 4 cm: %10']],
      tablo: { yaprakli: [{ b: 'Oluk derinliği', s: ['Girintinin en çok olduğu yerdeki çapın onda birini geçmemek üzere bulunabilir.', VAR, VAR] }] },
      alan: [{ k: 'der', ad: 'En derin oluğun derinliği', birim: 'cm', t: 'sayi' }, { k: 'cap', ad: 'Oluğun olduğu yerdeki çap', birim: 'cm', t: 'sayi' }]
    },
    /* Tomruk sınıfı tablosunda yer almayan ölçümler */
    {
      id: 'koniklik', ad: 'Koniklik', ikon: 'cone', g: ['ibreli', 'yaprakli'], diger: true, ara: 'kamçı kuyruk incelme tel direği maden direği', kisa: 'Kamçı kuyrukluk. Direklerde aranır, tomruk sınıfını etkilemez',
      tanim: ['Yuvarlak odunun kalın ve ince başı arasındaki çap farkının fazla olmasıdır.'],
      olcum: ['Kalın ve ince baş çaplarının farkını boya oranlayın.', '<b>Tel direğinde:</b> Dipten 1,50 metredeki çap ile tepe çapının farkı, direk boyuna oranlanır; en çok %1,5 olabilir.', '<b>Maden direğinde:</b> Her metrede I. sınıfta en çok 1, II. sınıfta en çok 1,5 cm incelebilir.'],
      ornek: 'Kalın baş 90, ince baş 60, boy 300 cm: (90 − 60) ÷ 300 × 100 = %10.',
      foto: [['koniklik-hesap', 'Koniklik hesabı'], ['koniklik', 'Koniklik']], tablo: {},
      alan: [{ k: 'urun', ad: 'Neyi ölçüyorsunuz?', t: 'sec', sec: [['', 'Tomruk'], ['tel', 'Tel direği'], ['maden', 'Maden direği']] }, { k: 'a', ad: v => v.urun === 'tel' ? 'Dipten 1,50 metredeki çap' : 'Kalın baş çapı', birim: 'cm', t: 'sayi' }, { k: 'b', ad: v => v.urun === 'tel' ? 'Tepe çapı' : 'İnce baş çapı', birim: 'cm', t: 'sayi' }, { ...boy, ad: 'Boy' }]
    },
    {
      id: 'ovallik', ad: 'Ovallik', ikon: 'move-diagonal', g: ['ibreli', 'yaprakli'], diger: true, ara: 'elips yassı', kisa: 'Kesitin elips biçiminde olması. Tomruk sınıfını etkilemez',
      tanim: ['Enine kesitin elips biçiminde, birbirine dik çaplarının farklı olmasıdır.'], olcum: ['Ovalliğin en çok olduğu başta en büyük ve en küçük çapı ölçün; farkı alın ya da farkı ortalama çapa oranlayın.'],
      foto: [['ovallik', 'Birbirine dik iki çap ölçülür']], tablo: {},
      alan: [{ k: 'a', ad: 'En büyük çap', birim: 'cm', t: 'sayi' }, { k: 'b', ad: 'En küçük çap', birim: 'cm', t: 'sayi' }]
    },
    {
      id: 'eksantrik', ad: 'Eksantrik Büyüme', ikon: 'git-merge', g: ['ibreli', 'yaprakli'], diger: true, ara: 'özün merkezden kayması', kisa: 'Özün merkezden kayması. Direklerde aranır, tomruk sınıfını etkilemez',
      tanim: ['Kesitte özün, olması gereken merkezden uzaklaşmasıdır.'], olcum: ['Özün merkezden ne kadar kaydığını ölçün, ortalama çapa oranlayın.', 'Tel direğinde %15\'i geçemez. Maden direğinde I. sınıfta çapın onda birini geçemez, II. sınıfta olabilir.'],
      ornek: 'Çaplar 50 ve 30 (ortalama 40), kayma 5 cm: 5 ÷ 40 × 100 = %12,5.',
      foto: [['eksantrik', 'Öz merkezden uzaklaşabilir']], tablo: {},
      alan: [{ k: 'k', ad: 'Özün merkezden kayması', birim: 'cm', t: 'sayi' }, { k: 'a', ad: 'En büyük çap', birim: 'cm', t: 'sayi' }, { k: 'b', ad: 'En küçük çap', birim: 'cm', t: 'sayi' }]
    }
  ];

  /* ---------------------------------------------------------------- STANDARTLAR */
  const tbl = (bas, satir) => ({ tablo: { bas, satir } });
  const URUNLER = [
    { id: 'tomruk', ad: 'Tomruk', birim: 'm³', foto: ['tomruk'], bilgi: [['Çap', 'Kabuksuz orta çap en az 21 cm, 1 cm basamakla'], ['Boy', 'En az 1,50 metre, 10 cm basamakla'], ['Baş kesme payı', '3 – 5 cm fazlası bırakılır, hacme katılmaz'], ['Kabuk payı', 'İbreli kabuksuz ölçülür. Yapraklı kabuklu ölçülürse 2 cm düşülür.'], ['Sınıf', 'I, II ve III. sınıf']],
      ek: [{ b: 'Boy grupları', ...tbl(['Grup', 'Boy (metre)'], [['Kısa', '1,50 – 2,90'], ['Normal', '3,00 – 5,40'], ['Uzun', '5,50 ve daha yukarı'], ['Çok uzun', '8,50 ve daha yukarı']]) }, { b: 'Çap grupları', ...tbl(['Grup', 'Kabuksuz orta çap (cm)'], [['İnce', '21 – 29'], ['Orta', '30 – 39'], ['Kalın', '40 – 49'], ['Çok kalın', '50 ve daha yukarı']]) }], },
    { id: 'maden', ad: 'Maden Direği', birim: 'm³', foto: ['maden-diregi'], bilgi: [['Çap', 'Kabuksuz orta çap 8 – 20 cm, 1 cm basamakla'], ['Boy', '1,50 – 6,00 metre'], ['Boy toleransı', 'Artı eksi 3 cm'], ['Sınıf', 'I ve II. sınıf']],
      ek: [{ b: 'Boy grupları', ...tbl(['Grup', 'Boy (metre)'], [['Kısa (K.)', '1,50 – 2,00'], ['Normal (N.)', '2,50 – 3,00 – 3,50 – 4,00'], ['Uzun (U.)', '4,50 – 5,00 – 5,50 – 6,00']]) }, { b: 'Çap grupları', ...tbl(['Grup', 'Kabuksuz orta çap (cm)'], [['İnce', '8 – 12'], ['Orta', '13 – 16'], ['Kalın', '17 – 20']]) },
        { b: 'Görünüş özellikleri', ...tbl(['Kusur', 'I. sınıf', 'II. sınıf'], [
          ['Çürük, kovuk', 'Bulunmaz.', 'Bulunmaz. Ardak başlangıcı bulunabilir.'], ['Renklenme', 'Kırmızı ve beyaz renklenme bulunmaz, mavi renklenme olabilir.', 'Bulunabilir.'],
          ['Sağlam budak (her metrede)', 'Çapları toplamı 30 cm\'yi geçmez. Bir çevrede toplanan budakların çapları toplamı, oradaki çevrenin üçte birini geçemez.', 'Çapları toplamı 40 cm\'yi geçmez. Bir çevrede toplananlar, oradaki çevrenin yarısını geçemez.'],
          ['Özürlü ve düşen budak', 'Bulunmaz.', 'Bulunmaz.'],
          ['Çevre ve öz çatlağı', 'Genişliği 1 cm\'yi, uzunluğu boyun %3\'ünü geçmeyen çevre çatlağı; baştaki çapın dörtte birini geçmeyen öz çatlağı bulunabilir.', 'Genişliği 1,5 cm\'yi, uzunluğu boyun %5\'ini geçmeyen çevre çatlağı; baştaki çapın üçte birini geçmeyen öz çatlağı bulunabilir.'],
          ['Yüzeysel çatlak', 'Derinliği 2 cm\'yi geçmez.', 'Bulunabilir.'], ['Halka, yıldırım, don çatlağı', 'Bulunmaz.', 'Halka çatlağının çapı, baştaki direk çapının dörtte birini geçemez. Yıldırım ve don çatlağı bulunmaz.'],
          ['Eğrilik', 'İki taraflı eğrilik bulunmaz. Bir taraflı eğrilik boyun %2\'sini geçemez.', 'İki taraflı eğrilik bulunabilir, her biri boyun %2\'sini geçemez. Bir taraflı eğrilik %4\'ü geçemez.'],
          ['Lif kıvrıklığı (her metrede)', '8 cm\'yi geçemez.', '10 cm\'yi geçemez.'], ['Koniklik (her metrede)', '1 cm\'den çok olamaz.', '1,5 cm\'den çok olamaz.'], ['İkiz özlülük', 'Bulunmaz.', 'Bulunabilir.'],
          ['Eksantrik büyüme', 'Baştaki çapın onda birinden çok olamaz.', 'Olabilir.'], ['Kurt yeniği ve benzeri delikler (her metrede)', 'Bulunmaz.', 'Derinliği direk çapının onda birini geçemez.']]) }],
      not: 'Dağınık sağlam budaklar ince çap grubunda 4, orta çap grubunda 5, kalın çap grubunda 6 cm\'ye kadar kusur sayılmaz. Çapı 1 cm\'ye kadar dağınık özürlü budaklar ve kabuk böceği yiyintileri kusur sayılmaz. Bir direkte, eğrilik ve lif kıvrıklığı bulunmamak koşulu ile I. sınıfta en çok 3, II. sınıfta en çok 5 kusur birlikte bulunabilir.' },
    { id: 'tel', ad: 'Tel Direği', birim: 'm³', foto: [], bilgi: [['Çap', 'Tepe çapı en az 11 cm'], ['Boy', 'En az 7,00 metre, 50 cm basamakla'], ['Boy toleransı', 'Eksi 7,5 – artı 15 cm'], ['Koniklik', 'En çok %1,5 (1,50 metredeki çap ile tepe çapının farkı ÷ boy)'], ['Sınıf', 'Kalite sınıfı yoktur, baş kesme payı bırakılmaz']],
      ek: [{ b: 'Boya göre en az tepe çapı', ...tbl(['Boy (metre)', 'Grup', 'Tepe çapı (cm)'], [['7,00', 'Normal', '11'], ['8,00', 'Normal', '12'], ['9,00', 'Normal', '13'], ['10,00 – 11,00', 'Uzun', '13'], ['12,00 – 13,00', 'Uzun', '14'], ['14,00 – 16,00', 'Uzun', '15'], ['17,00 – 22,00', 'Uzun', '16']]) },
        { b: 'Görünüş özellikleri', ...tbl(['Kusur', 'Sınır'], [
          ['Çürük ve kovuk', 'Bulunmamalıdır.'], ['Renklenme', 'Bulunabilir.'], ['Sağlam ve kaynamış budak', 'Dağılmış budakların çapı 7,5 cm\'den büyük olmamalı; her metrede toplam (kusurlu ve düşen budaklar dahil) 65 cm\'yi geçmemelidir.'], ['Kusurlu ve düşen budak (her metrede)', 'Bulunduğu yerdeki direk çapının beşte birini geçmemelidir.'],
          ['Halka çatlağı, kalın uçta', 'Dipten 1 metreden fazla uzanmayan halka çatlağı bulunabilir. Çevreye 5 cm\'den yakınsa 50 cm\'den fazla uzanmamalı, aralığı 3 milimetreyi geçmemelidir.'], ['Halka çatlağı, ince uçta', 'Çapı, bu uçtaki çapın yarısından büyük olmamalıdır.'],
          ['Çevre ve öz çatlağı', 'Bulunduğu yerdeki direk çapının yirmide birinden geniş, beşte birinden derin; direk boyunun onda birinden uzun olmamalıdır.'], ['Yıldırım ve don çatlağı', 'Bulunmamalıdır.'],
          ['Bir taraflı eğrilik', '1,50 metredeki çap ile ince ucu birleştiren doğruya en büyük açıklık, boyu 12 metreye kadar olanlarda 15, 12 metre ve üzerinde 20 cm\'yi geçmemelidir.'], ['İki taraflı eğrilik', '1,50 metredeki kesitin ortası ile tepe kesitinin ortasını birleştiren doğru tamamen direğin içinde kalmalıdır.'],
          ['Lif kıvrıklığı', '%15\'i geçmemelidir.'], ['Böcek deliği', 'Yüzeysel delikler dikkate alınmaz. Dağılmış küçük delikler bulunabilir, derinlikleri direk çapının yarısından çok olmamalıdır.'],
          ['Yaralar ve anormal kabuk', 'Derinliği direk çapının beşte birini, genişliği yirmide birini geçmeyen, uzunlukları toplamı en çok 70 cm olan dağılmış yaralar bulunabilir.'], ['Eksantrik büyüme', 'Uçlarda çapın %15\'ini geçmemelidir.'], ['İki özlülük', 'Bulunmamalıdır.'], ['Basınç odunu', 'Uç kesitlerde dıştan öze doğru 2,5 cm\'lik kısımda bulunmamalıdır.'], ['Çekme odunu', 'Uç kesitlerde dıştan öze doğru 25 cm\'lik kısımda bulunmamalıdır.']]) }],
      not: 'Çekme odunu için kaynakta 25 cm yazıyor; basınç odunundaki 2,5 gibi olması beklenir, yazım hatası olabilir. Kullanmadan önce TS 56 standardına bakın.' },
    { id: 'sanayi-kalin', ad: 'Kalın Sanayi Odunu', birim: 'm³', foto: ['sanayi-odunu'], bilgi: [['Çap', 'Kabuksuz orta çap 15 cm ve yukarı'], ['Boy', '1,00 – 1,40 metre, 10 cm basamakla'], ['Kabuk payı', 'İbreli kabuksuz ölçülür. Yapraklı kabuklu ölçülürse 2 cm düşülür.'], ['Sınıf', 'Sınıf ayrımı yoktur']], not: 'Görünüş özellikleri, o türün kerestelik tomruk standardındaki gibidir; yalnızca sınıf ayrımı yapılmaz.' },
    { id: 'kagitlik', ad: 'Kâğıtlık Odun', birim: 'm³', foto: [], bilgi: [['Nedir', 'Yapacak vasfında olup tomruk, direk ya da sanayi odunu olarak değerlendirilemeyen odundur'], ['Boy', '1,50 – 6,00 metre, 10 cm basamakla'], ['Boy toleransı', 'Artı eksi 5 cm, baş kesme payı bırakılmaz']] },
    { id: 'sanayi-ince', ad: 'İnce Sanayi Odunu', birim: 'ster', foto: [], bilgi: [['Çap', 'Kabuklu orta çap 5 – 15 cm'], ['Boy', '1,00 metre'], ['Sınıf', 'Sınıf ayrımı yoktur']] },
    { id: 'sanayi-yarma', ad: 'Yarma Sanayi Odunu', birim: 'ster', foto: ['yarma-olcum'], bilgi: [['Kalınlık', 'Yarılmış parçanın orta yerindeki kalınlık en az 10 cm'], ['Boy', '1,00 metre'], ['Sınıf', 'Sınıf ayrımı yoktur']] },
    { id: 'kagitlik-kabuklu', ad: 'Kabuklu Kâğıtlık Odun', birim: 'ster', foto: [], bilgi: [['Çap', 'Orta çap 10 – 35 cm'], ['Boy', '1,00 metre'], ['Boy toleransı', 'Artı eksi 5 cm']] },
    { id: 'talas', ad: 'Talaş Odunu', birim: 'ster', foto: [], bilgi: [['Çap', 'Kabuksuz orta çap 10 – 40 cm'], ['Boy', '1,00 ya da 2,00 metre'], ['Boy toleransı', 'Artı eksi 10 cm']],
      ek: [{ b: 'Görünüş özellikleri', ...tbl(['Kusur', 'Sınır'], [['Çürük ve kovuk', 'Bulunamaz.'], ['Dış ve iç kabuk', 'Bulunabilir.'], ['Budak', 'Boyun her 50 cm\'sinde düşen ve kaynamış nokta budaklar kusur sayılmaz. En çok 3 cm çapında 2 tane budak bulunabilir.'], ['Eğrilik', 'Bir taraflı eğrilik %2\'yi geçmez, iki taraflı eğrilik bulunamaz.'], ['Çatlak', 'Boyuna çatlak bulunabilir.'], ['Lif kıvrıklığı', '%10\'u geçemez.'], ['Olukluluk, ikiz öz, eksantrik büyüme', 'Bulunabilir.'], ['Yaralar', 'Yüzeysel yaralar bulunabilir.'], ['Ur ve çatal', 'Bulunamaz.']]) }] },
    { id: 'lif-yonga', ad: 'Lif-Yonga Odunu', birim: 'ster', foto: ['lif-yonga'], bilgi: [['Çap', 'Kabuksuz ince uç çapı 8 – 20 cm'], ['Boy', '1,00 metre (yuvarlak ya da yarma)'], ['Boy toleransı', 'Artı eksi 10 cm']],
      ek: [{ b: 'Görünüş özellikleri', ...tbl(['Kusur', 'Sınır'], [['Çürük ve kovuk', 'Bulunamaz; temizleme sonucu kalan yüzeysel çürük izleri bulunabilir.'], ['Dış ve iç kabuk, budak', 'Bulunabilir.'], ['Eğrilik', 'Bir taraflı ve iki taraflı eğrilik %10\'u geçemez.'], ['Çatlak, lif kıvrıklığı, olukluluk', 'Bulunabilir.'], ['İkiz öz, eksantrik büyüme, yaralar', 'Bulunabilir.'], ['Ur ve çatal', 'Bulunamaz.']]) }] },
    { id: 'sirik', ad: 'Sırık', birim: 'ster', foto: [], bilgi: [['Çap', 'Kabuklu orta çap 5 – 8 cm'], ['Boy', '2,00 – 10,00 metre, 50 cm basamakla'], ['Boy toleransı', 'Artı eksi 10 cm']] },
    { id: 'cubuk', ad: 'Çubuk', birim: 'ster', foto: [], bilgi: [['Çap', 'Kabuklu orta çap 1 – 4 cm'], ['Boy', '1,00 – 6,00 metre, 50 cm basamakla'], ['Boy toleransı', 'Artı eksi 20 cm']] },
    { id: 'yakacak', ad: 'Yakacak Odun', birim: 'ster', foto: [], bilgi: [['Nedir', 'Endüstriyel odun sınıfına girmeyen uç, dal ve üretim artıklarından elde edilen odundur'], ['Çap', 'Kabuklu orta çap 5 cm\'den çok']] }
  ];

  const KABUK = ['Ürün depoya kabuk payı düşülmüş olarak gelir. Uygulamaya bu çapı yazın; hesapta ayrıca kabuk payı düşülmez.', 'İbreli tomruk, tel direği ve kalın sanayi odunu kabuksuz ölçülür.', 'Yapraklı tomruk ve kalın sanayi odunu kabuklu ölçülür, 2 cm kabuk payı düşülür (310 sayılı Tebliğ eki şartname, madde 8).', 'Kabuk kalınlığı yörede tecrübeyle bulunmuşsa o değer kullanılır.', 'Kuruma payı düşülmez.'];

  /* ---------------------------------------------------------------- AĞAÇ TÜRLERİ */
  const AGACLAR = [
    { id: 'saricam', ad: 'Sarıçam', g: 'ibreli', dikili: 'Alt gövde gri-kahve çatlaklı; üst gövde ve dallar tilki sarısı, ince levhalar halinde soyulur. İğneleri ikili, kısa (4 – 7 cm) ve mavimsi yeşildir.', tomruk: 'Reçine kanalları belirgindir. Açık sarımsı diri odun ile kırmızımsı kahverengi öz odun kolay ayrılır. Güçlü reçine kokar. Üst gövde kabuğunun sarı oluşuyla diğer çamlardan ayrılır.' },
    { id: 'karacam', ad: 'Karaçam', g: 'ibreli', dikili: 'Gövdenin tepesine kadar kalın, derin çatlaklı ve koyu boz kabukludur. İğneleri ikili, uzun (8 – 15 cm), sert ve batıcıdır.', tomruk: 'İri reçine kanalları vardır. Diri odunu geniş, öz odunu koyu kırmızı-kahvedir. Kabuğu sarıçamdan daha kalındır.' },
    { id: 'kizilcam', ad: 'Kızılçam', g: 'ibreli', dikili: 'Kızılımsı gri, derin yarıklı kabukludur. İğneleri ikili, uzun (10 – 18 cm), ince ve açık yeşildir. Kozalakları uzun süre ağaçta kalır.', tomruk: 'Reçine kanalı boldur. Yaz odunu halkası kalın, öz odunu kızıl-kahvedir. Genellikle iri budaklıdır.' },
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
    { b: 'Orta çap nasıl ölçülür?', m: ['Boyun tam orta yerinden dikey ve yatay iki ölçü alınır; ortalaması bulunur.', 'Kabuklu ölçüldüyse önce kabuk payı düşülür (Standartlar bölümünde).', 'Küsurat, yarım cm\'den büyük olsa bile dikkate alınmaz.', 'Orta yerde budak, ur ya da yara varsa bu yere en yakın, iki yanındaki kusursuz yerlerden ölçülüp ortalaması alınır.', 'Ölçülen yer işaretlenir.'] },
    { b: 'Boy nasıl ölçülür?', m: ['İki baş arasındaki en kısa uzaklık ölçülür.', 'Baş kesme payı (3 – 5 cm) boy ölçüsüne ve hacme katılmaz. Bu payın dışında kalan uzunluğa anma boyu denir.', 'Bölme sırasında kesim, gövdeye dik yapılır; diklikten sapma baştaki çapın %10\'unu geçmez.', 'Çevreleme yalnızca bir başta yapılır; 5 cm\'yi ve kalın baş çapının %10\'unu geçmez.'] },
    { b: 'Hacim ve alan hesabı', m: ['<b>Hacim</b> = 0,785 × çap × çap × boy (çap ve boy metre, sonuç m³).', '<b>Baş alanı</b> = 0,785 × çap × çap.', 'Örnek: 40 cm çap, 3 metre boy → 0,377 m³ (377 desimetreküp).'] },
    { b: 'Kovuk nasıl düşülür?', m: ['Kovuk iki başta aynı çaptaysa o çap, farklıysa ortalaması alınır.', 'Kovuk yalnızca bir başta görünüyorsa görünen çapın yarısı alınır.', 'Tomruk hacminden kovuk hacmi çıkarılır; kalan hacme kübaj tablosunda denk gelen çap tomruğa yazılır.', 'Örnek: 40/3 tomrukta 14 cm kovuk → 377 − 46 = 331 desimetreküp → tomruğa 37/3 yazılır.'] },
    { b: 'Tomruğun başına ne yazılır?', foto: 'isaretleme', m: ['Kalın başa sırayla: Devlet orman damgası, memurun harf çekici, sınıfı, çapı, boyu, TS numarası ve barkod.', 'Sınıf boyası: I. sınıf mavi, II. sınıf kırmızı, III. sınıf siyah.', 'Ürünlere sıra numarası yazılmaz.'] }
  ];
  const TERIMLER = [
    ['Yuvarlak odun', 'Kesiti, boyunca yaklaşık daire olan odundur.'], ['Öz', 'Kesitin ortasında, ilk yıllık halkanın merkezindeki yumuşak kısımdır.'], ['Öz odun', 'Kesitte görünen, doğal olarak renkli kısımdır.'], ['Diri odun', 'Öz odunu çevreleyen açık renkli kısımdır.'],
    ['Kusur', 'Odunun, kullanılacağı yer için uygun olan kaliteden ayrılmasıdır.'], ['Anma boyu', 'Baş kesme payı dışında, kayda geçen boydur.'], ['Baş kesme payı (uç payı)', 'Taşıma ve depolamada başlarda oluşacak zarara karşı bırakılan fazlalıktır.'], ['Ardaklanma', 'Kayında önce renk değişimi ve boğulma, sonra şeritler halinde beyaz çürüklük oluşmasıdır.'], ['Mamul damga', 'Emval istif yerine taşınmadan önce vurulan damgadır. Yapacak vasfında olmayan, orta çapı 20 cm ve altındaki, sterle üretilen ve yonga yapılmak üzere fabrikaya giden emvalde aranmaz (16.12.2026 tarihli yönetmelik değişikliği).']
  ];
  const ARDAK = ['Kesim, ısının düşük olduğu kış aylarında yapılır.', 'Kesimden sonra hemen (1 – 2 gün içinde) iki başa, budak ve çatlak yerlerine ardak önleyici madde sürülür.', 'Sürütme ve taşımada kabuğu zedelenen yerlere de sürülür.', 'Ürün bozulmadan satılmaya çalışılır. Doğrudan güneş ardaklanmayı hızlandırır.'];

  /* ---------------------------------------------------------------- KESİM TEKNİĞİ VE İŞ GÜVENLİĞİ */
  const KESIM = {
    yapma: ['Kuvvetli rüzgârda, fırtınada ve yağmurda', 'Görüş mesafesi iki ağaç boyundan az olduğunda: sis, kar, tipi', 'Karanlıkta', '−10 °C\'den soğuk, şiddetli donda', 'Kar kalınlığı yüksek olduğunda'],
    /* TS 1214, madde 1.2.1 – 1.2.3 (310 sayılı Tebliğ, Ek-16) */
    durus: [
      ['Yana eğik', 'Oyuk derinliği çapın dörtte biri. Devirme kesişi 3 – 5 cm yüksekten başlar; kopma şeridi çap 20 – 30 cm ise 5, 31 – 40 ise 10, 41 – 50 ise 15, 51 ve üstü ise 20 cm kalınca durulur. Sonra kama ve kesişle tamamlanır.'],
      ['Devirme yönüne eğik', 'Oyuk derinliği çapın üçte biri. Devirme kesişi 7 – 10 cm yüksekten yapılır. Önce iki yandan kesilir, son kesiş hızlı yapılır.'],
      ['Ters yöne eğik', 'Oyuk derinliği çapın altıda biri. Devirme kesişi 6 – 8 cm yüksekten yapılır, kopma şeridi 5 – 8 cm bırakılır. Ağaç önce kamalarla dik duruma getirilir.']],
    once: ['Kesim TS 1214 standardına göre, mesleki yeterlilik belgesi olan kişilerce yapılır.', 'Şartname imzalanmadan ve saha teslimi yapılmadan işe başlanmaz.', 'Sahadan enerji ya da telefon hattı geçiyorsa ilgili kuruma haber verilir, önlem aldırılır. Bölme kenarındaki yolda trafik güvenliği sağlanır.', 'Kesim alanına giden yollara, kesim yerinden 50 – 100 metre uzağa, kenarı 50 cm, sarı üzerine siyah “KESİM ALANIDIR” yazılı üçgen levha konur. Levhalar tutanağa bağlanır, koordinatıyla fotoğraflanır.', 'Kesim alanına girilmemesi için çevre köylere ilanen duyuru yazısı yazılır.', 'Uyarı ve kontrol listeleri yükleniciye imzalatılır, iş başı eğitimi yapılır.', 'Budanması gereken azman ağaçlar kesimden önce budanır.'],
    sirada: ['Kaçış yönü önceden belirlenir, kaçış yolu ve çalışma alanı temizlenir.', 'Ağacın dibi iyice temizlenir; böylece kütük yüksek kalmaz.', 'Çalışanlar arasındaki güvenli mesafe korunur, kişisel koruyucu donanım kullanılır.', 'Çalışan ekipler arasında en az iki ağaç boyu uzaklık bırakılır. Eğimli arazide ekipler alt alta gelmez.', 'Ağaç devrilirken yüksek sesle “DİKKAT AĞAÇ GELİYOR” diye bağırılır.', 'Doruksayan (asılı kalan) ağaç kurtarılmadan başka ağaç kesilmez. Üzerine başka ağaç devrilmez, dayandığı ağaç kesilmez, dalını kesmek için tırmanılmaz.'],
    yon: ['Önce insan: kimseye tehlike oluşturmayacak yön seçilir.', 'Gençliğe, kesilen gövdeye, enerji ve telefon hattına, yola zarar vermemelidir.', 'Tepe yapısına, gövde eğimine, rüzgâra, sürütme yoluna ve araziye uygun olmalıdır.', 'Zorunluluk yoksa doğal devirme yönü seçilir. Başka yöne devrilecekse mutlaka kama kullanılır. Mümkün olmayan yön zorlanmaz.', 'Damgada devirme yönü belirlenmişse ona uyulur.'],
    adim: [
      ['Devirme oyuğu tabanı', 'Devirme yönünde, çapın dörtte biri kadar kesilir. Damga dip kütükte kalır.'],
      ['Devirme oyuğu yüksekliği', 'Taban derinliği kadar olur. Böylece oyuk açısı 45 derece çıkar.'],
      ['Yan kesişler', 'Bırakılacak kopma şeridinin iki yanında 3 cm\'lik diri odun kesişi yapılır.'],
      ['Devirme kesişi', 'Tam ters taraftan, oyuk tabanından 3 – 5 cm yüksekten ve tabana paralel yapılır.'],
      ['Kopma şeridi', 'Kesiş, devirme oyuğuna çapın onda biri kalınca durdurulur. Bu şerit kesilmez. TS 1214, dik ağaçta 3 – 5 cm der.'],
      ['Kama', 'Ağaç kamalar yardımıyla devrilir.']]
  };

  return { KUSURLAR, URUNLER, KABUK, AGACLAR, OLCME, TERIMLER, ARDAK, KESIM };
})();
