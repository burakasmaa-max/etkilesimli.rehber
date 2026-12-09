# Etkileşimli Soru Yazım Rehberi

Söz varlığı ölçme soruları için etkileşimli yazım rehberi. Üst çubuktaki **Sıklık bandı ara** kutusuna bir birim tam olarak yazılıp Enter tuşuna basılınca birimin okul öncesi, ilkokul, ortaokul ve lisedeki sıklığı, sırası, bandı ve soru havuzu durumu görünür.

## Klasördeki dosyalar

| Dosya | Görevi |
|---|---|
| `index.html` | Rehberin kendisi |
| `siklik/` | Şifreli sıklık verisi (`meta.json` ve `b/00.json` ile `b/95.json` arasındaki 96 dosya). Yönetici panelinde üretilir. |
| `siklik-hesap.js` | Bant hesapları ve şifre işlemleri (rehber ve yönetici paneli birlikte kullanır) |
| `yonetim.html` | Yönetici paneli (şifreli, aşağıya bakınız) |
| `robots.txt` | Yapay zekâ tarayıcılarına giriş yasağı |
| `araclar/donut-toplayici.gs` | Düzeltme önerilerini Google E-Tablosuna yazan Apps Script kodu |

Ana Excel dosyası ve `yonetim-sifreleme-araci.html` depoya **konmaz**. İkisi de yalnızca yöneticinin bilgisayarında durur.

## Bu sürüme geçiş (bir kez yapılır)

1. **Eski depoyu siliniz.** Önceki sürümdeki açık veri dosyası (`siklik-veri.js`) GitHub'ın değişiklik geçmişinde durduğu için yalnızca dosyayı silmek yetmez. Depoda **Settings > General** sayfasının en altındaki **Delete this repository** ile depoyu siliniz.
2. **Aynı adla yeni bir depo açınız** ve bu paketteki dosyaları yükleyiniz. GitHub bir seferde en çok 100 dosya kabul ettiği için önce `siklik` klasörünü sürükleyip kaydediniz, ardından öteki dosyaları ve `araclar` klasörünü ikinci bir yüklemeyle ekleyiniz. **Settings > Pages** ayarını yeniden yapınız. Site adresi aynı kalır.
3. **Yönetici panelini şifreleyiniz.** `yonetim-sifreleme-araci.html` dosyasını kendi bilgisayarınızda açınız, şifreyi belirleyiniz ve üretilen `yonetim.html` dosyasını depoya yükleyiniz.
4. **Düzeltme önerileri** için Google Apps Script adresini `index.html` içindeki `DONUT_ADRESI` satırına yeniden yazınız (aşağıya bakınız).
5. **Yönetici panelini ilk kez açtığınızda** ana Excel dosyanızı **Excel'den yükle** ile içeri alınız. O bilgisayardaki ilk **Yayın dosyalarını üret** işlemi birkaç dakika sürer, ekranda kalan süre görünür. Sonraki üretimler birkaç saniye sürer.

## Yayımlama

### Netlify (en kolay yol)

1. https://app.netlify.com/drop adresini açınız ve Netlify hesabınızla giriş yapınız.
2. Bu klasörün tamamını sayfadaki alana sürükleyip bırakınız.
3. Netlify size bir adres verir. Adı **Site configuration** bölümünden değiştirebilirsiniz.

Güncelleme için sitenin **Deploys** sekmesine yeni klasörü yeniden sürükleyiniz.

### GitHub Pages

1. GitHub'da yeni bir depo açınız (örnek ad: `soru-yazim-rehberi`).
2. **Add file > Upload files** ile bu klasördeki dosyaları ve `araclar` klasörünü yükleyiniz.
3. **Settings > Pages** bölümünde kaynak olarak `main` dalını ve `/ (root)` klasörünü seçiniz.
4. Birkaç dakika sonra rehber `https://KULLANICI-ADI.github.io/soru-yazim-rehberi/` adresinde açılır.

GitHub deposunu Netlify'a da bağlayabilirsiniz. Bu durumda depoya yüklenen her değişiklik siteye kendiliğinden yansır.

## Sıklık verisini güncelleme

Sitenin adresinin sonuna `yonetim.html` ekleyerek yönetici panelini açınız ve şifreyi giriniz.

