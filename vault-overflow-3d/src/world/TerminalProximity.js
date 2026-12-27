import { Constants } from '../../shared/Constants.js';
import { Math3D } from '../../shared/Math3D.js';

export class TerminalProximity {
  constructor(worldState, eventBus) {
    this.world = worldState;
    this.bus = eventBus;

    this.bus.on('input:interact', () => this.#triggerInteract());
  }

  update() {
    const p = this.world.localPlayer;
    let found = null;

    for (const tm of this.world.terminals) {
      if (Math3D.distanceXZ(p, tm) <= Constants.INTERACT_RADIUS) {
        found = { kind: 'terminal', entity: tm };
        break;
      }
    }

    if (!found) {
      for (const wb of this.world.workbenches) {
        if (Math3D.distanceXZ(p, wb) <= Constants.INTERACT_RADIUS) {
          found = { kind: 'workbench', entity: wb };
          break;
        }
      }
    }

    if (!found) {
      for (const npc of this.world.npcs || []) {
        if (Math3D.distanceXZ(p, npc) <= Constants.INTERACT_RADIUS) {
          found = { kind: 'npc', entity: npc };
          break;
        }
      }
    }

    // Река на западе: в русле можно пить (жажда — из выживания FO76)
    if (!found) {
      const riverX = -34 + Math.sin(p.z * 0.055) * 3;
      if (Math.abs(p.x - riverX) <= 2.6) {
        found = { kind: 'river', entity: { id: 'river', label: 'Пить из реки' } };
      }
    }

    // NPC разворачивается лицом к игроку, когда тот рядом (косметика,yaw лоркализуемо).
    for (const npc of this.world.npcs || []) {
      if (Math3D.distanceXZ(p, npc) < 6) {
        npc.yaw = Math.atan2(-(p.x - npc.x), -(p.z - npc.z));
      }
    }

    if (found?.entity.id !== this.world.activeInteractTarget?.entity.id) {
      this.world.activeInteractTarget = found;
      const label = found?.kind === 'npc' ? found.entity.name : found?.entity.label;
      this.bus.emit('ui:prompt', found ? `[E] ${label}` : null);
    }
  }

  #triggerInteract() {
    const target = this.world.activeInteractTarget;
    if (!target) return;

    if (target.kind === 'terminal') this.bus.emit('ui:open_pipboy', 'qna');
    if (target.kind === 'workbench') this.bus.emit('ui:open_workbench', target.entity);
    if (target.kind === 'npc') this.bus.emit('ui:open_npc', target.entity);
    if (target.kind === 'river') this.bus.emit('river:drink');
  }
}
