"""Diferansiyel test: sunucu (FastAPI) ↔ Python kahini (tests/parite.json).

python tests/parite_sunucu.py https://…onrender.com     (ek paket gerekmez)
"""

import json
import sys
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

for akis in (sys.stdout, sys.stderr):
    if hasattr(akis, "reconfigure"):
        akis.reconfigure(encoding="utf-8")

if len(sys.argv) != 2:
    sys.exit(__doc__)
ADRES = sys.argv[1].rstrip("/")
REFERANS = json.loads((Path(__file__).parent / "parite.json").read_text(encoding="utf-8"))


def tahmin(girdi):
    istek = Request(f"{ADRES}/tahmin", json.dumps(girdi).encode(), {"Content-Type": "application/json"})
    try:
        # Ücretsiz katman uyuyorsa ilk istek bir dakikadan uzun sürebilir.
        with urlopen(istek, timeout=150) as yanit:
            return yanit.status, json.loads(yanit.read())
    except HTTPError as hata:
        return hata.code, None


kaldi = 0
for g in REFERANS["girdiler"]:
    kod, yanit = tahmin(g["girdi"])
    fark = abs(yanit["p"] - g["p"]) if kod == 200 else float("inf")
    gecti = fark < REFERANS["tolerans"]
    kaldi += not gecti
    print(f"{'✓' if gecti else '✗'} HTTP {kod}  |Δ| = {fark:.1e}  {g['ad']}")

ilk = REFERANS["girdiler"][0]["girdi"]
bozuk = {
    "eksik özellik": {"seviye": 1},
    "aralık dışı sahne": {**ilk, "sahne_no": 9},
    "fazladan alan": {**ilk, "ad": "x"},
    "sayı olmayan süre (NaN)": {**ilk, "onceki_sure_sn": float("nan")},
}
for ad, girdi in bozuk.items():
    kod, _ = tahmin(girdi)
    kaldi += kod != 422
    print(f"{'✓' if kod == 422 else '✗'} HTTP {kod}  {ad} reddedilmeli (422)")

print("GEÇTİ" if not kaldi else f"KALDI: {kaldi}")
sys.exit(1 if kaldi else 0)
