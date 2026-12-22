"""Sentetik oturum üreticisi. Tohum 13. Kuralın açıklaması: README.md, "Sentetik veri".

Kullanım: python scripts/uret_sentetik.py [--oturum 600]
data/oturumlar.csv içindeki sentetik satırları yeniden üretir, gerçek satırlara dokunmaz.
"""

import argparse
import csv
import random
import sys
from pathlib import Path

for akis in (sys.stdout, sys.stderr):  # Windows konsolu (cp1254) için
    if hasattr(akis, "reconfigure"):
        akis.reconfigure(encoding="utf-8")

SEED = 13
CIKTI = Path(__file__).resolve().parent.parent / "data" / "oturumlar.csv"
SUTUNLAR = [
    "oturum", "sahne_no", "seviye", "onceki_sure_sn", "onceki_yanlis_sayisi", "ipucu_sayisi",
    "geri_al_sayisi", "giris_degisim", "karar_suresi_sn", "secim", "ipucu_gerekti", "kaynak",
]


def sure(rng, ortalama, sapma):
    return round(min(120.0, max(1.0, rng.gauss(ortalama, sapma))), 1)


def oturum_uret(rng, kimlik):
    acemilik = rng.betavariate(0.6, 0.6)  # gizli: 0 usta, 1 acemi; veriye yazılmaz
    seviye = int(rng.random() < 0.75 - 0.5 * acemilik)
    degisim = sum(rng.random() < 0.05 + 0.30 * acemilik for _ in range(3))
    onceki = sure(rng, 8 + 12 * acemilik, 4)  # kriz alarmı ekranında geçen süre
    yanlis = ipucu = geri = 0
    for sahne in (1, 2, 3):
        b_secti = rng.random() < 0.05 + 0.55 * acemilik
        tutor = rng.random() < 0.02 + 0.40 * acemilik
        geri_al = rng.random() < 0.02 + 0.20 * acemilik
        karar = sure(rng, 12 + 22 * acemilik + 8 * tutor + 5 * geri_al, 6)
        if seviye == 1:
            karar = min(karar, 60.0)
        yield {
            "oturum": kimlik, "sahne_no": sahne, "seviye": seviye, "onceki_sure_sn": onceki,
            "onceki_yanlis_sayisi": yanlis, "ipucu_sayisi": ipucu, "geri_al_sayisi": geri,
            "giris_degisim": degisim, "karar_suresi_sn": karar, "secim": "B" if b_secti else "A",
            "ipucu_gerekti": int(b_secti or tutor or geri_al), "kaynak": "sentetik",
        }
        yanlis, ipucu, geri, onceki = yanlis + b_secti, ipucu + tutor, geri + geri_al, karar


def main():
    arac = argparse.ArgumentParser(description=__doc__)
    arac.add_argument("--oturum", type=int, default=600)
    adet = arac.parse_args().oturum

    gercek = []
    if CIKTI.exists():
        with CIKTI.open(encoding="utf-8", newline="") as dosya:
            gercek = [s for s in csv.DictReader(dosya) if s["kaynak"] == "gercek"]

    rng = random.Random(SEED)
    sentetik = [s for i in range(adet) for s in oturum_uret(rng, f"s{i:03d}")]
    with CIKTI.open("w", encoding="utf-8", newline="") as dosya:
        yazar = csv.DictWriter(dosya, fieldnames=SUTUNLAR, lineterminator="\n")
        yazar.writeheader()
        yazar.writerows(gercek + sentetik)
    print(f"✓ {len(sentetik)} sentetik, {len(gercek)} gerçek satır → data/oturumlar.csv")


if __name__ == "__main__":
    main()
