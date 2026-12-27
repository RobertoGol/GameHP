import { VatsMath } from '../../shared/VatsMath.js';

export class VatsController {
  constructor(worldState, eventBus) {
    this.world = worldState;
    this.bus = eventBus;
    this.active = false;
    this.lockedTarget = null;

    this.bus.on('input:vats', () => this.toggle());
  }

  toggle() {
    this.active = !this.active;
    if (!this.active) {
      this.lockedTarget = null;
      this.bus.emit('vats:state', { active: false });
      return;
    }

    const target = this.world.enemies.find(e => e.hp > 0);
    if (!target) {
      this.active = false;
      this.bus.emit('ui:log', 'V.A.T.S.: Цели в радиусе не обнаружены.');
      return;
    }

    this.lockedTarget = target;
    const chance = VatsMath.calculateHitChance(this.world.localPlayer, target);
    this.bus.emit('vats:state', { active: true, target, chance });
  }
}
