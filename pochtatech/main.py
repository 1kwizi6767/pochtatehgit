import json
import os
from datetime import datetime
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from openpyxl import Workbook, load_workbook
from pydantic import BaseModel

app = FastAPI(title="Почтатех — Автоматизация ОПС")

DATA_DIR = "data"
DB_PATH = os.path.join(DATA_DIR, "database.xlsx")

os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs("static", exist_ok=True)


# ---------- Инициализация Excel БД ----------

def init_db():
    if os.path.exists(DB_PATH):
        return

    wb = Workbook()

    # Лист 1: Отправления (РПО)
    ws_ship = wb.active
    ws_ship.title = "shipments"
    ws_ship.append(["barcode", "type", "weight_g", "group_id", "direction", "status"])
    seed_shipments = [
        ["11102411167559", "Посылка", 1200, "", "108978 ЛЦ ВНУКОВО-2 УАОСПП", "in_container"],
        ["11102411167560", "Посылка", 2400, "", "108978 ЛЦ ВНУКОВО-2 УАОСПП", "available"],
        ["11102411167561", "Бандероль", 450, "", "108978 ЛЦ ВНУКОВО-2 УАОСПП", "available"],
        ["11102411167562", "Посылка", 3100, "", "200980, АСЦ цех логистики", "available"],
        ["21019211721715", "Бандероль", 200, "21019211721715", "200980, АСЦ цех логистики", "ready_invoice"],
        ["21019211721711", "Бандероль", 200, "21019211721715", "200980, АСЦ цех логистики", "ready_invoice"],
        ["21019211721713", "Бандероль", 200, "21019211721715", "200980, АСЦ цех логистики", "ready_invoice"],
        ["21019211721717", "Бандероль", 200, "21019211721715", "200980, АСЦ цех логистики", "ready_invoice"],
        ["21019211721718", "Бандероль", 200, "21019211721716", "200980, АСЦ цех логистики", "ready_invoice"],
        ["21019211721716", "Бандероль", 200, "21019211721716", "200980, АСЦ цех логистики", "ready_invoice"],
        ["21019211721712", "Бандероль", 200, "21019211721716", "200980, АСЦ цех логистики", "ready_invoice"],
        ["21019211721719", "Бандероль", 200, "21019211721716", "200980, АСЦ цех логистики", "ready_invoice"],
        ["2112232218211232", "Мешок", 2000, "", "200980, АСЦ цех логистики", "ready_invoice"],
    ]
    for row in seed_shipments:
        ws_ship.append(row)

    # Лист 2: Ёмкости
    ws_cont = wb.create_sheet("containers")
    ws_cont.append([
        "id", "name", "status", "content_type", "direction",
        "container_type", "tare_model", "seal_number", "max_weight_g", "tare_weight_g"
    ])
    ws_cont.append([
        1, "№ 1 Мешок", "Новая", "С рег. отправлениями",
        "108978 ЛЦ ВНУКОВО-2 УАОСПП", "Мешок", "Стандартный", "", 10000, 110
    ])

    # Лист 3: Вложения в ёмкости
    ws_items = wb.create_sheet("container_items")
    ws_items.append(["container_id", "barcode"])
    ws_items.append([1, "11102411167559"])

    # Лист 4: Сформированные накладные ф.23
    ws_inv = wb.create_sheet("invoices")
    ws_inv.append(["invoice_id", "created_at", "destination", "places_count", "total_weight_g", "items_json"])

    wb.save(DB_PATH)


def read_sheet(sheet_name: str) -> List[dict]:
    wb = load_workbook(DB_PATH)
    ws = wb[sheet_name]
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        return []
    headers = rows[0]
    result = []
    for r in rows[1:]:
        if any(cell is not None for cell in r):
            result.append({headers[i]: r[i] for i in range(len(headers))})
    return result


def write_sheet(sheet_name: str, headers: List[str], records: List[dict]):
    wb = load_workbook(DB_PATH)
    ws = wb[sheet_name]
    ws.delete_rows(1, ws.max_row)
    ws.append(headers)
    for rec in records:
        ws.append([rec.get(h, "") for h in headers])
    wb.save(DB_PATH)


init_db()


# ---------- Pydantic-модели ----------

class ContainerUpdate(BaseModel):
    content_type: str
    direction: str
    container_type: str
    tare_model: str
    seal_number: Optional[str] = ""


class AddItemRequest(BaseModel):
    barcode: str


class RemoveItemsRequest(BaseModel):
    barcodes: List[str]


class CreateInvoiceRequest(BaseModel):
    destination: str
    barcodes: List[str]


# ---------- API: Ёмкости ----------