1. İlk kullanımda ana Excel dosyanızı **Excel'den yükle** ile içeri alınız. Veri yalnızca o bilgisayardaki tarayıcının yerel deposunda saklanır, hiçbir yere gönderilmez.
2. Birimi arayıp seçiniz. Yazılışını, türünü, alt türünü, kademe sıklıklarını, bant durumunu ya da soru havuzu bilgisini düzeltiniz. Yeni birim ekleyebilir ya da bir birimi silebilirsiniz. Sıra ve bantlar Excel'deki kuralla kendiliğinden yeniden hesaplanır.
3. Değişiklikler yayımlanana kadar taslak olarak saklanır. **Son değişikliği geri al** ile adım adım geri dönebilirsiniz.
4. İşiniz bitince **Yayın dosyalarını üret** düğmesine basınız. İlk üretim birkaç dakika sürer, sonrakiler çok daha kısadır. İnen `siklik.zip` dosyasını açınız. İçindeki `siklik` klasörünü GitHub'da **Add file > Upload files** sayfasına sürükleyip **Commit changes** düğmesine basınız.
5. **Excel olarak indir** ile güncel ana listeyi kendi bilgisayarınıza kaydediniz. Başka bir bilgisayarda çalışacaksanız bu Excel'i orada **Excel'den yükle** ile içeri alınız.

Excel okuma ve yazma için panel, SheetJS kitaplığını `cdn.sheetjs.com` adresinden yükler. Bu düğmeler için internet bağlantısı gerekir.

### Bant kuralları

Kurallar Excel dosyasındaki Açıklama sayfasına göredir ve `siklik-hesap.js` içindedir. Bantlar her kademe ve her birim türü için ayrı hesaplanır. Bir türde 1500 ya da daha çok birim varsa 500'lük bantlar, daha az birim varsa üç dilim kullanılır. Son bantta 250'den az birim kalırsa bu birimler bir önceki banda katılır. Bu kurallar Excel'deki 36.331 birimin sıra ve bantlarını birebir üretir.

Eşdizim, deyim, atasözü, ikileme, birleşik fiil, birleşik ad, özel ad gibi türlerde rehber ayrıca **Bütün listede** bandını gösterir. Bu bant, bütün türlerdeki birimler o kademede tek listede sıklığa göre sıralandığında birimin düştüğü banttır. Eşit sıklıktaki birimler aynı sırayı alır.

## Düzeltme önerileri

Sayfanın sağ altındaki **Düzeltme öner** düğmesi her bölümde, her kartta, sıklık bandı panelinde ve arama sonuçlarında görünür. Kart sayfalarındaki her örnek sorunun kendi düğmesi de vardır. Okuyucu sayfada bir metni seçip düğmeye basarsa seçtiği metin forma kendiliğinden gelir. Önerinin yeri (bölüm, ara başlık, kart, örnek ya da birim) ve sayfa bağlantısı da kendiliğinden kaydedilir.

Öneriler projenin Google E-Tablosuna satır satır yazılır. Kurulum bir kez yapılır:

1. Google Drive'da yeni bir E-Tablo açınız (örnek ad: "Soru Yazım Rehberi Dönütleri").
2. **Uzantılar > Apps Script** menüsüne giriniz. Düzenleyicideki kodu silip `araclar/donut-toplayici.gs` dosyasının içeriğini yapıştırınız ve kaydediniz.
3. Her yeni öneride e-posta almak istiyorsanız koddaki `BILDIRIM_EPOSTA` satırına e-posta adresini yazınız.
4. **Dağıt > Yeni dağıtım** seçiniz. Türü **Web uygulaması** yapınız. **Yürütme: Ben**, **Erişimi olanlar: Herkes** seçip **Dağıt** düğmesine basınız. Google izin isterse hesabınızı seçip izin veriniz ("Google bu uygulamayı doğrulamadı" uyarısında **Gelişmiş > ... projesine git** bağlantısını kullanınız).
5. Verilen **Web uygulaması** adresini kopyalayınız. Adres `https://script.google.com/macros/s/` ile başlar ve `/exec` ile biter.
6. GitHub'da `index.html` dosyasını açıp kalem simgesine basınız. `const DONUT_ADRESI = '';` satırını bulunuz (Ctrl+F) ve adresi tırnakların arasına yapıştırınız. **Commit changes** ile kaydediniz.
7. Siteyi açıp bir deneme önerisi gönderiniz. E-Tablonun **Dönütler** sayfasında yeni bir satır görünmelidir.

Tablodaki **Durum** sütunu "Yeni" olarak gelir. Ekip bunu "İnceleniyor", "Düzeltildi" ya da "Uygulanmadı" olarak değiştirebilir. **Ekip notu** sütunu ekibin kendi açıklamaları içindir.

Apps Script kodunu sonradan değiştirirseniz **Dağıt > Dağıtımları yönet** bölümünde mevcut dağıtımı düzenleyip **Sürüm: Yeni sürüm** seçiniz. Böylece adres değişmez.

## Güvenlik

### Yayındaki veriyi kim değiştirebilir?

Sitedeki hiçbir sayfa yayındaki veriyi kendisi değiştiremez. Rehberi, sıklık verisini ve yönetici panelini yalnızca GitHub deposuna dosya yükleyebilen hesaplar değiştirebilir. Bu yüzden asıl korunması gereken GitHub hesabıdır:

