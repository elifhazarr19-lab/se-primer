"""Veri Toplama Modu'ndan gelen CSV dosyalarını data/oturumlar.csv'ye ekler.

Kullanım: python scripts/veri_ekle.py dosya1.csv dosya2.csv ...
Hatalı ya da eksik oturumları nedenini yazarak atlar; aynı oturumu iki kez eklemez.
"""

import csv
import sys
from pathlib import Path

for akis in (sys.stdout, sys.stderr):
    if hasattr(akis, "reconfigure"):
        akis.reconfigure(encoding="utf-8")

VERI = Path(__file__).resolve().parent.parent / "data" / "oturumlar.csv"


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    with VERI.open(encoding="utf-8", newline="") as dosya:
        okuyucu = csv.DictReader(dosya)
        sutunlar, satirlar = okuyucu.fieldnames, list(okuyucu)
    var_olan = {s["oturum"] for s in satirlar}

    yeni = []
    for ad in sys.argv[1:]:
        with open(ad, encoding="utf-8-sig", newline="") as dosya:
            okuyucu = csv.DictReader(dosya)
            if okuyucu.fieldnames != sutunlar:
                print(f"✗ {ad}: sütunlar farklı, atlandı")
                continue
            oturumlar = {}
            for satir in okuyucu:
                oturumlar.setdefault(satir["oturum"], []).append(satir)
        for kimlik, grup in oturumlar.items():
            if kimlik in var_olan:
                print(f"- {kimlik}: zaten var, atlandı")
            elif [s["sahne_no"] for s in grup] != ["1", "2", "3"] or any(s["kaynak"] != "gercek" for s in grup):
                print(f"✗ {kimlik}: eksik ya da geçersiz, atlandı")
            else:
                var_olan.add(kimlik)
                yeni += grup

    satirlar = [s for s in satirlar if s["kaynak"] == "gercek"] + yeni + [s for s in satirlar if s["kaynak"] == "sentetik"]
    with VERI.open("w", encoding="utf-8", newline="") as dosya:
        yazar = csv.DictWriter(dosya, fieldnames=sutunlar, lineterminator="\n")
        yazar.writeheader()
        yazar.writerows(satirlar)
    toplam = len({s["oturum"] for s in satirlar if s["kaynak"] == "gercek"})
    print(f"✓ {len(yeni) // 3} yeni oturum eklendi. Toplam gerçek oturum: {toplam} (hedef 15)")


if __name__ == "__main__":
    main()
