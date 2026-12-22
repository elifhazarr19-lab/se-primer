"""SE Primer v2: eğitim ve eval kapısı. Tek komut: python train.py

Eşikler ve ölçüm yöntemi spec.md §8.5'ten gelir. Eşik altındaysa betik hata koduyla durur ve
model/ klasörüne dokunmaz (AK-6).
"""

import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
import pandas as pd
import skl2onnx
import sklearn
from skl2onnx import to_onnx
from skl2onnx.common.data_types import FloatTensorType
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import balanced_accuracy_score, roc_auc_score
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

for akis in (sys.stdout, sys.stderr):  # Windows konsolu (cp1254) için
    if hasattr(akis, "reconfigure"):
        akis.reconfigure(encoding="utf-8")

SEED = 13
AUC_ESIK = 0.70
DENGE_ESIK = 0.50
KARAR_ESIGI = 0.50
PARITE_ESIK = 1e-4
MIN_SINIF = 10
GERCEK_HEDEF = 15
GERCEK_AGIRLIK = 10  # gerçek satırlar eğitimde 10 kat ağırlıklı; ölçümde ağırlık yok

KOK = Path(__file__).resolve().parent
VERI = KOK / "data" / "oturumlar.csv"
MODEL_DIR = KOK / "model"
HEDEF = "ipucu_gerekti"
OZELLIKLER = {  # sıra = modelin girdi sırası (sözleşme)
    "seviye": "0 Yeni başladım, 1 Deneyimliyim",
    "sahne_no": "karar sırası: 1, 2, 3",
    "onceki_sure_sn": "bir önceki ekranda geçen süre (sn)",
    "onceki_yanlis_sayisi": "önceki kararlarda B seçme sayısı",
    "ipucu_sayisi": "önceki kararlarda tutoru açma sayısı",
    "geri_al_sayisi": "önceki kararlarda Geri Al sayısı",
    "giris_degisim": "giriş sorularında seçim değiştirme sayısı",
}


def boru_hatti():
    return Pipeline([("olcek", StandardScaler()), ("lr", LogisticRegression(random_state=SEED))])


def egit(X, y, agirlik):
    return boru_hatti().fit(X, y, lr__sample_weight=agirlik)


def olc(X, y, oturum, agirlik):
    """Oturuma göre gruplu 5 kat. Kat AUC'leri ve her satırın kat dışı olasılığını döndürür."""
    kat = StratifiedGroupKFold(n_splits=5, shuffle=True, random_state=SEED)
    aucler, p = [], np.zeros(len(y))
    for egitim, test in kat.split(X, y, oturum):
        p[test] = egit(X.iloc[egitim], y.iloc[egitim], agirlik[egitim]).predict_proba(X.iloc[test])[:, 1]
        aucler.append(float(roc_auc_score(y.iloc[test], p[test])))
    return aucler, p


def onnx_aktar(model, X):
    onx = to_onnx(model, initial_types=[("input", FloatTensorType([None, X.shape[1]]))],
                  options={id(model): {"zipmap": False}}, target_opset=17)
    icerik = onx.SerializeToString()
    p = ort.InferenceSession(icerik).run(["probabilities"], {"input": X.to_numpy(np.float32)})[0]
    return icerik, float(np.abs(p - model.predict_proba(X)).max())