@app.get("/api/containers")
def get_containers():
    containers = read_sheet("containers")
    links = read_sheet("container_items")
    shipments = {str(s["barcode"]): s for s in read_sheet("shipments")}

    for c in containers:
        c_links = [str(l["barcode"]) for l in links if int(l["container_id"]) == int(c["id"])]
        items = []
        items_weight = 0
        for bc in c_links:
            s = shipments.get(bc)
            if s:
                items.append(s)
                items_weight += int(s["weight_g"] or 0)
        c["items"] = items
        c["items_count"] = len(items)
        c["total_weight_g"] = int(c["tare_weight_g"] or 0) + items_weight
    return containers


@app.post("/api/containers")
def create_container():
    containers = read_sheet("containers")
    next_id = max([int(c["id"]) for c in containers], default=0) + 1
    new_c = {
        "id": next_id,
        "name": f"№ {next_id} Мешок",
        "status": "Новая",
        "content_type": "С рег. отправлениями",
        "direction": "108978 ЛЦ ВНУКОВО-2 УАОСПП",
        "container_type": "Мешок",
        "tare_model": "Стандартный",
        "seal_number": "",
        "max_weight_g": 10000,
        "tare_weight_g": 110,
    }
    containers.append(new_c)
    headers = [
        "id", "name", "status", "content_type", "direction",
        "container_type", "tare_model", "seal_number", "max_weight_g", "tare_weight_g"
    ]
    write_sheet("containers", headers, containers)
    return new_c


@app.put("/api/containers/{container_id}")
def update_container(container_id: int, payload: ContainerUpdate):
    containers = read_sheet("containers")
    found = False
    for c in containers:
        if int(c["id"]) == container_id:
            c["content_type"] = payload.content_type
            c["direction"] = payload.direction
            c["container_type"] = payload.container_type
            c["name"] = f"№ {container_id} {payload.container_type}"
            c["tare_model"] = payload.tare_model
            c["seal_number"] = payload.seal_number or ""
            found = True
            break
    if not found:
        raise HTTPException(status_code=404, detail="Ёмкость не найдена")

    headers = [
        "id", "name", "status", "content_type", "direction",
        "container_type", "tare_model", "seal_number", "max_weight_g", "tare_weight_g"
    ]
    write_sheet("containers", headers, containers)
    return {"ok": True}


@app.post("/api/containers/{container_id}/items")
def add_item_to_container(container_id: int, payload: AddItemRequest):
    barcode = payload.barcode.strip()
    if not barcode:
        raise HTTPException(status_code=400, detail="Введите ШПИ")

    shipments = read_sheet("shipments")
    links = read_sheet("container_items")

    # Проверяем, не добавлен ли уже ШПИ
    if any(str(l["barcode"]) == barcode for l in links):
        raise HTTPException(status_code=400, detail="Этот ШПИ уже вложен в ёмкость")

    # Ищем в Excel, если нет — создаём тестовое отправление автоматически
    ship = next((s for s in shipments if str(s["barcode"]) == barcode), None)
    if not ship:
        ship = {
            "barcode": barcode,
            "type": "Посылка",
            "weight_g": 850,
            "group_id": "",
            "direction": "108978 ЛЦ ВНУКОВО-2 УАОСПП",
            "status": "in_container",
        }
        shipments.append(ship)
    else:
        ship["status"] = "in_container"

    links.append({"container_id": container_id, "barcode": barcode})

    write_sheet("shipments", ["barcode", "type", "weight_g", "group_id", "direction", "status"], shipments)
    write_sheet("container_items", ["container_id", "barcode"], links)
    return {"ok": True, "item": ship}


@app.delete("/api/containers/{container_id}/items")
def remove_items_from_container(container_id: int, payload: RemoveItemsRequest):
    to_remove = set(payload.barcodes)
    links = read_sheet("container_items")
    new_links = [
        l for l in links
        if not (int(l["container_id"]) == container_id and str(l["barcode"]) in to_remove)
    ]
    write_sheet("container_items", ["container_id", "barcode"], new_links)
    return {"ok": True}


@app.post("/api/containers/finalize")
def finalize_containers():
    containers = read_sheet("containers")
    for c in containers:
        if c["status"] == "Новая":
            c["status"] = "Сформирована"
    headers = [
        "id", "name", "status", "content_type", "direction",
        "container_type", "tare_model", "seal_number", "max_weight_g", "tare_weight_g"
    ]
    write_sheet("containers", headers, containers)
    return {"ok": True, "message": "Все ёмкости сформированы и сохранены в Excel"}


# ---------- API: Накладные (ф.23) ----------

@app.get("/api/invoice-items")
def get_invoice_items():
    shipments = read_sheet("shipments")
    ready = [s for s in shipments if s["status"] == "ready_invoice"]
    return ready


