(function () {
      'use strict';

      // -------------------- НАЧАЛЬНЫЕ ДАННЫЕ --------------------
      const STORAGE_KEY = 'rfid_stationary_scanner_settings_v2';

      const DEFAULT_SHIPMENTS = [
        { shpi: '66400107000112', type: 'Мелкий пакет', scanned: false },
        { shpi: '66400107000101', type: 'Посылка', scanned: true },
        { shpi: '66400107000102', type: 'Посылка', scanned: true },
        { shpi: '66400107000103', type: 'Мелкий пакет', scanned: true },
        { shpi: '66400107000104', type: 'Посылка', scanned: true },
        { shpi: '66400107000105', type: 'Мелкий пакет', scanned: true },
        { shpi: '66400107000106', type: 'Посылка', scanned: true },
        { shpi: '66400107000107', type: 'Мелкий пакет', scanned: true },
        { shpi: '66400107000108', type: 'Посылка', scanned: true },
        { shpi: '66400107000109', type: 'Мелкий пакет', scanned: true },
        { shpi: '66400107000110', type: 'Посылка', scanned: true },
        { shpi: '66400107000111', type: 'Мелкий пакет', scanned: true },
      ];

      const DEFAULT_SETTINGS = {
        antenna: 'Порт 1',
        power: '18 дБм',
        trigger: 'Вручную',
        window: '3 с',
        repeats: 'Один раз на EPC',
        sound: 'При расхождении',
        profile: 'Авто',
        rssiFilter: 'Выключен',
        sensitivity: 'По профилю',
        expected: 'По реестру',
        extra: 'Показывать',
        interval: 'По профилю',
      };

      const SCREEN_TITLES = {
        batch: 'Подсчёт партии',
        check: 'Проверка работы',
        settings: 'Настройки',
      };

      // -------------------- СОСТОЯНИЕ --------------------
      let currentScreen = 'batch';
      let isOnline = true;
      let shipments = DEFAULT_SHIPMENTS.map(item => ({ ...item }));
      let extraTags = 0;
      let settings = loadSettings();
      let isTestRunning = false;
      let isRechecking = false;
      let checkLogs = [
        { time: '14:27:08', title: 'Тестовая метка', result: '5 из 5' },
        { time: '14:27:01', title: `Антенна · ${settings.antenna.toLowerCase()}`, result: 'Активна' },
        { time: '14:26:58', title: 'Связь с платформой', result: 'Установлена' },
      ];

      // -------------------- DOM-ЭЛЕМЕНТЫ --------------------
      const headerTitle = document.getElementById('headerTitle');
      const btnOpenMenu = document.getElementById('btnOpenMenu');
      const btnCloseMenu = document.getElementById('btnCloseMenu');
      const drawerContainer = document.getElementById('drawerContainer');
      const drawerOverlay = document.getElementById('drawerOverlay');
      const drawerPanel = document.getElementById('drawerPanel');
      const navItems = document.querySelectorAll('.nav-item');

      const btnConnectionStatus = document.getElementById('btnConnectionStatus');
      const statusDot = document.getElementById('statusDot');
      const statusText = document.getElementById('statusText');

      const screens = {
        batch: document.getElementById('screen-batch'),
        check: document.getElementById('screen-check'),
        settings: document.getElementById('screen-settings'),
      };

      // Экран 1
      const batchCountText = document.getElementById('batchCountText');
      const batchProgressBar = document.getElementById('batchProgressBar');
      const batchMissingCount = document.getElementById('batchMissingCount');
      const batchExtraCount = document.getElementById('batchExtraCount');
      const registryTotalText = document.getElementById('registryTotalText');
      const shipmentsList = document.getElementById('shipmentsList');
      const btnRecheck = document.getElementById('btnRecheck');
      const iconRecheck = document.getElementById('iconRecheck');
      const textRecheck = document.getElementById('textRecheck');
      const btnScanBarcode = document.getElementById('btnScanBarcode');

      // Модалка штрихкода
      const barcodeModal = document.getElementById('barcodeModal');
      const btnCloseBarcodeModal = document.getElementById('btnCloseBarcodeModal');
      const btnCancelBarcode = document.getElementById('btnCancelBarcode');
      const barcodeInput = document.getElementById('barcodeInput');
      const btnFillMissingShpi = document.getElementById('btnFillMissingShpi');
      const btnResetBatch = document.getElementById('btnResetBatch');
      const btnConfirmBarcode = document.getElementById('btnConfirmBarcode');

      // Экран 2
      const checkAntennaLabel = document.getElementById('checkAntennaLabel');
      const checkReadsValue = document.getElementById('checkReadsValue');
      const checkRssiValue = document.getElementById('checkRssiValue');
      const btnRunTest = document.getElementById('btnRunTest');
      const textRunTest = document.getElementById('textRunTest');
      const checkLogList = document.getElementById('checkLogList');

      // Экран 3
      const settingFields = {
        antenna: document.getElementById('setAntenna'),
        power: document.getElementById('setPower'),
        trigger: document.getElementById('setTrigger'),
        window: document.getElementById('setWindow'),
        repeats: document.getElementById('setRepeats'),
        sound: document.getElementById('setSound'),
        profile: document.getElementById('setProfile'),
        rssiFilter: document.getElementById('setRssiFilter'),
        sensitivity: document.getElementById('setSensitivity'),
        expected: document.getElementById('setExpected'),
        extra: document.getElementById('setExtra'),
        interval: document.getElementById('setInterval'),
      };
      const btnSaveSettings = document.getElementById('btnSaveSettings');

      // Toast
      const toast = document.getElementById('toast');
      const toastText = document.getElementById('toastText');
      const toastUndoBtn = document.getElementById('toastUndoBtn');
      let toastTimer = null;
      let currentUndoAction = null;

      // -------------------- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ --------------------
      function loadSettings() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return { ...DEFAULT_SETTINGS };
          const parsed = JSON.parse(raw);
          return { ...DEFAULT_SETTINGS, ...parsed };
        } catch (err) {
          return { ...DEFAULT_SETTINGS };
        }
      }

      function saveSettingsToStorage(data) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (err) {
          // Игнорируем ограничения localStorage в изолированной среде
        }
      }

      function showToast(message, undoCallback = null) {
        toastText.textContent = message;
        currentUndoAction = undoCallback;

        if (typeof undoCallback === 'function') {
          toastUndoBtn.classList.remove('hidden');
        } else {
          toastUndoBtn.classList.add('hidden');
        }

        toast.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
        toast.classList.add('opacity-100', 'translate-y-0', 'pointer-events-auto');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          hideToast();
        }, undoCallback ? 4200 : 2600);
      }

      function hideToast() {
        toast.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
        toast.classList.remove('opacity-100', 'translate-y-0', 'pointer-events-auto');
        currentUndoAction = null;
      }

      toastUndoBtn.addEventListener('click', () => {
        if (typeof currentUndoAction === 'function') {
          const action = currentUndoAction;
          hideToast();
          action();
        }
      });

      function formatTimeNow() {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        return `${hh}:${mm}:${ss}`;
      }

      // -------------------- НАВИГАЦИЯ И ВЫДВИЖНОЕ МЕНЮ --------------------
      function openMenu() {
        drawerContainer.classList.remove('pointer-events-none');
        drawerContainer.classList.add('pointer-events-auto');
        drawerOverlay.classList.remove('opacity-0');
        drawerOverlay.classList.add('opacity-100');
        drawerPanel.classList.remove('-translate-x-full');
        drawerPanel.classList.add('translate-x-0');
      }

      function closeMenu() {
        drawerOverlay.classList.add('opacity-0');
        drawerOverlay.classList.remove('opacity-100');
        drawerPanel.classList.add('-translate-x-full');
        drawerPanel.classList.remove('translate-x-0');
        setTimeout(() => {
          drawerContainer.classList.add('pointer-events-none');
          drawerContainer.classList.remove('pointer-events-auto');
        }, 250);
      }

      function updateNavStyles() {
        const checkSvg = `
          <svg class="w-5 h-5 text-brand-header shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        `;
        const chevronSvg = `
          <svg class="w-5 h-5 text-brand-ink/70 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        `;

        navItems.forEach(item => {
          const isActive = item.dataset.screen === currentScreen;
          const indicator = item.querySelector('.nav-indicator');
          if (isActive) {
            item.classList.add('bg-brand-badgeBg', 'text-brand-header', 'border', 'border-transparent');
            item.classList.remove('bg-white', 'text-brand-ink', 'border-brand-btnBorder', 'hover:bg-slate-50');
            if (indicator) indicator.innerHTML = checkSvg;
          } else {
            item.classList.remove('bg-brand-badgeBg', 'text-brand-header', 'border-transparent');
            item.classList.add('bg-white', 'text-brand-ink', 'border', 'border-brand-btnBorder', 'hover:bg-slate-50');
            if (indicator) indicator.innerHTML = chevronSvg;
          }
        });
      }

      function switchScreen(screenName) {
        if (!screens[screenName]) return;
        currentScreen = screenName;
        headerTitle.textContent = SCREEN_TITLES[screenName];

        Object.keys(screens).forEach(key => {
          if (key === screenName) {
            screens[key].classList.remove('hidden');
            screens[key].classList.add('flex');
          } else {
            screens[key].classList.add('hidden');
            screens[key].classList.remove('flex');
          }
        });

        updateNavStyles();
        closeMenu();
      }

      btnOpenMenu.addEventListener('click', openMenu);
      btnCloseMenu.addEventListener('click', closeMenu);
      drawerOverlay.addEventListener('click', closeMenu);

      navItems.forEach(item => {
        item.addEventListener('click', () => {
          switchScreen(item.dataset.screen);
        });
      });

      // -------------------- СТАТУС СВЯЗИ --------------------
      btnConnectionStatus.addEventListener('click', () => {
        isOnline = !isOnline;
        if (isOnline) {
          btnConnectionStatus.classList.remove('bg-amber-100', 'text-amber-900');
          btnConnectionStatus.classList.add('bg-brand-pillBg', 'text-brand-header');
          statusDot.classList.remove('bg-amber-600');
          statusDot.classList.add('bg-brand-header');
          statusText.textContent = 'На связи';
          showToast('Связь с платформой восстановлена');
        } else {
          btnConnectionStatus.classList.remove('bg-brand-pillBg', 'text-brand-header');
          btnConnectionStatus.classList.add('bg-amber-100', 'text-amber-900');
          statusDot.classList.remove('bg-brand-header');
          statusDot.classList.add('bg-amber-600');
          statusText.textContent = 'Нет связи';
          showToast('Нет связи с платформой (автономный режим)');
        }
      });

      // -------------------- ЭКРАН 1: ПОДСЧЁТ ПАРТИИ --------------------
      function renderBatchScreen() {
        const total = shipments.length;
        const scannedCount = shipments.filter(s => s.scanned).length;
        const missingCount = total - scannedCount;
        const percent = total > 0 ? Math.round((scannedCount / total) * 10000) / 100 : 0;

        batchCountText.textContent = `${scannedCount} из ${total}`;
        batchProgressBar.style.width = `${percent}%`;
        batchMissingCount.textContent = String(missingCount);
        batchExtraCount.textContent = String(extraTags);
        registryTotalText.textContent = `В реестре: ${total}`;

        // Сортируем: несчитанные всегда сверху
        const sorted = [...shipments].sort((a, b) => Number(a.scanned) - Number(b.scanned));

        if (sorted.length === 0) {
          shipmentsList.innerHTML = `
            <div class="py-10 text-center text-brand-muted text-[15px] font-medium">
              Список отправлений пуст
            </div>
          `;
          return;
        }

        const deleteBtnHtml = (shpi) => `
          <button
            type="button"
            data-delete-shpi="${shpi}"
            class="btn-delete-shipment w-8 h-8 rounded-lg flex items-center justify-center text-[#9CA3AF] opacity-50 hover:opacity-100 hover:text-[#DC2626] active:scale-95 transition shrink-0 cursor-pointer"
            title="Удалить отправление"
            aria-label="Удалить отправление ${shpi}"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        `;

        shipmentsList.innerHTML = sorted.map(item => {
          if (!item.scanned) {
            return `
              <div
                data-shpi="${item.shpi}"
                class="shipment-row-unscanned bg-brand-warnBg hover:brightness-[0.98] transition rounded-xl px-4 py-3.5 flex items-center justify-between gap-2 md:grid md:grid-cols-[1.2fr_1fr_220px_32px] md:gap-4 cursor-pointer"
                title="Нажмите, чтобы подтвердить по штрихкоду"
              >
                <div class="flex flex-col md:contents min-w-0">
                  <div class="font-bold text-brand-ink text-[15px] md:text-[17px] tracking-wide truncate">${item.shpi}</div>
                  <div class="text-brand-ink/80 text-[13px] md:text-[16px] md:text-brand-ink font-medium mt-0.5 md:mt-0 truncate">${item.type}</div>
                </div>
                <div class="flex items-center justify-end gap-1.5 md:contents">
                  <div class="flex items-center justify-end md:justify-center">
                    <span class="font-bold text-brand-warnText text-[14px] md:text-[16px] whitespace-nowrap">Не считано</span>
                  </div>
                  <div class="flex items-center justify-end">
                    ${deleteBtnHtml(item.shpi)}
                  </div>
                </div>
              </div>
            `;
          }
          return `
            <div class="bg-brand-rowBg rounded-xl px-4 py-2.5 md:py-2.5 flex items-center justify-between gap-2 md:grid md:grid-cols-[1.2fr_1fr_220px_32px] md:gap-4">
              <div class="flex flex-col md:contents min-w-0">
                <div class="font-bold text-brand-ink text-[15px] md:text-[17px] tracking-wide truncate">${item.shpi}</div>
                <div class="text-brand-ink/75 text-[13px] md:text-[16px] md:text-brand-ink font-medium mt-0.5 md:mt-0 truncate">${item.type}</div>
              </div>
              <div class="flex items-center justify-end gap-1.5 md:contents">
                <div class="flex items-center justify-end md:justify-stretch">
                  <span class="bg-brand-badgeBg text-brand-header font-bold text-[13px] md:text-[15px] rounded-lg px-3 md:px-3.5 py-2 md:w-full flex items-center justify-center gap-1.5 md:gap-2 whitespace-nowrap">
                    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>Считано</span>
                  </span>
                </div>
                <div class="flex items-center justify-end">
                  ${deleteBtnHtml(item.shpi)}
                </div>
              </div>
            </div>
          `;
        }).join('');

        // Клик по несчитанной строке открывает модалку с предзаполненным ШПИ
        shipmentsList.querySelectorAll('.shipment-row-unscanned').forEach(row => {
          row.addEventListener('click', () => {
            openBarcodeModal(row.dataset.shpi);
          });
        });

        // Клик по крестику удаляет отправление с возможностью отмены
        shipmentsList.querySelectorAll('.btn-delete-shipment').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const shpiToDelete = btn.dataset.deleteShpi;
            const index = shipments.findIndex(s => s.shpi === shpiToDelete);
            if (index === -1) return;

            const [removedItem] = shipments.splice(index, 1);
            renderBatchScreen();

            showToast(`Отправление ${removedItem.shpi} удалено`, () => {
              shipments.splice(index, 0, removedItem);
              renderBatchScreen();
              showToast('Удаление отменено');
            });
          });
        });
      }

      // Кнопка «Повторить сверку»
      btnRecheck.addEventListener('click', () => {
        if (isRechecking) return;
        isRechecking = true;
        iconRecheck.classList.add('animate-spin-fast');
        textRecheck.textContent = 'Сверка меток...';
        btnRecheck.disabled = true;

        setTimeout(() => {
          isRechecking = false;
          iconRecheck.classList.remove('animate-spin-fast');
          textRecheck.textContent = 'Повторить сверку';
          btnRecheck.disabled = false;

          const missing = shipments.filter(s => !s.scanned).length;
          if (missing === 0) {
            showToast('Сверка завершена: все отправления подтверждены');
          } else {
            showToast(`Сверка завершена: не считано ${missing} шт.`);
          }
        }, 1200);
      });

      // Модальное окно штрихкода
      function openBarcodeModal(prefillValue = '') {
        barcodeInput.value = prefillValue;
        barcodeModal.classList.remove('hidden');
        barcodeModal.classList.add('flex');
        setTimeout(() => barcodeInput.focus(), 50);
      }

      function closeBarcodeModal() {
        barcodeModal.classList.add('hidden');
        barcodeModal.classList.remove('flex');
      }

      function handleConfirmBarcode() {
        const value = barcodeInput.value.trim();
        if (!value) {
          showToast('Введите или отсканируйте ШПИ');
          barcodeInput.focus();
          return;
        }

        const existing = shipments.find(s => s.shpi === value);
        if (existing) {
          if (existing.scanned) {
            showToast(`ШПИ ${value} уже подтверждён`);
          } else {
            existing.scanned = true;
            renderBatchScreen();
            showToast(`Отправление ${value} подтверждено`);
          }
        } else {
          extraTags += 1;
          renderBatchScreen();
          showToast(`ШПИ ${value} не найден в реестре (лишняя метка)`);
        }

        closeBarcodeModal();
      }

      btnScanBarcode.addEventListener('click', () => openBarcodeModal(''));
      btnCloseBarcodeModal.addEventListener('click', closeBarcodeModal);
      btnCancelBarcode.addEventListener('click', closeBarcodeModal);
      barcodeModal.addEventListener('click', (e) => {
        if (e.target === barcodeModal) closeBarcodeModal();
      });

      btnFillMissingShpi.addEventListener('click', () => {
        const missingItem = shipments.find(s => !s.scanned);
        barcodeInput.value = missingItem ? missingItem.shpi : '66400107000112';
        barcodeInput.focus();
      });

      btnResetBatch.addEventListener('click', () => {
        shipments = DEFAULT_SHIPMENTS.map(item => ({ ...item }));
        extraTags = 0;
        renderBatchScreen();
        closeBarcodeModal();
        showToast('Партия сброшена к исходному состоянию');
      });

      btnConfirmBarcode.addEventListener('click', handleConfirmBarcode);
      barcodeInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleConfirmBarcode();
      });

      // -------------------- ЭКРАН 2: ПРОВЕРКА РАБОТЫ --------------------
      function renderCheckLogs() {
        checkLogList.innerHTML = checkLogs.map(entry => `
          <div class="py-3.5 flex items-center justify-between gap-3 text-[15px] md:text-[17px]">
            <div class="flex items-center gap-4 md:gap-8 min-w-0">
              <span class="text-brand-muted font-medium tabular-nums shrink-0">${entry.time}</span>
              <span class="text-brand-ink font-medium truncate">${entry.title}</span>
            </div>
            <span class="text-brand-header font-bold shrink-0">${entry.result}</span>
          </div>
        `).join('');
      }

      function syncAntennaLabel() {
        checkAntennaLabel.textContent = `Антенна · ${settings.antenna.toLowerCase()}`;
      }

      btnRunTest.addEventListener('click', () => {
        if (isTestRunning) return;
        isTestRunning = true;
        btnRunTest.disabled = true;
        textRunTest.textContent = 'Идёт тест...';

        let step = 0;
        const totalSteps = 5;
        let peakRssi = -68;
        checkReadsValue.textContent = `0 из ${totalSteps}`;
        checkRssiValue.textContent = '— дБм';

        const intervalId = setInterval(() => {
          step += 1;
          const currentRssi = -(50 + Math.floor(Math.random() * 8));
          if (currentRssi > peakRssi) peakRssi = currentRssi;

          checkReadsValue.textContent = `${step} из ${totalSteps}`;
          checkRssiValue.textContent = `−${Math.abs(peakRssi)} дБм`;

          if (step >= totalSteps) {
            clearInterval(intervalId);
            isTestRunning = false;
            btnRunTest.disabled = false;
            textRunTest.textContent = 'Запустить тест';

            checkLogs.unshift({
              time: formatTimeNow(),
              title: 'Тестовая метка',
              result: `${step} из ${totalSteps}`,
            });
            renderCheckLogs();
            showToast(`Тест завершён: ${step} из ${totalSteps} (RSSI −${Math.abs(peakRssi)} дБм)`);
          }
        }, 380);
      });

      // -------------------- ЭКРАН 3: НАСТРОЙКИ --------------------
      function populateSettingsForm() {
        Object.keys(settingFields).forEach(key => {
          const el = settingFields[key];
          if (el && settings[key] !== undefined) {
            el.value = settings[key];
          }
        });
      }

      btnSaveSettings.addEventListener('click', () => {
        Object.keys(settingFields).forEach(key => {
          const el = settingFields[key];
          if (el) settings[key] = el.value;
        });

        saveSettingsToStorage(settings);
        syncAntennaLabel();
        showToast('Настройки сохранены');
      });

      // Закрытие модалки и меню по клавише Escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (!barcodeModal.classList.contains('hidden')) {
            closeBarcodeModal();
          } else if (drawerPanel.classList.contains('translate-x-0')) {
            closeMenu();
          }
        }
      });

      // -------------------- ИНИЦИАЛИЗАЦИЯ --------------------
      populateSettingsForm();
      syncAntennaLabel();
      renderBatchScreen();
      renderCheckLogs();
      updateNavStyles();
    })();

