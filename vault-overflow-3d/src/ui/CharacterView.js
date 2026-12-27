import { PostModel } from '../qna/PostModel.js';
import { getItem, armorRatingFor } from '../../shared/ItemCatalog.js';

// Вкладка STAT в Pip-Boy (как в FO76): подвкладки «СОСТОЯНИЕ» (статус жителя,
// экипировка, HP/AP) и «S.P.E.C.I.A.L.» (редактор персонажа). Сохранение —
// событием 'profile:save' в main.js.

const SPECIAL = [
  ['strength', 'СИЛА', 'S'],
  ['perception', 'ВОСПРИЯТИЕ', 'P'],
  ['endurance', 'ВЫНОСЛИВОСТЬ', 'E'],
  ['charisma', 'ХАРИЗМА', 'C'],
  ['intelligence', 'ИНТЕЛЛЕКТ', 'I'],
  ['agility', 'ЛОВКОСТЬ', 'A'],
  ['luck', 'УДАЧА', 'L']
];

const SUIT_PRESETS = [
  ['Синий Убежища 76', [0.12, 0.35, 0.75]],
  ['Жёлтый «реактор»', [0.85, 0.65, 0.12]],
  ['Зелёный разведчика', [0.25, 0.4, 0.2]],
  ['Красный тревожный', [0.65, 0.18, 0.14]],
  ['Серый инженера', [0.45, 0.47, 0.48]]
];

const SPECIAL_BUDGET = 35;

export class CharacterView {
  constructor(worldState, eventBus) {
    this.world = worldState;
    this.bus = eventBus;
    this.container = document.getElementById('tab-stat');
    this.draft = this.#defaultDraft();
    this.subTab = 'status';
    this._lastStatusKey = '';

    this.bus.on('pipboy:tab', (tab) => {
      if (tab === 'stat') {
        this.subTab = 'status';
        this.draft = this.#draftFromProfile();
        this.render();
      }
    });
    this.bus.on('net:S2C_EQUIPMENT_SYNC', () => this.render());
    // Живые цифры на экране СОСТОЯНИЕ: перерисовка только когда значения изменились
    this.bus.on('net:S2C_WORLD_SNAPSHOT', () => {
      if (this.subTab !== 'status' || !this.container || this.container.hidden) return;
      const lp = this.world.localPlayer;
      const key = `${Math.ceil(lp.hp)}/${Math.ceil(lp.ap)}/${Math.round(lp.food ?? 100)}/${Math.round(lp.water ?? 100)}`;
      if (key !== this._lastStatusKey) {
        this._lastStatusKey = key;
        this.render();
      }
    });
  }

