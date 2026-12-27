export class InventoryService {
  constructor(store = null) {
    this.inventories = new Map();
    this.store = store;
  }

  _persist(anonId) {
    this.store?.saveInventory(anonId, this.inventories.get(anonId));
  }

  getOrCreate(anonId) {
    if (!this.inventories.has(anonId)) {
      const saved = this.store?.get(anonId)?.inventory;
      if (saved && saved.scrap && Array.isArray(saved.items)) {
        this.inventories.set(anonId, { scrap: { ...saved.scrap }, items: [...saved.items] });
      } else {
        this.inventories.set(anonId, {
          scrap: { copper: 6, steel: 8, circuits: 4, nuclear: 2, rubber: 6, glass: 4, leather: 5 },
          items: ['vault_suit_76', 'pipboy_mk1', 'plasma_rifle', 'stimpak', 'purified_water', 'canned_food', 'foundation', 'wall_panel']
        });
        this._persist(anonId);
      }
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

  addScrap(anonId, scrapType, amount) {
    const inv = this.getOrCreate(anonId);
    inv.scrap[scrapType] = (inv.scrap[scrapType] || 0) + amount;
    this._persist(anonId);
    return inv;
  }

  addItem(anonId, itemId) {
    const inv = this.getOrCreate(anonId);
    inv.items.push(itemId);
    this._persist(anonId);
    return inv;
  }

  removeOne(anonId, itemId) {
    const inv = this.getOrCreate(anonId);
    const idx = inv.items.indexOf(itemId);
    if (idx < 0) return false;
    inv.items.splice(idx, 1);
    this._persist(anonId);
    return true;
  }

  consumeScrap(anonId, costMap) {
    if (!this.hasResources(anonId, costMap)) return false;
    const inv = this.getOrCreate(anonId);
    for (const [res, amount] of Object.entries(costMap)) {
      inv.scrap[res] -= amount;
    }
    this._persist(anonId);
    return true;
  }

  consumeAndGrant(anonId, costMap, rewardItemId) {
    const inv = this.getOrCreate(anonId);
    if (!this.hasResources(anonId, costMap)) return inv;
    for (const [res, amount] of Object.entries(costMap)) {
      inv.scrap[res] -= amount;
    }
    inv.items.push(rewardItemId);
    this._persist(anonId);
    return inv;
  }
}