def main():
    veri = pd.read_csv(VERI)
    X, y = veri[list(OZELLIKLER)].astype(float), veri[HEDEF].astype(int)
    if y.value_counts().reindex([0, 1], fill_value=0).min() < MIN_SINIF:
        sys.exit(f"✗ Her sınıftan en az {MIN_SINIF} satır gerekli. Eğitim durdu.")

    gercek = (veri["kaynak"] == "gercek").to_numpy()
    agirlik = np.where(gercek, GERCEK_AGIRLIK, 1)
    aucler, p = olc(X, y, veri["oturum"], agirlik)
    auc, denge = float(np.mean(aucler)), float(balanced_accuracy_score(y, p >= KARAR_ESIGI))
    print(f"ROC-AUC {auc:.4f} (eşik {AUC_ESIK:.2f}) · dengeli doğruluk {denge:.4f} (eşik > {DENGE_ESIK:.2f})")

    metrikler = {
        "roc_auc": round(auc, 4),
        "roc_auc_katlar": [round(a, 4) for a in aucler],
        "dengeli_dogruluk": round(denge, 4),
        "roc_auc_yalniz_gercek": None,
        "dengeli_dogruluk_yalniz_gercek": None,
    }
    if gercek.any() and y[gercek].nunique() == 2:
        metrikler["roc_auc_yalniz_gercek"] = round(float(roc_auc_score(y[gercek], p[gercek])), 4)
        metrikler["dengeli_dogruluk_yalniz_gercek"] = round(
            float(balanced_accuracy_score(y[gercek], p[gercek] >= KARAR_ESIGI)), 4)
        print(f"  yalnız gerçek satırlar: ROC-AUC {metrikler['roc_auc_yalniz_gercek']}")

    if auc < AUC_ESIK or denge <= DENGE_ESIK:
        sys.exit("✗ Eval kapısı geçilemedi. model/ değişmedi, sürüm yayınlanamaz.")

    model = egit(X, y, agirlik)
    icerik, fark = onnx_aktar(model, X)
    if fark >= PARITE_ESIK:
        sys.exit(f"✗ ONNX çıktısı sklearn'den sapıyor ({fark:.1e}). model/ değişmedi.")

    config = {
        "title": "SE Primer: yardım ihtiyacı tahmini",
        "version": "2.0",
        "target": HEDEF,
        "input": {"name": "input", "type": "float32", "shape": [None, len(OZELLIKLER)]},
        "output": {"name": "probabilities", "type": "float32", "shape": [None, 2]},
        "features": [{"name": ad, "description": tanim, "type": "number", "example": float(X[ad].median())}
                     for ad, tanim in OZELLIKLER.items()],
        "classes": [int(c) for c in model.classes_],
        "class_labels": {"0": "yardım gerekmiyor", "1": "yardım gerekiyor"},
        "threshold": KARAR_ESIGI,
        "metrics": metrikler,
        "gate": {"roc_auc_min": AUC_ESIK, "dengeli_dogruluk_min": DENGE_ESIK,
                 "olcum": "StratifiedGroupKFold(5), grup=oturum"},
        "data": {
            "satir": len(veri), "pozitif": int(y.sum()),
            "gercek_oturum": int(veri.loc[gercek, "oturum"].nunique()), "gercek_oturum_hedefi": GERCEK_HEDEF,
            "gercek_agirlik": GERCEK_AGIRLIK,
            "sentetik_oturum": int(veri.loc[~gercek, "oturum"].nunique()),
            "sha256": hashlib.sha256(VERI.read_bytes().replace(b"\r\n", b"\n")).hexdigest(),
        },
        "coefficients": {ad: round(float(k), 4) for ad, k in zip(OZELLIKLER, model["lr"].coef_[0])},
        "onnx_sha256": hashlib.sha256(icerik).hexdigest(),
        "seed": SEED,
        "versions": {"python": f"{sys.version_info.major}.{sys.version_info.minor}",
                     "scikit-learn": sklearn.__version__, "skl2onnx": skl2onnx.__version__,
                     "onnxruntime": ort.__version__},
    }
    MODEL_DIR.mkdir(exist_ok=True)
    (MODEL_DIR / "model.onnx").write_bytes(icerik)
    (MODEL_DIR / "config.json").write_text(
        json.dumps(config, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    (MODEL_DIR / "README.md").write_text(model_karti(config), encoding="utf-8", newline="\n")
    print(f"✓ Eval kapısı geçildi. ONNX ↔ sklearn farkı {fark:.1e}. model/ yazıldı.")
    print(f"  gerçek oturum: {config['data']['gercek_oturum']} / {GERCEK_HEDEF}")


def model_karti(c):
    d, m = c["data"], c["metrics"]
    ozellikler = "\n".join(
        f"| {i} | `{o['name']}` | {o['description']} | {c['coefficients'][o['name']]:+.2f} |"
        for i, o in enumerate(c["features"], 1))
    if m["roc_auc_yalniz_gercek"] is None:
        gercek = "Henüz gerçek oturum yok. Bu sayılar yalnız eğitim hattının çalıştığını gösterir."
    else:
        gercek = (f"Yalnız gerçek satırlarda ROC-AUC **{m['roc_auc_yalniz_gercek']}**, dengeli doğruluk "
                  f"**{m['dengeli_dogruluk_yalniz_gercek']}**. Modelin gerçek başarısı için bu satıra bakın.")
    return f"""---
license: mit
language: tr
library_name: onnx
pipeline_tag: tabular-classification
tags: [tabular-classification, scikit-learn, onnx, education]
---

# {c['title']} (v{c['version']})

## Amaç

SE Primer oyununda bir karar ekranı açıldığında, oyuncunun o ekranda yardıma ihtiyaç duyup
duymayacağını tahmin eder. p ≥ {c['threshold']:.2f} ise oyun somut bir kontrol sorusu gösterir ve süre
sayacını kaldırır. Model: `StandardScaler → LogisticRegression`.

## Girdi (`input`, float32, bu sırayla)

| # | Özellik | Tanım | Katsayı (ölçeklenmiş) |
|---|---|---|---|
{ozellikler}

Çıktı: `probabilities[n, 2]`. İkinci sütun yardım gerekme olasılığıdır.

## Veri

{d['gercek_oturum']} gerçek ve {d['sentetik_oturum']} sentetik oturum, toplam {d['satir']} karar satırı
({d['pozitif']} pozitif). Etiket bir vekil ölçüdür: oyuncu o ekranda tutoru açtıysa, geri aldıysa, B
seçtiyse ya da süresi dolduysa 1. Gerçek satırlar eğitimde {d['gercek_agirlik']} kat ağırlıklıdır.
Kişisel veri yoktur.

## Metrikler (oturuma göre gruplu 5 kat, tohum {c['seed']})

| Metrik | Değer | Eşik (eğitimden önce yazıldı) |
|---|---|---|
| ROC-AUC, tüm veri | {m['roc_auc']} | ≥ {c['gate']['roc_auc_min']:.2f} |
| Dengeli doğruluk, tüm veri | {m['dengeli_dogruluk']} | > {c['gate']['dengeli_dogruluk_min']:.2f} |

{gercek}

## Sınırlar

- Sentetik satırların etiketi bizim yazdığımız kuraldan gelir. Tüm veri üzerindeki sonuç kısmen o
  kuralı geri öğrenmeyi ölçer.
- Aynı kişinin birden çok oturumu varsa oturumlar bağımsız değildir ve tekrar oynayan cevapları
  hatırlar. Kişi kimliği tutulmadığı için bu ölçülemez.
- B seçmek her zaman yardım ihtiyacı demek değildir.

## Kullanılmaması gereken durumlar

Öğrenci notlandırma, işe alım, yetkinlik ölçümü ya da bu oyun dışındaki herhangi bir karar.
"""


if __name__ == "__main__":
    main()
