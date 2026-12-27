import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CombatSystem } from '../src/world/CombatSystem.js';
import { EventBus } from '../src/core/EventBus.js';

// Регрессия: конструктор CombatSystem использовал голый `bus` вместо
// параметра `eventBus` — в браузере бутстрап умирал с ReferenceError
// «bus is not defined» и игра не стартовала вообще.
function setup() {
  const sent = [];
  const world = {
    localPlayer: {
      x: 0, y: 0, z: 8, yaw: 0, anonId: 'me',
      weaponId: 'plasma_rifle', mods: [], ap: 100, hp: 100, shieldActive: false
    },
    enemies: [],
    remotePlayers: [],
    projectiles: []
  };
  const net = { send: (p) => sent.push(p) };
  const bus = new EventBus();
  const combat = new CombatSystem(world, net, bus);
  combat.lastShotAt = -1e9; // performance.now() в Node ещё мал — не даём кулдауну заблокировать первый выстрел
  return { sent, world, bus, combat };
}

test('combat: конструктор регистрирует обработчики шины без ReferenceError', () => {
  const { sent, world, bus } = setup();

  bus.emit('input:fire', { yaw: 0, pitch: 0.35, viewMode: 'third' });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].type, 'C2S_ACTION_FIRE');
  assert.equal(world.projectiles.length, 1, 'визуальный снаряд создан');

  // Кулдаун оружия: второй выстрел в тот же момент не уходит.
  bus.emit('input:fire', { yaw: 0, pitch: 0.35, viewMode: 'third' });
  assert.equal(sent.length, 1);
});

test('combat: щит по шине шлёт C2S_ACTION_SHIELD и не падает на combat-событиях', () => {
  const { sent, bus, combat } = setup();

  bus.emit('input:shield', { active: true });
  assert.equal(combat.shieldOn, true);
  assert.deepEqual(sent.at(-1), { type: 'C2S_ACTION_SHIELD', active: true });

  bus.emit('input:shield', { active: false });
  assert.equal(combat.shieldOn, false);

  // Событие о собственном нокдауне не должно бросать.
  bus.emit('net:S2C_COMBAT_EVENT', { playerDown: true, targetId: 'me', attackerId: 'enemy', dmg: 0 });
});
