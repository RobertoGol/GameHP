import { VatsMath } from '../../shared/VatsMath.js';
import { Constants } from '../../shared/Constants.js';
import { getItem } from '../../shared/ItemCatalog.js';

// V.A.T.S.: цель — ближайший живой враг в радиусе текущего оружия.
// Шанс считается той же формулой Constants, что и на сервере (база снижена —
// это помощник на средней дистанции, а не замена прицеливания).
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

    const p = this.world.localPlayer;
    if (p.ap < Constants.VATS_AP_COST) {
      this.active = false;
      this.bus.emit('ui:log', `V.A.T.S.: не хватает AP (нужно ${Constants.VATS_AP_COST})`);
      return;
    }

    const range = getItem(p.weaponId)?.range || 75;
    let target = null;
    let bestDist = Infinity;
    for (const e of this.world.enemies) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - p.x, e.z - p.z);
      if (d <= range && d < bestDist) {
        bestDist = d;
        target = e;
      }
    }

    if (!target) {
      this.active = false;
      this.bus.emit('ui:log', 'V.A.T.S.: Цели в радиусе не обнаружены.');
      return;
    }

    this.lockedTarget = target;
    const chance = VatsMath.calculateHitChance(p, target, 0, 0);
    this.bus.emit('vats:state', { active: true, target, chance });
  }
}
