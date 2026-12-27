export class MapGenerator {
  static populate(worldState) {
    worldState.workbenches = [
      { id: 'wb_1', x: 4, y: 0, z: 4, type: 'weapons', label: 'WEAPONS WORKBENCH' },
      { id: 'wb_2', x: -6, y: 0, z: 3, type: 'tinker', label: "TINKER'S WORKBENCH" }
    ];

    worldState.terminals = [
      { id: 'tm_1', x: 0, y: 0, z: 0, label: 'VAULT-OVERFLOW TERMINAL' },
      { id: 'tm_2', x: -14, y: 0, z: -12, label: 'RELAY NODE #02' }
    ];

    worldState.lootNodes = [
      { id: 'loot_1', x: 7, y: 0.3, z: -2, scrapType: 'copper', amount: 3, collected: false },
      { id: 'loot_2', x: -8, y: 0.3, z: -5, scrapType: 'circuits', amount: 2, collected: false },
      { id: 'loot_3', x: 3, y: 0.3, z: -9, scrapType: 'nuclear', amount: 1, collected: false }
    ];

    worldState.enemies = [
      { id: 'bot_1', name: 'SENTRY BOT MK.IV', x: 0, y: 1.2, z: -14, hp: 300, maxHp: 300, radius: 1.4 }
    ];
  }
}
