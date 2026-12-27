import { WorldToScreen } from '../math/WorldToScreen.js';
import { Mat4 } from '../math/Mat4.js';
import { VatsMath } from '../../shared/VatsMath.js';
import { PostModel } from '../qna/PostModel.js';

// V.A.T.S.-оверлей: DOM создаётся один раз, каждый кадр обновляются только
// позиция/текст/полоса HP (без innerHTML и перепривязки слушателей).
export class VatsOverlayView {
  constructor(worldState, camera, inputManager, eventBus) {
    this.world = worldState;
    this.camera = camera;
    this.input = inputManager;
    this.bus = eventBus;
    this.layer = document.getElementById('vats-overlay');
    this.active = false;
    this.target = null;

    this.el = document.createElement('div');
    this.el.className = 'vats-reticle';
    this.el.style.display = 'none';
    this.el.innerHTML = `
      <div class="vats-target-name"></div>
      <div class="vats-chance-box">
        <div class="vats-percent"></div>
        <div class="vats-part-label">TORSO / CORE</div>
      </div>
      <div class="bar-track"><div class="bar-fill-danger"></div></div>
    `;
    this.nameEl = this.el.querySelector('.vats-target-name');
    this.percentEl = this.el.querySelector('.vats-percent');
    this.barEl = this.el.querySelector('.bar-fill-danger');
    this.layer.appendChild(this.el);

    this.el.addEventListener('click', () => {
      if (!this.target) return;
      const p = this.world.localPlayer;
      const dx = this.target.x - p.x;
      const dy = this.target.y - (p.y + 1.4);
      const dz = this.target.z - p.z;
      const len = Math.hypot(dx, dy, dz) || 1;
      this.bus.emit('input:fire', {
        yaw: this.input.yaw,
        pitch: this.input.pitch,
        isVats: true,
        targetId: this.target.id,
        aimDir: { x: dx / len, y: dy / len, z: dz / len }
      });
    });

    this.#bindEvents();
  }

  #bindEvents() {
    this.bus.on('vats:state', ({ active, target }) => {
      this.active = active;
      this.target = target || null;
      this.layer.classList.toggle('active', active);
      if (!active) this.el.style.display = 'none';
    });
  }

  update(canvas) {
    if (!this.active) return;
    if (!this.target || this.target.hp <= 0) {
      this.bus.emit('vats:state', { active: false });
      return;
    }

    const aspect = canvas.width / Math.max(1, canvas.height);
    const proj = Mat4.perspective(Math.PI / 3, aspect, 0.1, 220);
    // Переиспользуем матрицу камеры из рендера кадра — проекция совпадёт с картинкой.
    const view = this.camera.lastView
      || this.camera.updateAndGetMatrix(this.world.localPlayer, this.input.yaw, this.input.pitch);
    const screen = WorldToScreen.project(this.target, view, proj, canvas.clientWidth, canvas.clientHeight);

    if (!screen || !screen.visible) {
      this.el.style.display = 'none';
      return;
    }

    const chance = VatsMath.calculateHitChance(this.world.localPlayer, this.target);
    const name = this.target.name || 'TARGET';
    if (this.nameEl.textContent !== name) this.nameEl.textContent = PostModel.sanitize(name);
    this.percentEl.textContent = `${chance}%`;
    this.barEl.style.width = `${Math.max(0, (this.target.hp / this.target.maxHp) * 100)}%`;
    this.el.style.display = 'flex';
    this.el.style.left = `${screen.x}px`;
    this.el.style.top = `${screen.y}px`;
  }
}
