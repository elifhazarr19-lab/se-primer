# Sürüm notu: model v2.0

| | |
|---|---|
| Model reposu | https://huggingface.co/elifhazarr06/se-primer-takilma |
| Sabitlenen commit | `d09f872956d25de70fb3d8ed0157369fcebd0c67` |
| Tüketicinin kullandığı adres | `https://huggingface.co/elifhazarr06/se-primer-takilma/resolve/d09f872956d25de70fb3d8ed0157369fcebd0c67/model.onnx` |
| Eval kapısı | ROC-AUC 0,7085 (eşik 0,70), dengeli doğruluk 0,6572 (eşik 0,50) |
| Eğitim verisi | 600 sentetik oturum, **0 gerçek oturum** |

## 1. Ne değişti

- **v1:** Uyum yalnız girişte seçilen seviyeye bağlıydı. "Deneyimliyim" diyen, ne kadar zorlanırsa zorlansın 60 saniyeyle yarışıyordu.
- **v2.0:** Her karar ekranı açılırken model, oyuncunun o ana kadarki davranışına bakıyor. p ≥ 0,50 ise somut kontrol sorusu geliyor ve sayaç kalkıyor.

**Yayından önce iptal edilen deneme:** İlk tasarımda ROC-AUC 0,83 çıkmıştı. Bir oturumun satırları hem eğitimde hem testteydi ve model etiketi belli olan kararı tahmin ediyordu. Hedef, girdiler, üretici ve ölçüm yeniden kuruldu; 60 oturumla 0,65 ölçüldü ve `train.py` sürümü durdurdu. Eşik düşürülmedi, örneklem büyütüldü.

## 2. Neden commit'e sabit

`main` dalı hareket eder: yeni model yüklendiği anda, test edilmemiş sürüm bütün oyunculara gider. Commit adresi değişmez, bu yüzden parite testinin ölçtüğü dosya ile oyuncunun indirdiği dosya aynıdır.

## 3. Geri alma (rollback)

| Belirti | Adım |
|---|---|
| Yeni model sürümü kötü | [web/model.js](web/model.js) içindeki `COMMIT` değerini önceki commit'e çevir, push et. Pages birkaç dakikada yayınlar. |
| Önceki model sürümü yok (v2.0 ilk sürüm) | [web/model.js](web/model.js) içinde `secim === 'kapali'` koşulunu `true` yap ve push et. Model hiç yüklenmez, oyun v1 kurallarına döner. Aynı davranış şimdi `?model=kapali` ile denenebilir. |
| Render sunucusu da geri dönmeli | Sunucu aynı `COMMIT` satırını okur ama push'u kendiliğinden almaz. Push'tan sonra Render panelinde *Manual Deploy → Deploy latest commit* seçilir. Kök adres (`/`) çalışan model ve kod commit'ini gösterir. |
| Hugging Face'e ulaşılamıyor | Adım gerekmez. Oyun model olmadan v1 kurallarıyla sürer (`cypress/e2e/model.cy.js` bunu test ediyor). |

Hugging Face'teki eski commit'ler silinmez; geri dönüş adresi onlardır.

## 4. Güvenle devreye alma

Oyunun canlı trafiği ve kullanım ölçümü yok. Aşağıdaki planın yalnız ilk adımı kodda var.

| Adım | Bu oyunda nasıl | Geçme koşulu | Durum |
|---|---|---|---|
| **Gölge** | Veri Toplama Modu'nda (`?veri=1`) model çalışır ama ekrana ve sayaca dokunmaz. Gelen etiketlerle p çevrimdışı karşılaştırılır. | Gerçek satırlarda ROC-AUC ≥ 0,70 | Mod hazır, gerçek veri toplanmadı |
| **Kanarya %5** | Oturum kimliğinin ilk iki hanesi `0d`'den küçükse (13/256) yeni commit kullanılır | Süre dolma oranı eski sürümden kötü değil | Plan |
| **%25 → %50 → %100** | Aynı kural `40`, `80`, `ff` sınırlarıyla genişler | Her adımda aynı ölçüt; bozulursa §3 | Plan |

## 5. Nerede çalışmalı? Ödünleşim

| Soru | Tarayıcı (`onnxruntime-web`) **seçildi** | Cihaz içi mobil (Expo, gömülü ONNX) | Kendi sunucumuz (Rails / FastAPI) |
|---|---|---|---|
| Ağ zorunlu mu, gecikme? | İlk açılışta indirme var (model 573 bayt, asıl yük ONNX Runtime). Sonrası yerel. | Ağ gerekmez | Her tahminde ağ turu; ücretsiz katmanda uyanma süresi |
| Veri cihazdan çıkar mı? | Hayır | Hayır | Evet, davranış verisi sunucuya gider; KVKK yükümlülüğü doğar |
| Model gizli kalır mı? | Hayır, dosya herkese açık | Hayır, paketten çıkarılabilir | Dosya gizli kalır, ama yeterli istekle davranışı taklit edilebilir (7 girdili lojistik regresyonda birkaç istek yeter) |
| **Feragat** | Modelin gizliliği | Güncelleme hızı (mağaza/APK) | Gizlilik ve çevrimdışı çalışma |

**Denendi:** Aynı model Render'da FastAPI ile de çalışıyor ([sunucu/main.py](sunucu/main.py)). Beş referans girdide Python ile farkı 5e-09'un altında. Sürümü oyunla aynı `COMMIT` satırından okur. Sommerville'in servis yaklaşımının (Bl. 18) bedeli burada görünüyor: sonuç aynı, ama her tahmin ağ turu istiyor ve davranış verisi cihazdan çıkıyor.

**Karar:** Oyun tarayıcıda tahmin eder. Davranış verisinin cihazdan çıkmaması, modeli saklamaktan daha değerli. Modelde saklanacak bir şey yok: kişisel veri içermiyor ve katsayıları model kartında zaten açık.

## 6. Kaynaklar

- Mitchell vd. (2019), *Model Cards for Model Reporting*: model kartındaki amaç, sınır ve "kullanılmaması gereken durumlar" bölümleri.
- Breck vd. (2017), *The ML Test Score*: eğitimin tekrarlanabilirliği ve geri almanın sınanması.
- Amershi vd. (2019), *Software Engineering for Machine Learning*: veri ve modelin kodla birlikte sürümlenmesi.
- Shankar vd. (2022), *Operationalizing Machine Learning*: hız, doğrulama, sürümleme gerilimi.
- Sommerville, *Software Engineering*, 10. baskı: Bl. 8 (V&V), Bl. 18 (servis odaklı mimari), Bl. 25 (konfigürasyon yönetimi).
- Hugging Face Hub (`resolve/<revision>`), ONNX Runtime Web, `skl2onnx` ve Cypress belgeleri.
