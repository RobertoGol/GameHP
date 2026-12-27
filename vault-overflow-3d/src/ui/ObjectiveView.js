// Ведущая новичка цепочка задач справа вверху: скрап → крафт → экипировка →
// убийство → C.A.M.P. → исследование. Прогресс выводится из состояния мира
// и серверных событий; при переходе этапа — звук через шину 'sfx:objective'.
const STAGES = [
  {
    text: 'Соберите скрап в пустоши (подойдите вплотную к светящемуся куску)',
    done: (s) => s.looted
  },
  {
    text: 'У верстака (E) скрафтите что-нибудь полезное',
    done: (s) => s.obtained
  },
  {
    text: 'Откройте Pip-Boy (TAB → ITEMS) и наденьте лучшую вещь',
    done: (s) => s.equipped
  },
  {
    text: 'Убейте врага — за него дают скрап и добычу',
    done: (s) => s.killed
  },
  {
    text: 'Постройте объект базы: клавиша B',
    done: (s) => s.camped
  },
  {
    text: 'Исследуйте пустоши: руины, лагерь у реки и разбившийся самолёт на востоке',
    done: () => false
  }
];

export class ObjectiveView {
  constructor(worldState, eventBus) {
    this.world = worldState;
    this.bus = eventBus;
    this.textEl = document.getElementById('objective-text');
    this.stepEl = document.getElementById('objective-step');
    this.flags = { looted: false, obtained: false, equipped: false, killed: false, camped: false };
    this._stage = -1;
    this._baselineScrap = null;
    this._baselineItems = null;

    this.bus.on('equip:updated', (eq) => {
      if (eq.weaponId !== 'plasma_rifle' || (eq.armorIds || []).length > 0 || (eq.mods || []).length > 0) {
        this.flags.equipped = true;
      }
      this.refresh(true);
    });
    this.bus.on('net:S2C_KILL_REWARD', () => {
      this.flags.killed = true;
      this.refresh(true);
    });
    this.bus.on('inv:updated', () => this.refresh(true));

    // Поллинг раз в полсекунды: CAMP ставится и локально, и снапшотом с сервера.
    setInterval(() => this.refresh(false), 500);
    this.refresh(true);
  }

  _observeInventory() {
    const inv = this.world.inventory;
    const scrapTotal = Object.values(inv.scrap || {}).reduce((a, b) => a + (b || 0), 0);
    const itemCount = (inv.items || []).length;
    if (this._baselineScrap === null) this._baselineScrap = scrapTotal;
    if (this._baselineItems === null) this._baselineItems = itemCount;
    if (scrapTotal > this._baselineScrap) this.flags.looted = true;
    if (itemCount > this._baselineItems) this.flags.obtained = true;
  }

  refresh(fromEvent) {
    this._observeInventory();
    if ((this.world.campObjects || []).length > 0) this.flags.camped = true;

    let stage = STAGES.findIndex((s) => !s.done(this.flags));
    if (stage < 0) stage = STAGES.length - 1;

    if (this.textEl) this.textEl.textContent = STAGES[stage].text;
    if (this.stepEl) this.stepEl.textContent = `ЭТАП ${Math.min(stage + 1, STAGES.length)} / ${STAGES.length}`;

    if (stage !== this._stage) {
      if (this._stage >= 0 && fromEvent) this.bus.emit('sfx:objective');
      this._stage = stage;
    }
  }
}
