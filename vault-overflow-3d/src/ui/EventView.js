import { PostModel } from '../qna/PostModel.js';
import { getItem } from '../../shared/ItemCatalog.js';

// Мировое событие по референсам FO76: баннер сверху по центру (анонс/активная фаза),
// персональная панель «EVENT COMPLETED / ITEM REWARD» после защиты точки.
export class EventView {
  constructor(worldState, eventBus) {
    this.world = worldState;
    this.bus = eventBus;
    this.banner = document.getElementById('event-banner');
    this.bannerTitle = document.getElementById('event-banner-title');
    this.bannerSub = document.getElementById('event-banner-sub');
    this.rewardPanel = document.getElementById('event-reward-panel');
    this.rewardList = document.getElementById('event-reward-list');
    this._rewardTimer = null;

    this.bus.on('net:S2C_WORLD_SNAPSHOT', (packet) => this.#onSnapshot(packet.event));
    this.bus.on('net:S2C_EVENT_REWARD', ({ reward }) => this.#showReward(reward));
  }

  #onSnapshot(ev) {
    if (!ev || ev.phase === 'complete') {
      this.banner.hidden = true;
      return;
    }
    this.banner.hidden = false;
    this.bannerTitle.textContent = PostModel.sanitize(ev.title || 'EVENT');
    if (ev.phase === 'announce') {
      const secs = Math.max(0, Math.ceil((ev.endsAt - Date.now()) / 1000));
      this.bannerSub.textContent = `Точка у восточных руин — враги через ${secs} с. Подойдите ближе!`;
    } else if (ev.phase === 'active') {
      this.bannerSub.textContent = `Врагов осталось: ${ev.remaining}`;
    }
  }

  #showReward(reward) {
    if (!reward) return;
    const lines = Object.entries(reward.scrap || {}).map(([res, n]) => `${res} x${n}`);
    if (reward.itemId) lines.push(getItem(reward.itemId)?.name || reward.itemId);
    this.rewardList.innerHTML = lines
      .map((line) => `<div class="event-reward-line">${PostModel.sanitize(line)}</div>`)
      .join('');
    this.rewardPanel.hidden = false;
    clearTimeout(this._rewardTimer);
    this._rewardTimer = setTimeout(() => { this.rewardPanel.hidden = true; }, 6000);
    this.bus.emit('sfx:objective');
  }
}
