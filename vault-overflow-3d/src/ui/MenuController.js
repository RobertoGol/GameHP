// Меню игры: главное меню (стартовый экран с attract-камерой), пауза по ESC,
// общие панели настроек и помощи. Состояние — mode: 'main' | 'game' | 'pause';
// настройки/помощь открываются поверх главного меню или паузы и запоминают,
// куда вернуться. Все переходы блокируют ввод (input.uiBlocked/menuOpen),
// чтобы WASD/Tab не протекали в мир сквозь меню.
import { loadSettings, saveSettings, normalizeSettings, safeLocalStorage } from '../core/Settings.js';

export class MenuController {
  constructor(bus, input) {
    this.bus = bus;
    this.input = input;
    this.mode = 'main';
    this.settingsOpen = false;
    this.helpOpen = false;
    this._returnTo = 'main';
    this._nameDirty = false;

    this.storage = safeLocalStorage();
    this.settings = loadSettings(this.storage);

    this.mainEl = document.getElementById('main-menu');
    this.pauseEl = document.getElementById('pause-menu');
    this.settingsEl = document.getElementById('settings-panel');
    this.helpEl = document.getElementById('help-panel');
    this.connEl = document.getElementById('menu-conn-status');
    this.nameInput = document.getElementById('menu-name-input');

    this.controls = {
      sound: document.getElementById('set-sound'),
      volume: document.getElementById('set-volume'),
      volumeVal: document.getElementById('set-volume-val'),
      sens: document.getElementById('set-sens'),
      sensVal: document.getElementById('set-sens-val'),
      invert: document.getElementById('set-invert'),
      quality: document.getElementById('set-quality')
    };

    this.#bindButtons();
    this.#bindSettings();
    this.#bindKeys();
    this.nameInput?.addEventListener('input', () => { this._nameDirty = true; });

    bus.on('net:connected', () => this.setConnection(true));
    bus.on('net:disconnected', () => this.setConnection(false));
    bus.on('input:menu_toggle', () => this.togglePause());

    this.#refreshSettingsControls();
    this.#syncUI();
  }

  get isMainMenu() {
    return this.mode === 'main';
  }

  /** В игре ли сейчас игрок (без открытых поверх панелей). */
  get inGame() {
    return this.mode === 'game' && !this.settingsOpen && !this.helpOpen;
  }

