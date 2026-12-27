export class HudView {
  constructor(eventBus) {
    this.bus = eventBus;
    this.els = {
      anonId: document.getElementById('hud-anon-id'),
      hpVal: document.getElementById('hud-hp-val'),
      hpBar: document.getElementById('hud-hp-bar'),
      apVal: document.getElementById('hud-ap-val'),
      apBar: document.getElementById('hud-ap-bar'),
      blocks: document.getElementById('hud-blocks'),
      prompt: document.getElementById('interact-prompt'),
      log: document.getElementById('event-log')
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
  }

  setIdentity(anonId) {
    this.els.anonId.textContent = anonId;
  }

  updateStats(player) {
    this.els.hpVal.textContent = `${Math.ceil(player.hp)}/${player.maxHp}`;
    this.els.hpBar.style.width = `${(player.hp / player.maxHp) * 100}%`;
    this.els.apVal.textContent = `${Math.ceil(player.ap)}/${player.maxAp}`;
    this.els.apBar.style.width = `${(player.ap / player.maxAp) * 100}%`;
  }

  appendLog(text) {
    const line = document.createElement('div');
    line.textContent = `> ${text}`;
    this.els.log.appendChild(line);
    this.els.log.scrollTop = this.els.log.scrollHeight;
  }
}