1. GitHub hesabında iki adımlı doğrulamayı açınız (**Settings > Password and authentication > Two-factor authentication**). Kod için telefon uygulaması ya da güvenlik anahtarı kullanınız.
2. Güçlü ve başka yerde kullanılmayan bir GitHub şifresi seçiniz.
3. Depoya yalnızca gereken kişileri ortak çalışan olarak ekleyiniz (**Settings > Collaborators**). Her birinin iki adımlı doğrulama kullandığından emin olunuz.
4. Kişisel erişim anahtarı (token) üretmeyiniz. Üretmek gerekirse yalnızca bu depoya ve kısa süreli olsun. Anahtarı hiçbir dosyaya ya da yapay zekâ aracına yapıştırmayınız.
5. Depodaki **Insights > Network** ya da **Commits** sayfasından zaman zaman değişiklikleri denetleyiniz. Her değişiklik kayıtlıdır ve geri alınabilir.

### Yönetici panelinin şifresi

`yonetim.html` AES-256-GCM ile şifrelenmiştir. Anahtar şifreden PBKDF2-SHA256 ile 600.000 yinelemeyle türetilir. Şifreyi bilmeyen kişi ya da program panelin kodunu göremez ve çalıştıramaz. Şifre sunucuya gönderilmez, çözme işlemi tarayıcıda yapılır.

Şifreyi koymak ya da değiştirmek için `yonetim-sifreleme-araci.html` dosyasını kendi bilgisayarınızda açınız, şifreyi yazınız ve üretilen `yonetim.html` dosyasını depoya yükleyiniz. Bu aracı GitHub'a yüklemeyiniz.

Şifreli dosya herkese açık olduğu için şifreyi tahmin etmeye çalışan biri denemelerini kendi bilgisayarında sınırsız yapabilir. Korumanın gücü bu yüzden şifrenin uzunluğuna bağlıdır. Araç 14 karakterden kısa ya da zayıf şifreleri kabul etmez. Dört beş sözcükten oluşan bir parola cümlesi kullanınız.

### Sıklık verisinin korunması

Sıklık veri tabanının tamamı sitede hiçbir dosyada açık durmaz. Her birimin kaydı ayrı ayrı AES-256-GCM ile şifrelenir. Kaydın hangi dosyada ve hangi kimlikle durduğu ve kaydın anahtarı, birimin yazılışından PBKDF2-SHA256 ile 50.000 adımda türetilir. Bu yüzden:

* Rehberde yalnızca tam olarak yazılan birim bulunur. Birkaç harf yazıp liste almak mümkün değildir.
* `siklik` klasöründeki dosyalar indirilse bile içlerinde birim adı, sıklık ya da bant görünmez. Bir kaydı açabilmek için o birimin yazılışını önceden bilmek gerekir.
* Ana liste (Excel) yalnızca yöneticinin bilgisayarında durur.

Bilmeniz gereken sınır: Herkesin her birimi arayabildiği bir sistemde, elinde uzun bir sözcük listesi olan ve bu listeyi tek tek deneyen biri, listesinde bulunan birimlerin kayıtlarını açabilir. Bu, arama kutusuna sözcükleri tek tek yazmanın hızlandırılmış biçimidir. Şifreleme bu işi yavaşlatır ve kolay toplu indirmeyi tamamen engeller, ama tümüyle önleyemez. Bunu daha da zorlaştırmanın yolu aramayı bir sunucu üzerinden, kişi başına sınırlı sayıda sorguyla yapmaktır.

### Eski açık veri dosyası

Önceki sürümde veri `siklik-veri.js` adlı açık bir dosyadaydı. Bu dosya depodan silinse de GitHub'ın değişiklik geçmişinde kalır ve oradan indirilebilir. Geçmişi temizlemenin en kolay yolu şudur:

1. Bütün güncel dosyaları bilgisayarınızda hazır tutunuz.
2. Depoda **Settings > General** sayfasının en altındaki **Delete this repository** ile depoyu siliniz.
3. Aynı adla yeni bir depo açıp yalnızca yeni dosyaları yükleyiniz ve **Settings > Pages** ayarını yeniden yapınız. Site adresi aynı kalır.

### Yapay zekâ tarayıcıları

`robots.txt` dosyası bilinen yapay zekâ tarayıcılarına siteye girmemelerini söyler. Bu yalnızca kurallara uyan tarayıcıları durdurur. Ayrıca GitHub Pages bu dosyayı yalnızca site alan adının kökündeyse okutur. Site `KULLANICI-ADI.github.io/soru-yazim-rehberi/` gibi bir alt yolda yayımlanıyorsa dosya etkisiz kalır. Özel bir alan adı bağlanırsa etkili olur.

Sitedeki rehber metni ve sıklık verisi herkese açıktır. Adresi bilen her kişi ya da program bunları okuyup indirebilir. Bunu önlemenin tek gerçek yolu siteye girişi sunucu tarafında kısıtlamaktır (örneğin Cloudflare Pages ile Cloudflare Access, e-posta kodlu giriş).