// ==================== ИНТЕГРАЦИЯ С BACKEND API (FASTAPI) ====================
(function () {
  const isLocalBackend = window.location.protocol !== "file:" && !window.location.hostname.endsWith("github.io");
  if (!isLocalBackend) return;

  async function apiCall(url, options) {
    try {
      const res = await fetch(url, Object.assign({ headers: { "Content-Type": "application/json" } }, options));
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    }
  }

  const btnSave = document.getElementById("btnSaveSettings");
  if (btnSave) {
    btnSave.addEventListener("click", () => {
      const payload = {
        antenna: document.getElementById("setAntenna")?.value,
        power: document.getElementById("setPower")?.value,
        trigger: document.getElementById("setTrigger")?.value,
        window: document.getElementById("setWindow")?.value,
        repeats: document.getElementById("setRepeats")?.value,
        sound: document.getElementById("setSound")?.value,
        profile: document.getElementById("setProfile")?.value,
        rssiFilter: document.getElementById("setRssiFilter")?.value,
        sensitivity: document.getElementById("setSensitivity")?.value,
        expected: document.getElementById("setExpected")?.value,
        extra: document.getElementById("setExtra")?.value,
        interval: document.getElementById("setInterval")?.value,
      };
      apiCall("/api/settings", { method: "POST", body: JSON.stringify(payload) });
    });
  }

  const btnConfirm = document.getElementById("btnConfirmBarcode");
  if (btnConfirm) {
    btnConfirm.addEventListener("click", () => {
      const shpi = (document.getElementById("barcodeInput")?.value || "").trim();
      if (shpi) {
        apiCall("/api/batch/scan", { method: "POST", body: JSON.stringify({ shpi }) });
      }
    });
  }

  const btnRecheck = document.getElementById("btnRecheck");
  if (btnRecheck) {
    btnRecheck.addEventListener("click", () => {
      apiCall("/api/batch/recheck", { method: "POST" });
    });
  }
})();
