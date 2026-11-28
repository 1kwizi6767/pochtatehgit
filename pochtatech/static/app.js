let containersState = [];
let activeContainerId = null;
let invoiceItemsState = [];
let selectedInvoiceBarcodes = new Set();

// Переключение экранов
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

    if (screen === "containers") loadContainers();
    if (screen === "invoices") loadInvoiceItems();
}

// Поиск по карточкам
function filterCards(screenId, query) {
    const q = query.trim().toLowerCase();
    document.querySelectorAll(`#${screenId} .menu-item`).forEach(el => {
        el.style.display = el.textContent.toLowerCase().includes(q) ? "" : "none";
    });
}

// Цвет шкалы заполненности из палитры Figma
function getFillColor(percent) {
    if (percent < 25) return "#5CE68A";
    if (percent < 50) return "#B3D94C";
    if (percent < 75) return "#EAB338";
    if (percent < 90) return "#F27B53";
    return "#F25C93";
}

// ================= ЭКРАН 3: ЁМКОСТИ =================

async function loadContainers() {
    const res = await fetch("/api/containers");
    containersState = await res.json();
    if (!activeContainerId && containersState.length) {
        activeContainerId = containersState[0].id;
    }
    renderContainers();
}

function renderContainers() {
    const list = document.getElementById("containers-list");
    list.innerHTML = "";

    containersState.forEach(c => {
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

    const active = containersState.find(c => c.id === activeContainerId);
    if (!active) return;

    // Таблица вложений
    document.getElementById("container-items-count").textContent = active.items.length;
    const tbody = document.getElementById("container-items-tbody");
    tbody.innerHTML = active.items.map(it => `
        <tr>
            <td><input type="checkbox" class="cont-item-cb" value="${it.barcode}"></td>
            <td>${it.barcode}</td>
            <td>${it.type}</td>
            <td class="right">${Number(it.weight_g).toLocaleString("ru-RU")}</td>
        </tr>
    `).join("") || `<tr><td colspan="4" style="color:#888;text-align:center;">Нет вложений</td></tr>`;

    // Свойства справа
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

async function createNewContainer() {
    const res = await fetch("/api/containers", { method: "POST" });
    const created = await res.json();
    activeContainerId = created.id;
    await loadContainers();
}

async function addBarcodeToActiveContainer() {
    const input = document.getElementById("container-barcode-input");
    const barcode = input.value.trim();
    if (!barcode || !activeContainerId) return;

    const res = await fetch(`/api/containers/${activeContainerId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barcode })
    });
    if (!res.ok) {
        const err = await res.json();
        alert(err.detail || "Ошибка добавления");
        return;
    }
    input.value = "";
    await loadContainers();
}

async function removeSelectedContainerItems() {
    const barcodes = [...document.querySelectorAll(".cont-item-cb:checked")].map(el => el.value);
    if (!barcodes.length) return alert("Выберите вложения для исключения");

    await fetch(`/api/containers/${activeContainerId}/items`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barcodes })
    });
    await loadContainers();
}

async function saveContainerProps() {
    if (!activeContainerId) return;
    const tareModel = document.querySelector('input[name="tare_model"]:checked')?.value || "Стандартный";
    await fetch(`/api/containers/${activeContainerId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            content_type: document.getElementById("prop-content-type").value,
            direction: document.getElementById("prop-direction").value,
            container_type: document.getElementById("prop-container-type").value,
            tare_model: tareModel,
            seal_number: document.getElementById("prop-seal-number").value
        })
    });
    await loadContainers();
}

async function finalizeContainers() {
    const res = await fetch("/api/containers/finalize", { method: "POST" });
    const data = await res.json();
    alert(data.message);
    await loadContainers();
}

// ================= ЭКРАН 4: НАКЛАДНЫЕ =================

async function loadInvoiceItems() {
    const res = await fetch("/api/invoice-items");
    invoiceItemsState = await res.json();
    renderInvoiceTable();
}

function renderInvoiceTable() {
    const tbody = document.getElementById("invoice-tbody");
    tbody.innerHTML = "";

    const groups = {};
    const singles = [];

    invoiceItemsState.forEach(item => {
        if (item.group_id) {
            if (!groups[item.group_id]) groups[item.group_id] = [];
            groups[item.group_id].push(item);
        } else {
            singles.push(item);
        }
    });

    // Группы РПО
    Object.entries(groups).forEach(([groupId, items]) => {
        const groupWeight = items.reduce((acc, i) => acc + Number(i.weight_g), 0);
        const trGroup = document.createElement("tr");
        trGroup.className = "group-row";
        trGroup.innerHTML = `
            <td>▾ ${groupId}</td>
            <td>Группа РПО</td>
            <td class="right">${groupWeight.toLocaleString("ru-RU")}</td>
            <td></td>
        `;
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

    // Одиночные ёмкости (мешки)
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
    document.getElementById("invoice-total-places").textContent = invoiceItemsState.length;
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

async function addInvoiceBarcode() {
    const input = document.getElementById("invoice-barcode-input");
    const barcode = input.value.trim();
    if (!barcode) return;

    await fetch("/api/invoice-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barcode })
    });
    input.value = "";
    await loadInvoiceItems();
}

async function removeSelectedInvoiceItems() {
    if (!selectedInvoiceBarcodes.size) return;
    await fetch("/api/invoice-items", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barcodes: [...selectedInvoiceBarcodes] })
    });
    selectedInvoiceBarcodes.clear();
    await loadInvoiceItems();
}

async function submitInvoice() {
    const barcodes = invoiceItemsState.map(i => String(i.barcode));
    if (!barcodes.length) return alert("Добавьте хотя бы одно отправление");

    const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            destination: document.getElementById("invoice-destination").value,
            barcodes
        })
    });
    const data = await res.json();
    if (data.ok) {
        window.open(data.print_url, "_blank");
    }
}
