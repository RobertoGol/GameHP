export class InventoryService {
  constructor() {
    this.inventories = new Map();
  }

  getOrCreate(anonId) {
    if (!this.inventories.has(anonId)) {
      this.inventories.set(anonId, {
        scrap: { copper: 6, steel: 8, circuits: 4, nuclear: 2 },
        items: ['vault_suit_76', 'pipboy_mk1']
      });
    }
    return this.inventories.get(anonId);
  }

  hasResources(anonId, costMap) {
    const inv = this.getOrCreate(anonId);
    for (const [res, amount] of Object.entries(costMap)) {
      if ((inv.scrap[res] || 0) < amount) return false;
    }
    return true;
  }

  consumeAndGrant(anonId, costMap, rewardItemId) {
    const inv = this.getOrCreate(anonId);
    for (const [res, amount] of Object.entries(costMap)) {
      inv.scrap[res] -= amount;
    }
    inv.items.push(rewardItemId);
    return inv;
  }
}
