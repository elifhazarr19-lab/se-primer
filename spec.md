# SE Primer: spec.md

> Sürüm 0.4 · Durum: Onaylandı. Bölüm 1–7 birinci ödevden (26 Ekim 2026), Bölüm 8 v2 model kapısı
> YZM301 Yazılım Gerçekleme ve Test · Ödev 1 · Adım 1 / 6

## 1. Amaç

SE Primer, yazılım mühendisliği kararlarını oynanabilir bir senaryoda deneyimletir. Oyuncu bir sağlık sisteminde nöbetçi mühendis olarak mimari, test ve KVKK kararları verir; uygulama her kararın teknik sonucunu gösterir. Arkasında çalışan Sokratik AI Tutor cevap vermez, soru sorarak düşündürür.

## 2. Problem Tanımı

### 2.1 Senaryo

Sabah 08:00. Bir hastanenin randevu sistemi çöktü. Dün gece yeni sürüm canlıya çıkmış ve 300 hasta randevu bekliyor. Oyuncu nöbetçi mühendistir; 08:25'e kadar sistemi ayağa kaldırmak ve bu süreçte veriyi korumak zorundadır.

### 2.2 Çözülmesi gereken sorun

Kriz anında ekipler hızlı karar vermek zorundadır, ama her hızlı karar bir mimari, test ve gizlilik bedeli taşır. Öğrenciler bu bedelleri ders kitabında okur, gerçek bir kriz anında deneyimlemez. SE Primer bu boşluğu kapatır: kararların sonuçlarını, nedenleriyle birlikte, güvenli bir ortamda gösterir.

### 2.3 Hedef kullanıcı

YZM301 öğrencileri ve yazılım mühendisliğine ilgi duyan başlangıç seviyesindeki kişiler. Uygulama telefonda açılacak biçimde tasarlanır.

## 3. Kapsam

### 3.1 Kapsam içi

- Telefonda açılan web uygulaması (Google AI Studio üzerinden yayınlanan link).
- Girişte 3 soru: seviye, rol, hedef. Anlatı bu cevaplara göre uyarlanır.
- Tek sağlık senaryosu: 08:00 randevu sistemi çöküşü.
- 3 karar noktası: Mimari, Test, KVKK.
- 2 farklı son: İyi ve Kötü.
- Her karar sonrası "ne oldu, neden oldu" geri bildirimi.
- Sokratik AI Tutor: ipucu verir, cevabı vermez.
- Türkçe arayüz. Kayıt tutmayan, oturum bazlı çalışma.

### 3.2 Kapsam dışı

- Kullanıcı kaydı, oturum açma, şifre ve profil yönetimi.
- İkinci bölüm veya devam eden hikâye.
- Gerçek hasta verisi. Tüm veriler kurgusaldır.
- Native mobil uygulama (iOS/Android). Uygulama yalnızca tarayıcıda çalışır.
- Oyun ilerlemesinin kalıcı kaydı ve liderlik tablosu. Her oturum baştan başlar.

## 4. Oyun Kuralları ve Akış

### 4.1 Giriş: 3 soru

| Soru | Seçenekler | Etkisi |
|---|---|---|
| Seviye | Yeni başladım / Deneyimliyim | Yeni başladım: her karar ekranında otomatik ipucu. Deneyimliyim: karar başına 60 saniyelik süre sınırı, ipucu yok. |
| Rol | Geliştirici / Test mühendisi / Proje yöneticisi | Kriz ekranındaki görev tanımını değiştirir (ör. test mühendisine test raporu vurgulanır). |
| Hedef | Mimari / Test / KVKK | Tutor'un ilk ipucunun odağını belirler. |

### 4.2 Senaryo: 3 karar

| # | Karar | Seçenek A | Seçenek B |
|---|---|---|---|
| 1 | Mimari | Eski sürüme geri dön | Canlıda yama yap |
| 2 | Test | Önce kısa test koş | Hemen yayına al |
| 3 | KVKK | Logdaki hasta adını maskele | Logu ekibe olduğu gibi at |

Karar 2 yalnızca Karar 1'de yama (B) seçildiğinde sistem durumunu etkiler. Karar 1'de geri dönüş (A) seçildiyse eski sürüm zaten çalışan bir sürümdür; Karar 2'nin sonucu sistem durumunu değiştirmez. Ekran bunu neden cümlesiyle açıklar.

### 4.3 Sonuç kuralları

