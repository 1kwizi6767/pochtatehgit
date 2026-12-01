const DB_KEY = "pochtatech_db_v1";

const DEFAULT_DB = {
    shipments: [
        { barcode: "11102411167559", type: "Посылка", weight_g: 1200, group_id: "", direction: "108978 ЛЦ ВНУКОВО-2 УАОСПП", status: "in_container" },
        { barcode: "11102411167560", type: "Посылка", weight_g: 2400, group_id: "", direction: "108978 ЛЦ ВНУКОВО-2 УАОСПП", status: "available" },
        { barcode: "11102411167561", type: "Бандероль", weight_g: 450, group_id: "", direction: "108978 ЛЦ ВНУКОВО-2 УАОСПП", status: "available" },
        { barcode: "11102411167562", type: "Посылка", weight_g: 3100, group_id: "", direction: "200980, АСЦ цех логистики", status: "available" },
        { barcode: "21019211721715", type: "Бандероль", weight_g: 200, group_id: "21019211721715", direction: "200980, АСЦ цех логистики", status: "ready_invoice" },
        { barcode: "21019211721711", type: "Бандероль", weight_g: 200, group_id: "21019211721715", direction: "200980, АСЦ цех логистики", status: "ready_invoice" },
        { barcode: "21019211721713", type: "Бандероль", weight_g: 200, group_id: "21019211721715", direction: "200980, АСЦ цех логистики", status: "ready_invoice" },
        { barcode: "21019211721717", type: "Бандероль", weight_g: 200, group_id: "21019211721715", direction: "200980, АСЦ цех логистики", status: "ready_invoice" },
        { barcode: "21019211721718", type: "Бандероль", weight_g: 200, group_id: "21019211721716", direction: "200980, АСЦ цех логистики", status: "ready_invoice" },
        { barcode: "21019211721716", type: "Бандероль", weight_g: 200, group_id: "21019211721716", direction: "200980, АСЦ цех логистики", status: "ready_invoice" },
        { barcode: "21019211721712", type: "Бандероль", weight_g: 200, group_id: "21019211721716", direction: "200980, АСЦ цех логистики", status: "ready_invoice" },
        { barcode: "21019211721719", type: "Бандероль", weight_g: 200, group_id: "21019211721716", direction: "200980, АСЦ цех логистики", status: "ready_invoice" },
        { barcode: "2112232218211232", type: "Мешок", weight_g: 2000, group_id: "", direction: "200980, АСЦ цех логистики", status: "ready_invoice" }
    ],
    containers: [
        {
            id: 1, name: "№ 1 Мешок", status: "Новая", content_type: "С рег. отправлениями",
            direction: "108978 ЛЦ ВНУКОВО-2 УАОСПП", container_type: "Мешок",
            tare_model: "Стандартный", seal_number: "", max_weight_g: 10000, tare_weight_g: 110
        }
    ],
    container_items: [{ container_id: 1, barcode: "11102411167559" }],
    invoices: []
};

function getDB() {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
        const copy = JSON.parse(JSON.stringify(DEFAULT_DB));
        localStorage.setItem(DB_KEY, JSON.stringify(copy));
        return copy;
    }
    return JSON.parse(raw);
}

function saveDB(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
}

let activeContainerId = null;
let selectedInvoiceBarcodes = new Set();

function navigate(screen) {
    ["front", "back", "containers", "invoices"].forEach(id => {
        document.getElementById(`screen-${id}`).classList.add("hidden");
    });
    document.getElementById(`screen-${screen}`).classList.remove("hidden");

    document.querySelectorAll(".subnav-item").forEach(btn => {
        const isFront = screen === "front" && btn.dataset.tab === "front";
        const isBack = ["back", "containers", "invoices"].includes(screen) && btn.dataset.tab === "back";
        btn.classList.toggle("active", isFront || isBack);
    });

    if (screen === "containers") renderContainers();
    if (screen === "invoices") renderInvoiceTable();
}

function filterCards(screenId, query) {
    const q = query.trim().toLowerCase();
    document.querySelectorAll(`#${screenId} .menu-item`).forEach(el => {
        el.style.display = el.textContent.toLowerCase().includes(q) ? "" : "none";
    });
}

function getFillColor(percent) {
    if (percent < 25) return "#5CE68A";
    if (percent < 50) return "#B3D94C";
    if (percent < 75) return "#EAB338";
    if (percent < 90) return "#F27B53";
    return "#F25C93";
}

// ================= ЭКРАН 3: ЁМКОСТИ =================

function renderContainers() {
    const db = getDB();
    const shipMap = Object.fromEntries(db.shipments.map(s => [String(s.barcode), s]));
    const enriched = db.containers.map(c => {
        const items = db.container_items
            .filter(l => l.container_id === c.id)
            .map(l => shipMap[String(l.barcode)])
            .filter(Boolean);
        const itemsWeight = items.reduce((sum, i) => sum + Number(i.weight_g || 0), 0);
        return { ...c, items, items_count: items.length, total_weight_g: Number(c.tare_weight_g || 0) + itemsWeight };
    });

    if (!activeContainerId && enriched.length) activeContainerId = enriched[0].id;

    const list = document.getElementById("containers-list");
    list.innerHTML = "";

    enriched.forEach(c => {
        const pct = Math.min(100, Math.round((c.total_weight_g / c.max_weight_g) * 100));
        const card = document.createElement("div");
        card.className = `container-card ${c.id === activeContainerId ? "active" : ""}`;
        card.onclick = () => { activeContainerId = c.id; renderContainers(); };
        card.innerHTML = `
            <div class="card-header" style="margin-bottom:4px;">
                <strong>${c.name}</strong>
                <span class="status-pill">${c.status}</span>
            </div>
            <div class="container-meta">
                ${c.content_type}<br>
                Вложений: ${c.items_count}<br>
                ${c.direction}
            </div>
            <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%; background:${getFillColor(pct)};"></div>
            </div>
            <div class="weight-label">${c.total_weight_g.toLocaleString("ru-RU")} г из ${c.max_weight_g.toLocaleString("ru-RU")} г</div>
        `;
        list.appendChild(card);
    });

    const active = enriched.find(c => c.id === activeContainerId);
    if (!active) return;

    document.getElementById("container-items-count").textContent = active.items.length;
    document.getElementById("container-items-tbody").innerHTML = active.items.map(it => `
        <tr>
            <td><input type="checkbox" class="cont-item-cb" value="${it.barcode}"></td>
            <td>${it.barcode}</td>
            <td>${it.type}</td>
            <td class="right">${Number(it.weight_g).toLocaleString("ru-RU")}</td>
        </tr>
    `).join("") || `<tr><td colspan="4" style="color:#888;text-align:center;">Нет вложений</td></tr>`;

    document.getElementById("prop-container-name").textContent = active.name;
    document.getElementById("prop-container-status").textContent = active.status;
    document.getElementById("prop-content-type").value = active.content_type;
    document.getElementById("prop-direction").value = active.direction;
    document.getElementById("prop-container-type").value = active.container_type;
    document.getElementById("prop-seal-number").value = active.seal_number || "";
    document.querySelectorAll('input[name="tare_model"]').forEach(r => {
        r.checked = r.value === active.tare_model;
    });
}

function createNewContainer() {
    const db = getDB();
    const nextId = Math.max(0, ...db.containers.map(c => c.id)) + 1;
    db.containers.push({
        id: nextId, name: `№ ${nextId} Мешок`, status: "Новая",
        content_type: "С рег. отправлениями", direction: "108978 ЛЦ ВНУКОВО-2 УАОСПП",
        container_type: "Мешок", tare_model: "Стандартный", seal_number: "",
        max_weight_g: 10000, tare_weight_g: 110
    });
    saveDB(db);
    activeContainerId = nextId;
    renderContainers();
}

