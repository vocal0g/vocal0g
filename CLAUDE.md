# Vocalog: bakım notları

Şan öğretmeni için öğrenci takip uygulaması. Kullanan kişi teknik değil ve iPhone kullanıyor: Türkçe, sade ve kısa yaz, adımları tek tek anlat. "Porte" yerine "portre" yazabilir.

## Yapı
- `index.html`: bütün uygulama (stil, sayfalar, kayıt kuyruğu, porte, grafikler). Derleme yok, doğrudan düzenlenir.
- `yerel.js`: kayıtları ve videoları cihazdaki IndexedDB'de (`vocalog`: `kayit`, `dosya`) tutar; paylaşım penceresi, iPhone kurulum sayfası ve "Yenile" bildirimi de burada.
- `sw.js`: internetsiz açılış. **Her değişiklikten sonra `python3 gelistirme/surum.py` çalıştır**, yoksa telefonlar eski sürümde kalır. Betik, Ayarlar'da görünen sürüm numarasını da artırır. Telefon yalnızca değişen dosyaları indirir ve parmak izlerini denetler.
- `piyano.mp3`: 24 gerçek piyano notası (MIDI 27'den başlayıp üçer yarım ses, her biri 5,4 sn'lik yuvada). Kaynak: Salamander Grand Piano V3, Alexander Holm, CC BY 3.0. Ayarlar'daki ad yazısı kalmalı. Notalar La=440 eşit düzene tek tek akort edildi (`gelistirme/piyano-yap.py`); `node gelistirme/test-akort.js` 61 tuşu ölçer.
- `main` dalı GitHub Pages ile https://vocal0g.github.io/vocal0g/ adresinde açılır.

## Sorun bildirilirse
Önce Ayarlar'ın en altındaki **Sürüm** numarasını ve **Piyano sesi** satırını sor; telefon eski sürümde olabilir. Oradaki **Güncellemeyi denetle** kayıtlara dokunmaz.

## Değişmemesi gerekenler
- Kayıtlar yalnızca kullananın cihazında. Bu depo herkese açık: öğrenci bilgisi, yedek dosyası ya da kişisel bilgi asla eklenmez.
- Eski kayıtlar her güncellemeden sonra açılmalı: `data/users/ben/lists/{students,lessons,media,payments,pages,ink,settings}` ve `exercises` yolları ile alan adları korunur.
- "Dinle" ses dosyası üretip `<audio>` ile çalar; Web Audio iPhone'da sessiz modda duyulmaz.
- Düğme gibi görünen her şey basınca bir iş yapmalı. Dokunma alanı 44px, yazı kutuları 16px.

## Tasarım kararları
Kadife bordo ana renk, zarif eğik yazı, fosforlu kalem gibi başlıklar, her bölüme ve haftaya ayrı renk. Altın sarısı ve krem birlikte kullanılmaz. Logodaki gırtlak hiçbir yerde kesilmez. Sağlık bölümü yalnızca evet/hayır soruları.

## Deneme
`apt-get install webkit2gtk-driver xvfb gstreamer1.0-plugins-good` (Safari ile aynı aile motor), sonra: `node gelistirme/test-puan-ses.js puan`, `node gelistirme/test-piyano.js a|b|c`, `node gelistirme/test-kayit.js kayit|video|yedek|kur` `node gelistirme/test-piyano-yedek.js ilk|hepsi`, `OLD=/eski/surum/ node gelistirme/test-guncelleme.js a|b` (son iki grup Playwright ister).
