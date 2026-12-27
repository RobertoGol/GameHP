import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const exists = (rel) => existsSync(new URL(rel, import.meta.url));

test('сгенерированные данные: каталог на 64 предмета, 56 рецептов', () => {
  const catalog = read('../../godot/scripts/data/item_catalog.gd');
  assert.equal((catalog.match(/"id":/g) || []).length, 64);
  for (const id of ['"plasma_rifle"', '"gauss_rifle"', '"purified_water"', '"vault_suit_76"']) {
    assert.ok(catalog.includes(id), id);
  }
  assert.ok(catalog.includes('armor_rating_for'));
  assert.ok(catalog.includes('weapon_damage_for'));
  const recipes = read('../../godot/scripts/data/crafting_recipes.gd');
  assert.equal((recipes.match(/"id":/g) || []).length, 56);
  assert.ok(read('../../godot/tools/gen_data.py').includes('ItemCatalog.js'));
});

test('GameState: снапшот сервера и серверные ставки выживания', () => {
  assert.ok(exists('../../godot/scripts/game_state.gd'));
  const gs = read('../../godot/scripts/game_state.gd');
  assert.ok(gs.includes('apply_snapshot'));
  assert.ok(gs.includes('0.02')); // еда/сек как на сервере
  assert.ok(gs.includes('20.0')); // пол HP от голода/жажды
});

test('Blockchain: генезис и PoW как в веб-версии', () => {
  const bc = read('../../godot/scripts/blockchain.gd');
  assert.ok(bc.includes('2026-01-01T00:00:00.000Z'));
  assert.ok(bc.includes('HASH_SHA256'));
  assert.ok(bc.includes('"00"') || bc.includes('DIFFICULTY_PREFIX'));
});

test('DESIGN: сервер остаётся Node, Godot — клиент по WebSocket', () => {
  const design = read('../../godot/DESIGN.md');
  assert.ok(design.includes('WebSocketPeer'));
  assert.ok(design.includes('авторитетный'));
});
