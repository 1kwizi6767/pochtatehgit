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
