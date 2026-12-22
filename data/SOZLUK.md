# Veri sözlüğü: `data/oturumlar.csv`

Her satır bir karar ekranıdır. Bir oturum üç satırdır.

| Sütun | Tanım | Birim / değer | Model girdisi |
|---|---|---|---|
| `oturum` | Rastgele oturum kimliği. Kişiyle eşleştirilemez. Sentetikler `s` ile başlar. | metin | hayır (yalnız gruplama) |
| `sahne_no` | Karar sırası | 1, 2, 3 | evet |
| `seviye` | Girişte seçilen seviye | 0 Yeni başladım, 1 Deneyimliyim | evet |
| `onceki_sure_sn` | Bir önceki ekranda geçen süre. Sahne 1: kriz alarmı ekranı. Sahne 2–3: önceki kararın süresi. | saniye | evet |
| `onceki_yanlis_sayisi` | Önceki kararlarda B seçme (süre dolması dahil) | adet, 0–2 | evet |
| `ipucu_sayisi` | Önceki kararlardan kaçında tutor açıldı | adet, 0–2 | evet |
| `geri_al_sayisi` | Önceki kararlarda "Geri Al" sayısı | adet | evet |
| `giris_degisim` | Giriş sorularında seçilmiş seçeneği değiştirme sayısı | adet | evet |
| `karar_suresi_sn` | Ekran açıldıktan kesinleşen seçime kadar geçen süre | saniye | hayır (karar bitmeden bilinmez) |
| `secim` | Kesinleşen seçim | A, B | hayır (etiketin parçası) |
| `ipucu_gerekti` | **Etiket.** O ekranda tutor açıldıysa, geri alındıysa, B seçildiyse ya da süre dolduysa 1 | 0, 1 | hedef |
| `kaynak` | Satırın kökeni | `gercek`, `sentetik` | hayır (gerçek satırın eğitim ağırlığı 10) |

## Gerçek veri nasıl toplanır

1. Oyuncu `web/?veri=1` bağlantısını açar, onay metnini okur ve oynar. Bu modda model oyuna müdahale etmez.
2. Satırlar yalnız oyuncunun tarayıcısında durur. Oyuncu CSV'yi indirip kendisi gönderir.
3. `python scripts/veri_ekle.py dosya.csv` eksik ve yinelenen oturumları ayıklayarak ekler.

Ad, e-posta, cihaz kimliği, IP ve konum toplanmaz. Sentetik verinin kuralı ve tohumu [README](../README.md#sentetik-veri) içindedir.
