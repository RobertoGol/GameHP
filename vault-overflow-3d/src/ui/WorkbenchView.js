import { CraftingRecipes } from '../../shared/CraftingRecipes.js';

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

    document.querySelectorAll('[data-close="workbench-modal"]').forEach(btn => {
      btn.addEventListener('click', () => this.close());
    });
  }

  open(bench) {
    this.currentBench = bench;
    this.titleEl.textContent = bench.label;
    this.dialog.showModal();
    this.input.uiBlocked = true;
    this.render();
  }

  close() {
    this.dialog.close();
    this.input.uiBlocked = false;
  }

  render() {
    const recipes = Object.values(CraftingRecipes);
    const selected = CraftingRecipes[this.selectedRecipeId] || recipes[0];
    const scrap = this.world.inventory.scrap;
    let canCraft = true;

    const reqRows = Object.entries(selected.cost).map(([res, need]) => {
      const have = scrap[res] || 0;
      if (have < need) canCraft = false;
      return `<div class="scrap-req-row ${have < need ? 'missing' : ''}"><span>${res.toUpperCase()}</span><span>${have} / ${need}</span></div>`;
    }).join('');

    this.mount.innerHTML = `
      <div class="recipe-list">
        ${recipes.map(r => `<div class="recipe-item ${r.id === selected.id ? 'selected' : ''}" data-rid="${r.id}"><b>${r.name}</b><span>[${r.category}]</span></div>`).join('')}
      </div>
      <div class="craft-details">
        <div>
          <h3>${selected.name}</h3>
          <p style="font-size:12px; margin:8px 0 14px; opacity:0.85;">${selected.description}</p>
          ${reqRows}
        </div>
        <button id="btn-do-craft" class="craft-execute-btn" ${canCraft ? '' : 'disabled'}>СОЗДАТЬ НА ВЕРСТАКЕ</button>
      </div>
    `;

    this.mount.querySelectorAll('.recipe-item').forEach(el => {
      el.addEventListener('click', () => { this.selectedRecipeId = el.dataset.rid; this.render(); });
    });

    document.getElementById('btn-do-craft')?.addEventListener('click', () => {
      this.bus.emit('craft:request', { recipeId: selected.id, workbenchId: this.currentBench.id });
    });
  }
}
