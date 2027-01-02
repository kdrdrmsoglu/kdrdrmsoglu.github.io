# Kadir DURMUŞOĞLU · Uygulamalar

Orman Muhafaza Memuru Kadir DURMUŞOĞLU'nun web uygulamalarının ortak giriş sayfası.

Adres: https://kdrdrmsoglu.github.io

## Uygulamalar
- **STOK TAKİP**: ETB sevkiyat ve satış deposu stok takibi
- **SUÇ TUTANAĞI**: Orman suç zaptı ve adli süreç
- **KADRO PUSULASI**: Norm kadro ile mevcut personeli karşılaştırma
- **İSTİF BÖLÜCÜ** (İstif Bölme): İstif Excel'indeki ebatları araçlara bölme, araç bazında rapor
- **DEPO HARİTASI**: Uydu haritasında istifler, ebatlar ve yol tarifi; İSTİF BÖLÜCÜ ile şifresiz geçiş (bu depodaki `depo-haritasi` klasörü; sunucusu Apps Script)
- **ODUN KUSURLARI VE STANDARDİZASYON**: Tomruk sınıfı, kusur ölçümü, kübaj ve ürün standartları (bu depodaki `odun-kusurlari` klasörü; Apps Script kullanmaz, internet yokken de çalışır)
- **KÜBAJ CETVELİ**: Uzunluk ve çaptan tomruk hacmi, listeler, Excel ve fotoğraftan ölçme (bu depodaki `kubaj-cetveli` klasörü; Apps Script kullanmaz, internet yokken de çalışır)

Bir uygulama seçilince Kullanıcı, Misafir ve Yönetici girişi seçenekleri çıkar. Seçilen giriş, uygulamada doğrudan açılır (`?giris=user|guest|admin`).

## Yeni uygulama eklemek
`index.html` dosyasında `const APPS = [` listesine bir satır ekleyin:

```js
{ id: 'kisa-ad', ad: 'GÖRÜNEN AD', aciklama: 'Kısa açıklama', ikon: 'lucide-ikon-adı', url: 'https://script.google.com/macros/s/.../exec' },
```

İkon adları için: https://lucide.dev/icons