  #defaultDraft() {
    return {
      name: 'ЖИТЕЛЬ',
      special: { strength: 4, perception: 5, endurance: 5, charisma: 5, intelligence: 5, agility: 5, luck: 5 },
      suitColor: [0.12, 0.35, 0.75],
      accessories: { backpack: true, hat: false }
    };
  }

  #draftFromProfile() {
    const p = this.world.profile || this.world.localPlayer.profile;
    if (!p) return this.#defaultDraft();
    return {
      name: p.name || 'ЖИТЕЛЬ',
      special: { ...this.#defaultDraft().special, ...(p.special || {}) },
      suitColor: [...(p.suitColor || [0.12, 0.35, 0.75])],
      accessories: { backpack: Boolean(p.accessories?.backpack), hat: Boolean(p.accessories?.hat) }
    };
  }

  #spent() {
    return SPECIAL.reduce((sum, [key]) => sum + (this.draft.special[key] || 0), 0);
  }

  #statusHtml() {
    const lp = this.world.localPlayer || {};
    const profile = this.world.profile || lp.profile;
    const special = { ...this.#defaultDraft().special, ...(profile?.special || {}) };
    const eq = this.world.equipment || {};
    const hp = Math.max(0, Math.ceil(lp.hp ?? 100));
    const maxHp = lp.maxHp || 100;
    const ap = Math.max(0, Math.ceil(lp.ap ?? 100));
    const maxAp = lp.maxAp || 100;
    const name = PostModel.sanitize(profile?.name || this.draft.name || 'ЖИТЕЛЬ');
    const weaponName = PostModel.sanitize(getItem(eq.weaponId)?.name || '—');
    const armorNames = (eq.armorIds || []).map((id) => PostModel.sanitize(getItem(id)?.name || id));
    const modNames = (eq.mods || []).map((id) => PostModel.sanitize(getItem(id)?.name || id));
    const stimpaks = (this.world.inventory?.items || []).filter((id) => id === 'stimpak').length;
    const totalWeight = Math.round((this.world.inventory?.items || []).reduce((sum, id) => sum + (getItem(id)?.weight || 0), 0) * 10) / 10;
    const food = Math.round(lp.food ?? 100);
    const water = Math.round(lp.water ?? 100);
    const quick = SPECIAL.map(([key, , letter]) =>
      `<div class="stat-quick-cell"><span class="q-letter">${letter}</span>${special[key] ?? 4}</div>`).join('');
    const list = (arr) => (arr.length
      ? arr.map((n) => `<div class="stat-status-row stat-eq-row"><span>${n}</span></div>`).join('')
      : '<div class="stat-status-row"><span style="opacity:0.7">—</span></div>');

    return `
      <div class="stat-status">
        <div>
          <div class="stat-status-title">СОСТОЯНИЕ</div>
          <div class="stat-status-row"><span>ЗДОРОВЬЕ</span><b class="hud-mono">${hp}/${maxHp}</b></div>
          <div class="bar-track stat-status-bar"><div class="bar-fill-hp" style="width:${(hp / maxHp) * 100}%"></div></div>
          <div class="stat-status-row"><span>ДЕЙСТВИЯ (AP)</span><b class="hud-mono">${ap}/${maxAp}</b></div>
          <div class="bar-track stat-status-bar"><div class="bar-fill-ap" style="width:${(ap / maxAp) * 100}%"></div></div>
          <div class="stat-status-row"><span>СТИМПИМ</span><b class="hud-mono">x${stimpaks}</b></div>
        <div class="stat-status-row"><span>ЕДА</span><b class="hud-mono">${food}%</b></div>
        <div class="bar-track stat-status-bar"><div class="bar-fill-ap" style="width:${food}%"></div></div>
        <div class="stat-status-row"><span>ВОДА</span><b class="hud-mono">${water}%</b></div>
        <div class="bar-track stat-status-bar"><div class="bar-fill-hp" style="width:${water}%;background:#4db2ff"></div></div>
          <div class="stat-status-row"><span>ЗАЩИТА</span><b class="hud-mono">${armorRatingFor(eq.armorIds || [])}</b></div>
        </div>
        <div class="stat-figure">
          <div class="stat-figure-ring">${this.#figureSvg(profile)}</div>
          <div class="stat-figure-name">${name}</div>
          <div class="stat-figure-sub">ЖИТЕЛЬ · УБЕЖИЩЕ 76</div>
          <div class="stat-quick-special">${quick}</div>
        </div>
        <div>
          <div class="stat-status-title">ЭКИПИРОВКА</div>
          <div class="stat-status-row"><span>ОРУЖИЕ</span></div>
          <div class="stat-status-row stat-eq-row"><span class="accent-amber">${weaponName}</span></div>
          <div class="stat-status-row"><span>БРОНЯ</span></div>
          ${list(armorNames)}
          <div class="stat-status-row"><span>МОДЫ</span></div>
          ${list(modNames)}
        </div>
      </div>
      <div class="stat-status-bottom">
        <div>
          <div class="stat-status-row"><span>HP</span><b class="hud-mono">${hp}/${maxHp}</b></div>
          <div class="bar-track"><div class="bar-fill-hp" style="width:${(hp / maxHp) * 100}%"></div></div>
        </div>
        <div>
          <div class="stat-status-row"><span>AP</span><b class="hud-mono">${ap}/${maxAp}</b></div>
          <div class="bar-track"><div class="bar-fill-ap" style="width:${(ap / maxAp) * 100}%"></div></div>
        </div>
        <div>
          <div class="stat-status-row"><span>ВЕС</span><b class="hud-mono">${totalWeight}</b></div>
          <div class="bar-track"><div class="bar-fill-ap" style="width:${Math.min(100, totalWeight * 2)}%"></div></div>
        </div>
      </div>`;
  }

  #figureSvg(profile) {
    const suit = profile?.suitColor || this.draft.suitColor || [0.12, 0.35, 0.75];
    const suitCss = `rgb(${suit.map((c) => Math.round(c * 255)).join(',')})`;
    return `<svg class="stat-figure-svg" viewBox="0 0 120 160" role="img" aria-label="Житель убежища">
      <rect x="39" y="143" width="15" height="10" rx="3" fill="#6b4423"/>
      <rect x="66" y="143" width="15" height="10" rx="3" fill="#6b4423"/>
      <rect x="41" y="106" width="13" height="40" fill="${suitCss}"/>
      <rect x="66" y="106" width="13" height="40" fill="${suitCss}"/>
      <rect x="46" y="106" width="3" height="40" fill="#ffd75e"/>
      <rect x="71" y="106" width="3" height="40" fill="#ffd75e"/>
      <polygon points="37,58 25,58 16,100 28,104" fill="${suitCss}"/>
      <circle cx="22" cy="103" r="6.5" fill="#f2c894"/>
      <polygon points="83,58 95,58 106,32 94,26" fill="${suitCss}"/>
      <rect x="35" y="52" width="50" height="58" rx="11" fill="${suitCss}"/>
      <rect x="35" y="98" width="50" height="9" fill="#3a2a18"/>
      <rect x="55" y="99" width="10" height="7" fill="#e5a812"/>
      <rect x="58.5" y="52" width="3" height="46" fill="#ffd75e"/>
      <rect x="95" y="10" width="7" height="14" rx="3.5" fill="#f2c894"/>
      <circle cx="99" cy="27" r="7" fill="#f2c894"/>
      <circle cx="60" cy="34" r="17" fill="#f2c894"/>
      <path d="M43 33a17 17 0 0 1 34 0l-2-9a15 12 0 0 0-30 0z" fill="#7a4a21"/>
      <circle cx="54" cy="36" r="1.8" fill="#222"/>
      <circle cx="66" cy="36" r="1.8" fill="#222"/>
      <path d="M54 43q6 5 12 0" stroke="#222" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    </svg>`;
  }

  render() {
    if (!this.container) return;
    const subtabs = `
      <div class="stat-subtabs">
        <button type="button" class="stat-subtab ${this.subTab === 'status' ? 'active' : ''}" data-subtab="status">СОСТОЯНИЕ</button>
        <button type="button" class="stat-subtab ${this.subTab === 'special' ? 'active' : ''}" data-subtab="special">S.P.E.C.I.A.L.</button>
      </div>`;

    if (this.subTab === 'status') {
      this.container.innerHTML = subtabs + this.#statusHtml();
    } else {
      const cards = SPECIAL.map(([key, label, letter]) => {
        const value = this.draft.special[key] ?? 4;
        return `
          <div class="special-card" data-key="${key}">
            <div class="special-letter">${letter}</div>
            <div class="special-label">${label}</div>
            <div class="special-controls">
              <button type="button" class="special-btn" data-step="-1" data-key="${key}" ${value <= 1 ? 'disabled' : ''}>−</button>
              <span class="special-value hud-mono">${value}</span>
              <button type="button" class="special-btn" data-step="1" data-key="${key}" ${value >= 10 || this.#spent() >= SPECIAL_BUDGET ? 'disabled' : ''}>+</button>
            </div>
            <div class="special-bar"><div class="special-bar-fill" style="width:${value * 10}%"></div></div>
          </div>`;
      }).join('');

      const swatches = SUIT_PRESETS.map(([label, color], i) => {
        const active = this.draft.suitColor.every((c, j) => Math.abs(c - color[j]) < 0.01);
        const rgb = color.map((c) => Math.round(c * 255)).join(',');
        return `<button type="button" class="suit-swatch ${active ? 'active' : ''}" data-swatch="${i}" title="${label}" style="--swatch:rgb(${rgb})"></button>`;
      }).join('');

      this.container.innerHTML = subtabs + `
        <div class="stat-editor">
          <div class="stat-section">
            <label class="stat-label" for="char-name">ПОЗЫВНОЙ ЖИТЕЛЯ</label>
            <input id="char-name" class="stat-input" maxlength="24" value="${PostModel.sanitize(this.draft.name)}" autocomplete="off">
          </div>
          <div class="stat-section">
            <div class="stat-label">S.P.E.C.I.A.L. <span class="hud-mono accent-amber">${this.#spent()}/${SPECIAL_BUDGET}</span></div>
            <div class="special-grid">${cards}</div>
          </div>
          <div class="stat-section">
            <label class="stat-label">ЦВЕТ КОМБИНЕЗОНА</label>
            <div class="suit-swatches">${swatches}</div>
          </div>
          <div class="stat-section stat-accessories">
            <label><input type="checkbox" id="acc-backpack" ${this.draft.accessories.backpack ? 'checked' : ''}> Рюкзак</label>
            <label><input type="checkbox" id="acc-hat" ${this.draft.accessories.hat ? 'checked' : ''}> Шляпа</label>
          </div>
          <button type="button" id="btn-save-profile" class="craft-execute-btn">СОХРАНИТЬ ПРОФИЛЬ</button>
          <p class="stat-hint">Профиль применяется сразу и рассылается другим игрокам: имя, цвет комбинезона, рюкзак и шляпа видны в мире.</p>
        </div>
      `;

      this.container.querySelectorAll('.special-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.key;
          const step = Number(btn.dataset.step);
          const next = Math.max(1, Math.min(10, (this.draft.special[key] || 4) + step));
          if (step > 0 && this.#spent() >= SPECIAL_BUDGET) return;
          this.draft.special[key] = next;
          this.render();
        });
      });
      this.container.querySelectorAll('[data-swatch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.draft.suitColor = [...SUIT_PRESETS[Number(btn.dataset.swatch)][1]];
          this.render();
        });
      });

      const nameInput = this.container.querySelector('#char-name');
      nameInput?.addEventListener('input', () => { this.draft.name = nameInput.value; });
      this.container.querySelector('#acc-backpack')?.addEventListener('change', (e) => { this.draft.accessories.backpack = e.target.checked; });
      this.container.querySelector('#acc-hat')?.addEventListener('change', (e) => { this.draft.accessories.hat = e.target.checked; });

      this.container.querySelector('#btn-save-profile')?.addEventListener('click', () => {
        this.draft.name = (this.draft.name || '').trim().slice(0, 24) || 'ЖИТЕЛЬ';
        this.bus.emit('profile:save', JSON.parse(JSON.stringify(this.draft)));
      });
    }

    this.container.querySelectorAll('[data-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.subTab = btn.dataset.subtab;
        this.render();
      });
    });
  }
}