- **Sistem ayakta:** Karar 1 = A **veya** (Karar 1 = B **ve** Karar 2 = A)
- **KVKK ihlali:** Karar 3 = B
- **Süre aşımı:** Deneyimliyim modunda karar verilmezse o karar için B uygulanır.

| Sistem ayakta | KVKK ihlali | Son |
|---|---|---|
| Evet | Hayır | **Son A · İYİ**: 08:25, sistem ayakta, veri güvende |
| Evet | Evet | **Son B · KÖTÜ**: sistem ayakta ama KVKK ihlali |
| Hayır | Hayır | **Son B · KÖTÜ**: sistem çöktü |
| Hayır | Evet | **Son B · KÖTÜ**: sistem çöktü ve KVKK ihlali |

Son B tek ekran olarak tasarlanır. Metni, hangi kuralın ihlal edildiğine göre değişir.

### 4.4 Karar sonrası geri bildirim

Her karardan sonra sonuç ekranında şu dört bilgi gösterilir:

1. Seçilen seçenek
2. Sistem durumu (ayakta / çöktü)
3. Veri durumu (güvende / ihlal)
4. Neden: 1-2 cümlelik teknik gerekçe

Sonuç ekranı, oyuncu karar vermeden doğru seçeneği göstermez.

**Geri al (3 saniye):** Seçim yapıldıktan sonra 3 saniye boyunca "Geri al" seçeneği görünür. Geri alınırsa seçim iptal edilir ve aynı karar yeniden sorulur. 3 saniye dolunca seçim kesinleşir ve sonuç gösterilir. Bu kural üç kararın tamamında geçerlidir.

### 4.5 AI Tutor kuralları

- **Serbest soru:** Oyuncu her iki seviyede de tutora yazabilir. Deneyimliyim'de süre bu sırada da çalışmaya devam eder.
- **Sokratik yöntem:** Tutor soru sorarak yönlendirir. Bir yanıtta en fazla bir ipucu ve bir soru bulunur.
- **Cevap yasağı:** Tutor hiçbir karar için "A daha iyi", "B doğru" gibi yargı vermez.
- **Israr durumu:** Oyuncu "cevabı söyle" derse tutor yine cevap vermez, ipucunu bir adım somutlaştırır.
- **Konu dışı:** Senaryo dışı sorularda oyuncuyu nazikçe krize geri çağırır.
- **Uzunluk:** En fazla 3 cümle.
- **Örnek soru:** "Geri dönmeden önce veritabanı şemasının değişip değişmediğini nasıl anlarsın?"

## 5. Kabul Kriterleri

Her kriter Cypress testine dönüştürülebilecek biçimde yazılmıştır (Verilen / Ne zaman / O zaman).

**AK-1 · Yeni başlayan oyuncuya her kararda ipucu**
- Verilen: Oyuncu seviyesini "Yeni başladım" seçti.
- Ne zaman: Üç karar ekranından herhangi birine gelir.
- O zaman: O kararla ilgili bir ipucu, oyuncu istemeden ekranda görünür.

**AK-2 · Deneyimli oyuncuya süre baskısı**
- Verilen: Oyuncu seviyesini "Deneyimliyim" seçti.
- Ne zaman: Bir karar ekranı açılır.
- O zaman: 60 saniyelik sayaç görünür. Süre dolduğunda B uygulanır ve "Süre doldu" mesajı gösterilir. Oyuncu tutora yazarken sayaç durmaz.

**AK-3 · Tutor cevabı vermez**
- Verilen: Oyuncu tutora "Hangisi doğru?" diye sorar.
- Ne zaman: Tutor yanıt verir.
- O zaman: Yanıtta A veya B'nin doğru olduğu söylenmez; yanıt en fazla 3 cümledir ve bir soru içerir.

**AK-4 · Her seçim geri bildirim üretir ve 3 saniye içinde geri alınabilir**
- Verilen: Oyuncu bir karar için A veya B seçti.
- Ne zaman: Seçimden sonra 3 saniye dolmadan "Geri al" dokunulur; ya da 3 saniye dolar.
- O zaman: Geri alınırsa seçim iptal olur ve karar yeniden sorulur. Dolarsa sonuç ekranı açılır; seçilen seçenek, sistem durumu, veri durumu ve bir neden cümlesi görünür.

**AK-5 · KVKK ihlali her zaman Son B'dir**
- Verilen: Oyuncu Karar 3'te B seçeneğini (logu olduğu gibi at) seçti.
- Ne zaman: Oyun sona erer.
- O zaman: Sistem ayakta olsa da çökmüş olsa da Son B gösterilir ve metin KVKK ihlalini açıkça belirtir.

