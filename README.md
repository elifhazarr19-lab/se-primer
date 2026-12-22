# SE Primer v2

Sabah 08:00, hastanenin randevu sistemi çöktü, 300 hasta bekliyor. Nöbetçi mühendis olarak üç karar verirsin: mimari, test, KVKK. v2'de küçük bir model oyuncunun tereddüdünü izler. Takılacağını düşünürse somut bir kontrol sorusu gösterir ve süre baskısını kaldırır.

YZM301 Yazılım Gerçekleme ve Test, Ödev 7. Geçen haftaki sürüm (v1): [AI Studio uygulaması](https://se-primer-1-282987152472.europe-west2.run.app/).

| | |
|---|---|
| **Oyna** | https://elifhazarr19-lab.github.io/se-primer/web/ |
| **Veri toplama modu** | https://elifhazarr19-lab.github.io/se-primer/web/?veri=1 |
| **Model** | https://huggingface.co/elifhazarr06/se-primer-takilma (sabit commit: [RELEASE.md](RELEASE.md)) |
| **Sunucu (bonus)** | https://se-primer-tahmin.onrender.com/docs (FastAPI, Render ücretsiz katman; uyuyorsa ilk açılış bir dakikayı bulabilir) |
| **Demo** | [test/demo_v2.mp4](test/demo_v2.mp4) |
| **Belgeler** | [spec.md](spec.md) §8 · [veri sözlüğü](data/SOZLUK.md) · [model kartı](model/README.md) · [sınav tasarımı](SINAV_TASARIMI.md) |

## Kurulum

```bash
git clone https://github.com/elifhazarr19-lab/se-primer && cd se-primer
pip install -r requirements.txt
npm install
```

## Çalıştırma

| Komut | Ne yapar |
|---|---|
| `python train.py` | Ölçer, eşiği geçerse `model/` yazar, geçmezse hata koduyla durur |
| `python tests/parite.py --kontrol` | Python kahini referans olasılıkları yeniden hesaplar |
| `python tests/parite_sunucu.py https://se-primer-tahmin.onrender.com` | Sunucu tüketicisi ile Python kahinini karşılaştırır |
| `npm test` | Cypress: parite, model davranışı ve v1 regresyonu (yayındaki siteye karşı) |
| `python -m http.server 8123` | Yerel sürüm: `http://localhost:8123/web/`. Test için `BASE_URL` değişkenine bu adresi verin |

Cypress için Node 22 kullanın. Windows'ta proje yolunda `İ` gibi bir harf varsa Cypress takılıyor; klasörü `C:\se-primer` gibi bir yola kopyalayın.

## Nasıl çalışıyor

```
data/oturumlar.csv → train.py ─(eval kapısı)→ model.onnx + config.json → Hugging Face @commit
                                                    │                          │
                                        tests/parite.py (kahin)        web/model.js (tarayıcı)
                                                    └──── |Δ| < 1e-4 (Cypress) ────┘
```

Model yedi girdiyi karar ekranı açılırken görür: seviye, sahne, önceki ekranda geçen süre, önceki yanlış, tutor açma, geri alma ve girişte fikir değiştirme sayısı. O ekranda olacakları görmez.

## Test sonuçları

22 Aralık 2026, yayındaki siteye karşı, model sabitlenen Hugging Face commit'inden:

| Dosya | Ne kanıtlıyor | Sonuç |
|---|---|---|
| [parite.cy.js](cypress/e2e/parite.cy.js) | 5 referans girdide tarayıcı ve Python aynı; eksik girdide sayı uydurulmuyor | 6/6 |
| [model.cy.js](cypress/e2e/model.cy.js) | Aynı sahnede iki oyuncu iki farklı karar alıyor; model yüklenemezse oyun sürüyor; veri modu doğru satır yazıyor | 4/4 |
| [primer.cy.js](cypress/e2e/primer.cy.js) | Geçen haftanın 9 testi, dosya değişmeden: 8 karar yolu ve süre dolması | 9/9 |
| [parite_sunucu.py](tests/parite_sunucu.py) | Render'daki sunucu ve Python 5 referans girdide aynı (en büyük fark 4,8e-09); 4 bozuk istek 422 ile reddediliyor | 9/9 |

## Sentetik veri

Üretici: [scripts/uret_sentetik.py](scripts/uret_sentetik.py), tohum **13**, 600 oturum. Her oyuncuya gizli bir acemilik değeri `a ~ Beta(0,6; 0,6)` verilir (veriye yazılmaz). Her karar ekranında:

- P(B seçer) = 0,05 + 0,55a · P(tutoru açar) = 0,02 + 0,40a · P(geri alır) = 0,02 + 0,20a
- Karar süresi ~ N(12 + 22a + 8·tutor + 5·geri alma; 6) saniye
- Etiket, bu üç olaydan en az biri olduysa 1

**Neden 600?** İlk deneme 60 oturumdu: ROC-AUC 0,65, kapı sürümü durdurdu (`python scripts/uret_sentetik.py --oturum 60`, ardından `python train.py` ile tekrarlanabilir). Eşiği ya da kuralı değiştirmeden örneklem büyüklüğünü ölçtük. 60 oturumda skor altı farklı tohumda 0,65–0,76 arasında geziyor, 600'de hepsi 0,71–0,76. Acemilik değerini bilen kusursuz bir tahminci bile en çok 0,78 alıyor, çünkü kuralın kendisi gürültülü.

## Bilinen sınırlar

- **Gerçek oturum toplanamadı (0/15).** Toplama modu ve ekleme betiği hazır. Eldeki bütün sayılar sentetik veriden ([model kartı](model/README.md)). Sentetik sonuç, gerçek oyuncularda da çalışacağının kanıtı değildir.
- Bu sürümdeki tutor hazır sorularla çalışır. Serbest yazılan soruya cevap veren Gemini tutoru v1'de.
- Oyun tahmini tarayıcıda yapar, sunucuya veri göndermez. Sunucu ikinci bir tüketici olarak parite için var; neden böyle olduğu [RELEASE.md §5](RELEASE.md#5-nerede-çalışmalı-ödünleşim) içinde.
- Mobil uygulama yapılmadı.

## Yapay zekâ araçları

- **Claude Code:** v2'nin kodunu (`train.py`, `scripts/`, `tests/`, `web/`, `sunucu/`, Cypress testleri) ve belgelerin metnini yazdı. Hedefi, tek repo kararını ve tarayıcıda çıkarımı ben onayladım.
- **Google AI Studio (Gemini):** v1 uygulaması ve Sokratik tutor. v2'nin senaryosu ve ekran akışı oradan geliyor.
- **Düzeltilen çıktı 1:** Claude'un ilk eğitim kurulumunda veri sızıntısı vardı (ROC-AUC 0,83). Gruplu çapraz doğrulama ve yeni hedefle yeniden yapıldı.
- **Düzeltilen çıktı 2:** İlk Cypress sürümü 8 yoldan yalnız 3'ünü deniyordu ve süre testi her durumda geçiyordu. İkisi de yeniden yazıldı.
- Bu iki düzeltmeyi de Claude yaptı.

## Kaynaklar

Makaleler, ders kitabı ve araç belgeleri [RELEASE.md §6](RELEASE.md#6-kaynaklar) içinde.
