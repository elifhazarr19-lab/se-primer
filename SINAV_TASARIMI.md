# Sizinle uyumlanan vize sorusu

**Nasıl tasarlardım?** Primer herkese aynı hikâyeyi anlatır ama kişinin takıldığı yerde derinleşir. Sınav da öyle olabilir: senaryo ortak, sayılar öğrencinin kendi ödevinden. Herkes kâğıdının başına kendi eşiğini, metriğini ve toleransını yazar, cevapları bu sayılarla verir. Böylece tanım ezberlemek ya da yandakine bakmak işe yaramaz. Puanın çoğu "ne" değil "neden" ve "ne görseydin fikrini değiştirirdin" sorularına gider.

## Soru (40 dakika, kapalı kitap)

> Kâğıdının başına yaz: modelinin metriği ____, kabul eşiği ____, parite toleransı ____.

Bir ekip, oyuncunun yardıma ihtiyaç duyacağını tahmin eden bir model eğitiyor. İlk ölçümde ROC-AUC **0,83**. Kod incelemesinde biri şunu fark ediyor: her oyuncunun üç satırı var ve satırlar eğitim ile teste karışık dağılmış. Düzeltip yeniden ölçüyorlar: **0,65**. Eşikleri 0,70.

1. **(25p)** Model kötüleşti mi? Hangi sayıya inanırsın, neden? Aynı hata senin verinde olsaydı nerede ortaya çıkardı?
2. **(25p)** Ekipten üç öneri geliyor: (a) eşiği 0,65'e çekelim, (b) daha çok veri toplayalım, (c) 0,83'ü raporlayalım. Her birini tek cümleyle değerlendir. Hangisi *geçerleme*, hangisi *doğrulama* sorununu gizler?
3. **(25p)** Model yayında. 300 girdinin 299'unda Python ile tarayıcı arasındaki fark 1e-7, birinde 3e-3. Test kahinin hangisi ve ona neden güveniyorsun? Senin toleransınla sonuç ne olur? Toleransı 1e-2 yapmak neyi çözer, neyi gizler?
4. **(25p)** Yeni sürüm parite testini geçiyor ama geçen haftanın 21. testi kırılıyor. Yayınlar mısın? Shadow, canary ve geri almayı doğru sırayla kullanarak bir plan yaz.

## Beklenen kavramlar ve çeldiriciler

| Soru | Öz | Çeldirici |
|---|---|---|
| 1 | Sızıntı. Model aynı, ölçüm dürüstleşti. | "Skor düştü, model bozuldu." |
| 2 | Eşik sonuçtan sonra değişmez. (b) meşru ama geçeceği garanti değil. | "Eşik zaten keyfî, düşürülebilir." |
| 3 | Diferansiyel test iki sistemin *aynı* olduğunu söyler, *doğru* olduğunu değil. Tek aykırı girdi en değerli bulgudur. | "Ortalama fark küçük, geçti." |
| 4 | Parite regresyonun yerine geçmez. Önce düzelt, sonra gölge → kanarya → aşamalı. | "Asıl test pariteydi." |

Senaryodaki 0,83 ve 0,65 bu ödevde gerçekten ölçtüğümüz iki sayı (bizde sızıntıyla birlikte veri üreticisi de değişmişti, soruda sadeleştirdim). Üçüncü soruda tam puan yalnız "kahin de yanılabilir" diyene verilir: iki taraf aynı `model.onnx`'i kullandığı için dosyanın kendisi yanlışsa parite testi bunu görmez.
