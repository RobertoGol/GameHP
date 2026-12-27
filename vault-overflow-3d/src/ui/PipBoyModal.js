export class PipBoyModal {
  constructor(inputManager, eventBus) {
    this.input = inputManager;
    this.bus = eventBus;
    this.dialog = document.getElementById('pipboy-modal');
    this.views = {
      qna: document.getElementById('tab-qna'),
      chain: document.getElementById('tab-chain'),
      inv: document.getElementById('tab-inv')
    };

    this.#bindEvents();
  }

  #bindEvents() {
    this.bus.on('ui:toggle_pipboy', () => (this.dialog.open ? this.close() : this.open('qna')));
    this.bus.on('ui:open_pipboy', (tab) => this.open(tab));

    document.querySelectorAll('[data-action="pipboy"]').forEach(btn => {
      btn.addEventListener('click', () => this.open('qna'));
    });

    document.querySelectorAll('[data-close="pipboy-modal"]').forEach(btn => {
      btn.addEventListener('click', () => this.close());
    });

    document.querySelectorAll('.pip-tab').forEach(tabBtn => {
      tabBtn.addEventListener('click', () => this.switchTab(tabBtn.dataset.tab));
    });
  }

  open(tabName = 'qna') {
    this.dialog.showModal();
    this.input.uiBlocked = true;
    this.switchTab(tabName);
  }

  close() {
    this.dialog.close();
    this.input.uiBlocked = false;
  }

  switchTab(tabName) {
    document.querySelectorAll('.pip-tab').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    for (const [key, el] of Object.entries(this.views)) {
      el.hidden = key !== tabName;
    }
  }
}
