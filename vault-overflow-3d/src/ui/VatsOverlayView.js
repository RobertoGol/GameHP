import { WorldToScreen } from '../math/WorldToScreen.js';
import { Mat4 } from '../math/Mat4.js';
import { VatsMath } from '../../shared/VatsMath.js';

export class VatsOverlayView {
  constructor(worldState, camera, inputManager, eventBus) {
    this.world = worldState;
    this.camera = camera;
    this.input = inputManager;
    this.bus = eventBus;
    this.layer = document.getElementById('vats-overlay');
    this.active = false;
    this.target = null;

    this.#bindEvents();
  }

  #bindEvents() {
    this.bus.on('vats:state', ({ active, target }) => {
      this.active = active;
      this.target = target || null;
      this.layer.classList.toggle('active', active);
      if (!active) this.layer.innerHTML = '';
    });
  }

  update(canvas) {
    if (!this.active || !this.target || this.target.hp <= 0) {
      if (this.active) this.bus.emit('vats:state', { active: false });
      return;
    }

    const aspect = canvas.width / Math.max(1, canvas.height);
    const proj = Mat4.perspective(Math.PI / 3, aspect, 0.1, 140);
    const view = this.camera.updateAndGetMatrix(this.world.localPlayer, this.input.yaw, this.input.pitch);
    const screen = WorldToScreen.project(this.target, view, proj, canvas.clientWidth, canvas.clientHeight);

    if (!screen || !screen.visible) {
      this.layer.innerHTML = '';
      return;
    }

    const chance = VatsMath.calculateHitChance(this.world.localPlayer, this.target);
    this.layer.innerHTML = `
      <div class="vats-reticle" id="vats-execute-box" style="left:${screen.x}px; top:${screen.y}px;">
        <div class="vats-target-name">${this.target.name || 'TARGET'}</div>
        <div class="vats-chance-box">
          <div class="vats-percent">${chance}%</div>
          <div class="vats-part-label">TORSO / CORE</div>
        </div>
        <div class="bar-track"><div class="bar-fill-danger" style="width:${(this.target.hp / this.target.maxHp) * 100}%"></div></div>
      </div>
    `;

    document.getElementById('vats-execute-box')?.addEventListener('click', () => {
      this.bus.emit('input:fire', { yaw: this.input.yaw, pitch: this.input.pitch, isVats: true });
    });
  }
}
