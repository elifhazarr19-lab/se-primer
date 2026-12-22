---
license: mit
language: tr
library_name: onnx
pipeline_tag: tabular-classification
tags: [tabular-classification, scikit-learn, onnx, education]
---

# SE Primer: yardım ihtiyacı tahmini (v2.0)

## Amaç

SE Primer oyununda bir karar ekranı açıldığında, oyuncunun o ekranda yardıma ihtiyaç duyup
duymayacağını tahmin eder. p ≥ 0.50 ise oyun somut bir kontrol sorusu gösterir ve süre
sayacını kaldırır. Model: `StandardScaler → LogisticRegression`.

## Girdi (`input`, float32, bu sırayla)

| # | Özellik | Tanım | Katsayı (ölçeklenmiş) |
|---|---|---|---|
| 1 | `seviye` | 0 Yeni başladım, 1 Deneyimliyim | -0.12 |
| 2 | `sahne_no` | karar sırası: 1, 2, 3 | -0.30 |
| 3 | `onceki_sure_sn` | bir önceki ekranda geçen süre (sn) | +0.65 |
| 4 | `onceki_yanlis_sayisi` | önceki kararlarda B seçme sayısı | +0.22 |
| 5 | `ipucu_sayisi` | önceki kararlarda tutoru açma sayısı | -0.06 |
| 6 | `geri_al_sayisi` | önceki kararlarda Geri Al sayısı | +0.03 |
| 7 | `giris_degisim` | giriş sorularında seçim değiştirme sayısı | +0.21 |

Çıktı: `probabilities[n, 2]`. İkinci sütun yardım gerekme olasılığıdır.

## Veri

0 gerçek ve 600 sentetik oturum, toplam 1800 karar satırı
(881 pozitif). Etiket bir vekil ölçüdür: oyuncu o ekranda tutoru açtıysa, geri aldıysa, B
seçtiyse ya da süresi dolduysa 1. Gerçek satırlar eğitimde 10 kat ağırlıklıdır.
Kişisel veri yoktur.

## Metrikler (oturuma göre gruplu 5 kat, tohum 13)

| Metrik | Değer | Eşik (eğitimden önce yazıldı) |
|---|---|---|
| ROC-AUC, tüm veri | 0.7085 | ≥ 0.70 |
| Dengeli doğruluk, tüm veri | 0.6572 | > 0.50 |

Henüz gerçek oturum yok. Bu sayılar yalnız eğitim hattının çalıştığını gösterir.

## Sınırlar

- Sentetik satırların etiketi bizim yazdığımız kuraldan gelir. Tüm veri üzerindeki sonuç kısmen o
  kuralı geri öğrenmeyi ölçer.
- Aynı kişinin birden çok oturumu varsa oturumlar bağımsız değildir ve tekrar oynayan cevapları
  hatırlar. Kişi kimliği tutulmadığı için bu ölçülemez.
- B seçmek her zaman yardım ihtiyacı demek değildir.

## Kullanılmaması gereken durumlar

Öğrenci notlandırma, işe alım, yetkinlik ölçümü ya da bu oyun dışındaki herhangi bir karar.
