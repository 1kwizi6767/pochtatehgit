from datetime import datetime
from pathlib import Path
from typing import Dict
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

app = FastAPI(title="Стационарный RFID-сканер — Почта России")

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

state = {
    "container_id": "024",
    "online": True,
    "extra_tags": 0,
    "shipments": [
        {"shpi": "66400107000112", "type": "Мелкий пакет", "scanned": False},
        {"shpi": "66400107000101", "type": "Посылка", "scanned": True},
        {"shpi": "66400107000102", "type": "Посылка", "scanned": True},
        {"shpi": "66400107000103", "type": "Мелкий пакет", "scanned": True},
        {"shpi": "66400107000104", "type": "Посылка", "scanned": True},
        {"shpi": "66400107000105", "type": "Мелкий пакет", "scanned": True},
        {"shpi": "66400107000106", "type": "Посылка", "scanned": True},
        {"shpi": "66400107000107", "type": "Мелкий пакет", "scanned": True},
        {"shpi": "66400107000108", "type": "Посылка", "scanned": True},
        {"shpi": "66400107000109", "type": "Мелкий пакет", "scanned": True},
        {"shpi": "66400107000110", "type": "Посылка", "scanned": True},
        {"shpi": "66400107000111", "type": "Мелкий пакет", "scanned": True},
    ],
    "settings": {
        "antenna": "Порт 1",
        "power": "18 дБм",
        "trigger": "Вручную",
        "window": "3 с",
        "repeats": "Один раз на EPC",
        "sound": "При расхождении",
        "profile": "Авто",
        "rssiFilter": "Выключен",
        "sensitivity": "По профилю",
        "expected": "По реестру",
        "extra": "Показывать",
        "interval": "По профилю",
    },
    "logs": [
        {"time": "14:27:08", "title": "Тестовая метка", "result": "5 из 5"},
        {"time": "14:27:01", "title": "Антенна · порт 1", "result": "Активна"},
        {"time": "14:26:58", "title": "Связь с платформой", "result": "Установлена"},
    ],
}


class ScanRequest(BaseModel):
    shpi: str


@app.get("/api/batch")
def get_batch():
    return {
        "container_id": state["container_id"],
        "extra_tags": state["extra_tags"],
        "shipments": state["shipments"],
    }


@app.post("/api/batch/scan")
def scan_shpi(req: ScanRequest):
    code = req.shpi.strip()
    for item in state["shipments"]:
        if item["shpi"] == code:
            item["scanned"] = True
            return {"status": "confirmed", "shpi": code}
    state["extra_tags"] += 1
    return {"status": "extra", "shpi": code, "extra_tags": state["extra_tags"]}


@app.post("/api/batch/recheck")
def recheck_batch():
    missing = sum(1 for s in state["shipments"] if not s["scanned"])
    return {"status": "ok", "missing": missing, "extra_tags": state["extra_tags"]}


@app.get("/api/settings")
def get_settings():
    return state["settings"]


@app.post("/api/settings")
def update_settings(payload: Dict[str, str]):
    state["settings"].update({k: v for k, v in payload.items() if v is not None})
    return {"status": "saved", "settings": state["settings"]}


@app.post("/api/diagnostics/test")
def run_diagnostics():
    now = datetime.now().strftime("%H:%M:%S")
    entry = {"time": now, "title": "Тестовая метка", "result": "5 из 5"}
    state["logs"].insert(0, entry)
    return {"reads": "5 из 5", "rssi": "−53 дБм", "entry": entry}


@app.get("/")
def root():
    return FileResponse(STATIC_DIR / "index.html")


app.mount("/", StaticFiles(directory=str(STATIC_DIR)), name="static")