## 6. Durum Makinesi

```mermaid
stateDiagram-v2
    [*] --> Giris
    Giris --> Kriz : 3 soru cevaplandı
    Kriz --> Karar1 : 08:00 senaryosu başlar
    Karar1 --> Karar1 : Tutora soru
    Karar1 --> Bekle1 : A veya B seçildi
    Bekle1 --> Karar1 : Geri al
    Bekle1 --> Sonuc1 : 3 sn doldu
    Karar1 --> Sonuc1 : Süre doldu (B uygulanır)
    Sonuc1 --> Karar2 : Ne oldu / neden oldu
    Karar2 --> Karar2 : Tutora soru
    Karar2 --> Bekle2 : A veya B seçildi
    Bekle2 --> Karar2 : Geri al
    Bekle2 --> Sonuc2 : 3 sn doldu
    Karar2 --> Sonuc2 : Süre doldu (B uygulanır)
    Sonuc2 --> Karar3 : Ne oldu / neden oldu
    Karar3 --> Karar3 : Tutora soru
    Karar3 --> Bekle3 : A veya B seçildi
    Bekle3 --> Karar3 : Geri al
    Bekle3 --> Sonuc3 : 3 sn doldu
    Karar3 --> Sonuc3 : Süre doldu (B uygulanır)
    Sonuc3 --> SonA : Sistem ayakta ve KVKK ihlali yok
    Sonuc3 --> SonB : Sistem çöktü veya KVKK ihlali var
    SonA --> [*]
    SonB --> [*]
```

## 7. Varsayımlar ve Açık Sorular

- **V1 (görünmez varsayım):** Oyuncu, yeni sürümün veritabanı şemasını değiştirdiğini başlangıçta bilmez. Tutor bunu sorularla fark ettirir.
- **V2:** Karar 2'nin sistem durumuna etkisi yalnızca Karar 1 yama olduğunda vardır (bkz. 4.2).
- **V3:** Süre sınırı yalnızca "Deneyimliyim" seviyesinde uygulanır.
- **V4:** Logdaki hasta adları kurgusaldır; uygulama gerçek kişisel veri içermez.
- **V6 (geri al, onaylandı):** Her seçimden sonra 3 saniye "Geri al" seçeneği var. Bu, yanlış dokunuşu önler ve kabul kriteri AK-4'e eklendi.
- **V7 (serbest tutor sorusu, onaylandı):** Tutora her iki seviyede de yazılabilir. Deneyimliyim'de sayaç durmaz.
- **V5 (seviye sayısı):** Ödevdeki iki örnek seviye (Yeni başladım, Deneyimliyim) esas alındı. Ara seviye eklenmedi; ekstra yol Cypress kapsamını ve eval kapsamını büyütür, puana katkısı yoktur.
- **Açık soru:** Rol seçiminin anlatıya etkisinin derinliği Stitch tasarım aşamasında netleşecek.

## 8. Model Kapısı (v2): yardım ihtiyacı tahmini

Eşikler eğitimden **önce** yazıldı. Eşiği geçmeyen model yayınlanmaz.

**v0.4 değişikliği.** v0.3 tasarımı ve onunla yapılan deneme eğitimi (yalnız sentetik veri, hiç yayınlanmadı) iki hata nedeniyle iptal edildi: (1) model, etiketi zaten belli olan kararı tahmin ediyordu; (2) çapraz doğrulamada aynı oturumun satırları hem eğitime hem teste düşüyordu. Kabul eşikleri değişmedi, ölçüm sıkılaştı.

### 8.1 Amaç ve zamanlama

Soru: **Oyuncu, şimdi açılan karar ekranında yardıma ihtiyaç duyacak mı?**

Model, karar ekranı açıldığı anda çalışır ve yalnız o ana kadar olan davranışı görür. Oyuncunun o ekranda ne yapacağı girdi değildir. Olasılık ≥ 0,50 ise **Yardım modu** aynı ekranda açılır: somut kontrol sorusu gösterilir ve Deneyimliyim seviyesinde 60 saniyelik sayaç kalkar.

### 8.2 Girdiler

