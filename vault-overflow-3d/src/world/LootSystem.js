import { Math3D } from '../../shared/Math3D.js';

export class LootSystem {
  constructor(worldState, eventBus) {
    this.world = worldState;
    this.bus = eventBus;
  }

  update() {
    const p = this.world.localPlayer;
    for (const node of this.world.lootNodes) {
      if (node.collected) continue;
      if (Math3D.distanceXZ(p, node) < 1.6) {
        node.collected = true;
        this.world.inventory.scrap[node.scrapType] =
          (this.world.inventory.scrap[node.scrapType] || 0) + node.amount;

        this.bus.emit('ui:log', `Подобрано: ${node.scrapType.toUpperCase()} x${node.amount}`);
        this.bus.emit('inv:updated', this.world.inventory);
      }
    }
  }
}
