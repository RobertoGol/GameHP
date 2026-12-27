import { getItem } from '../../shared/ItemCatalog.js';
import { PostModel } from '../qna/PostModel.js';

// Оверлей режима строительства в духе старого интерфейса C.A.M.P. из Fallout 76:
// верхняя полоса PEOPLE/FOOD/WATER/POWER/DEFENSE/BEDS/HAPPINESS/SIZE, карточка
// последнего построенного объекта с RESOURCES и требованиями, подсказка выхода.
// Управление остаётся прежним (B — вход/выход), здесь только представление:
// события 'camp:mode' и 'camp:placed' присылает CampBuilder.

// Что даёт каждый объект базы и сколько «места» занимает (SIZE-бюджет).
const CAMP_EFFECTS = {
  water_purifier: { water: 2, size: 3 },
  generator_01: { power: 10, size: 3 },
  turret_01: { defense: 2, size: 3 },
  watch_tower: { defense: 1, size: 6 },
  bedroll: { beds: 1, size: 1 },
  lamp_post: { happiness: 1, size: 1 },
  robco_relay_terminal: { size: 2 },
  foundation: { size: 1 },
  wall_panel: { size: 1 },
  stash_box: { size: 1 }
};

export const CAMP_SIZE_CAP = 50;

export function campStatsFor(objects, people = 0) {
  const stats = { people, food: 0, water: 0, power: 0, defense: 0, beds: 0, happiness: 0, size: 0, sizeCap: CAMP_SIZE_CAP };
  for (const obj of objects || []) {
    const fx = CAMP_EFFECTS[obj.itemId];
    if (!fx) continue;
    for (const [key, value] of Object.entries(fx)) {
      stats[key] = (stats[key] || 0) + value;
    }
  }
  return stats;
}

export function campResourcesLine(itemId) {
  if (itemId === 'robco_relay_terminal') return 'СВЯЗЬ С VAULT-OVERFLOW';
  const fx = CAMP_EFFECTS[itemId];
  if (!fx) return 'RESOURCES ▸ —';
  const parts = Object.entries(fx)
    .filter(([key, value]) => key !== 'size' && value > 0)
    .map(([key, value]) => `${key.toUpperCase()} +${value}`);
  return parts.length ? `RESOURCES ▸ ${parts.join(' · ')}` : 'RESOURCES ▸ —';
}

const STAT_CELLS = [
  ['people', 'PEOPLE'],
  ['food', 'FOOD'],
  ['water', 'WATER'],
  ['power', 'POWER'],
  ['defense', 'DEFENSE'],
  ['beds', 'BEDS'],
  ['happiness', 'HAPPINESS']
];

export class CampHudView {
  constructor(worldState, eventBus) {
    this.world = worldState;
    this.bus = eventBus;
    this.root = document.getElementById('camp-hud');
    this.active = false;
    this.lastItemId = 'robco_relay_terminal';
    this._lastStatsKey = '';

    this.bus.on('camp:mode', ({ active }) => {
      this.active = Boolean(active);
      this.root.hidden = !this.active;
      if (this.active) this.render(true);
    });
    // Под открытым Pip-Boy верхняя полоса не нужна — прячем, потом возвращаем
    this.bus.on('pipboy:opened', () => { this.root.style.visibility = 'hidden'; });
    this.bus.on('pipboy:closed', () => { this.root.style.visibility = this.active ? '' : 'hidden'; });
    this.bus.on('camp:placed', ({ itemId }) => {
      if (itemId) this.lastItemId = itemId;
      if (this.active) this.render(true);
    });
    // Снапшоты меняют состав объектов — пересчитываем статы без лишних перерисовок.
    this.bus.on('net:S2C_WORLD_SNAPSHOT', () => {
      if (this.active) this.render(false);
    });
  }

  render(force) {
    const stats = campStatsFor(this.world.campObjects, (this.world.npcs || []).length);
    const key = JSON.stringify(stats) + this.lastItemId;
    if (!force && key === this._lastStatsKey) return;
    this._lastStatsKey = key;

    for (const [statKey] of STAT_CELLS) {
      const el = this.root.querySelector(`[data-camp-stat="${statKey}"]`);
      if (el) el.textContent = stats[statKey];
    }
    const sizeFill = this.root.querySelector('[data-camp-size-fill]');
    if (sizeFill) sizeFill.style.width = `${Math.min(100, stats.size / stats.sizeCap * 100)}%`;
    const sizeVal = this.root.querySelector('[data-camp-size-val]');
    if (sizeVal) sizeVal.textContent = `${stats.size}/${stats.sizeCap}`;

    const item = getItem(this.lastItemId);
    const nameEl = this.root.querySelector('[data-camp-object-name]');
    if (nameEl) nameEl.textContent = PostModel.sanitize(item?.name ?? this.lastItemId);
    const resEl = this.root.querySelector('[data-camp-object-res]');
    if (resEl) resEl.textContent = campResourcesLine(this.lastItemId);

    const reqEl = this.root.querySelector('[data-camp-object-req]');
    if (reqEl) {
      const scrap = this.world.inventory.scrap || {};
      const rows = Object.entries(item?.cost || {}).map(([res, need]) => {
        const have = scrap[res] || 0;
        return `<div class="camp-req-row ${have < need ? 'missing' : ''}"><span>${PostModel.sanitize(res)}</span><span>${have}/${need}</span></div>`;
      }).join('');
      reqEl.innerHTML = rows ? `<div class="camp-req-title">ТРЕБОВАНИЯ ПОСТРОЙКИ</div>${rows}` : '';
    }
  }
}