function addBarcodeToActiveContainer() {
    const input = document.getElementById("container-barcode-input");
    const barcode = input.value.trim();
    if (!barcode || !activeContainerId) return;

    const db = getDB();
    if (db.container_items.some(l => String(l.barcode) === barcode)) {
        return alert("Этот ШПИ уже вложен в ёмкость");
    }
    let ship = db.shipments.find(s => String(s.barcode) === barcode);
    if (!ship) {
        ship = { barcode, type: "Посылка", weight_g: 850, group_id: "", direction: "108978 ЛЦ ВНУКОВО-2 УАОСПП", status: "in_container" };
        db.shipments.push(ship);
    } else {
        ship.status = "in_container";
    }
    db.container_items.push({ container_id: activeContainerId, barcode });
    saveDB(db);
    input.value = "";
    renderContainers();
}

function removeSelectedContainerItems() {
    const barcodes = new Set([...document.querySelectorAll(".cont-item-cb:checked")].map(el => el.value));
    if (!barcodes.size) return alert("Выберите вложения для исключения");

    const db = getDB();
    db.container_items = db.container_items.filter(
        l => !(l.container_id === activeContainerId && barcodes.has(String(l.barcode)))
    );
    saveDB(db);
    renderContainers();
}

function saveContainerProps() {
    if (!activeContainerId) return;
    const db = getDB();
    const c = db.containers.find(x => x.id === activeContainerId);
    if (!c) return;
    c.content_type = document.getElementById("prop-content-type").value;
    c.direction = document.getElementById("prop-direction").value;
    c.container_type = document.getElementById("prop-container-type").value;
    c.name = `№ ${c.id} ${c.container_type}`;
    c.tare_model = document.querySelector('input[name="tare_model"]:checked')?.value || "Стандартный";
    c.seal_number = document.getElementById("prop-seal-number").value;
    saveDB(db);
    renderContainers();
}

function finalizeContainers() {
    const db = getDB();
    db.containers.forEach(c => { if (c.status === "Новая") c.status = "Сформирована"; });
    saveDB(db);
    alert("Все ёмкости сформированы и сохранены");
    renderContainers();
}

// ================= ЭКРАН 4: НАКЛАДНЫЕ =================

function renderInvoiceTable() {
    const db = getDB();
    const ready = db.shipments.filter(s => s.status === "ready_invoice");
    const tbody = document.getElementById("invoice-tbody");
    tbody.innerHTML = "";

    const groups = {};
    const singles = [];

    ready.forEach(item => {
        if (item.group_id) {
            if (!groups[item.group_id]) groups[item.group_id] = [];
            groups[item.group_id].push(item);
        } else {
            singles.push(item);
        }
    });

    Object.entries(groups).forEach(([groupId, items]) => {
        const groupWeight = items.reduce((acc, i) => acc + Number(i.weight_g), 0);
        const trGroup = document.createElement("tr");
        trGroup.className = "group-row";
        trGroup.innerHTML = `<td>▾ ${groupId}</td><td>Группа РПО</td><td class="right">${groupWeight.toLocaleString("ru-RU")}</td><td></td>`;
        tbody.appendChild(trGroup);

        items.forEach(it => {
            const checked = selectedInvoiceBarcodes.has(String(it.barcode));
            const tr = document.createElement("tr");
            tr.className = `child-row ${checked ? "row-selected" : ""}`;
            tr.innerHTML = `
                <td>${it.barcode}</td>
                <td>${it.type}</td>
                <td class="right">${Number(it.weight_g).toLocaleString("ru-RU")}</td>
                <td><input type="checkbox" ${checked ? "checked" : ""} onchange="toggleInvoiceBarcode('${it.barcode}')"></td>
            `;
            tbody.appendChild(tr);
        });
    });

    singles.forEach(it => {
        const checked = selectedInvoiceBarcodes.has(String(it.barcode));
        const tr = document.createElement("tr");
        tr.className = `group-row ${checked ? "row-selected" : ""}`;
        tr.innerHTML = `
            <td>${it.barcode}</td>
            <td>${it.type}</td>
            <td class="right">${Number(it.weight_g).toLocaleString("ru-RU")}</td>
            <td><input type="checkbox" ${checked ? "checked" : ""} onchange="toggleInvoiceBarcode('${it.barcode}')"></td>
        `;
        tbody.appendChild(tr);
    });

    document.getElementById("selected-invoice-count").textContent = selectedInvoiceBarcodes.size;
    document.getElementById("invoice-total-places").textContent = ready.length;
    document.getElementById("invoice-sub-stats").textContent =
        `Групп РПО: ${Object.keys(groups).length} · Ёмкостей: ${singles.length}`;
}

function toggleInvoiceBarcode(bc) {
    if (selectedInvoiceBarcodes.has(bc)) selectedInvoiceBarcodes.delete(bc);
    else selectedInvoiceBarcodes.add(bc);
    renderInvoiceTable();
}

function clearInvoiceSelection() {
    selectedInvoiceBarcodes.clear();
    renderInvoiceTable();
}

function addInvoiceBarcode() {
    const input = document.getElementById("invoice-barcode-input");
    const barcode = input.value.trim();
    if (!barcode) return;

    const db = getDB();
    const existing = db.shipments.find(s => String(s.barcode) === barcode);
    if (existing) {
        existing.status = "ready_invoice";
    } else {
        db.shipments.push({
            barcode,
            type: barcode.startsWith("211") ? "Мешок" : "Бандероль",
            weight_g: barcode.startsWith("211") ? 2000 : 250,
            group_id: "",
            direction: "200980, АСЦ цех логистики",
            status: "ready_invoice"
        });
    }
    saveDB(db);
    input.value = "";
    renderInvoiceTable();
}

function removeSelectedInvoiceItems() {
    if (!selectedInvoiceBarcodes.size) return;
    const db = getDB();
    db.shipments.forEach(s => {
        if (selectedInvoiceBarcodes.has(String(s.barcode))) s.status = "available";
    });
    saveDB(db);
    selectedInvoiceBarcodes.clear();
    renderInvoiceTable();
}

function submitInvoice() {
    const db = getDB();
    const ready = db.shipments.filter(s => s.status === "ready_invoice");
    if (!ready.length) return alert("Добавьте хотя бы одно отправление");

    const now = new Date();
    const invId = `Ф23-${now.toISOString().slice(0, 10).replace(/-/g, "")}-${String(db.invoices.length + 1).padStart(3, "0")}`;
    const destination = document.getElementById("invoice-destination").value;
    const totalWeight = ready.reduce((sum, i) => sum + Number(i.weight_g || 0), 0);
    const createdAt = now.toLocaleString("ru-RU");

    db.invoices.push({ invoice_id: invId, created_at: createdAt, destination, places_count: ready.length, total_weight_g: totalWeight });
    saveDB(db);

    const rowsHtml = ready.map((it, idx) =>
        `<tr><td>${idx + 1}</td><td>${it.barcode}</td><td>${it.type}</td><td>${it.weight_g} г</td></tr>`
    ).join("");

    const win = window.open("", "_blank");
    win.document.write(`
        <!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"><title>Накладная ф.23 — ${invId}</title>
        <style>
            body{font-family:Arial,sans-serif;padding:32px;color:#111}
            table{width:100%;border-collapse:collapse;margin-top:12px}
            th,td{border:1px solid #333;padding:8px 10px;text-align:left;font-size:13px}
            th{background:#f0f3f7}
            .sign{margin-top:40px;display:flex;justify-content:space-between;font-size:14px}
            @media print{.no-print{display:none}}
        </style></head><body>
            <div class="no-print" style="margin-bottom:16px">
                <button onclick="window.print()" style="padding:8px 16px;cursor:pointer">Печать / Сохранить в PDF</button>
            </div>
            <h2>НАКЛАДНАЯ ф.23 № ${invId}</h2>
            <p><strong>Дата:</strong> ${createdAt}<br><strong>Направление:</strong> ${destination}<br>
            <strong>Всего мест:</strong> ${ready.length} · <strong>Общая масса:</strong> ${totalWeight} г</p>
            <table><thead><tr><th>№</th><th>ШПИ</th><th>Вид</th><th>Масса</th></tr></thead><tbody>${rowsHtml}</tbody></table>
            <div class="sign"><div>Сдал (оператор ОПС): ___________________</div><div>Принял (водитель): ___________________</div></div>
        </body></html>
    `);
    win.document.close();
}

