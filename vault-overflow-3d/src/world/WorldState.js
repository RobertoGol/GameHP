// Единый стор состояния мира на клиенте. Серверные снапшоты дополняют/корректируют его.
export class WorldState {
  constructor() {
    this.localPlayer = {
      id: 'local',
      anonId: null,
      x: 0, y: 0, z: 8,
      yaw: 0,
      hp: 100, maxHp: 100,
      ap: 100, maxAp: 100,
      food: 100, water: 100,
      shieldActive: false,
      weaponId: 'plasma_rifle',
      armorIds: [],
      mods: [],
      profile: null
    };
    this.remotePlayers = [];
    this.enemies = [];
    this.npcs = [];
    this.signs = [];
    this.equipment = { weaponId: 'plasma_rifle', armorIds: [], mods: [] };
    this.profile = null;
    this.npcGiftClaimed = new Set();
    this.workbenches = [];
    this.terminals = [];
    this.lootNodes = [];
    this.decorations = [];
    this.ruins = [];
    this.campObjects = [];
    this.projectiles = [];
    this.inventory = {
      scrap: { copper: 0, steel: 0, circuits: 0, nuclear: 0, rubber: 0, glass: 0, leather: 0 },
      items: []
    };
    this.activeInteractTarget = null;
  }
}
