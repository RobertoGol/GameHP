import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ItemCatalog, getItem, weaponDamageFor, armorRatingFor, adsFovFor } from '../shared/ItemCatalog.js';
import { CraftingRecipes } from '../shared/CraftingRecipes.js';
import { InventoryService } from '../server/InventoryService.js';
import { AuthoritativeWorld, rewardFor } from '../server/AuthoritativeWorld.js';
import { WorldState } from '../src/world/WorldState.js';
import { campStatsFor, campResourcesLine, CAMP_SIZE_CAP } from '../src/ui/CampHudView.js';
import { MapGenerator } from '../src/world/MapGenerator.js';

test('catalog: все рецепты ведут в существующие предметы', () => {
  for (const recipe of Object.values(CraftingRecipes)) {
    const item = getItem(recipe.id);
    assert.ok(item, `нет предмета для рецепта ${recipe.id}`);
    for (const [res, need] of Object.entries(recipe.cost)) {
      assert.ok(Number.isFinite(need) && need > 0, `${recipe.id}: скрап ${res}`);
    }
  }
});

test('catalog: оружие и броня имеют валидные статы', () => {
  for (const item of Object.values(ItemCatalog)) {
    if (item.category === 'weapon') {
      assert.ok(item.damage > 0 && item.cooldownMs > 0 && item.range > 0, item.id);
      assert.ok(['rifle', 'pistol', 'shotgun', 'launcher', 'melee', 'flamer', 'heavy'].includes(item.kind), item.id);
    }
    if (item.category === 'armor') {
      assert.ok(item.armor > 0, item.id);
      assert.ok(['chest', 'helmet', 'power', 'legs'].includes(item.slot), item.id);
    }
  }
  assert.equal(getItem('nope'), null);
  assert.equal(weaponDamageFor('plasma_rifle', ['plasma_overcharge']), 40);
  assert.equal(weaponDamageFor('plasma_rifle', []), 25);
  assert.equal(weaponDamageFor('handmade_rifle', ['plasma_overcharge']), 34);
  assert.equal(armorRatingFor(['combat_armor', 'metal_helmet']), 26);
});

test('inventory: стартовый набор существует в каталоге, расходники тратятся по одному', () => {
  const inv = new InventoryService();
  const state = inv.getOrCreate('p1');
  for (const id of state.items) assert.ok(getItem(id), `стартовый предмет ${id}`);
  assert.equal(inv.removeOne('p1', 'stimpak'), true);
  assert.equal(inv.removeOne('p1', 'stimpak'), false);
  assert.equal(inv.hasResources('p1', { steel: 8 }), true);
  assert.equal(inv.consumeScrap('p1', { steel: 8, copper: 99 }), false);
});

test('world: экипировка валидируется по категориям, пауэр-армор замедляет', () => {
  const world = new AuthoritativeWorld();
  world.ensurePlayer('p1');
  const eq = world.applyEquipment('p1', {
    weaponId: 'stimpak', // не оружие — отклонено
    armorIds: ['power_armor_mk7', 'plasma_rifle'],
    mods: ['plasma_overcharge']
  });
  assert.equal(eq.weaponId, 'plasma_rifle');
  assert.deepEqual(eq.armorIds, ['power_armor_mk7']);
  assert.equal(world.players.get('p1').speedMult, 0.88);
});

test('world: расходник лечит с потолком 100, профиль клампится 1..10', () => {
  const world = new AuthoritativeWorld();
  const p = world.ensurePlayer('p1');
  p.hp = 90;
  const res = world.applyConsumable('p1', 'stimpak');
  assert.equal(res.healed, 10);
  assert.equal(p.hp, 100);
  assert.equal(world.applyConsumable('p1', 'plasma_rifle'), null);

  const profile = world.applyProfile('p1', {
    name: '  Тестер  ',
    special: { strength: 99, luck: -3 },
    suitColor: [2, -1, 0.5],
    accessories: { backpack: true }
  });
  assert.equal(profile.name, 'Тестер');
  assert.equal(profile.special.strength, 10);
  assert.equal(profile.special.luck, 1);
  assert.equal(profile.special.agility, 4);
  assert.deepEqual(profile.suitColor, [1, 0, 0.5]);
});

test('world: подарок NPC выдаётся один раз', () => {
  const world = new AuthoritativeWorld();
  assert.equal(world.claimNpcGift('p1', 'npc_keira'), true);
  assert.equal(world.claimNpcGift('p1', 'npc_keira'), false);
  assert.equal(world.claimNpcGift('p2', 'npc_keira'), true);
});