@app.post("/api/invoice-items")
def add_invoice_item(payload: AddItemRequest):
    barcode = payload.barcode.strip()
    if not barcode:
        raise HTTPException(status_code=400, detail="Введите ШПИ")

    shipments = read_sheet("shipments")
    existing = next((s for s in shipments if str(s["barcode"]) == barcode), None)
    if existing:
        existing["status"] = "ready_invoice"
    else:
        shipments.append({
            "barcode": barcode,
            "type": "Мешок" if barcode.startswith("211") else "Бандероль",
            "weight_g": 2000 if barcode.startswith("211") else 250,
            "group_id": "",
            "direction": "200980, АСЦ цех логистики",
            "status": "ready_invoice",
        })
    write_sheet("shipments", ["barcode", "type", "weight_g", "group_id", "direction", "status"], shipments)
    return {"ok": True}


@app.delete("/api/invoice-items")
def remove_invoice_items(payload: RemoveItemsRequest):
    to_remove = set(payload.barcodes)
    shipments = read_sheet("shipments")
    for s in shipments:
        if str(s["barcode"]) in to_remove:
            s["status"] = "available"
    write_sheet("shipments", ["barcode", "type", "weight_g", "group_id", "direction", "status"], shipments)
    return {"ok": True}


@app.post("/api/invoices")
def create_invoice(payload: CreateInvoiceRequest):
    shipments = read_sheet("shipments")
    selected = [s for s in shipments if str(s["barcode"]) in set(payload.barcodes)]
    if not selected:
        raise HTTPException(status_code=400, detail="Нет отправлений для накладной")

    invoices = read_sheet("invoices")
    inv_id = f"Ф23-{datetime.now().strftime('%Y%m%d')}-{len(invoices) + 1:03d}"
    total_weight = sum(int(s["weight_g"] or 0) for s in selected)

    new_inv = {
        "invoice_id": inv_id,
        "created_at": datetime.now().strftime("%d.%m.%Y %H:%M"),
        "destination": payload.destination,
        "places_count": len(selected),
        "total_weight_g": total_weight,
        "items_json": json.dumps(selected, ensure_ascii=False),
    }
    invoices.append(new_inv)
    write_sheet(
        "invoices",
        ["invoice_id", "created_at", "destination", "places_count", "total_weight_g", "items_json"],
        invoices,
    )
    return {"ok": True, "invoice_id": inv_id, "print_url": f"/api/invoices/{inv_id}/print"}


@app.get("/api/invoices/{invoice_id}/print", response_class=HTMLResponse)
def print_invoice(invoice_id: str):
    invoices = read_sheet("invoices")
    inv = next((i for i in invoices if i["invoice_id"] == invoice_id), None)
    if not inv:
        raise HTTPException(status_code=404, detail="Накладная не найдена")

    items = json.loads(inv["items_json"])
    rows_html = "".join(
        f"<tr><td>{idx}</td><td>{it['barcode']}</td><td>{it['type']}</td><td>{it['weight_g']} г</td></tr>"
        for idx, it in enumerate(items, 1)
    )
    return f"""
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <title>Накладная ф.23 — {inv['invoice_id']}</title>
        <style>
            body {{ font-family: Arial, sans-serif; padding: 32px; color: #111; }}
            h2 {{ margin-bottom: 4px; }}
            .meta {{ margin-bottom: 20px; font-size: 14px; color: #444; }}
            table {{ width: 100%; border-collapse: collapse; margin-top: 12px; }}
            th, td {{ border: 1px solid #333; padding: 8px 10px; text-align: left; font-size: 13px; }}
            th {{ background: #f0f3f7; }}
            .sign {{ margin-top: 40px; display: flex; justify-content: space-between; font-size: 14px; }}
            .no-print {{ margin-bottom: 16px; }}
            @media print {{ .no-print {{ display: none; }} }}
        </style>
    </head>
    <body>
        <div class="no-print">
            <button onclick="window.print()" style="padding:8px 16px;cursor:pointer;">Печать / Сохранить в PDF</button>
        </div>
        <h2>НАКЛАДНАЯ ф.23 № {inv['invoice_id']}</h2>
        <div class="meta">
            <div><strong>Дата и время формирования:</strong> {inv['created_at']}</div>
            <div><strong>Направление:</strong> {inv['destination']}</div>
            <div><strong>Всего мест:</strong> {inv['places_count']} · <strong>Общая масса:</strong> {inv['total_weight_g']} г</div>
        </div>
        <table>
            <thead>
                <tr><th>№</th><th>ШПИ отправления / ёмкости</th><th>Вид</th><th>Масса</th></tr>
            </thead>
            <tbody>{rows_html}</tbody>
        </table>
        <div class="sign">
            <div>Сдал (оператор ОПС): ___________________</div>
            <div>Принял (водитель / обмен): ___________________</div>
        </div>
    </body>
    </html>
    """


app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
def serve_index():
    return FileResponse("static/index.html")
