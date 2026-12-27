import json
import os
import unicodedata
from pathlib import Path

from dotenv import dotenv_values
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles

BASE = Path(__file__).resolve().parent
DATA_FILE = BASE / "sirket.json"
ENV_FILE = BASE / ".env"
DIST = BASE / "frontend" / "dist"

# Bu sətirlər yalnız daxili istifadə üçündür: sayta göndərilmir.
HIDDEN = ("cavab verməsin", "cədvələ")

app = FastAPI()


def is_hidden(text) -> bool:
    if not isinstance(text, str):
        return False
    text = unicodedata.normalize("NFC", text).replace("İ", "i").strip().lower()
    return text.startswith(HIDDEN)


def public(value):
    """Daxili sətirləri bütün səviyyələrdə çıxarır."""
    if isinstance(value, dict):
        return {k: public(v) for k, v in value.items() if not is_hidden(k)}
    if isinstance(value, list):
        return [public(v) for v in value if not is_hidden(v)]
    return value


@app.get("/api/sirket")
def sirket():
    # Hər sorğuda oxunur: fayl dəyişəndə serveri yenidən başlatmaq lazım deyil.
    try:
        data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise HTTPException(500, "sirket.json tapılmadı")
    except json.JSONDecodeError as e:
        raise HTTPException(500, f"sirket.json səhvdir: sətir {e.lineno}")
    return public(data)


@app.get("/api/ayarlar")
def ayarlar():
    # Yalnız CHAT_URL verilir: .env-dəki başqa dəyərlər brauzerə getməməlidir.
    # Render-də environment variable-dan, öz kompüterində .env-dən oxunur.
    url = os.environ.get("CHAT_URL") or dotenv_values(ENV_FILE).get("CHAT_URL") or ""
    return {"chatUrl": url.strip()}


app.mount("/", StaticFiles(directory=DIST, html=True), name="site")