test('world: выстрел убивает врага, респаун возвращает его домой', () => {
  const world = new AuthoritativeWorld();
  const p = world.ensurePlayer('p1');
  p.x = 0; p.y = 0; p.z = 8;
  const dc = world.enemies.find((e) => e.id === 'deathclaw_1');
  dc.hp = 10;
  const from = { x: p.x, y: 1.4, z: p.z };
  const len = Math.hypot(dc.x - from.x, dc.y - from.y, dc.z - from.z);
  const aimDir = { x: (dc.x - from.x) / len, y: (dc.y - from.y) / len, z: (dc.z - from.z) / len };
  const hit = world.processShot('p1', { aimDir, isVats: false });
  assert.ok(hit && hit.dmg > 0);
  assert.equal(dc.hp, 0);
  assert.ok(dc.respawnAt > Date.now());
  dc.respawnAt = Date.now() - 1;
  world.step(1 / 30);
  assert.equal(dc.hp, dc.maxHp);
  assert.equal(dc.x, dc.homeX);
});

test('world: гуль движется к игроку и бьёт его; броня смягчает урон', () => {
  const world = new AuthoritativeWorld();
  const p = world.ensurePlayer('p1');
  const ghoul = world.enemies.find((e) => e.id === 'ghoul_1');
  p.x = ghoul.x + 1.5;
  p.z = ghoul.z;
  const before = ghoul.x;
  world.step(1 / 30);
  assert.ok(Math.abs(ghoul.x - before) > 0 || p.hp < 100, 'гуль приблизился или ударил');
  // Несколько секунд боя: гуль кусает быстрее, чем игрок регенит AP (HP не регенится).
  for (let i = 0; i < 90; i++) world.step(1 / 30);
  assert.ok(p.hp < 100, 'игрок получил урон от гуля');
});

test('world: убийство врага возвращает награду убийце, промах — нет', () => {
  assert.deepEqual(rewardFor('ghoul'), { scrap: { leather: 1, glass: 1 } });
  assert.equal(rewardFor('deathclaw').itemId, 'fusion_core');
  assert.equal(rewardFor('unknown'), null);

  const world = new AuthoritativeWorld();
  const p = world.ensurePlayer('p1');
  p.x = 0; p.y = 0; p.z = 8;
  const ghoul = world.enemies.find((e) => e.id === 'ghoul_1');
  ghoul.hp = 10;
  const from = { x: p.x, y: 1.4, z: p.z };
  const len = Math.hypot(ghoul.x - from.x, ghoul.y - from.y, ghoul.z - from.z);
  const aimDir = { x: (ghoul.x - from.x) / len, y: (ghoul.y - from.y) / len, z: (ghoul.z - from.z) / len };
  const hit = world.processShot('p1', { aimDir, isVats: false });
  assert.equal(hit.killed, true);
  assert.deepEqual(hit.reward, { scrap: { leather: 1, glass: 1 } });
});

test('camp hud: статы базы считаются от поставленных объектов', () => {
  const stats = campStatsFor([
    { itemId: 'water_purifier' },
    { itemId: 'water_purifier' },
    { itemId: 'generator_01' },
    { itemId: 'turret_01' },
    { itemId: 'bedroll' },
    { itemId: 'lamp_post' },
    { itemId: 'unknown_thing' }
  ], 3);
  assert.equal(stats.people, 3);
  assert.equal(stats.water, 4);
  assert.equal(stats.power, 10);
  assert.equal(stats.defense, 2);
  assert.equal(stats.beds, 1);
  assert.equal(stats.happiness, 1);
  assert.equal(stats.size, 3 + 3 + 3 + 3 + 1 + 1);
  assert.equal(stats.sizeCap, CAMP_SIZE_CAP);
  assert.equal(campResourcesLine('water_purifier'), 'RESOURCES ▸ WATER +2');
  assert.equal(campResourcesLine('robco_relay_terminal'), 'СВЯЗЬ С VAULT-OVERFLOW');
});