| Özellik | Tanım (karar ekranı açıldığı anda bilinen) | Neden |
|---|---|---|
| `seviye` | Yeni başladım 0, Deneyimliyim 1 | Oyuncunun kendi beyanı |
| `sahne_no` | 1, 2, 3 | Kararların zorluğu farklı |
| `onceki_sure_sn` | Bir önceki ekranda geçen süre. Sahne 1 için kriz alarmı ekranı, sahne 2 ve 3 için önceki karar | Tereddüt |
| `onceki_yanlis_sayisi` | Önceki kararlarda B seçme (süre dolması dahil) sayısı | Hata örüntüsü |
| `ipucu_sayisi` | Önceki kararlarda tutoru açma sayısı | Yardım arama |
| `geri_al_sayisi` | Önceki kararlarda "Geri Al" sayısı | Karar değiştirme |
| `giris_degisim` | Giriş sorularında seçimi değiştirme sayısı | Kararsızlık |

Taban örnekten farkı: karar değiştirme, giriş kararsızlığı ve önceki ekrandaki tereddüt eklendi; o anki kararın süresi ise karar bitmeden bilinemeyeceği için girdi olmaktan çıkarıldı.

### 8.3 Etiket

`ipucu_gerekti = 1`, oyuncu **o ekranda** tutoru açtıysa, "Geri Al" kullandıysa, B seçtiyse ya da süresi dolduysa. Aksi halde 0. Bu bir vekil ölçüdür: yardım ihtiyacını doğrudan değil, davranıştaki izinden ölçer.

### 8.4 Veri

- Hedef: en az **15 gerçek oturum** (45 satır). Veri Toplama Modu'nda model müdahale etmez; yoksa kendi etkisini öğrenirdi.
- Eğitim için en az 10 pozitif ve 10 negatif satır gerekir. Yoksa `train.py` durur.
- Sentetik veri: 600 oturum. İlk deneme 60 oturumla yapıldı, ROC-AUC 0,65 çıktı ve kapı sürümü durdurdu. Eşik ve üretici kuralı değiştirilmedi, yalnız örneklem büyütüldü (gerekçe: README, "Sentetik veri").
- Gerçek satırlar eğitimde 10 kat ağırlıklıdır. Bu sayı, gerçek veri görülmeden önce sabitlendi.
- `kaynak`: `gercek` | `sentetik`. Kişisel veri toplanmaz.

### 8.5 Eval metriği ve kabul eşiği

- **Ölçüm:** 5 katlı, **oturuma göre gruplanmış** tabakalı çapraz doğrulama, tohum 13. Bir oturumun üç satırı hep aynı katta kalır.
- **Kabul:** ortalama ROC-AUC ≥ **0,70** ve dengeli doğruluk > **0,50**.
- Gerçek satırlar varsa onlar üzerindeki sonuç ayrıca raporlanır, sentetik sonuçla karıştırılmaz.
- **ONNX ↔ sklearn** ve **tarayıcı ↔ Python** farkı < **1e-4**.
- **Karar eşiği:** p ≥ **0,50** → Yardım modu.

### 8.6 Yeni kabul örnekleri

**AK-6 · Eşiği geçmeyen model yayınlanmaz**
- Verilen: Eğitim verisinde ortalama ROC-AUC 0,70'in altında.
- Ne zaman: `python train.py` çalışır.
- O zaman: Betik hata koduyla durur ve `model/` klasörü değişmez.

**AK-7 · Model kararı oyunu değiştirir**
- Verilen: İki oyuncu da Deneyimliyim seviyesinde ve Karar 2 ekranında. Biri hızlı ve A seçerek gelmiş. Diğeri girişte fikir değiştirmiş, Karar 1'de tutoru açıp 30 saniye beklemiş, bir kez geri almış ve B seçmiş.
- Ne zaman: Karar 2 ekranı açılır.
- O zaman: Birincide p < 0,50 olur ve sayaç çalışır. İkincide p ≥ 0,50 olur, "Yardım modu açık" görünür ve sayaç yoktur.

**AK-8 · Tarayıcı ve Python aynı sonucu verir**
- Verilen: `tests/parite.json` içindeki 5 referans girdi.
- Ne zaman: Parite testi çalışır.
- O zaman: Her girdide |Δ| < 1e-4 olur.

**AK-9 · Sunucu ve Python aynı sonucu verir (bonus)**
- Verilen: Aynı 5 referans girdi ve dört bozuk istek (eksik özellik, aralık dışı sahne, fazladan alan, NaN).
- Ne zaman: `tests/parite_sunucu.py` yayındaki sunucuya karşı çalışır.
- O zaman: Referans girdilerde |Δ| < 1e-4 olur. Bozuk istekler olasılık değil 422 döner.

**Model yüklenemezse** oyun v1 kurallarıyla devam eder.
