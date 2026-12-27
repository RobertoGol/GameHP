import { PostModel } from '../qna/PostModel.js';
import { ItemCatalog, getItem, armorRatingFor, weaponDamageFor } from '../../shared/ItemCatalog.js';

const LABELS = {
  copper: 'Медь',
  steel: 'Сталь',
  circuits: 'Микросхемы',
  nuclear: 'Ядерный материал',
  rubber: 'Резина',
  glass: 'Стекло',
  leather: 'Кожа'
};

const CATEGORY_TITLES = [
  ['weapon', 'ОРУЖИЕ'],
  ['armor', 'БРОНЯ'],
  ['mod', 'МОДЫ'],
  ['consumable', 'РАСХОДНИКИ'],
  ['apparel', 'СНАРЯЖЕНИЕ'],
  ['camp', 'ЧЕРТЕЖИ C.A.M.P.']
];

const KIND_LABELS = {
  rifle: 'Винтовка',
  pistol: 'Пистолет',
  shotgun: 'Дробовик',
  launcher: 'Гранатомёт',
  melee: 'Холодное оружие'
};

const SLOT_LABELS = {
  chest: 'Нагрудник',
  helmet: 'Шлем',
  legs: 'Поножи',
  power: 'Силовая броня',
  accessory: 'Аксессуар',
  weapon_mod: 'Мод оружия',
  pipboy_mod: 'Мод Pip-Boy'
};

// Вкладка «Items» в Pip-Boy: категории, осмотр с ITEM STATS, экипировка и расходники.
// Всё состояние — из авторитетного инвентаря; действия уходят событиями в main.js.
export class InventoryView {
  constructor(worldState, eventBus) {
    this.world = worldState;
    this.bus = eventBus;
    this.container = document.getElementById('tab-inv');
    this.selectedId = 'plasma_rifle';
    this.filter = 'all';

    this.bus.on('inv:updated', () => this.render());
    this.bus.on('equip:updated', () => this.render());
    this.bus.on('pipboy:tab', (tab) => { if (tab === 'inv') this.render(); });
    this.render();
  }