  #bindButtons() {
    document.querySelectorAll('[data-menu-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.bus.emit('menu:click');
        switch (btn.dataset.menuAction) {
          case 'play': this.startGame(); break;
          case 'resume': this.closePause(); break;
          case 'settings': this.openSettings(); break;
          case 'settings-back': this.closeSettings(); break;
          case 'help': this.openHelp(); break;
          case 'help-back': this.closeHelp(); break;
          case 'main': this.toMainMenu(); break;
        }
      });
    });
  }

  #bindSettings() {
    const c = this.controls;
    c.sound?.addEventListener('change', () => this.updateSetting({ sound: Boolean(c.sound.checked) }));
    c.volume?.addEventListener('input', () => this.updateSetting({ volume: Number(c.volume.value) / 100 }));
    c.sens?.addEventListener('input', () => this.updateSetting({ sensitivity: Number(c.sens.value) / 100 }));
    c.invert?.addEventListener('change', () => this.updateSetting({ invertY: Boolean(c.invert.checked) }));
    c.quality?.addEventListener('change', () => this.updateSetting({ quality: c.quality.value }));
  }

  #bindKeys() {
    addEventListener('keydown', (e) => {
      if (e.code === 'Enter' && this.mode === 'main' && !this.settingsOpen && !this.helpOpen) {
        this.startGame();
        return;
      }
      if (e.code !== 'Escape') return;
      if (this.settingsOpen) { this.closeSettings(); return; }
      if (this.helpOpen) { this.closeHelp(); return; }
      // Открытая <dialog>-модалка (Pip-Boy/верстак/диалог) закрывается сама нативным ESC.
      if (document.querySelector('dialog[open]')) return;
      if (this.mode === 'game') this.openPause();
      else if (this.mode === 'pause') this.closePause();
      // В главном меню ESC ничего не делает — выйти из игры некуда/незачем.
    });
  }

  #syncUI() {
    const overlay = this.settingsOpen || this.helpOpen;
    if (this.mainEl) this.mainEl.hidden = this.mode !== 'main' || overlay;
    if (this.pauseEl) this.pauseEl.hidden = this.mode !== 'pause' || overlay;
    if (this.settingsEl) this.settingsEl.hidden = !this.settingsOpen;
    if (this.helpEl) this.helpEl.hidden = !this.helpOpen;
    document.body.classList.toggle('menu-open', this.mode !== 'game');
    const blocked = this.mode !== 'game' || overlay;
    this.input.uiBlocked = blocked;
    this.input.menuOpen = blocked;
  }

  startGame() {
    if (this.mode !== 'main') return;
    const name = (this.nameInput?.value || '').trim().slice(0, 24) || null;
    this.mode = 'game';
    this.settingsOpen = false;
    this.helpOpen = false;
    this.#syncUI();
    this.bus.emit('menu:play', { name });
  }

  openPause() {
    if (this.mode !== 'game') return;
    this.mode = 'pause';
    this.#syncUI();
  }

  closePause() {
    if (this.mode !== 'pause') return;
    this.mode = 'game';
    this.#syncUI();
  }

  togglePause() {
    if (this.mode === 'game') this.openPause();
    else if (this.mode === 'pause') this.closePause();
  }

  toMainMenu() {
    this.mode = 'main';
    this.settingsOpen = false;
    this.helpOpen = false;
    this.#syncUI();
  }

  openSettings() {
    if (this.settingsOpen) return;
    this._returnTo = this.mode;
    this.settingsOpen = true;
    this.#refreshSettingsControls();
    this.#syncUI();
  }

  closeSettings() {
    if (!this.settingsOpen) return;
    this.settingsOpen = false;
    if (this._returnTo === 'game' || this._returnTo === 'pause' || this._returnTo === 'main') {
      this.mode = this._returnTo;
    }
    this.#syncUI();
  }

  openHelp() {
    if (this.helpOpen) return;
    this._returnTo = this.mode;
    this.helpOpen = true;
    this.#syncUI();
  }

  closeHelp() {
    if (!this.helpOpen) return;
    this.helpOpen = false;
    if (this._returnTo === 'game' || this._returnTo === 'pause' || this._returnTo === 'main') {
      this.mode = this._returnTo;
    }
    this.#syncUI();
  }

  updateSetting(patch) {
    this.settings = normalizeSettings({ ...this.settings, ...patch });
    saveSettings(this.storage, this.settings);
    this.#refreshSettingsControls();
    this.bus.emit('settings:changed', { ...this.settings });
  }

  /** Переключить звук (клавиша M в main.js ходит сюда, чтобы чекбокс не врал). */
  toggleSound() {
    this.updateSetting({ sound: !this.settings.sound });
    return this.settings.sound;
  }

  #refreshSettingsControls() {
    const c = this.controls;
    const s = this.settings;
    if (c.sound) c.sound.checked = s.sound;
    if (c.volume) c.volume.value = String(Math.round(s.volume * 100));
    if (c.volumeVal) c.volumeVal.textContent = `${Math.round(s.volume * 100)}%`;
    if (c.sens) c.sens.value = String(Math.round(s.sensitivity * 100));
    if (c.sensVal) c.sensVal.textContent = `x${s.sensitivity.toFixed(2)}`;
    if (c.invert) c.invert.checked = s.invertY;
    if (c.quality) c.quality.value = s.quality;
  }

  setConnection(ok) {
    if (!this.connEl) return;
    this.connEl.textContent = ok ? 'СВЯЗЬ С СЕРВЕРОМ: НА СВЯЗИ' : 'СВЯЗЬ С СЕРВЕРОМ: НЕТ СОЕДИНЕНИЯ';
    this.connEl.classList.toggle('is-ok', ok);
    this.connEl.classList.toggle('is-bad', !ok);
    this.connEl.classList.remove('is-pending');
  }

  /** Подставить сохранённое имя жителя, если игрок сам ещё ничего не печатал. */
  setProfileName(name) {
    if (this._nameDirty || !name || !this.nameInput) return;
    this.nameInput.value = String(name).slice(0, 24);
  }
}
