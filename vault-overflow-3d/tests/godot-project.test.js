import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const exists = (rel) => existsSync(new URL(rel, import.meta.url));

test('Godot-проект: конфигурация и главная сцена на месте', () => {
  assert.ok(exists('../../godot/project.godot'));
  assert.ok(read('../../godot/project.godot').includes('run/main_scene="res://main.tscn"'));
  assert.ok(exists('../../godot/main.tscn'));
  assert.ok(read('../../godot/main.tscn').includes('scripts/main.gd'));
});

test('Godot-порт: контроллер, процедурный мир и Pip-Boy на контролах', () => {
  assert.ok(read('../../godot/scripts/player_controller.gd').includes('extends CharacterBody3D'));
  const world = read('../../godot/scripts/world_builder.gd');
  assert.ok(world.includes('ЧАЙНАЯ «76»'));
  assert.ok(world.includes('_ruin('));
  assert.ok(world.includes('_mountain('));
  const hud = read('../../godot/scripts/hud.gd');
  for (const tab of ['СТАТУС', 'ПРЕДМЕТЫ', 'КАРТА', 'ЛЕНТА', 'БЛОКИ']) {
    assert.ok(hud.includes(tab), `hud tab ${tab}`);
  }
  assert.ok(read('../../godot/scripts/main.gd').includes('KEY_TAB'));
});
