// Сбор ввода: клавиатура (WASD/стрелки), вращение камеры (ПКМ + мышь),
// огонь по ЛКМ (удержание = автoогонь с кулдауном), зум колесом, док-кнопки.
const MOVE_KEYS = {
  KeyW: 'w', ArrowUp: 'w',
  KeyS: 's', ArrowDown: 's',
  KeyA: 'a', ArrowLeft: 'a',
  KeyD: 'd', ArrowRight: 'd'
};

export class InputManager {
  constructor(canvas, eventBus) {
    this.canvas = canvas;
    this.bus = eventBus;
    this.keys = { w: false, a: false, s: false, d: false, sprint: false };
    this.yaw = 0;
    this.pitch = 0.35;
    this.zoomDistance = 6.8;
    this.uiBlocked = false;
    this.menuOpen = false; // главное меню/пауза открыты: Tab и док-действия игнорим
    this.sensMultiplier = 1; // из настроек: множитель чувствительности мыши
    this.invertY = false; // из настроек: инверсия оси Y камеры
    this.viewMode = 'third'; // 'third' | 'first' — переключается клавишей V
    this.lantern = false; // фонарь (T): пятно света перед игроком, ночная читаемость
    this._dragging = false;
    this._mouseDown = false;
    this._fireTimer = null;
    this._dockShield = false;
    this._expectedUnlock = false; // мы сами отпустили захват (Pip-Boy/меню) — не трактовать как Esc
    this._bind();
  }

  _bind() {
    addEventListener('keydown', (e) => this.#onKeyDown(e));
    addEventListener('keyup', (e) => this.#onKeyUp(e));
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvas.addEventListener('mousedown', (e) => {
      if (this.uiBlocked) return;
      if (e.button === 2) this._dragging = true;
      if (e.button === 0 && e.target === this.canvas) {
        // Первый клик по игре захватывает мышь (камера за движением), выстрела нет.
        if (!this.#isLocked()) { this.lockPointer(); return; }
        this._mouseDown = true;
        this.#fireOnce();
        this._fireTimer = setInterval(() => this.#fireOnce(), 360);
      }
    });

    addEventListener('mouseup', (e) => {
      if (e.button === 2) this._dragging = false;
      if (e.button === 0) {
        this._mouseDown = false;
        clearInterval(this._fireTimer);
        this._fireTimer = null;
      }
    });

    document.addEventListener('pointerlockchange', () => this.#onLockChange());

    addEventListener('mousemove', (e) => {
      if (this.uiBlocked) { this.#unlockIfBlocked(); return; }
      if (!this._dragging && !this.#isLocked()) return;
      // В прицеливании (ПКМ) обзор ведём плавнее — снайперская точность, а не рывки.
      const sens = (this.aiming ? 0.45 : 1) * (this.sensMultiplier || 1);
      const ySign = this.invertY ? -1 : 1;
      this.yaw -= e.movementX * 0.005 * sens;
      this.pitch = Math.max(0.1, Math.min(1.2, this.pitch + e.movementY * 0.003 * sens * ySign));
    });

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoomDistance = Math.max(4, Math.min(11, this.zoomDistance + Math.sign(e.deltaY) * 0.6));
    }, { passive: false });

    document.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => this.#onDockAction(btn.dataset.action));
    });
  }

  // Прицеливание: ПКМ удерживается (тот же жест, что вращает камеру, — как в FO76).
  get aiming() {
    return this._dragging && !this.uiBlocked;
  }

  #isLocked() {
    return document.pointerLockElement === this.canvas;
  }

  /** Захватить мышь: камера следует за движением без зажатых кнопок (pointer lock). */
  lockPointer() {
    if (this.uiBlocked || this.menuOpen || this.#isLocked()) return;
    try {
      const p = this.canvas.requestPointerLock();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      // Браузер/iframe запретил захват — останется вращение с зажатой ПКМ.
    }
  }

  unlockPointer() {
    if (!this.#isLocked()) return;
    this._expectedUnlock = true;
    try {
      document.exitPointerLock();
    } catch {
      this._expectedUnlock = false;
    }
  }

  #unlockIfBlocked() {
    if (this.uiBlocked) this.unlockPointer();
  }

  #onLockChange() {
    if (this.#isLocked()) return;
    if (this._expectedUnlock) {
      this._expectedUnlock = false;
      return;
    }
    // Esc внутри pointer lock браузер обрабатывает сам (keydown не долетает):
    // выход из захвата = запрос меню, как пауза в FO76 по Esc.
    if (!this.uiBlocked && !this.menuOpen) this.bus.emit('input:menu_toggle');
  }

  #toggleView() {
    this.viewMode = this.viewMode === 'first' ? 'third' : 'first';
    this.bus.emit('input:view_toggle', { mode: this.viewMode });
  }

  #fireOnce() {
    if (this.uiBlocked) return;
    this.bus.emit('input:fire', { yaw: this.yaw, pitch: this.pitch, isVats: false, viewMode: this.viewMode });
  }

  #onDockAction(action) {
    if (action === 'shield') {
      this._dockShield = !this._dockShield;
      this.bus.emit('input:shield', { active: this._dockShield });
    } else if (action === 'vats') {
      this.bus.emit('input:vats');
    } else if (action === 'camp') {
      this.bus.emit('input:camp');
    } else if (action === 'view') {
      this.#toggleView();
    } else if (action === 'menu') {
      this.bus.emit('input:menu_toggle');
    }
    // Кнопку Pip-Boy обрабатывает сам PipBoyModal.
  }

  #onKeyDown(e) {
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.sprint = true;
    const move = MOVE_KEYS[e.code];
    if (move) {
      this.keys[move] = true;
      if (e.code.startsWith('Arrow')) e.preventDefault();
      return;
    }
    // Как в FO76: Tab — Pip-Boy на последнюю вкладку, I — сразу предметы, M — карта.
    if (e.code === 'Tab') {
      e.preventDefault();
      if (!e.repeat && !this.menuOpen) {
        this.bus.emit('ui:toggle_pipboy');
        this.#unlockIfBlocked();
      }
      return;
    }
    if (e.code === 'KeyI' || e.code === 'KeyM') {
      if (!e.repeat && !this.menuOpen) {
        this.bus.emit('ui:open_pipboy', e.code === 'KeyI' ? 'inv' : 'map');
        this.#unlockIfBlocked();
      }
      return;
    }
    if (this.uiBlocked || e.repeat) return;
    switch (e.code) {
      case 'KeyE': this.bus.emit('input:interact'); break;
      case 'KeyQ': this.bus.emit('input:vats'); break;
      case 'KeyB': this.bus.emit('input:camp'); break;
      case 'Digit0': case 'Numpad0': this.bus.emit('input:mute'); break; // звук переехал с M на 0
      case 'KeyT':
        this.lantern = !this.lantern;
        this.bus.emit('input:light_toggle', { active: this.lantern });
        break;
      case 'KeyV': this.#toggleView(); break;
      case 'Space':
        e.preventDefault();
        this._dockShield = false;
        this.bus.emit('input:shield', { active: true });
        break;
    }
  }

  #onKeyUp(e) {
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.sprint = false;
    const move = MOVE_KEYS[e.code];
    if (move) {
      this.keys[move] = false;
      return;
    }
    if (e.code === 'Space') {
      this.bus.emit('input:shield', { active: false });
    }
  }
}
