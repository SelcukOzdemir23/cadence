# Cadence

Her gün bir alışkanlığını işaretle. Araya bir boşluk girerse önceki serini gör ve bugünden devam et.

Cadence, Android için Türkçe ve çevrimdışı çalışan bir alışkanlık takip uygulaması. Hesap açmadan kullanabilirsin.

**[Cadence 1.0.0 APK indir](https://github.com/SelcukOzdemir23/cadence/releases/download/v1.0.0/Cadence-1.0.0.apk)** · [Sürüm notları ve SHA-256](https://github.com/SelcukOzdemir23/cadence/releases/tag/v1.0.0)

Android 7.0 ve üstü · ARM64 ve x86_64 · [MIT lisansı](LICENSE)

**Önizlemeden geçiyorsan** önce eski uygulamada JSON yedeği al. Yeni Cadence ayrı kurulur. [Aktarım adımlarını](CHANGELOG.md) tamamlayıp kayıtlarını doğrulayana kadar önizlemeyi silme.

| Bugün | Hafta | Geçmiş |
|:---:|:---:|:---:|
| ![Bugün ekranında üç zincir ve okunan 20 sayfa](docs/screens/today.png) | ![Koyu temada son yedi günün özeti](docs/screens/darkweek.png) | ![Aralık takviminde kopuştan sonra başlayan yeni seri](docs/screens/december.png) |

Görüntüler Android 14 emülatöründe örnek kayıtlarla alındı.

## İlk zincirin

1. **İlk zincirini oluştur** ile bir ad gir. Örneğin “Kitap oku”. İstersen günlük hedefini 50 sayfa olarak belirle.
2. **Bugün** ekranındaki kalem simgesine dokun. 20 sayfa okuduysan miktarı ve istersen bir notu kaydet.
3. O gün için yeterli olduğuna karar verdiğinde **Tamamla**’ya dokun. **Geri al** işareti kaldırır, miktarı ve notu korur.

Bir hedefi değiştirdiğinde yeni hedef yarın başlar. İstatistiklerde tamamlanma oranına yalnızca işaretlenen günler katkı sağlar. Miktar toplamlarına işaretlemediğin günler de dahildir. Sayfa ve dakika gibi farklı birimler ayrı toplanır.

## Günlük kullanım

- **Bugün** bölümünde kategorileri filtrele ve kalanları gör. Favoriler kendi aralarındaki sıralarını koruyarak üstte görünür.
- **Hafta** bölümünde bugün dahil son yedi günü karşılaştır. Zincir ayrıntısındaki **İstatistikler** ile yıllar arasında gez ve aylık toplamları aç.
- **Geçmiş** bölümünde bir günü düzeltmeden önce serilerin nasıl değişeceğini incele. Kaçırılan günler kendiliğinden doldurulmaz.
- **Zincir seçenekleri** ile bir simge, renk, kategori veya hatırlatma saati belirle. Android bildirimleri geciktirebilir.
- Android ana ekranına Cadence widget’ı ekle ve bir zincir seç. Bugünü doğrudan widget’tan tamamlayabilir, başlığa dokunarak ayrıntıyı açabilirsin.

## Verilerin ve yedeklerin

Kayıtlar cihazdaki SQLite veritabanında tutulur. Önizleme APK’sında internet izni yoktur. Uygulamayı kaldırmadan veya telefon değiştirmeden önce **Ayarlar → Yedekleme → Yedeği kaydet** yolunu kullan.

**JSON yedeği şifresizdir ve notlarını içerir.** Android dosya seçicisinde güvenilir bir konum seç. Bir bulut sağlayıcısı seçersen dosyayı o sağlayıcı aktarabilir.

İlk açılışta **Yedekten geri yükle** veya Ayarlar’daki **Yedek seç** ile dosyayı aç. Tarihi ve kayıt sayılarını kontrol et. Onayladığında mevcut verilerin yerini yedek alır. Önce güncel verilerini ayrı bir dosyaya kaydet. Widget seçimlerini ve hatırlatmaları yeniden ayarla.

Uygulama [v1, v2 ve v3 yedeklerini](specs/002-product-manifesto/contracts/backup.md) okuyabilir. Kategori, favori veya titreşim tercihi varsa dışa aktarma v3 kullanır. Aksi halde v2 kullanır.

## Yerel Android önizlemesi

React Native ve TypeScript ekranları, Kotlin veri katmanını ve Jetpack Glance widget’ını kullanır. Android 7.0 (API 24) ve üstünü hedefler.

Node.js 22.11 veya üstü, npm, JDK 17, Android SDK 36, Build Tools 36.0.0 ve NDK 27.1.12297006 gerekir. JAVA_HOME ve ANDROID_HOME değişkenlerini ayarla. İlk kurulumda bağımlılıkları indirmek için ağ bağlantısı gerekir.

```sh
git clone https://github.com/SelcukOzdemir23/cadence.git
cd cadence
npm ci
npm run typecheck
cd android
./gradlew -PreactNativeArchitectures=arm64-v8a :app:assemblePreview
```

Derlenen dosya `android/app/build/outputs/apk/preview/app-preview.apk`. Bu görev şu an **debug sertifikalı** `dev.cadence.preview` paketini üretir. Farklı imzalı bir kurulumun üzerine yüklenemez. Mevcut uygulamayı kaldırmadan önce yedek al.

x86_64 emülatörde test için [doğrulama adımlarına](docs/validation.md) bak.

## Proje belgeleri

[Tasarım kararları](DESIGN.md) · [Spec Kit görevleri](specs/002-product-manifesto/tasks.md) · [Bağımlılık lisansları](docs/licenses.md) · [Yayın hazırlığı](docs/RELEASING.md)