  #counts() {
    const counts = new Map();
    for (const id of this.world.inventory.items || []) {
      counts.set(id, (counts.get(id) || 0) + 1);
    }
    return counts;
  }

  #emitEquip(next) {
    if (!next.weaponId) next.weaponId = this.world.equipment.weaponId;
    this.bus.emit('equip:request', {
      weaponId: next.weaponId,
      armorIds: [...(next.armorIds || [])],
      mods: [...(next.mods || [])]
    });
  }

  // Бумажная кукла со слотами экипировки (APPAREL в FO76): надетое подсвечено
  #dollHtml(eq) {
    const wornBySlot = new Map();
    for (const id of eq.armorIds || []) {
      const it = getItem(id);
      if (it?.slot) wornBySlot.set(it.slot, it);
    }
    const tick = (pos, label, worn) =>
      `<span class="inv-tick tick-${pos}${worn ? ' on' : ''}">— ${label}</span>`;
    return `<div class="inv-doll">
      <svg class="inv-doll-fig" viewBox="0 0 60 90" aria-hidden="true">
        <circle cx="30" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2"/>
        <path d="M30 17 V48 M30 24 L14 34 M30 24 L46 34 M30 48 L20 78 M30 48 L40 78" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>
      ${tick('head', 'ШЛЕМ', wornBySlot.get('helmet'))}
      ${tick('chest', 'ГРУДЬ', wornBySlot.get('chest') || wornBySlot.get('power'))}
      ${tick('arm', 'АКСЕССУАР', wornBySlot.get('accessory'))}
      ${tick('weapon', 'ОРУЖИЕ', getItem(eq.weaponId))}
      ${tick('legs', 'НОГИ', wornBySlot.get('legs'))}
    </div>`;
  }

  #actionFor(item) {
    const eq = this.world.equipment;
    if (item.category === 'weapon') {
      return eq.weaponId === item.id
        ? '<span class="item-state">НАДЕТО</span>'
        : `<button type="button" class="item-action-btn" data-act="equip-weapon" data-id="${item.id}">НАДЕТЬ</button>`;
    }
    if (item.category === 'armor') {
      const worn = (eq.armorIds || []).includes(item.id);
      return worn
        ? `<button type="button" class="item-action-btn" data-act="unequip-armor" data-id="${item.id}">СНЯТЬ</button>`
        : `<button type="button" class="item-action-btn" data-act="equip-armor" data-id="${item.id}">НАДЕТЬ</button>`;
    }
    if (item.category === 'mod') {
      const worn = (eq.mods || []).includes(item.id);
      return worn
        ? `<button type="button" class="item-action-btn" data-act="unequip-mod" data-id="${item.id}">СНЯТЬ</button>`
        : `<button type="button" class="item-action-btn" data-act="equip-mod" data-id="${item.id}">УСТАНОВИТЬ</button>`;
    }
    if (item.category === 'consumable') {
      return `<button type="button" class="item-action-btn" data-act="use" data-id="${item.id}">ИСПОЛЬЗОВАТЬ</button>`;
    }
    return '';
  }

  #statsFor(item) {
    const eq = this.world.equipment;
    const rows = [];
    const row = (label, value) => rows.push(`<div class="item-stat-row"><span>${label}</span><b class="hud-mono">${PostModel.sanitize(String(value))}</b></div>`);

    if (item.category === 'weapon') {
      const damage = weaponDamageFor(item.id, eq.mods || []);
      const bonus = damage - (item.damage || 0);
      row('УРОН', bonus > 0 ? `${damage} (+${bonus} мод)` : damage);
      row('ТИП', `${KIND_LABELS[item.kind] || item.kind}${item.energy ? ' · энергетическое' : ''}`);
      row('СКОРОСТРЕЛЬНОСТЬ', `${(1000 / (item.cooldownMs || 350)).toFixed(1)}/с`);
      row('ДАЛЬНОСТЬ', `${item.range} м`);
      row('ВЕС', item.weight);
      row('ЦЕНА', item.value);
      const modsPart = (eq.mods || []).filter((id) => getItem(id)?.slot === 'weapon_mod');
      if (eq.weaponId === item.id && modsPart.length) {
        return rows.join('') + `<div class="item-stat-title">ТЕКУЩИЕ МОДЫ</div>` +
          modsPart.map((id) => `<div class="item-stat-row"><span>${PostModel.sanitize(getItem(id)?.name || id)}</span></div>`).join('');
      }
    } else if (item.category === 'armor') {
      row('ЗАЩИТА', item.armor);
      row('СЛОТ', SLOT_LABELS[item.slot] || item.slot);
      if (item.speedMult && item.speedMult !== 1) row('СКОРОСТЬ', `${Math.round(item.speedMult * 100)}%`);
      row('ВЕС', item.weight);
      row('ЦЕНА', item.value);
    } else if (item.category === 'mod') {
      row('СЛОТ', SLOT_LABELS[item.slot] || item.slot);
      if (item.damageBonus) row('УРОН ЭНЕРГООРУЖИЯ', `+${item.damageBonus}`);
      if (item.shieldDrainMult && item.shieldDrainMult !== 1) row('РАСХОД ЩИТА', `${Math.round(item.shieldDrainMult * 100)}%`);
      row('ВЕС', item.weight);
      row('ЦЕНА', item.value);
    } else if (item.category === 'consumable') {
      if (item.heal) row('ЗДОРОВЬЕ', `+${item.heal} HP`);
      if (item.ap) row('ЭНЕРГИЯ', `+${item.ap} AP`);
      if (item.food) row('СЫТОСТЬ', `+${item.food}`);
      if (item.water) row('ВОДА', `+${item.water}`);
      row('ВЕС', item.weight);
      row('ЦЕНА', item.value);
    } else {
      if (item.armor) row('ЗАЩИТА', item.armor);
      row('СЛОТ', SLOT_LABELS[item.slot] || '—');
      row('ВЕС', item.weight ?? '—');
      row('ЦЕНА', item.value ?? '—');
    }
    row('РЕДКОСТЬ', item.rarity || 'common');
    return rows.join('');
  }

  render() {
    const { scrap, items } = this.world.inventory;
    const counts = this.#counts();
    const eq = this.world.equipment;
    const scrapRows = Object.entries(LABELS).map(([key, label]) => `
      <div class="scrap-req-row">
        <span>${label}</span>
        <span class="hud-mono accent-amber">x${scrap[key] || 0}</span>
      </div>
    `).join('');

    const sections = CATEGORY_TITLES.map(([category, title]) => {
      if (this.filter !== 'all' && this.filter !== category) return '';
      const owned = Object.values(ItemCatalog).filter((it) => it.category === category && counts.has(it.id));
      if (!owned.length) return '';
      const rows = owned.map((item) => {
        const selected = this.selectedId === item.id;
        const count = counts.get(item.id) || 0;
        return `
        <div class="item-row ${selected ? 'selected' : ''}" data-item-id="${item.id}">
          <span class="item-row-name" data-inspect="${item.id}"><span class="item-dot" style="background:rgb(${item.color.map((c) => Math.round(c * 255)).join(',')})"></span>${PostModel.sanitize(item.name)}${count > 1 ? ` <span class="hud-mono">x${count}</span>` : ''}</span>
          <span class="item-row-actions">${this.#actionFor(item)}</span>
        </div>`;
      }).join('');
      return `<div class="item-section"><div class="item-section-title">${title}</div>${rows}</div>`;
    }).join('');

    const selected = getItem(this.selectedId);
    const inspect = selected ? `
      <div class="item-inspect">
        <div class="item-inspect-name">${PostModel.sanitize(selected.name)}</div>
        <div class="item-stat-title">ITEM STATS</div>
        ${this.#statsFor(selected)}
        ${selected.description ? `<p class="item-inspect-desc">${PostModel.sanitize(selected.description)}</p>` : ''}
        <div class="item-wv">
          <div class="item-wv-row"><span>ВЕС</span><b class="hud-mono">${selected.weight ?? '—'}</b></div>
          <div class="item-wv-row"><span>ЦЕНА</span><b class="hud-mono">${selected.value ?? '—'} Ⓒ</b></div>
        </div>
        <div class="item-inspect-actions">${counts.has(selected.id) ? this.#actionFor(selected) : ''}</div>
      </div>` : '<div class="item-inspect">Выберите предмет для осмотра</div>';

    const weaponItem = getItem(eq.weaponId);
    const totalArmor = armorRatingFor(eq.armorIds || []);
    const weaponDamage = eq.weaponId ? weaponDamageFor(eq.weaponId, eq.mods || []) : '—';

    const totalWeight = (items || []).reduce((sum, id) => sum + (getItem(id)?.weight || 0), 0);
    const filtersHtml = `<div class="inv-filters">${[['all', 'ВСЕ'], ...CATEGORY_TITLES].map(([key, label]) => `<button type="button" class="inv-filter ${this.filter === key ? 'active' : ''}" data-filter="${key}">${label}</button>`).join('')}</div>`;

    this.container.innerHTML = `
      <div class="qna-layout">
        <div class="qna-feed-col item-col">
          <b class="accent-amber">КОМПОНЕНТЫ (SCRAP)</b>
          ${scrapRows}
          <div class="item-equipped-summary">
            <div class="scrap-req-row"><span>ОРУЖИЕ</span><span class="hud-mono">${PostModel.sanitize(weaponItem?.name || '—')}</span></div>
            <div class="scrap-req-row"><span>БРОНЯ</span><span class="hud-mono">${totalArmor}</span></div>
            <div class="scrap-req-row"><span>МОДЫ</span><span class="hud-mono">${(eq.mods || []).length}/2</span></div>
            <div class="scrap-req-row"><span>ВЕС</span><span class="hud-mono">${totalWeight}</span></div>
          </div>
          ${filtersHtml}
          ${sections || '<span style="opacity:0.7">Пусто — собирайте хлам в пустоши и крафтите на верстаках</span>'}
        </div>
        <div class="qna-form-col item-col">
          ${this.#dollHtml(eq)}
          ${inspect}
        </div>
      </div>
      <div class="inv-bottom-strip">
        <span>🔒 ВЕС ${Math.round(totalWeight * 10) / 10}</span>
        <span>🛡 ЗАЩИТА ${totalArmor}</span>
        <span>УРОН ${weaponDamage}</span>
        <span>МОДЫ ${(eq.mods || []).length}/2</span>
      </div>
    `;

    this.container.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => { this.filter = btn.dataset.filter; this.render(); });
    });
    this.container.querySelectorAll('[data-inspect]').forEach((el) => {
      el.addEventListener('click', () => { this.selectedId = el.dataset.inspect; this.render(); });
    });
    this.container.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', (e) => { e.stopPropagation(); this.#handleAction(btn.dataset.act, btn.dataset.id); });
    });
  }

  #handleAction(act, id) {
    const eq = {
      weaponId: this.world.equipment.weaponId,
      armorIds: [...(this.world.equipment.armorIds || [])],
      mods: [...(this.world.equipment.mods || [])]
    };
    if (act === 'equip-weapon') eq.weaponId = id;
    if (act === 'equip-armor' && !eq.armorIds.includes(id)) eq.armorIds.push(id);
    if (act === 'unequip-armor') eq.armorIds = eq.armorIds.filter((x) => x !== id);
    if (act === 'equip-mod' && !eq.mods.includes(id)) eq.mods.push(id);
    if (act === 'unequip-mod') eq.mods = eq.mods.filter((x) => x !== id);
    if (act === 'use') {
      this.bus.emit('item:use', { itemId: id });
      return;
    }
    this.selectedId = id;
    this.#emitEquip(eq);
  }
}
