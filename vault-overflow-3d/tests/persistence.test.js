import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PlayerStore } from '../server/PlayerStore.js';
import { InventoryService } from '../server/InventoryService.js';

test('persistence: инвентарь, экипировка и профиль переживают «перезапуск»', () => {
  const dir = mkdtempSync(join(tmpdir(), 'vo-players-'));
  const file = join(dir, 'players.json');

  const store = new PlayerStore(file);
  const inv = new InventoryService(store);
  inv.addScrap('p1', 'steel', 5);
  inv.addItem('p1', 'laser_pistol');
  assert.equal(inv.removeOne('p1', 'stimpak'), true);
  store.saveEquipment('p1', { weaponId: 'laser_pistol', armorIds: ['metal_chest'], mods: [] });
  store.saveProfile('p1', { name: 'Тестер', special: { strength: 7 }, suitColor: [0.2, 0.3, 0.4], accessories: {} });

  // «Перезапуск сервера»: новые экземпляры читают тот же файл.
  const store2 = new PlayerStore(file);
  const inv2 = new InventoryService(store2);
  const restored = inv2.getOrCreate('p1');
  assert.equal(restored.scrap.steel, 13); // стартовые 8 + 5
  assert.ok(restored.items.includes('laser_pistol'));
  assert.ok(!restored.items.includes('stimpak'));
  assert.equal(store2.get('p1').equipment.weaponId, 'laser_pistol');
  assert.deepEqual(store2.get('p1').equipment.armorIds, ['metal_chest']);
  assert.equal(store2.get('p1').profile.name, 'Тестер');

  // Новый игрок получает стартовый набор, а не чужой.
  const fresh = inv2.getOrCreate('p2');
  assert.equal(fresh.scrap.steel, 8);
  assert.ok(fresh.items.includes('stimpak'));
});
