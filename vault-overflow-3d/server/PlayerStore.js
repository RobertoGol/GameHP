import { readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { dirname } from 'node:path';

// Лёгкое персистентное хранилище игроков: инвентарь, экипировка и профиль
// по стабильному anonId (ключ живёт в IndexedDB браузера). Один JSON-файл,
// запись — во временный файл + rename, чтобы краш посреди записи не испортил данные.
export class PlayerStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.records = new Map();
    this._load();
  }

  _load() {
    try {
      const raw = readFileSync(this.filePath, 'utf8');
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        for (const [anonId, rec] of Object.entries(data)) this.records.set(anonId, rec);
      }
    } catch {
      // Первый запуск или битый файл — начинаем с пустого хранилища.
    }
  }

  _flush() {
    try {
      mkdirSync(dirname(this.filePath), { recursive: true });
      const tmp = `${this.filePath}.tmp`;
      writeFileSync(tmp, JSON.stringify(Object.fromEntries(this.records)));
      renameSync(tmp, this.filePath);
    } catch (err) {
      console.warn('PlayerStore: не удалось сохранить игроков:', err.message);
    }
  }

  get(anonId) {
    return this.records.get(anonId) || null;
  }

  _ensure(anonId) {
    if (!this.records.has(anonId)) this.records.set(anonId, {});
    return this.records.get(anonId);
  }

  saveInventory(anonId, inventory) {
    if (!anonId || !inventory) return;
    const rec = this._ensure(anonId);
    rec.inventory = { scrap: { ...inventory.scrap }, items: [...(inventory.items || [])] };
    this._flush();
  }

  saveEquipment(anonId, equipment) {
    if (!anonId || !equipment) return;
    const rec = this._ensure(anonId);
    rec.equipment = {
      weaponId: equipment.weaponId,
      armorIds: [...(equipment.armorIds || [])],
      mods: [...(equipment.mods || [])]
    };
    this._flush();
  }

  saveProfile(anonId, profile) {
    if (!anonId || !profile) return;
    const rec = this._ensure(anonId);
    rec.profile = JSON.parse(JSON.stringify(profile));
    this._flush();
  }
}
