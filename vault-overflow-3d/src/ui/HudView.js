const MAX_LOG_LINES = 30;

export class HudView {
  constructor(eventBus) {
    this.bus = eventBus;
    this.els = {
      anonId: document.getElementById('hud-anon-id'),
      hpVal: document.getElementById('hud-hp-val'),
      hpBar: document.getElementById('hud-hp-bar'),
      apVal: document.getElementById('hud-ap-val'),
      apBar: document.getElementById('hud-ap-bar'),
      waterVal: document.getElementById('hud-water-val'),
      foodVal: document.getElementById('hud-food-val'),
      blocks: document.getElementById('hud-blocks'),
      prompt: document.getElementById('interact-prompt'),
      log: document.getElementById('event-log'),
      bossBox: document.getElementById('hud-boss-box'),
      bossName: document.getElementById('hud-boss-name'),
      bossBar: document.getElementById('hud-boss-bar')
    };

    this.#bindEvents();
  }

  #bindEvents() {
    this.bus.on('ui:log', (msg) => this.appendLog(msg));
    this.bus.on('ui:prompt', (text) => {
      this.els.prompt.hidden = !text;
      if (text) this.els.prompt.textContent = text;
    });
    this.bus.on('chain:updated', (blocks) => {
      this.els.blocks.textContent = blocks.length;
    });
    this.bus.on('ui:player_down', () => {
      const flash = document.getElementById('damage-flash');
      if (!flash) return;
      flash.classList.add('show');
      clearTimeout(this._flashTimer);
      this._flashTimer = setTimeout(() => flash.classList.remove('show'), 900);
    });
  }

  setIdentity(anonId) {
    this.els.anonId.textContent = anonId;
  }

  updateStats(player) {
    const hpRatio = Math.max(0, Math.min(1, player.hp / player.maxHp));
    this.els.hpVal.textContent = `${Math.ceil(player.hp)}/${player.maxHp}`;
    this.els.hpBar.style.width = `${hpRatio * 100}%`;
    this.els.hpBar.classList.toggle('low', hpRatio < 0.3);
    this.els.apVal.textContent = `${Math.ceil(player.ap)}/${player.maxAp}`;
    this.els.apBar.style.width = `${(player.ap / player.maxAp) * 100}%`;
    if (this.els.waterVal) this.els.waterVal.textContent = `${Math.round(player.water ?? 100)}%`;
    if (this.els.foodVal) this.els.foodVal.textContent = `${Math.round(player.food ?? 100)}%`;
    const profileName = player.profile?.name;
    if (profileName) this.els.anonId.textContent = profileName.toUpperCase();
  }

  updateBoss(enemy) {
    if (!this.els.bossBox) return;
    const show = Boolean(enemy && enemy.hp > 0 && enemy.hp < enemy.maxHp);
    this.els.bossBox.hidden = !show;
    if (!show) return;
    this.els.bossName.textContent = enemy.name || 'SECTOR GUARDIAN';
    this.els.bossBar.style.width = `${(enemy.hp / enemy.maxHp) * 100}%`;
  }

  appendLog(text) {
    const line = document.createElement('div');
    line.textContent = `> ${text}`;
    this.els.log.appendChild(line);
    while (this.els.log.children.length > MAX_LOG_LINES) {
      this.els.log.firstChild.remove();
    }
    this.els.log.scrollTop = this.els.log.scrollHeight;
  }
}
