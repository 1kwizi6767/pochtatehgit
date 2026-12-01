(function () {
  "use strict";

  const state = {
    activeBagId: 1,
    activeShipmentShpi: "11102411167559",
    printTab: "f23",
    printedCount: 1,
    lastPrintedAt: "01.12.2026 · 14:36",
    reprintReason: "Замятие бумаги",
    bags: [
      {
        id: 1,
        title: "№ 1 Мешок",
        status: "Новая",
        contentType: "С рег. отправлениями",
        direction: "108978 ЛЦ ВНУКОВО-2 УАОСПП",
        bagType: "Мешок",
        tareModel: "Стандартный",
        seal: "018742",
        maxWeight: 10000
      }
    ],
    shipments: [
      { shpi: "11102411167559", type: "Посылка", weight: 1200, status: "warn", senderName: "Соколова Анна Викторовна", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "ул. Лесная, д. 12", recName: "Морозов Илья Сергеевич", recPhone: "", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004" },
      { shpi: "11102411167566", type: "Посылка", weight: 420, status: "ok", senderName: "Иванов Пётр Олегович", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "ул. Карла Маркса, д. 5", recName: "Смирнова Ольга Ивановна", recPhone: "+7 913 555-01-22", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004" },
      { shpi: "11102411167573", type: "Пакет", weight: 260, status: "ok", senderName: "Козлов Дмитрий Игоревич", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "ул. Байкальская, д. 18", recName: "Волкова Елена Петровна", recPhone: "+7 913 555-01-44", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004" },
      { shpi: "11102411167580", type: "Посылка", weight: 740, status: "err", senderName: "", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "", recName: "Новиков Артём Сергеевич", recPhone: "", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004" },
      { shpi: "11102411167597", type: "Посылка", weight: 520, status: "ok", senderName: "Петрова Мария Андреевна", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "ул. Мира, д. 9", recName: "Лебедев Кирилл Олегович", recPhone: "+7 913 555-01-91", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004" },
      { shpi: "11102411167603", type: "Пакет", weight: 180, status: "warn", senderName: "Фёдоров Алексей Павлович", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "ул. Лермонтова, д. 3", recName: "Орлова Дарья Викторовна", recPhone: "", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004" },
      { shpi: "11102411167610", type: "Посылка", weight: 960, status: "ok", senderName: "Сидоров Максим Евгеньевич", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "ул. Декабрьских Событий, д. 14", recName: "Кузнецова Анна Сергеевна", recPhone: "+7 913 555-02-11", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004" },
      { shpi: "11102411167627", type: "Посылка", weight: 610, status: "err", senderName: "", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "", recName: "Попов Сергей Николаевич", recPhone: "", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004" },
      { shpi: "11102411167634", type: "Пакет", weight: 330, status: "ok", senderName: "Зайцева Ирина Викторовна", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "ул. Советская, д. 41", recName: "Макаров Денис Андреевич", recPhone: "+7 913 555-03-19", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004" },
      { shpi: "11102411167641", type: "Посылка", weight: 450, status: "warn", senderName: "Егоров Павел Александрович", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "ул. Гоголя, д. 7", recName: "Николаева Юлия Олеговна", recPhone: "", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004" },
      { shpi: "11102411167658", type: "Посылка", weight: 780, status: "ok", senderName: "Андреева Светлана Игоревна", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "ул. Партизанская, д. 22", recName: "Громов Виктор Павлович", recPhone: "+7 913 555-04-55", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004" },
      { shpi: "11102411167665", type: "Пакет", weight: 260, status: "ok", senderName: "Белов Роман Сергеевич", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "ул. Кирова, д. 11", recName: "Тарасова Ксения Дмитриевна", recPhone: "+7 913 555-05-77", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004" }
    ],
    label: {
      shpi: "2112232218211232",
      from: "664003 · ОПС Иркутск 3",
      to: "200980 · АСЦ цех логистики",
      type: "Мешок",
      count: "12",
      mass: "6,710",
      seal: "018742",
      printer: "Принтер ярлыков",
      size: "100 × 70 мм"
    }
  };

  function makeBarcodeSvg(code, height) {
    const h = height || 48;
    let x = 0;
    let bars = "";
    for (let i = 0; i < 42; i++) {
      const w = ((i * 7 + code.charCodeAt(i % code.length)) % 3) + 1.5;
      bars += `<rect x="${x}" y="0" width="${w}" height="${h}" fill="#121826"/>`;
      x += w + ((i % 2 === 0) ? 2.5 : 1.8);
    }
    return `<svg viewBox="0 0 ${Math.ceil(x)} ${h}" style="width:100%;max-width:340px;height:${h}px;display:block;margin:0 auto">${bars}</svg>`;
  }

  function badgeInfo(status) {
    if (status === "ok") return { cls: "ok", text: "Данные заполнены" };
    if (status === "err") return { cls: "err", text: "Не хватает обязательных" };
    return { cls: "warn", text: "Дополнить данные" };
  }


  function isInOutgoingCard(el) {
    let box = el;
    for (let i = 0; i < 6 && box && box !== document.body; i++, box = box.parentElement) {
      const t = box.textContent || "";
      if (t.includes("Исходящая почта") && !t.includes("Входящая почта")) return true;
    }
    return false;
  }

  function markActiveMenuItems() {
    const titles = [
      "Создание ёмкостей",
      "Создание накладных для отправки",
      "Поиск и печать документов"
    ];
    document.querySelectorAll("div, span, a, p, h3, h4, li, button").forEach((el) => {
      if (el.closest("#fv2Overlay, #fv2ReprintModal")) return;
      if (el.children.length > 0) return;
      const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!titles.includes(txt)) return;
      if (!isInOutgoingCard(el)) return;

      el.classList.add("fv2-active-title");
      const row = el.closest("li, a, button, .operation-item, .menu-item, .card-item") || el.parentElement;
      if (row && (row.textContent || "").trim().length < 180) {
        row.classList.add("fv2-active-item");
      }
    });
  }

  function startMenuObserver() {
    markActiveMenuItems();
    const obs = new MutationObserver(() => markActiveMenuItems());
    obs.observe(document.body, { childList: true, subtree: true });
  }

  function ensureRoot() {
    if (document.getElementById("fv2Overlay")) return;
    const overlay = document.createElement("div");
    overlay.id = "fv2Overlay";
    overlay.className = "fv2-overlay";
    document.body.appendChild(overlay);

    const modal = document.createElement("div");
    modal.id = "fv2ReprintModal";
    modal.className = "fv2-modal-bg";
    document.body.appendChild(modal);

    startMenuObserver();

    document.addEventListener("click", (e) => {
      if (e.target.closest("#fv2Overlay, #fv2ReprintModal")) return;

      // 1. Кнопка «Создать накладную» внутри экрана создания накладных -> Печать (ф. 23а)
      const btn = e.target.closest("button, a");
      if (btn && /^Создать накладную$/i.test((btn.textContent || "").replace(/\s+/g, " ").trim())) {
        e.preventDefault();
        e.stopPropagation();
        state.printTab = "f23";
        openScreen("print");
        return;
      }

      // 2. Пункты меню в «Исходящей почте» (НЕ трогаем «Создание накладных для отправки»)
      let el = e.target;
      let matchedTxt = "";
      let matchedEl = null;
      for (let i = 0; i < 6 && el && el !== document.body; i++, el = el.parentElement) {
        const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (txt.length > 0 && txt.length < 140) {
          if (/Создание ёмкост|Формирование ёмкост|Поиск и печать документов/i.test(txt)) {
            matchedTxt = txt;
            matchedEl = el;
            break;
          }
        }
      }
      if (!matchedTxt || !isInOutgoingCard(matchedEl)) return;

      if (/Создание ёмкост|Формирование ёмкост/i.test(matchedTxt)) {
        e.preventDefault();
        e.stopPropagation();
        openScreen("bag");
      } else if (/Поиск и печать документов/i.test(matchedTxt)) {
        e.preventDefault();
        e.stopPropagation();
        state.printTab = "label";
        openScreen("print");
      }
    }, true);
  }

  function closeAll() {
    const ov = document.getElementById("fv2Overlay");
    if (ov) ov.classList.remove("open");
  }

  function openScreen(name) {
    ensureRoot();
    const ov = document.getElementById("fv2Overlay");
    ov.classList.add("open");
    if (name === "bag") renderBagScreen();
    if (name === "parcel") renderParcelScreen();
    if (name === "print") renderPrintScreen();
  }

  function renderBagScreen() {
    const ov = document.getElementById("fv2Overlay");
    state.shipments.forEach(s => { if (s.bagId === undefined) s.bagId = state.bags[0].id; });
    const activeShipments = state.shipments.filter(s => s.bagId === activeBag.id);
    const totalWeight = activeShipments.reduce((s, x) => s + Number(x.weight || 0), 0);
    const okCount = activeShipments.filter(s => s.status === "ok").length;
    const warnCount = activeShipments.filter(s => s.status === "warn").length;
    const errCount = activeShipments.filter(s => s.status === "err").length;
    const activeBag = state.bags.find(b => b.id === state.activeBagId) || state.bags[0];
    const pct = Math.min(100, Math.round((totalWeight / activeBag.maxWeight) * 100));

    ov.innerHTML = `
      <div class="fv2-wrap">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
          <div style="font-size:13px;color:#64748B">Главная / Создание ёмкости</div>
          <button type="button" class="fv2-btn fv2-btn-outline" id="fv2CloseBtn">← Вернуться в АРМ</button>
        </div>

        <div class="fv2-bag-grid">
          <div class="fv2-card">
            <h2 style="margin:0 0 12px;font-size:20px;font-weight:800">Ёмкости</h2>
            <div style="display:flex;gap:8px;margin-bottom:14px">
              <input id="fv2ScanShpi" class="fv2-input" placeholder="Отсканируйте ШИ" />
              <button type="button" class="fv2-btn fv2-btn-soft" id="fv2AddShpiBtn">Добавить</button>
            </div>
            ${state.bags.map(b => {
              const bItems = state.shipments.filter(s => s.bagId === b.id);
              const bWeight = bItems.reduce((sum, x) => sum + Number(x.weight || 0), 0);
              const bPct = Math.min(100, Math.round((bWeight / b.maxWeight) * 100));
              return `
              <div class="fv2-bag-item ${b.id === activeBag.id ? "" : "inactive"}" data-bag-id="${b.id}" style="cursor:pointer">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                  <strong style="font-size:16px">${b.title}</strong>
                  <span class="fv2-pill-new">${b.status}</span>
                </div>
                <div style="font-size:12px;color:#475569;line-height:1.5">
                  ${b.contentType}<br>Вложений: ${bItems.length}<br>${b.direction}
                </div>
                <div class="fv2-progress"><div style="width:${bPct}%"></div></div>
                <div style="font-size:12px;color:#64748B">${bWeight.toLocaleString("ru-RU")} г из ${b.maxWeight.toLocaleString("ru-RU")} г</div>
              </div>
            `;
            }).join("")}
            <div style="margin-top:24px;display:flex;flex-direction:column;gap:10px">
              <button type="button" class="fv2-btn fv2-btn-soft" id="fv2AddBagBtn">+ Добавить ещё ёмкость</button>
              <button type="button" class="fv2-btn fv2-btn-primary" id="fv2SubmitBagsBtn">Сформировать ёмкости</button>
            </div>
          </div>

          <div class="fv2-card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <h2 style="margin:0;font-size:20px;font-weight:800">Вложения в ёмкости</h2>
              <span class="fv2-pill-new" style="font-size:13px">${activeShipments.length}</span>
            </div>
            <div style="font-size:13px;color:#64748B;margin:6px 0 14px">
              ${okCount} заполнено · ${warnCount} дополнить · ${errCount} без обязательных
            </div>
            <div class="fv2-tbl-head">
              <div>ШИ</div><div>Вид</div><div>Вес, г</div><div>Данные</div>
            </div>
            <div id="fv2ShipmentsBody">
              ${activeShipments.map(s => {
                const b = badgeInfo(s.status);
                const isAct = s.shpi === state.activeShipmentShpi;
                return `
                  <div class="fv2-row ${isAct ? "active" : ""}" data-shpi="${s.shpi}">
                    <div>
                      <strong style="color:${isAct ? "#0055A6" : "#121826"}">${s.shpi}</strong>
                      ${isAct ? '<span class="fv2-row-link">Открыть карточку ›</span>' : ""}
                    </div>
                    <div>${s.type}</div>
                    <div>${Number(s.weight).toLocaleString("ru-RU")}</div>
                    <div><span class="fv2-badge ${b.cls}">${b.text}</span></div>
                  </div>
                `;
              }).join("")}
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:14px">
              <button type="button" class="fv2-btn fv2-btn-soft" id="fv2RemoveShpiBtn">Исключить вложения</button>
            </div>
          </div>

          <div class="fv2-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
              <h2 style="margin:0;font-size:20px;font-weight:800">${activeBag.title}</h2>
              <span class="fv2-pill-new">${activeBag.status}</span>
            </div>
            <div style="margin-bottom:12px">
              <label class="fv2-label">Вид вложения</label>
              <select class="fv2-select"><option>С рег. отправлениями</option><option>С простыми отправлениями</option></select>
            </div>
            <div style="margin-bottom:12px">
              <label class="fv2-label">Наименование направления</label>
              <select class="fv2-select"><option>${activeBag.direction}</option><option>200980 АСЦ цех логистики</option></select>
            </div>
            <div style="margin-bottom:12px">
              <label class="fv2-label">Вид ёмкости</label>
              <select class="fv2-select"><option>Мешок</option><option>Ящик</option><option>Контейнер</option></select>
            </div>
            <div style="margin-bottom:14px">
              <label class="fv2-label">Модель тары</label>
              <div style="display:flex;flex-direction:column;gap:8px;font-size:14px">
                <label><input type="radio" name="fv2Tare" checked> Стандартный</label>
                <label><input type="radio" name="fv2Tare"> Авиа</label>
                <label><input type="radio" name="fv2Tare"> Брезентовый</label>
              </div>
            </div>
            <div>
              <label class="fv2-label">Пломба №</label>
              <input class="fv2-input" value="${activeBag.seal}" placeholder="Введите номер" />
              <div style="font-size:11px;color:#64748B;margin-top:5px">Для свинцовой пломбы не заполняется</div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("fv2CloseBtn").onclick = closeAll;
    document.getElementById("fv2SubmitBagsBtn").onclick = () => {
      state.label.count = String(state.shipments.length);
      state.label.mass = (totalWeight / 1000).toFixed(3).replace(".", ",");
      openScreen("print");
    };
    document.getElementById("fv2AddShpiBtn").onclick = () => {
      const inp = document.getElementById("fv2ScanShpi");
      const code = (inp.value || "").trim() || ("1110241116" + Math.floor(7700 + Math.random() * 2000));
      state.shipments.unshift({ bagId: activeBag.id,
        shpi: code, type: "Посылка", weight: 480, status: "warn",
        senderName: "Соколова Анна Викторовна", senderCity: "Иркутск", senderIndex: "664003", senderAddr: "ул. Лесная, д. 12",
        recName: "Морозов Илья Сергеевич", recPhone: "", recCity: "Новосибирск", delivery: "Выдача в отделении", pvzIndex: "630004", pvz: "ОПС 630004"
      });
      state.activeShipmentShpi = code;
      renderBagScreen();
    };
    document.getElementById("fv2AddBagBtn").onclick = () => {
      const nextId = state.bags.length + 1;
      state.bags.push({ ...activeBag, id: nextId, title: `№ ${nextId} Мешок` });
      state.activeBagId = nextId;
      renderBagScreen();
    };
    document.getElementById("fv2RemoveShpiBtn").onclick = () => {
      if (state.shipments.length > 1) {
        state.shipments = state.shipments.filter(s => s.shpi !== state.activeShipmentShpi);
        state.activeShipmentShpi = state.shipments[0].shpi;
        renderBagScreen();
      }
    };
    ov.querySelectorAll(".fv2-row").forEach(row => {
      row.onclick = () => {
        const shpi = row.dataset.shpi;
        if (state.activeShipmentShpi === shpi) {
          openScreen("parcel");
        } else {
          state.activeShipmentShpi = shpi;
          renderBagScreen();
        }
      };
    });
  
    ov.querySelectorAll(".fv2-bag-item").forEach((el) => {
      el.addEventListener("click", () => {
        const found = state.bags.find(b => String(b.id) === String(el.dataset.bagId));
        if (found) {
          state.activeBagId = found.id;
          renderBagScreen();
        }
      });
    });
  }
  function renderParcelScreen() {
    const ov = document.getElementById("fv2Overlay");
    const s = state.shipments.find(x => x.shpi === state.activeShipmentShpi) || state.shipments[0];
    const b = badgeInfo(s.status);

    ov.innerHTML = `
      <div class="fv2-wrap">
        <div class="fv2-card">
          <button type="button" class="fv2-back" id="fv2BackToBag">← К созданию ёмкости</button>
          <h1 class="fv2-h1">Печать документов</h1>
          <p class="fv2-sub">ШИ ${s.shpi} · Ёмкость № ${state.activeBagId}</p>
          <div class="fv2-divider"></div>

          <div class="fv2-parcel-grid">
            <div style="display:flex;flex-direction:column;gap:16px">
              <div class="fv2-card">
                <h3 style="margin:0 0 14px">Отправление</h3>
                <div class="fv2-form-row-3">
                  <div><label class="fv2-label">ШИ / трек-номер *</label><input id="pShpi" class="fv2-input" value="${s.shpi}"></div>
                  <div><label class="fv2-label">Вид отправления *</label><select id="pType" class="fv2-select"><option ${s.type==="Посылка"?"selected":""}>Посылка</option><option ${s.type==="Пакет"?"selected":""}>Пакет</option></select></div>
                  <div><label class="fv2-label">Масса, г *</label><input id="pWeight" class="fv2-input" value="${s.weight}"></div>
                </div>
              </div>

              <div class="fv2-card">
                <h3 style="margin:0 0 14px">Отправитель</h3>
                <div class="fv2-form-row-2" style="margin-bottom:12px">
                  <div><label class="fv2-label">ФИО *</label><input id="pSenderName" class="fv2-input" value="${s.senderName}"></div>
                  <div><label class="fv2-label">Город отправки *</label><input id="pSenderCity" class="fv2-input" value="${s.senderCity}"></div>
                </div>
                <div class="fv2-form-row-2">
                  <div><label class="fv2-label">Индекс *</label><input id="pSenderIndex" class="fv2-input" value="${s.senderIndex}"></div>
                  <div><label class="fv2-label">Адрес отправителя *</label><input id="pSenderAddr" class="fv2-input" value="${s.senderAddr}"></div>
                </div>
              </div>

              <div class="fv2-card">
                <h3 style="margin:0 0 14px">Получатель и выдача</h3>
                <div class="fv2-form-row-2" style="margin-bottom:12px">
                  <div><label class="fv2-label">ФИО *</label><input id="pRecName" class="fv2-input" value="${s.recName}"></div>
                  <div><label class="fv2-label">Телефон</label><input id="pRecPhone" class="fv2-input ${s.recPhone ? "" : "warn-field"}" placeholder="Укажите при наличии" value="${s.recPhone}"></div>
                </div>
                <div class="fv2-form-row-3">
                  <div><label class="fv2-label">Город назначения *</label><input id="pRecCity" class="fv2-input" value="${s.recCity}"></div>
                  <div><label class="fv2-label">Способ доставки *</label><select class="fv2-select"><option>Выдача в отделении</option><option>Курьером</option></select></div>
                  <div><label class="fv2-label">Индекс пункта выдачи *</label><input class="fv2-input" value="${s.pvzIndex}"></div>
                </div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:16px">
              <div class="fv2-card">
                <h3 style="margin:0 0 12px">Заполненность данных</h3>
                <span class="fv2-badge ${b.cls}" style="margin-bottom:12px">${b.text}</span>
                <div style="font-size:13px;font-weight:700;margin-bottom:6px">${s.status === "err" ? "Заполните обязательные поля" : "Обязательные поля заполнены"}</div>
                ${!s.recPhone ? '<div style="font-size:13px;color:#64748B">• Не указан телефон получателя.</div>' : '<div style="font-size:13px;color:#166534">• Все данные заполнены полностью.</div>'}
              </div>
              <div class="fv2-card">
                <h3 style="margin:0 0 10px">В ёмкости</h3>
                <div style="font-size:24px;font-weight:800;margin-bottom:4px">№ ${state.activeBagId} · Мешок</div>
                <div style="font-size:13px;color:#64748B">108978 · ЛЦ Внуково-2</div>
              </div>
            </div>
          </div>

          <div class="fv2-divider"></div>
          <div style="display:flex;justify-content:flex-end;gap:10px">
            <button type="button" class="fv2-btn fv2-btn-outline" id="fv2CancelParcel">Отмена</button>
            <button type="button" class="fv2-btn fv2-btn-blue" id="fv2SaveParcel">Сохранить данные</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("fv2BackToBag").onclick = () => openScreen("bag");
    document.getElementById("fv2CancelParcel").onclick = () => openScreen("bag");
    document.getElementById("fv2SaveParcel").onclick = () => {
      s.type = document.getElementById("pType").value;
      s.weight = Number(document.getElementById("pWeight").value) || s.weight;
      s.senderName = document.getElementById("pSenderName").value.trim();
      s.senderAddr = document.getElementById("pSenderAddr").value.trim();
      s.recName = document.getElementById("pRecName").value.trim();
      s.recPhone = document.getElementById("pRecPhone").value.trim();
      if (!s.senderName || !s.senderAddr || !s.recName) s.status = "err";
      else if (!s.recPhone) s.status = "warn";
      else s.status = "ok";
      openScreen("bag");
    };
  }

  function renderPrintScreen() {
    const ov = document.getElementById("fv2Overlay");
    const isF23 = state.printTab === "f23";

    ov.innerHTML = `
      <div class="fv2-wrap">
        <div class="fv2-card">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <button type="button" class="fv2-back" id="fv2BackFromPrint">← Создание накладных</button>
            <button type="button" class="fv2-btn fv2-btn-outline" id="fv2ClosePrint">Закрыть</button>
          </div>
          <h1 class="fv2-h1">Печать документов</h1>
          <div class="fv2-tabs">
            <button type="button" class="fv2-tab ${isF23 ? "active" : ""}" id="tabF23">Накладная ф. 23а</button>
            <button type="button" class="fv2-tab ${!isF23 ? "active" : ""}" id="tabLabel">Ярлык ёмкости</button>
          </div>
          <div class="fv2-divider"></div>

          ${isF23 ? `
            <div class="fv2-print-grid">
              <div>
                <div class="fv2-card">
                  <h3 style="margin:0 0 14px">Настройки печати</h3>
                  <div style="margin-bottom:12px"><label class="fv2-label">Принтер</label><select class="fv2-select"><option>Принтер накладных</option><option>Принтер ярлыков</option></select></div>
                  <div style="margin-bottom:12px"><label class="fv2-label">Формат</label><select class="fv2-select"><option>A4 · книжный</option><option>A4 · альбомный</option></select></div>
                  <div style="margin-bottom:16px"><label class="fv2-label">Экземпляры</label><select class="fv2-select"><option>1</option><option>2</option><option>3</option></select></div>
                  <button type="button" class="fv2-btn fv2-btn-primary" style="width:100%" id="fv2PrintF23Btn">Печать</button>
                </div>
                <div class="fv2-printed-box">
                  <strong>Уже напечатано: ${state.printedCount}</strong>
                  <div style="color:#64748B;margin-top:4px">${state.lastPrintedAt}</div>
                </div>
              </div>

              <div class="fv2-preview-box">
                <div style="display:flex;justify-content:space-between;margin-bottom:16px">
                  <strong>Предпросмотр</strong><span style="font-size:13px;color:#64748B">1 лист · A4</span>
                </div>
                <div class="fv2-sheet-a4">
                  <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:12px">
                    <span>Почта России</span><span>Ф. 23а</span>
                  </div>
                  <div style="font-size:22px;font-weight:800;margin-bottom:12px">Накладная № 023</div>
                  ${makeBarcodeSvg("20098000000023", 44)}
                  <div style="text-align:center;font-size:12px;margin:6px 0 16px">20098000000023</div>
                  <div style="font-size:13px;line-height:1.8;margin-bottom:14px">
                    <div><span style="color:#64748B">Из:</span> ${state.label.from}</div>
                    <div><span style="color:#64748B">В адрес:</span> ${state.label.to}</div>
                    <div><span style="color:#64748B">Составлена:</span> 01.12.2026 · 14:35</div>
                  </div>
                  <div style="display:grid;grid-template-columns:1.8fr .8fr .6fr .8fr;background:#F1F5F9;padding:8px 10px;border-radius:6px;font-size:12px;font-weight:700">
                    <div>ШИ ёмкости</div><div>Вид</div><div>Влож.</div><div>Масса, кг</div>
                  </div>
                  <div style="display:grid;grid-template-columns:1.8fr .8fr .6fr .8fr;padding:10px;border-bottom:1px solid #E2E8F0;font-size:12px">
                    <div>${state.label.shpi}</div><div>${state.label.type}</div><div>${state.label.count}</div><div>${state.label.mass}</div>
                  </div>
                  <div style="font-size:13px;font-weight:700;margin:14px 0 60px">Итого: 1 ёмкость · ${state.label.count} вложений</div>
                  <div style="border-top:1px solid #E2E8F0;padding-top:10px;display:flex;justify-content:space-between;font-size:12px;color:#64748B">
                    <span>Сдал</span><span>Принял</span>
                  </div>
                </div>
              </div>
            </div>
          ` : `
            <div class="fv2-print-grid">
              <div class="fv2-card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
                  <h3 style="margin:0">Данные ярлыка</h3>
                  <span class="fv2-pill-new">Из данных ёмкости</span>
                </div>
                <div style="margin-bottom:10px"><label class="fv2-label">ШИ ёмкости</label><input id="lblShpi" class="fv2-input" value="${state.label.shpi}"></div>
                <div style="margin-bottom:10px"><label class="fv2-label">Откуда</label><input id="lblFrom" class="fv2-input" value="${state.label.from}"></div>
                <div style="margin-bottom:10px"><label class="fv2-label">Направление</label><input id="lblTo" class="fv2-input" value="${state.label.to}"></div>
                <div class="fv2-form-row-2" style="margin-bottom:10px">
                  <div><label class="fv2-label">Тип ёмкости</label><input id="lblType" class="fv2-input" value="${state.label.type}"></div>
                  <div><label class="fv2-label">Вложений</label><input id="lblCount" class="fv2-input" value="${state.label.count}"></div>
                </div>
                <div class="fv2-form-row-2" style="margin-bottom:14px">
                  <div><label class="fv2-label">Масса, кг</label><input id="lblMass" class="fv2-input" value="${state.label.mass}"></div>
                  <div><label class="fv2-label">Пломба</label><input id="lblSeal" class="fv2-input" value="${state.label.seal}"></div>
                </div>
                <button type="button" class="fv2-btn fv2-btn-primary" style="width:100%" id="fv2PrintLabelBtn">Печать ярлыка</button>
              </div>

              <div class="fv2-preview-box">
                <div style="display:flex;justify-content:space-between;margin-bottom:16px">
                  <strong>Предпросмотр</strong><span style="font-size:13px;color:#64748B">${state.label.size}</span>
                </div>
                <div class="fv2-label-card" id="fv2LabelPreview"></div>
              </div>
            </div>
          `}
        </div>
      </div>
    `;

        const backFromPrint = document.getElementById("fv2BackFromPrint");
    if (backFromPrint) {
      backFromPrint.onclick = () => {
        closeAll();
        const menuRow = Array.from(document.querySelectorAll(".fv2-active-item")).find(
          (el) => el.offsetParent !== null && (el.textContent || "").includes("Создание накладных для отправки")
        );
        if (menuRow) menuRow.click();
      };
    }
    document.getElementById("fv2ClosePrint").onclick = closeAll;
    document.getElementById("tabF23").onclick = () => { state.printTab = "f23"; renderPrintScreen(); };
    document.getElementById("tabLabel").onclick = () => { state.printTab = "label"; renderPrintScreen(); };

    if (isF23) {
      document.getElementById("fv2PrintF23Btn").onclick = () => openReprintModal();
    } else {
      const updatePreview = () => {
        state.label.shpi = document.getElementById("lblShpi").value;
        state.label.from = document.getElementById("lblFrom").value;
        state.label.to = document.getElementById("lblTo").value;
        state.label.type = document.getElementById("lblType").value;
        state.label.count = document.getElementById("lblCount").value;
        state.label.mass = document.getElementById("lblMass").value;
        state.label.seal = document.getElementById("lblSeal").value;
        const parts = state.label.to.split("·");
        document.getElementById("fv2LabelPreview").innerHTML = `
          <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:14px">
            <span>Почта России</span><span>${state.label.type}</span>
          </div>
          <div style="font-size:12px;color:#64748B">Направление</div>
          <div style="font-size:32px;font-weight:800;line-height:1.1">${(parts[0] || "").trim()}</div>
          <div style="font-size:16px;font-weight:700;margin:4px 0 8px">${(parts[1] || "").trim()}</div>
          <div style="font-size:13px;color:#475569;margin-bottom:14px">Из: ${state.label.from}</div>
          <div style="border-top:1px solid #E2E8F0;border-bottom:1px solid #E2E8F0;padding:14px 0;margin-bottom:12px">
            ${makeBarcodeSvg(state.label.shpi, 54)}
            <div style="text-align:center;font-weight:700;margin-top:8px">${state.label.shpi}</div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600">
            <span>${state.label.count} вложений</span><span>${state.label.mass} кг</span><span>Пломба ${state.label.seal}</span>
          </div>
        `;
      };
      ["lblShpi","lblFrom","lblTo","lblType","lblCount","lblMass","lblSeal"].forEach(id => {
        document.getElementById(id).addEventListener("input", updatePreview);
      });
      updatePreview();
      document.getElementById("fv2PrintLabelBtn").onclick = () => alert("Ярлык ёмкости отправлен на принтер ярлыков.");
    }
  
    const backBtn = document.getElementById("fv2BackFromPrint");
    if (backBtn) {
      const cleanBtn = backBtn.cloneNode(true);
      backBtn.replaceWith(cleanBtn);
      cleanBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeAll();
        const menuRow = Array.from(document.querySelectorAll(".fv2-active-item, li, a, button, div")).find(
          (el) => el.offsetParent !== null &&
                  el.children.length <= 4 &&
                  (el.textContent || "").trim().startsWith("Создание накладных для отправки")
        );
        if (menuRow) menuRow.click();
      });
    }
  }
  function openReprintModal() {
    const modal = document.getElementById("fv2ReprintModal");
    const reasons = ["Замятие бумаги", "Дефект отпечатка", "Документ не распечатался", "Другая причина"];
    modal.innerHTML = `
      <div class="fv2-modal">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
          <h2 style="margin:0;font-size:20px;font-weight:800">Повторная печать</h2>
          <button type="button" class="fv2-btn fv2-btn-soft" style="padding:6px 10px" id="fv2CloseModal">✕</button>
        </div>
        <div style="font-size:13px;font-weight:700;margin-bottom:10px">Причина повторной печати</div>
        ${reasons.map(r => `
          <label class="fv2-radio-opt ${state.reprintReason === r ? "selected" : ""}">
            <input type="radio" name="fv2Reason" value="${r}" ${state.reprintReason === r ? "checked" : ""}> ${r}
          </label>
        `).join("")}
        <div style="margin:14px 0">
          <label class="fv2-label">Комментарий (необязательно)</label>
          <textarea class="fv2-textarea" rows="3">Лист застрял в принтере.</textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px">
          <button type="button" class="fv2-btn fv2-btn-outline" id="fv2CancelReprint">Отмена</button>
          <button type="button" class="fv2-btn fv2-btn-primary" id="fv2ConfirmReprint">Напечатать повторно</button>
        </div>
      </div>
    `;
    modal.classList.add("open");
    modal.querySelectorAll('input[name="fv2Reason"]').forEach(inp => {
      inp.onchange = () => { state.reprintReason = inp.value; openReprintModal(); };
    });
    const closeM = () => modal.classList.remove("open");
    document.getElementById("fv2CloseModal").onclick = closeM;
    document.getElementById("fv2CancelReprint").onclick = closeM;
    document.getElementById("fv2ConfirmReprint").onclick = () => {
      state.printedCount += 1;
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      state.lastPrintedAt = `01.12.2026 · ${hh}:${mm}`;
      closeM();
      renderPrintScreen();
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensureRoot);
  } else {
    ensureRoot();
  }
})();