test('world: лут респавнится через минуту, HP регенерится вне боя', () => {
  const world = new AuthoritativeWorld();
  const p = world.ensurePlayer('p1');
  p.x = 7; p.z = -2;
  const node = world.lootNodes.find((n) => n.id === 'loot_1');
  assert.ok(world.processLootPickup('p1', { nodeId: 'loot_1' }));
  assert.equal(node.collected, true);
  node.collectedAt = Date.now() - 61000;
  world.step(1 / 30);
  assert.equal(node.collected, false);

  // Вне зоны агро врагов — чистая проверка регенерации.
  p.x = 40; p.z = 40;
  p.hp = 50;
  p.lastDamageAt = Date.now() - 6000;
  world.step(1);
  assert.ok(p.hp > 50, 'HP должно восстановиться вне боя');
  p.hp = 50;
  p.lastDamageAt = Date.now();
  world.step(1);
  assert.equal(p.hp, 50, 'свежий урон блокирует регенерацию');
});

test('world: выстрел V.A.T.S. стоит AP, без энергии выстрела нет', () => {
  const world = new AuthoritativeWorld();
  const p = world.ensurePlayer('p1');
  p.x = 0; p.z = 0; p.ap = 100; p.lastFireTime = 0;
  const shot = { isVats: true, targetId: 'bot_1', aimDir: { x: 0, y: 0, z: -1 } };
  world.processShot('p1', shot);
  assert.equal(p.ap, 85, 'V.A.T.S. списывает 15 AP независимо от исхода броска');

  p.ap = 10;
  p.lastFireTime = 0;
  assert.equal(world.processShot('p1', shot), null, 'AP меньше цены — выстрела нет');
  assert.equal(p.ap, 10);
});

test('catalog: зум прицеливания — оптика уже обычного железа, melee без зума', () => {
  assert.equal(getItem('hunting_rifle').scope, true);
  assert.ok(adsFovFor('hunting_rifle') < Math.PI / 9); // π/10 — узкий снайперский зум
  assert.ok(adsFovFor('gauss_rifle') < Math.PI / 8);
  assert.ok(adsFovFor('combat_rifle') < Math.PI / 3);
  assert.ok(adsFovFor('combat_rifle') > adsFovFor('hunting_rifle'));
  assert.equal(adsFovFor('machete'), Math.PI / 3);
  assert.equal(adsFovFor('unknown'), Math.PI / 3);
});

test('world: событие — волна временных врагов, завершение с наградой участникам у точки', () => {
  const world = new AuthoritativeWorld();
  const near = world.ensurePlayer('near');
  near.x = 20; near.z = -16;
  const far = world.ensurePlayer('far');
  far.x = -40; far.z = 40;

  assert.equal(world.beginEvent(), true);
  assert.equal(world.beginEvent(), false, 'второе событие параллельно не стартует');
  world.event.endsAt = Date.now() - 1;
  world.step(1 / 30);
  assert.equal(world.event.phase, 'active');
  const wave = world.enemies.filter((e) => e.temporary);
  assert.equal(wave.length, 4);

  // Временный враг не «респавнится» после смерти от выстрела.
  const victim = wave[0];
  victim.hp = 1;
  near.lastFireTime = 0;
  const from = { x: near.x, y: 1.4, z: near.z };
  const len = Math.hypot(victim.x - from.x, victim.y - from.y, victim.z - from.z);
  const hit = world.processShot('near', {
    aimDir: { x: (victim.x - from.x) / len, y: (victim.y - from.y) / len, z: (victim.z - from.z) / len },
    isVats: false
  });
  assert.ok(hit?.killed);
  assert.equal(victim.respawnAt, undefined);

  for (const e of wave) e.hp = 0;
  const snap = world.step(1 / 30);
  assert.equal(snap.event.phase, 'complete');
  assert.deepEqual(snap.eventRewards, ['near'], 'награда — только игрокам у точки');
  assert.equal(snap.event.remaining, 0);
});

test('client/server: враги MapGenerator совпадают с AuthoritativeWorld по id и типам', () => {
  const client = new WorldState();
  MapGenerator.populate(client);
  const server = new AuthoritativeWorld();
  const clientById = new Map(client.enemies.map((e) => [e.id, e]));
  for (const se of server.enemies) {
    const ce = clientById.get(se.id);
    assert.ok(ce, `нет клиента-врага ${se.id}`);
    assert.equal(ce.type, se.type, se.id);
    assert.equal(ce.x, se.x, se.id);
    assert.equal(ce.z, se.z, se.id);
  }
  assert.ok(client.npcs.length >= 3);
  for (const npc of client.npcs) {
    assert.ok(npc.dialog?.length >= 2, npc.id);
  }
});
