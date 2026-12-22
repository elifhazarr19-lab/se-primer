"""Sunucu tüketicisi: aynı model.onnx, bu kez FastAPI arkasında.

Yerelde:  uvicorn sunucu.main:app --port 8000
Sürüm:    web/model.js içindeki COMMIT satırı. Tarayıcı ve sunucu hep aynı commit'i kullanır.
Gizlilik: istek gövdesi kaydedilmez. Oyun bu sunucuya veri göndermez; yalnız parite testi kullanır.
"""

import hashlib
import json
import os
import re
from pathlib import Path
from urllib.request import urlopen

import numpy as np
import onnxruntime as ort
from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field

KOK = Path(__file__).resolve().parent.parent


def sabit(ad):
    kaynak = (KOK / "web" / "model.js").read_text(encoding="utf-8")
    return re.search(rf"^const {ad} = '([^']+)'", kaynak, re.M).group(1)


COMMIT = sabit("COMMIT")
KAYNAK = f"https://huggingface.co/{sabit('REPO')}/resolve/{COMMIT}/"


def indir(ad):
    with urlopen(KAYNAK + ad, timeout=30) as yanit:
        return yanit.read()


# Model açılışta bir kez iner. İnmezse ya da özeti tutmazsa sunucu hiç açılmaz.
config = json.loads(indir("config.json"))
icerik = indir("model.onnx")
if hashlib.sha256(icerik).hexdigest() != config["onnx_sha256"]:
    raise RuntimeError("model.onnx, config.json'daki sha256 ile uyuşmuyor")
oturum = ort.InferenceSession(icerik, providers=["CPUExecutionProvider"])
OZELLIKLER = [o["name"] for o in config["features"]]


class Girdi(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    seviye: int = Field(ge=0, le=1, description="0 Yeni başladım, 1 Deneyimliyim")
    sahne_no: int = Field(ge=1, le=3)
    onceki_sure_sn: float = Field(ge=0)
    onceki_yanlis_sayisi: int = Field(ge=0)
    ipucu_sayisi: int = Field(ge=0)
    geri_al_sayisi: int = Field(ge=0)
    giris_degisim: int = Field(ge=0)


if set(Girdi.model_fields) != set(OZELLIKLER):
    raise RuntimeError("API şeması ile model sözleşmesi (config.json) uyuşmuyor")

app = FastAPI(title="SE Primer tahmin sunucusu", version=config["version"])


@app.exception_handler(RequestValidationError)
def gecersiz_girdi(_, hata):
    # Gelen değer yanıta konmaz: NaN JSON'a çevrilemez ve 422 yerine 500 üretir.
    return JSONResponse(status_code=422, content={"hatalar": [
        {"alan": ".".join(map(str, h["loc"])), "mesaj": h["msg"]} for h in hata.errors()
    ]})


@app.get("/")
def durum():
    return {"durum": "hazır", "surum": config["version"], "commit": COMMIT,
            "kod": os.environ.get("RENDER_GIT_COMMIT", "yerel"), "deneme": "/docs"}


@app.post("/tahmin")
def tahmin(girdi: Girdi):
    x = np.array([[getattr(girdi, ad) for ad in OZELLIKLER]], dtype=np.float32)
    p = float(oturum.run(["probabilities"], {config["input"]["name"]: x})[0][0][1])
    return {"p": p, "yardim": p >= config["threshold"], "esik": config["threshold"], "commit": COMMIT}
