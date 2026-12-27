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

    if (found?.entity.id !== this.world.activeInteractTarget?.entity.id) {
      this.world.activeInteractTarget = found;
      this.bus.emit('ui:prompt', found ? `[E] ${found.entity.label}` : null);
    }
  }

  #triggerInteract() {
    const target = this.world.activeInteractTarget;
    if (!target) return;

    if (target.kind === 'terminal') this.bus.emit('ui:open_pipboy', 'qna');
    if (target.kind === 'workbench') this.bus.emit('ui:open_workbench', target.entity);
  }
}
