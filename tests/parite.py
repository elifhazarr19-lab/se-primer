"""Test kahini (oracle): model.onnx'i Python'da çalıştırır.

python tests/parite.py            → tests/parite.json dosyasını üretir (5 referans girdi)
python tests/parite.py --kontrol  → dosyadaki olasılıkları yeniden hesaplayıp karşılaştırır
"""

import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort

for akis in (sys.stdout, sys.stderr):
    if hasattr(akis, "reconfigure"):
        akis.reconfigure(encoding="utf-8")

KOK = Path(__file__).resolve().parent.parent
CIKTI = KOK / "tests" / "parite.json"
TOLERANS = 1e-4
# Sıra: seviye, sahne_no, onceki_sure_sn, onceki_yanlis, ipucu, geri_al, giris_degisim
REFERANS = [
    ("hızlı ve kararlı, sahne 2", [1, 2, 8.0, 0, 0, 0, 0]),
    ("tereddütlü ve hatalı, sahne 2", [1, 2, 41.5, 1, 1, 1, 1]),
    ("yeni başlayan, ilk karar", [0, 1, 12.3, 0, 0, 0, 0]),
    ("iki hatalı karar, sahne 3", [0, 3, 27.4, 2, 1, 0, 2]),
    ("uzun bekleme ve geri alma, sahne 3", [0, 3, 60.0, 0, 0, 1, 0]),
]


def main():
    config = json.loads((KOK / "model" / "config.json").read_text(encoding="utf-8"))
    icerik = (KOK / "model" / "model.onnx").read_bytes()
    oturum = ort.InferenceSession(icerik)
    adlar = [o["name"] for o in config["features"]]

    def olasilik(girdi):
        x = np.array([[girdi[ad] for ad in adlar]], dtype=np.float32)
        return float(oturum.run(["probabilities"], {"input": x})[0][0][1])

    if "--kontrol" in sys.argv:
        referans = json.loads(CIKTI.read_text(encoding="utf-8"))
        fark = max(abs(olasilik(g["girdi"]) - g["p"]) for g in referans["girdiler"])
        print(f"en büyük fark {fark:.1e} (tolerans {TOLERANS:.0e})")
        sys.exit(0 if fark < TOLERANS else 1)

    girdiler = [{"ad": ad, "girdi": dict(zip(adlar, x))} for ad, x in REFERANS]
    for g in girdiler:
        g["p"] = round(olasilik(g["girdi"]), 8)
        print(f"  p = {g['p']:.6f}  {g['ad']}")
    CIKTI.write_text(json.dumps({
        "tolerans": TOLERANS,
        "onnx_sha256": hashlib.sha256(icerik).hexdigest(),
        "girdiler": girdiler,
    }, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