// Приоритет карточек при поиске + уравнивание ё/е (раздельно для фронт- и бэк-зоны)
(function () {
    const norm = str => (str || "").toLowerCase().replace(/ё/g, "е");

    const findGrid = row => {
        let el = row ? row.parentElement : null;
        while (el && el !== document.body) {
            const grid = el.querySelector(".cards-grid");
            if (grid) return grid;
            el = el.parentElement;
        }
        return null;
    };

    const updateSearch = row => {
        if (!row) return;
        const input = row.querySelector("input");
        const grid = findGrid(row);
        if (!input || !grid) return;

        const query = norm(input.value.trim());
        const cards = grid.querySelectorAll(".menu-card");

        if (!query) {
            grid.classList.remove("is-searching");
            cards.forEach(c => {
                c.classList.remove("card-empty");
                c.querySelectorAll(".menu-item").forEach(el => el.style.display = "");
            });
            return;
        }

        grid.classList.add("is-searching");
        cards.forEach(card => {
            let hasVisible = false;
            card.querySelectorAll(".menu-item").forEach(el => {
                const match = norm(el.textContent).includes(query);
                el.style.display = match ? "" : "none";
                if (match) hasVisible = true;
            });
            card.classList.toggle("card-empty", !hasVisible);
        });
    };

    document.addEventListener("input", e => {
        const row = e.target && e.target.closest(".search-row");
        if (row) setTimeout(() => updateSearch(row), 15);
    });
    document.addEventListener("keyup", e => {
        const row = e.target && e.target.closest(".search-row");
        if (row) setTimeout(() => updateSearch(row), 15);
    });
    document.addEventListener("click", e => {
        const btn = e.target && e.target.closest(".btn-search");
        if (btn) setTimeout(() => updateSearch(btn.closest(".search-row")), 15);
    });
})();

// ЧАТ ОПЕРАТОРОВ
(function () {
    const chatsData = [
        {
            id: "shift", type: "channel", name: "Координация смены", sub: "Общий канал · Новосибирск",
            preview: "Анна: Список сверила", unread: 2,
            messages: [
                { initials: "АС", author: "Анна Соколова", role: "Начальник ОПС · 664001, Иркутск", time: "08:45", text: "Коллеги, перед закрытием ёмкости сверяем число отправлений с реестром. Если есть расхождение, пишите в этот чат." },
                { initials: "ИМ", author: "Илья Морозов", role: "Оператор бэк-зоны · ОПС 664007, Иркутск", time: "09:02", text: "Машина на сортировочный центр сегодня в 16:30. Передайте ёмкости к 16:10, чтобы успеть оформить накладные." },
                { initials: "МП", author: "Мария Петрова", role: "Оператор фронт-зоны · ОПС 664025, Иркутск", time: "09:14", text: "У нас по рейсу две ёмкости. По первой всё сходится, вторую проверяю. До 15:45 передам обе в бэк-зону." },
                { initials: "АС", author: "Анна Соколова", role: "Начальник ОПС · 664001, Иркутск", time: "09:20", text: "Список сверила. Мария, напиши сюда, когда передашь вторую ёмкость." }
            ]
        },
        {
            id: "shipments", type: "channel", name: "Отправления", sub: "Рабочий канал · Реестры и мешки",
            preview: "Илья: Реестр готов", unread: 0,
            messages: [
                { initials: "ИМ", author: "Илья Морозов", role: "Оператор бэк-зоны · ОПС 664007, Иркутск", time: "09:10", text: "Реестр готов, накладная ф.23 сформирована и передана на проверку." }
            ]
        },
        {
            id: "support", type: "channel", name: "Поддержка операторов", sub: "Техподдержка АРМ и оборудования",
            preview: "Мария: Заявка принята", unread: 1,
            messages: [
                { initials: "МП", author: "Мария Петрова", role: "Оператор фронт-зоны · ОПС 664025, Иркутск", time: "08:55", text: "Заявка принята, сканер ШИ на 2-м рабочем месте проверили — работает штатно." }
            ]
        },
        {
            id: "dm-anna", type: "dm", initials: "АС", name: "Анна Соколова", sub: "Начальник ОПС · 664001",
            preview: "Начальник ОПС · 664001", unread: 0,
            messages: [
                { initials: "АС", author: "Анна Соколова", role: "Начальник ОПС · 664001, Иркутск", time: "09:22", text: "Доброе утро! Как только закроете мешок №2, напишите мне." }
            ]
        }
    ];

    let activeChatId = "shift";

    function renderLists(filter) {
        const q = (filter || "").toLowerCase();
        const chBox = document.getElementById("chatChannelsList");
        const dmBox = document.getElementById("chatDmList");
        if (!chBox || !dmBox) return;
        chBox.innerHTML = "";
        dmBox.innerHTML = "";

        chatsData.forEach(chat => {
            if (q && !chat.name.toLowerCase().includes(q) && !chat.preview.toLowerCase().includes(q)) return;
            const item = document.createElement("div");
            item.className = "chat-list-item" + (chat.id === activeChatId ? " active" : "");
            const left = chat.type === "channel"
                ? "<span class='chat-hash'>#</span>"
                : "<span class='chat-avatar'>" + chat.initials + "</span>";
            const badge = chat.unread > 0 ? "<span class='chat-badge'>" + chat.unread + "</span>" : "";
            item.innerHTML = left + "<div class='chat-item-body'><div class='chat-item-name'>" + chat.name + "</div><div class='chat-item-preview'>" + chat.preview + "</div></div>" + badge;
            item.onclick = () => {
                activeChatId = chat.id;
                chat.unread = 0;
                const s = document.getElementById("chatSearchInput");
                renderLists(s ? s.value : "");
                renderActiveChat();
            };
            (chat.type === "channel" ? chBox : dmBox).appendChild(item);
        });
    }

    function renderActiveChat() {
        const chat = chatsData.find(c => c.id === activeChatId);
        if (!chat) return;
        document.getElementById("chatActiveTitle").textContent = chat.name;
        document.getElementById("chatActiveSub").textContent = chat.sub;
        const box = document.getElementById("chatMessagesList");
        box.innerHTML = chat.messages.map(m =>
            "<div class='chat-msg'>" +
                "<span class='chat-avatar'>" + m.initials + "</span>" +
                "<div class='chat-msg-content'>" +
                    "<div class='chat-msg-top'><span class='chat-msg-author'>" + m.author + "</span><span class='chat-msg-time'>" + m.time + "</span></div>" +
                    "<div class='chat-msg-role'>" + m.role + "</div>" +
                    "<p class='chat-msg-text'>" + m.text + "</p>" +
                "</div>" +
            "</div>"
        ).join("");
        box.scrollTop = box.scrollHeight;
    }

    function sendMessage() {
        const input = document.getElementById("chatMessageInput");
        const text = (input.value || "").trim();
        if (!text) return;
        const chat = chatsData.find(c => c.id === activeChatId);
        const now = new Date();
        const time = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
        chat.messages.push({ initials: "ВЫ", author: "Оператор смены", role: "Текущая сессия · АРМ", time: time, text: text });
        chat.preview = "Вы: " + text;
        input.value = "";
        const s = document.getElementById("chatSearchInput");
        renderLists(s ? s.value : "");
        renderActiveChat();
    }

    function closeChatTab() {
        const page = document.getElementById("page-chat");
        const chatBtn = document.getElementById("nav-chat-btn");
        document.body.classList.remove("chat-tab-open");
        if (page) page.style.setProperty("display", "none", "important");
        document.querySelectorAll(".chat-hidden-sibling").forEach(el => el.classList.remove("chat-hidden-sibling"));
        if (chatBtn) chatBtn.classList.remove("active");
    }

    window.openChatTab = function (btn) {
        const page = document.getElementById("page-chat");
        if (!page) return;
        if (page.parentElement !== document.body) {
            const footer = document.querySelector("footer");
            if (footer && footer.parentElement === document.body) {
                document.body.insertBefore(page, footer);
            } else {
                document.body.appendChild(page);
            }
        }
        Array.from(document.body.children).forEach(el => {
            if (
                el.id !== "page-chat" &&
                el.tagName !== "HEADER" &&
                el.tagName !== "NAV" &&
                el.tagName !== "FOOTER" &&
                el.tagName !== "SCRIPT" &&
                el.tagName !== "STYLE" &&
                !(btn && el.contains(btn))
            ) {
                el.classList.add("chat-hidden-sibling");
            }
        });
        document.body.classList.add("chat-tab-open");
        page.style.setProperty("display", "block", "important");
        if (btn && btn.parentElement) {
            btn.parentElement.querySelectorAll(".active").forEach(el => el.classList.remove("active"));
            btn.classList.add("active");
        }
        renderLists("");
        renderActiveChat();
    };

    document.addEventListener("click", e => {
        const chatBtn = e.target.closest("#nav-chat-btn");
        if (chatBtn) {
            e.preventDefault();
            e.stopImmediatePropagation();
            window.openChatTab(chatBtn);
            return;
        }
        const navBtn = e.target.closest("nav button, nav a, .subnav button, .subnav a, .tab-home");
        if (navBtn) {
            closeChatTab();
        }
    }, true);

    document.addEventListener("DOMContentLoaded", () => {
        const search = document.getElementById("chatSearchInput");
        const sendBtn = document.getElementById("chatSendBtn");
        const msgInput = document.getElementById("chatMessageInput");
        if (search) search.addEventListener("input", e => renderLists(e.target.value));
        if (sendBtn) sendBtn.addEventListener("click", sendMessage);
        if (msgInput) msgInput.addEventListener("keydown", e => { if (e.key === "Enter") sendMessage(); });
    });
})();

