import { CraftingRecipes } from '../../shared/CraftingRecipes.js';
import { getItem } from '../../shared/ItemCatalog.js';
import { PostModel } from '../qna/PostModel.js';

// Какой верстак какие категории рецептов показывает (сервер дополнительно
// проверяет дистанцию и ресурсы; категория — клиентская подсказка UI).
const BENCH_CATEGORIES = {
  weapons: ['weapons', 'armor', 'gear'],
  tinker: ['tinker', 'camp', 'gear']
};

const SCRAP_LABELS = {
  copper: 'Медь', steel: 'Сталь', circuits: 'Микросхемы', nuclear: 'Ядерный материал',
  rubber: 'Резина', glass: 'Стекло', leather: 'Кожа'
};

function resultPreview(recipe) {
  const item = getItem(recipe.id);
  if (!item) return '';
  if (item.category === 'weapon') return `Результат: урон ${item.damage}, дальность ${item.range} м`;
  if (item.category === 'armor') return `Результат: броня ${item.armor} (${item.slot === 'power' ? 'силовая броня' : item.slot})`;
  if (item.category === 'consumable') return `Результат: +${item.heal || 0} HP${item.ap ? `, +${item.ap} AP` : ''}`;
  if (item.category === 'mod') return `Результат: мод (${item.slot})`;
  if (item.category === 'camp') return 'Результат: чертёж объекта для C.A.M.P. (клавиша B)';
  return '';
}

export class WorkbenchView {
  constructor(worldState, inputManager, eventBus) {
    this.world = worldState;
    this.input = inputManager;
    this.bus = eventBus;
    this.dialog = document.getElementById('workbench-modal');
    this.mount = document.getElementById('workbench-mount');
    this.titleEl = document.getElementById('wb-title');
    this.currentBench = null;
    this.selectedRecipeId = Object.keys(CraftingRecipes)[0];

    this.#bindEvents();
  }

  #bindEvents() {
    this.bus.on('ui:open_workbench', (bench) => this.open(bench));
    this.bus.on('inv:updated', () => { if (this.dialog.open) this.render(); });

    this.dialog.addEventListener('close', () => {
      this.input.uiBlocked = false;
    });

    document.querySelectorAll('[data-close="workbench-modal"]').forEach((btn) => {
      btn.addEventListener('click', () => this.close());
    });
  }

  open(bench) {
    this.currentBench = bench;
    this.titleEl.textContent = bench.label;
    if (!this.dialog.open) {
      try {
        this.dialog.showModal();
      } catch {
        return;
      }
    }
    this.input.uiBlocked = true;
    this.render();
  }

  close() {
    if (this.dialog.open) this.dialog.close();
    this.input.uiBlocked = false;
  }

  render() {
    const allowed = BENCH_CATEGORIES[this.currentBench?.type] || Object.keys(BENCH_CATEGORIES).flat();
    const recipes = Object.values(CraftingRecipes).filter((r) => allowed.includes(r.category));
    const selected = recipes.find((r) => r.id === this.selectedRecipeId) || recipes[0];
    if (!selected) {
      this.mount.innerHTML = '<p>На этом верстаке пока пусто.</p>';
      return;
    }
    this.selectedRecipeId = selected.id;
    const scrap = this.world.inventory.scrap;
    let canCraft = true;

    const reqRows = Object.entries(selected.cost).map(([res, need]) => {
      const have = scrap[res] || 0;
      if (have < need) canCraft = false;
      return `<div class="scrap-req-row ${have < need ? 'missing' : ''}"><span>${SCRAP_LABELS[res] || res}</span><span>${have} / ${need}</span></div>`;
    }).join('');

    this.mount.innerHTML = `
      <div class="recipe-list">
        ${recipes.map((r) => `<div class="recipe-item ${r.id === selected.id ? 'selected' : ''}" data-rid="${r.id}"><b>${PostModel.sanitize(r.name)}</b><span>[${r.category}]</span></div>`).join('')}
      </div>
      <div class="craft-details">
        <div>
          <h3>${PostModel.sanitize(selected.name)}</h3>
          <p style="font-size:12px; margin:8px 0 14px; opacity:0.85;">${PostModel.sanitize(selected.description)}</p>
          <p style="font-size:12px; margin:0 0 14px;" class="accent-amber">${PostModel.sanitize(resultPreview(selected))}</p>
          ${reqRows}
        </div>
        <button id="btn-do-craft" class="craft-execute-btn" ${canCraft ? '' : 'disabled'}>СОЗДАТЬ НА ВЕРСТАКЕ</button>
      </div>
    `;

    this.mount.querySelectorAll('.recipe-item').forEach((el) => {
      el.addEventListener('click', () => { this.selectedRecipeId = el.dataset.rid; this.render(); });
    });

    document.getElementById('btn-do-craft')?.addEventListener('click', () => {
      this.bus.emit('craft:request', { recipeId: selected.id, workbenchId: this.currentBench.id });
    });
  }
}
