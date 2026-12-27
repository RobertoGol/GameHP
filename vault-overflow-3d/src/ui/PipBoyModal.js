export class PipBoyModal {
  constructor(inputManager, eventBus) {
    this.input = inputManager;
    this.bus = eventBus;
    this.lastTab = 'stat'; // Tab открывает последнюю вкладку (по умолчанию — СТАТУС, как в FO76)
    this.dialog = document.getElementById('pipboy-modal');
    this.views = {
      qna: document.getElementById('tab-qna'),
      stat: document.getElementById('tab-stat'),
      map: document.getElementById('tab-map'),
      chain: document.getElementById('tab-chain'),
      inv: document.getElementById('tab-inv')
    };

    this.#bindEvents();
    this.#startClock();
  }

  // Механические счётчики на корпусе (дата в стиле FO76: год +76 — 2102)
  #startClock() {
    const dateEl = document.getElementById('pipboy-date');
    const clockEl = document.getElementById('pipboy-clock');
    if (!dateEl || !clockEl) return;
    const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const tick = () => {
      const now = new Date();
      dateEl.textContent = `${String(now.getDate()).padStart(2, '0')} ${MONTHS[now.getMonth()]} ${now.getFullYear() + 76}`;
      clockEl.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    };
    tick();
    setInterval(tick, 1000);
  }

  #bindEvents() {
    this.bus.on('ui:toggle_pipboy', () => (this.dialog.open ? this.close() : this.open(this.lastTab)));
    this.bus.on('ui:open_pipboy', (tab) => this.open(tab));

    // Esc у <dialog> закрывает окно мимо нашего close() — снимаем блокировку ввода.
    this.dialog.addEventListener('close', () => {
      this.input.uiBlocked = false;
      this.bus.emit('pipboy:closed');
    });

    document.querySelectorAll('[data-action="pipboy"]').forEach((btn) => {
      btn.addEventListener('click', () => this.open(this.lastTab));
    });

    document.querySelectorAll('[data-close="pipboy-modal"]').forEach((btn) => {
      btn.addEventListener('click', () => this.close());
    });

    document.querySelectorAll('.pip-tab').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => this.switchTab(tabBtn.dataset.tab));
    });

    // Физические боковые кнопки на корпусе (как СТАТ/ITEM/DATA в FO76)
    document.querySelectorAll('.pip-side-btn').forEach((btn) => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
    });
  }

  open(tabName = 'stat') {
    if (!this.dialog.open) {
      try {
        this.dialog.showModal();
      } catch {
        return; // Уже открыто другим обработчиком
      }
    }
    this.input.uiBlocked = true;
    this.switchTab(tabName);
    this.bus.emit('pipboy:opened', tabName);
  }

  close() {
    if (this.dialog.open) this.dialog.close();
    this.input.uiBlocked = false;
  }

  switchTab(tabName) {
    this.lastTab = tabName;
    document.querySelectorAll('.pip-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    document.querySelectorAll('.pip-side-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    for (const [key, el] of Object.entries(this.views)) {
      el.hidden = key !== tabName;
    }
    this.bus.emit('pipboy:tab', tabName);
  }
}