window.openNewClientFromChat = function () {
    const existing = Array.from(document.querySelectorAll("button, a, [role=button]")).find(
        el => !el.closest("#page-chat") && /Новый клиент/i.test((el.textContent || "").trim())
    );
    if (existing) {
        existing.click();
        return;
    }
    const msgInput = document.getElementById("chatMessageInput");
    if (msgInput) {
        msgInput.value = "Оформлен новый клиент.";
        msgInput.focus();
    }
};


/* --- Saved invoices list & search (non-destructive addon) --- */
(function () {
    if (window.__armSavedInvoicesAddonLoaded) return;
    window.__armSavedInvoicesAddonLoaded = true;

    function readInvoicesSafe() {
        const merged = [];
        const seen = new Set();

        function pushInvoices(arr) {
            if (!Array.isArray(arr)) return;
            for (const inv of arr) {
                if (!inv || typeof inv !== "object") continue;
                const keyId = String(inv.invoice_id || inv.id || JSON.stringify(inv));
                if (seen.has(keyId)) continue;
                seen.add(keyId);
                merged.push(inv);
            }
        }

        try {
            if (typeof getDB === "function") {
                const db = getDB();
                if (db && Array.isArray(db.invoices)) pushInvoices(db.invoices);
            }
        } catch (_) {}

        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (!key) continue;
                const parsed = JSON.parse(localStorage.getItem(key) || "null");
                if (parsed && Array.isArray(parsed.invoices)) {
                    pushInvoices(parsed.invoices);
                }
            }
        } catch (_) {}

        return merged;
    }

    function openSavedInvoiceForm(inv) {
        if (!inv) return;
        const items = Array.isArray(inv.items) ? inv.items : [];
        const rowsHtml = items.length
            ? items.map((it, idx) =>
                `<tr><td>${idx + 1}</td><td>${it.barcode || "-"}</td><td>${it.type || "-"}</td><td>${it.weight_g ?? 0} г</td></tr>`
            ).join("")
            : `<tr><td colspan="4">Мест: ${inv.places_count || 0} · Масса: ${inv.total_weight_g || 0} г</td></tr>`;

        const win = window.open("", "_blank");
        if (!win) return;
        win.document.write(`
            <!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"><title>Накладная ф.23 — ${inv.invoice_id}</title>
            <style>
                body{font-family:Arial,sans-serif;padding:32px;color:#111}
                table{width:100%;border-collapse:collapse;margin-top:12px}
                th,td{border:1px solid #333;padding:8px 10px;text-align:left;font-size:13px}
                th{background:#f0f3f7}
                .sign{margin-top:40px;display:flex;justify-content:space-between;font-size:14px}
                @media print{.no-print{display:none}}
            </style></head><body>
                <div class="no-print" style="margin-bottom:16px">
                    <button onclick="window.print()" style="padding:8px 16px;cursor:pointer">Печать / Сохранить в PDF</button>
                </div>
                <h2>НАКЛАДНАЯ ф.23 № ${inv.invoice_id}</h2>
                <p><strong>Дата:</strong> ${inv.created_at || "-"}<br><strong>Направление:</strong> ${inv.destination || "-"}<br>
                <strong>Всего мест:</strong> ${inv.places_count ?? items.length} · <strong>Общая масса:</strong> ${inv.total_weight_g ?? 0} г</p>
                <table><thead><tr><th>№</th><th>ШПИ</th><th>Вид</th><th>Масса</th></tr></thead><tbody>${rowsHtml}</tbody></table>
                <div class="sign"><div>Сдал (оператор ОПС): ___________________</div><div>Принял (водитель): ___________________</div></div>
            </body></html>
        `);
        win.document.close();
    }

    function isPrintDocumentsScreen() {
        const txt = (document.body && document.body.innerText) || "";
        return /Печать документов/i.test(txt) && /Накладная ф\. 23а|Ярлык ёмкости|Настройки печати/i.test(txt);
    }

    function renderSavedInvoicesBlock() {
        const existingBox = document.getElementById("armSavedInvoicesBox");
        if (!isPrintDocumentsScreen()) {
            if (existingBox) existingBox.remove();
            return;
        }

        const anchor = Array.from(document.querySelectorAll("h1, h2, h3, button, a, div, span")).find(
            (el) => /^(Накладная ф\. 23а|Ярлык ёмкости|Печать документов)$/i.test((el.textContent || "").trim())
        );
        const host =
            (anchor && (anchor.closest(".card, .panel, .box, section, main, .content") || anchor.parentElement?.parentElement)) ||
            document.querySelector("main, .content, #app") ||
            document.body;
        if (!host) return;

        let box = document.getElementById("armSavedInvoicesBox");
        if (!box) {
            box = document.createElement("div");
            box.id = "armSavedInvoicesBox";
            box.style.cssText = "margin-top:20px;padding:16px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;";
            box.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px">
                    <strong style="font-size:15px">Созданные накладные (<span id="armSavedInvoicesCount">0</span>)</strong>
                    <input id="armSavedInvoicesSearch" type="search" placeholder="Поиск по номеру, направлению, дате или ШПИ..." style="padding:8px 12px;border:1px solid #94a3b8;border-radius:6px;min-width:280px;background:#fff" />
                </div>
                <div id="armSavedInvoicesList" style="display:flex;flex-direction:column;gap:8px"></div>
            `;
            host.appendChild(box);

            const searchInput = box.querySelector("#armSavedInvoicesSearch");
            searchInput.addEventListener("input", () => paintList(searchInput.value));
        }

        function paintList(query = "") {
            const q = String(query || "").trim().toLowerCase();
            const all = readInvoicesSafe();
            const filtered = all.filter((inv) => {
                if (!q) return true;
                const itemsText = Array.isArray(inv.items)
                    ? inv.items.map((x) => `${x.barcode || ""} ${x.type || ""}`).join(" ")
                    : "";
                const hay = `${inv.invoice_id || ""} ${inv.destination || ""} ${inv.created_at || ""} ${itemsText}`.toLowerCase();
                return hay.includes(q);
            });

            const countEl = box.querySelector("#armSavedInvoicesCount");
            const listEl = box.querySelector("#armSavedInvoicesList");
            if (countEl) countEl.textContent = String(filtered.length);

            if (!filtered.length) {
                listEl.innerHTML = `<div style="font-size:13px;color:#64748b">${q ? "Ничего не найдено по запросу." : "Созданных накладных пока нет."}</div>`;
                return;
            }

            const ordered = filtered.slice().reverse();
            listEl.innerHTML = ordered.map((inv, idx) => `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 12px;border:1px solid #e2e8f0;border-radius:8px;background:#fff">
                    <div style="font-size:13px;line-height:1.45">
                        <b>${inv.invoice_id}</b> · ${inv.destination || "-"}<br>
                        <span style="font-size:12px;color:#64748b">Дата: ${inv.created_at || "-"} · Мест: ${inv.places_count ?? 0} · Масса: ${inv.total_weight_g ?? 0} г</span>
                    </div>
                    <button type="button" data-open-saved-inv="${idx}" style="padding:6px 12px;cursor:pointer;border:1px solid #94a3b8;border-radius:6px;background:#f1f5f9">Открыть ф.23</button>
                </div>
            `).join("");

            listEl.querySelectorAll("[data-open-saved-inv]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    openSavedInvoiceForm(ordered[Number(btn.dataset.openSavedInv)]);
                });
            });
        }

        const currentQuery = box.querySelector("#armSavedInvoicesSearch")?.value || "";
        paintList(currentQuery);
    }

    if (typeof submitInvoice === "function") {
        const prevSubmitInvoice = submitInvoice;
        submitInvoice = function patchedSubmitInvoice() {
            let snapshot = [];
            try {
                if (typeof getDB === "function") {
                    const dbBefore = getDB();
                    if (dbBefore && Array.isArray(dbBefore.shipments)) {
                        snapshot = dbBefore.shipments
                            .filter((s) => s.status === "ready_invoice")
                            .map((s) => ({ barcode: s.barcode, type: s.type, weight_g: s.weight_g }));
                    }
                }
            } catch (_) {}

            const result = prevSubmitInvoice.apply(this, arguments);

            try {
                if (typeof getDB === "function") {
                    const dbAfter = getDB();
                    if (dbAfter && Array.isArray(dbAfter.invoices) && dbAfter.invoices.length) {
                        const lastInv = dbAfter.invoices[dbAfter.invoices.length - 1];
                        if (!lastInv.items && snapshot.length) {
                            lastInv.items = snapshot;
                            if (typeof saveDB === "function") saveDB(dbAfter);
                        }
                    }
                }
            } catch (_) {}

            setTimeout(renderSavedInvoicesBlock, 60);
            return result;
        };
    }

    document.addEventListener("click", () => {
        renderSavedInvoicesBlock();
        setTimeout(renderSavedInvoicesBlock, 80);
        setTimeout(renderSavedInvoicesBlock, 250);
    }, true);
    window.addEventListener("hashchange", renderSavedInvoicesBlock);
    window.addEventListener("storage", renderSavedInvoicesBlock);
    window.addEventListener("DOMContentLoaded", () => setTimeout(renderSavedInvoicesBlock, 120));
    setInterval(() => {
        if (isPrintDocumentsScreen()) renderSavedInvoicesBlock();
    }, 500);
    setTimeout(renderSavedInvoicesBlock, 250);
})();

/* --- Reliable single-record save on create + live refresh on print screen --- */
(function () {
    if (window.__armReliableInvoiceSync) return;
    window.__armReliableInvoiceSync = true;

    let lastCreatedAtMs = 0;

    function getStorageKey() {
        if (typeof DB_KEY === "string" && DB_KEY) return DB_KEY;
        return "pochtatech_db_v1";
    }

    function readDbSafe() {
        const key = getStorageKey();
        try {
            const raw = localStorage.getItem(key);
            if (raw) return JSON.parse(raw);
        } catch (_) {}
        if (typeof DEFAULT_DB === "object" && DEFAULT_DB) {
            return JSON.parse(JSON.stringify(DEFAULT_DB));
        }
        return { shipments: [], containers: [], container_items: [], invoices: [] };
    }

    function writeDbSafe(db) {
        const key = getStorageKey();
        try {
            localStorage.setItem(key, JSON.stringify(db));
        } catch (_) {}
    }

    function ensureNewInvoiceSaved() {
        const nowMs = Date.now();
        if (nowMs - lastCreatedAtMs < 600) return;

        const db = readDbSafe();
        if (!Array.isArray(db.invoices)) db.invoices = [];

        const prevLast = db.invoices[db.invoices.length - 1];
        const ready = Array.isArray(db.shipments)
            ? db.shipments.filter(s => s && s.status === "ready_invoice")
            : [];

        const destInput = document.getElementById("invoice-destination");
        const destination = (destInput && destInput.value && destInput.value.trim())
            || (prevLast && prevLast.destination)
            || (ready[0] && ready[0].direction)
            || "200980, АСЦ цех логистики";

        const now = new Date();
        const pad = n => String(n).padStart(2, "0");
        const invId = `Ф23-${now.toISOString().slice(0, 10).replace(/-/g, "")}-${String(db.invoices.length + 1).padStart(3, "0")}`;
        const createdAt = now.toLocaleString("ru-RU");

        const items = ready.length
            ? ready.map(s => ({ barcode: s.barcode, type: s.type, weight_g: Number(s.weight_g || 0) }))
            : (Array.isArray(prevLast && prevLast.items) ? prevLast.items : []);

        const totalWeight = ready.length
            ? ready.reduce((sum, i) => sum + Number(i.weight_g || 0), 0)
            : Number((prevLast && prevLast.total_weight_g) || 0);

        const placesCount = ready.length
            ? ready.length
            : Number((prevLast && prevLast.places_count) || 0);

        // Если submitInvoice() уже записала свежую накладную за последнюю секунду, просто прикрепим items и обновим UI
        if (prevLast && prevLast.created_at && Math.abs(nowMs - lastCreatedAtMs) < 1500) {
            if (!prevLast.items && items.length) {
                prevLast.items = items;
                writeDbSafe(db);
            }
            if (typeof renderSavedInvoicesBlock === "function") renderSavedInvoicesBlock();
            return;
        }

        lastCreatedAtMs = nowMs;
        db.invoices.push({
            invoice_id: invId,
            created_at: createdAt,
            destination,
            places_count: placesCount,
            total_weight_g: totalWeight,
            items
        });
        writeDbSafe(db);

        if (typeof renderSavedInvoicesBlock === "function") {
            renderSavedInvoicesBlock();
            setTimeout(renderSavedInvoicesBlock, 120);
        }
    }

    if (typeof submitInvoice === "function") {
        const origSubmit = submitInvoice;
        submitInvoice = function wrappedSubmitInvoice() {
            lastCreatedAtMs = Date.now();
            const res = origSubmit.apply(this, arguments);
            try {
                const db = readDbSafe();
                const ready = Array.isArray(db.shipments)
                    ? db.shipments.filter(s => s && s.status === "ready_invoice")
                    : [];
                const last = Array.isArray(db.invoices) && db.invoices[db.invoices.length - 1];
                if (last && !last.items && ready.length) {
                    last.items = ready.map(s => ({ barcode: s.barcode, type: s.type, weight_g: Number(s.weight_g || 0) }));
                    writeDbSafe(db);
                }
            } catch (_) {}
            if (typeof renderSavedInvoicesBlock === "function") {
                setTimeout(renderSavedInvoicesBlock, 80);
            }
            return res;
        };
    }

    document.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest("button, a") : null;
        if (!btn) return;
        const text = (btn.textContent || "").replace(/\s+/g, " ").trim();
        if (/^Создать накладную$/i.test(text)) {
            setTimeout(ensureNewInvoiceSaved, 30);
        }
    }, true);
})();

/* --- Dynamic invoice preview binding (non-destructive addon) --- */
(function () {
    if (window.__armDynamicInvoicePreview) return;
    window.__armDynamicInvoicePreview = true;

    let selectedInvoiceId = null;

    function getInvoicesList() {
        try {
            if (typeof getDB === "function") {
                const db = getDB();
                if (db && Array.isArray(db.invoices) && db.invoices.length) return db.invoices;
            }
        } catch (_) {}
        try {
            const raw = localStorage.getItem(typeof DB_KEY === "string" && DB_KEY ? DB_KEY : "pochtatech_db_v1");
            const parsed = raw ? JSON.parse(raw) : null;
            if (parsed && Array.isArray(parsed.invoices)) return parsed.invoices;
        } catch (_) {}
        return [];
    }

    function getActiveInvoice() {
        const list = getInvoicesList();
        if (!list.length) return null;
        if (selectedInvoiceId) {
            const found = list.find(x => String(x.invoice_id || x.id) === String(selectedInvoiceId));
            if (found) return found;
        }
        return list[list.length - 1];
    }

    function formatKgFromGrams(grams) {
        const g = Number(grams) || 0;
        return (g / 1000).toFixed(3).replace(".", ",");
    }

    function findPreviewContainer() {
        const candidates = Array.from(document.querySelectorAll("div, section, article, aside"));
        return candidates.find(el => {
            const t = (el.innerText || "").trim();
            return /Накладная\s*№/i.test(t) && /Ф\.\s*23а/i.test(t) && t.length < 1500;
        }) || null;
    }

    function syncInvoicePreview() {
        const inv = getActiveInvoice();
        if (!inv) return;

        const container = findPreviewContainer();
        if (!container) return;

        const invNumMatch = String(inv.invoice_id || "").match(/(\d+)$/);
        const shortNum = invNumMatch ? invNumMatch[1] : (inv.invoice_id || "001");
        const items = Array.isArray(inv.items) ? inv.items : [];
        const firstItem = items[0] || {};
        const containerCode = firstItem.barcode || inv.container_barcode || inv.invoice_id || "—";
        const containerType = firstItem.type || inv.container_type || "Ёмкость";
        const placesCount = inv.places_count ?? items.length ?? 0;
        const attachmentsCount = items.length || placesCount;
        const totalWeightGrams = inv.total_weight_g ?? items.reduce((s, x) => s + (Number(x.weight_g) || 0), 0);
        const kgText = formatKgFromGrams(totalWeightGrams);
        const destination = inv.destination || "—";
        const createdAt = inv.created_at || "—";

        const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
        const textNodes = [];
        let n;
        while ((n = walker.nextNode())) {
            if (n.nodeValue && n.nodeValue.trim()) textNodes.push(n);
        }

        for (let i = 0; i < textNodes.length; i++) {
            const node = textNodes[i];
            const trimmed = node.nodeValue.trim();

            if (/Накладная\s*№/i.test(trimmed)) {
                node.nodeValue = `Накладная № ${shortNum}`;
            } else if (/В\s*адрес\s*:/i.test(trimmed)) {
                node.nodeValue = `В адрес: ${destination}`;
            } else if (/Составлена\s*:/i.test(trimmed)) {
                node.nodeValue = `Составлена: ${createdAt}`;
            } else if (/^\d{10,}$/.test(trimmed)) {
                node.nodeValue = String(containerCode);
            } else if (/^(Мешок|Бандероль|Посылка|Коробка|Ёмкость)$/i.test(trimmed)) {
                node.nodeValue = String(containerType);
            } else if (/^\d+$/.test(trimmed)) {
                const prevTrimmed = (textNodes[i - 1]?.nodeValue || "").trim();
                const prevPrevTrimmed = (textNodes[i - 2]?.nodeValue || "").trim();
                if (
                    /^(Мешок|Бандероль|Посылка|Коробка|Ёмкость)$/i.test(prevTrimmed) ||
                    /^(Мешок|Бандероль|Посылка|Коробка|Ёмкость)$/i.test(prevPrevTrimmed)
                ) {
                    node.nodeValue = String(attachmentsCount);
                }
            } else if (/^\d+[.,]\d{3}$/.test(trimmed)) {
                node.nodeValue = kgText;
            } else if (/Итого\s*:/i.test(trimmed)) {
                node.nodeValue = `Итого: ${placesCount} мест · Масса ${kgText} кг`;
            }
        }
    }

    document.addEventListener("click", (e) => {
        const card = e.target && e.target.closest ? e.target.closest("#armSavedInvoicesList > div") : null;
        if (card && !e.target.closest("button")) {
            const list = getInvoicesList().slice().reverse();
            const idx = Array.from(card.parentElement.children).indexOf(card);
            if (idx >= 0 && list[idx]) {
                selectedInvoiceId = list[idx].invoice_id || list[idx].id || null;
                syncInvoicePreview();
            }
        }
        setTimeout(syncInvoicePreview, 80);
        setTimeout(syncInvoicePreview, 250);
    }, true);

    setInterval(syncInvoicePreview, 500);
    setTimeout(syncInvoicePreview, 200);
})();

/* --- Clear saved invoices button (non-destructive addon) --- */
(function () {
    if (window.__armClearInvoicesBtnLoaded) return;
    window.__armClearInvoicesBtnLoaded = true;

    function clearAllInvoices() {
        if (!confirm("Очистить все созданные накладные?")) return;

        try {
            if (typeof getDB === "function" && typeof saveDB === "function") {
                const db = getDB();
                if (db && Array.isArray(db.invoices)) {
                    db.invoices = [];
                    saveDB(db);
                }
            }
        } catch (_) {}

        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (!key) continue;
                const parsed = JSON.parse(localStorage.getItem(key) || "null");
                if (parsed && Array.isArray(parsed.invoices)) {
                    parsed.invoices = [];
                    localStorage.setItem(key, JSON.stringify(parsed));
                }
            }
        } catch (_) {}

        const searchInput = document.getElementById("armSavedInvoicesSearch");
        if (searchInput) {
            searchInput.value = "";
            searchInput.dispatchEvent(new Event("input", { bubbles: true }));
        }
    }

    function mountClearButton() {
        const box = document.getElementById("armSavedInvoicesBox");
        if (!box || document.getElementById("armClearInvoicesBtn")) return;

        const searchInput = box.querySelector("#armSavedInvoicesSearch");
        if (!searchInput || !searchInput.parentElement) return;

        const btn = document.createElement("button");
        btn.id = "armClearInvoicesBtn";
        btn.type = "button";
        btn.textContent = "Очистить накладные";
        btn.style.cssText = "padding:8px 12px;cursor:pointer;border:1px solid #ef4444;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:13px;font-weight:500;";
        btn.addEventListener("click", clearAllInvoices);

        searchInput.parentElement.appendChild(btn);
    }

    setInterval(mountClearButton, 300);
    document.addEventListener("click", () => setTimeout(mountClearButton, 80), true);
    setTimeout(mountClearButton, 200);
})();

/* --- Dynamic container label ("Ярлык ёмкости") sync with active invoice --- */
(function () {
    if (window.__armDynamicLabelSync) return;
    window.__armDynamicLabelSync = true;

    function getInvoicesList() {
        try {
            if (typeof getDB === "function") {
                const db = getDB();
                if (db && Array.isArray(db.invoices) && db.invoices.length) return db.invoices;
            }
        } catch (_) {}
        try {
            const raw = localStorage.getItem(typeof DB_KEY === "string" && DB_KEY ? DB_KEY : "pochtatech_db_v1");
            const parsed = raw ? JSON.parse(raw) : null;
            if (parsed && Array.isArray(parsed.invoices)) return parsed.invoices;
        } catch (_) {}
        return [];
    }

    function getActiveInvoice() {
        const list = getInvoicesList();
        if (!list.length) return null;
        if (window.__armSelectedInvoiceId) {
            const found = list.find(x => String(x.invoice_id || x.id) === String(window.__armSelectedInvoiceId));
            if (found) return found;
        }
        return list[list.length - 1];
    }

    function parseDestination(dest) {
        const clean = String(dest || "200980, АСЦ цех логистики").trim();
        const m = clean.match(/^(\d{6})[\s,·-]+(.+)$/);
        if (m) return { index: m[1], name: m[2].trim() };
        return { index: "200980", name: clean };
    }

    function formatKg(grams) {
        return ((Number(grams) || 0) / 1000).toFixed(3).replace(".", ",");
    }

    function setFieldByLabel(root, labelRegex, value) {
        const els = Array.from(root.querySelectorAll("label, div, span"));
        for (const el of els) {
            if (el.children.length > 0) continue;
            if (!labelRegex.test((el.textContent || "").trim())) continue;
            const parent = el.parentElement;
            if (!parent) continue;
            const input = parent.querySelector("input, textarea, select");
            if (input) {
                if (document.activeElement !== input && input.value !== String(value)) {
                    input.value = String(value);
                }
                return;
            }
            const next = el.nextElementSibling;
            if (next && next.children.length === 0 && next.textContent !== String(value)) {
                next.textContent = String(value);
                return;
            }
        }
    }

    function syncLabelTab() {
        const inv = getActiveInvoice();
        if (!inv) return;

        const bodyText = document.body.innerText || "";
        if (!/Данные\s+ярлыка/i.test(bodyText)) return;

        const items = Array.isArray(inv.items) ? inv.items : [];
        const firstItem = items[0] || {};
        const barcode = String(firstItem.barcode || inv.container_barcode || inv.invoice_id || "—");
        const containerType = String(firstItem.type || inv.container_type || "Мешок");
        const attachmentsCount = items.length || Number(inv.places_count) || 0;
        const totalWeightGrams = inv.total_weight_g ?? items.reduce((s, x) => s + (Number(x.weight_g) || 0), 0);
        const kgText = formatKg(totalWeightGrams);
        const dest = parseDestination(inv.destination);
        const destFormatted = `${dest.index} · ${dest.name}`;

        // 1. Обновляем левую панель «Данные ярлыка»
        setFieldByLabel(document, /^ШИ\s*ёмкости$/i, barcode);
        setFieldByLabel(document, /^Направление$/i, destFormatted);
        setFieldByLabel(document, /^Тип\s*ёмкости$/i, containerType);
        setFieldByLabel(document, /^Вложений$/i, attachmentsCount);
        setFieldByLabel(document, /^Масса,\s*кг$/i, kgText);

        // 2. Обновляем правый блок «Предпросмотр» ярлыка
        const preview = Array.from(document.querySelectorAll("div, section, article, aside")).find(el => {
            const t = (el.innerText || "").trim();
            return /Почта\s+России/i.test(t) && /вложени/i.test(t) && t.length < 600;
        });
        if (!preview) return;

        const walker = document.createTreeWalker(preview, NodeFilter.SHOW_TEXT);
        const nodes = [];
        let n;
        while ((n = walker.nextNode())) {
            if (n.nodeValue && n.nodeValue.trim()) nodes.push(n);
        }

        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];
            const trimmed = node.nodeValue.trim();

            if (/^\d{6}$/.test(trimmed)) {
                node.nodeValue = dest.index;
                if (nodes[i + 1] && !/^Из:/i.test(nodes[i + 1].nodeValue.trim())) {
                    nodes[i + 1].nodeValue = dest.name;
                }
            } else if (/^(Мешок|Бандероль|Посылка|Коробка|Ёмкость)$/i.test(trimmed)) {
                node.nodeValue = containerType;
            } else if (/^\d{10,}$/.test(trimmed)) {
                node.nodeValue = barcode;
            } else if (/^\d+\s*вложени[йяе]?$/i.test(trimmed)) {
                node.nodeValue = `${attachmentsCount} вложений`;
            } else if (/^\d+[.,]\d{3}\s*кг$/i.test(trimmed)) {
                node.nodeValue = `${kgText} кг`;
            }
        }
    }

    // Запоминаем выбранную накладную при клике на карточку в списке
    document.addEventListener("click", (e) => {
        const card = e.target && e.target.closest ? e.target.closest("#armSavedInvoicesList > div") : null;
        if (card && !e.target.closest("button")) {
            const list = getInvoicesList().slice().reverse();
            const idx = Array.from(card.parentElement.children).indexOf(card);
            if (idx >= 0 && list[idx]) {
                window.__armSelectedInvoiceId = list[idx].invoice_id || list[idx].id || null;
            }
        }
        setTimeout(syncLabelTab, 80);
        setTimeout(syncLabelTab, 250);
    }, true);

    setInterval(syncLabelTab, 500);
    setTimeout(syncLabelTab, 200);
})();

/* --- Real print status tracking & Reprint button in saved invoices list --- */
(function () {
    if (window.__armPrintStatusAndReprintV4) return;
    window.__armPrintStatusAndReprintV4 = true;

    let allowNativeReprintModal = false;
    let isMountingReprint = false;
    let observedListEl = null;
    let listObserver = null;

    function getDbKey() {
        return (typeof DB_KEY === "string" && DB_KEY) ? DB_KEY : "pochtatech_db_v1";
    }

    function readDb() {
        try {
            if (typeof getDB === "function") {
                const db = getDB();
                if (db && Array.isArray(db.invoices)) return db;
            }
        } catch (_) {}
        try {
            const raw = localStorage.getItem(getDbKey());
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.invoices)) return parsed;
            }
        } catch (_) {}
        return { shipments: [], containers: [], container_items: [], invoices: [] };
    }

    function writeDb(db) {
        try {
            if (typeof saveDB === "function") {
                saveDB(db);
                return;
            }
        } catch (_) {}
        try {
            localStorage.setItem(getDbKey(), JSON.stringify(db));
        } catch (_) {}
    }

    function formatPrintTimestamp() {
        const now = new Date();
        const pad = n => String(n).padStart(2, "0");
        return `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} · ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    }

    function getActiveInvoice(db) {
        const list = Array.isArray(db.invoices) ? db.invoices : [];
        if (!list.length) return null;
        if (window.__armSelectedInvoiceId) {
            const found = list.find(x => String(x.invoice_id || x.id) === String(window.__armSelectedInvoiceId));
            if (found) return found;
        }
        return list[list.length - 1];
    }

    function showPrintToast(message) {
        let container = document.getElementById("armPrintToastContainer");
        if (!container) {
            container = document.createElement("div");
            container.id = "armPrintToastContainer";
            container.style.cssText = "position:fixed;bottom:24px;right:24px;z-index:999999;display:flex;flex-direction:column;gap:8px;align-items:flex-end;pointer-events:none;max-width:360px;";
            document.body.appendChild(container);
        }

        while (container.children.length >= 5) {
            container.removeChild(container.firstElementChild);
        }

        const now = new Date();
        const pad = n => String(n).padStart(2, "0");
        const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

        const item = document.createElement("div");
        item.style.cssText = "background:#111827;color:#fff;padding:11px 16px;border-radius:10px;font-size:13.5px;font-weight:500;line-height:1.35;box-shadow:0 10px 25px rgba(0,0,0,0.22);border-left:4px solid #22c55e;display:flex;align-items:center;gap:10px;opacity:0;transform:translateY(10px);transition:opacity 0.22s ease,transform 0.22s ease;pointer-events:auto;";

        const icon = document.createElement("span");
        icon.textContent = "✓";
        icon.style.cssText = "color:#4ade80;font-weight:700;font-size:15px;flex-shrink:0;";

        const text = document.createElement("span");
        text.textContent = message;

        const time = document.createElement("span");
        time.textContent = timeStr;
        time.style.cssText = "color:#9ca3af;font-size:12px;margin-left:4px;flex-shrink:0;";

        item.appendChild(icon);
        item.appendChild(text);
        item.appendChild(time);
        container.appendChild(item);

        requestAnimationFrame(() => {
            item.style.opacity = "1";
            item.style.transform = "translateY(0)";
        });

        setTimeout(() => {
            item.style.opacity = "0";
            item.style.transform = "translateY(-4px)";
            setTimeout(() => item.remove(), 240);
        }, 3200);
    }

    function markInvoicePrinted(invoiceId) {
        const db = readDb();
        const inv = invoiceId
            ? db.invoices.find(x => String(x.invoice_id || x.id) === String(invoiceId))
            : getActiveInvoice(db);
        if (!inv) return null;

        inv.print_count = (Number(inv.print_count) || 0) + 1;
        inv.last_printed_at = formatPrintTimestamp();
        writeDb(db);

        syncPrintStatusUI();
        mountReprintButtons();
        return inv;
    }

    function findMainPrintButton() {
        const btns = Array.from(document.querySelectorAll("button, a"));
        return btns.find(b => {
            if (b.closest("#fv2ReprintModal")) return false;
            const txt = (b.textContent || "").replace(/\s+/g, " ").trim();
            return /^Печать$/i.test(txt);
        }) || null;
    }

    function openReprintModalForInvoice(inv) {
        window.__armSelectedInvoiceId = inv.invoice_id || inv.id || null;
        syncPrintStatusUI();

        const mainPrintBtn = findMainPrintButton();
        if (mainPrintBtn) {
            allowNativeReprintModal = true;
            mainPrintBtn.click();
            setTimeout(() => { allowNativeReprintModal = false; }, 100);
            return;
        }

        const modal = document.getElementById("fv2ReprintModal");
        if (modal) {
            modal.style.display = "flex";
            modal.classList.add("open", "active");
        }
    }

    function syncPrintStatusUI() {
        const db = readDb();
        const inv = getActiveInvoice(db);
        const count = inv ? (Number(inv.print_count) || 0) : 0;
        const printedAt = (inv && inv.last_printed_at) ? inv.last_printed_at : "";

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const nodes = [];
        let n;
        while ((n = walker.nextNode())) {
            if (n.nodeValue && n.nodeValue.trim()) nodes.push(n);
        }

        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];
            const val = node.nodeValue.trim();

            if (/^(Уже\s+напечатано\s*:\s*\d*|Ещё\s+не\s+напечатано)$/i.test(val)) {
                const targetText = `Уже напечатано: ${count}`;
                if (node.nodeValue.trim() !== targetText) {
                    node.nodeValue = targetText;
                }

                const parent = node.parentElement;
                if (parent && parent.nextElementSibling) {
                    const nextEl = parent.nextElementSibling;
                    if (/\d{2}\.\d{2}\.\d{4}/.test(nextEl.textContent) || nextEl.dataset.armPrintDate === "1") {
                        nextEl.dataset.armPrintDate = "1";
                        nextEl.textContent = count > 0 ? printedAt : "";
                    }
                }
                const nextTextNode = nodes[i + 1];
                if (nextTextNode && /\d{2}\.\d{2}\.\d{4}\s*[·,]?\s*\d{2}:\d{2}/.test(nextTextNode.nodeValue)) {
                    const el = nextTextNode.parentElement;
                    if (el) el.dataset.armPrintDate = "1";
                    nextTextNode.nodeValue = count > 0 ? printedAt : "";
                }
            }
        }

        document.querySelectorAll('[data-arm-print-date="1"]').forEach(el => {
            el.textContent = count > 0 ? printedAt : "";
        });
    }

    function mountReprintButtons() {
        if (isMountingReprint) return;
        const listEl = document.getElementById("armSavedInvoicesList");
        if (!listEl) return;

        ensureListObserver(listEl);

        isMountingReprint = true;
        try {
            const db = readDb();
            const reversed = (Array.isArray(db.invoices) ? db.invoices : []).slice().reverse();
            const cards = Array.from(listEl.children);

            cards.forEach((card, idx) => {
                const inv = reversed[idx];
                if (!inv) return;

                if (!card.querySelector(".arm-reprint-btn")) {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "arm-reprint-btn";
                    btn.textContent = "Повторная печать";
                    btn.style.cssText = "padding:6px 10px;cursor:pointer;border:1px solid #2563eb;border-radius:6px;background:#eff6ff;color:#1d4ed8;font-size:12px;font-weight:500;white-space:nowrap;";
                    btn.addEventListener("click", (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openReprintModalForInvoice(inv);
                    });

                    const existingActionBtn = card.querySelector("button");
                    if (existingActionBtn && existingActionBtn.parentElement) {
                        const wrapper = document.createElement("div");
                        wrapper.className = "arm-card-actions";
                        wrapper.style.cssText = "display:flex;align-items:center;gap:8px;flex-shrink:0;margin-left:auto;";
                        existingActionBtn.parentElement.insertBefore(wrapper, existingActionBtn);
                        wrapper.appendChild(btn);
                        wrapper.appendChild(existingActionBtn);
                    } else {
                        card.appendChild(btn);
                    }
                }
            });
        } finally {
            isMountingReprint = false;
        }
    }

    function ensureListObserver(listEl) {
        if (observedListEl === listEl && listObserver) return;
        if (listObserver) listObserver.disconnect();
        observedListEl = listEl;
        listObserver = new MutationObserver(() => {
            if (!isMountingReprint) mountReprintButtons();
        });
        listObserver.observe(listEl, { childList: true });
    }

    document.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest("button, a") : null;
        if (btn) {
            const label = (btn.textContent || "").replace(/\s+/g, " ").trim();

            if (/^Печать$/i.test(label) && !btn.closest("#fv2ReprintModal")) {
                if (!allowNativeReprintModal) {
                    e.preventDefault();
                    e.stopPropagation();
                    if (typeof e.stopImmediatePropagation === "function") {
                        e.stopImmediatePropagation();
                    }
                    const inv = markInvoicePrinted(window.__armSelectedInvoiceId || null);
                    showPrintToast(inv ? `Накладная ${inv.invoice_id} распечатана` : "Накладная распечатана");
                    return;
                }
            }

            if (/^Напечатать\s+повторно$/i.test(label)) {
                setTimeout(() => {
                    const inv = markInvoicePrinted(window.__armSelectedInvoiceId || null);
                    showPrintToast(inv ? `Накладная ${inv.invoice_id} повторно распечатана` : "Накладная повторно распечатана");
                }, 40);
            }
        }

        setTimeout(() => {
            syncPrintStatusUI();
            mountReprintButtons();
        }, 50);
    }, true);

    setInterval(() => {
        syncPrintStatusUI();
        mountReprintButtons();
    }, 500);

    setTimeout(() => {
        syncPrintStatusUI();
        mountReprintButtons();
    }, 100);
})();

/* --- Ellipsis for search input placeholder (non-destructive addon) --- */
(function () {
    if (window.__armSearchEllipsisCss) return;
    window.__armSearchEllipsisCss = true;

    const style = document.createElement("style");
    style.textContent = `
        #armSavedInvoicesSearch {
            text-overflow: ellipsis !important;
            overflow: hidden !important;
            white-space: nowrap !important;
            min-width: 0 !important;
        }
        #armSavedInvoicesSearch::placeholder {
            text-overflow: ellipsis !important;
            overflow: hidden !important;
            white-space: nowrap !important;
        }
    `;
    document.head.appendChild(style);
})();

