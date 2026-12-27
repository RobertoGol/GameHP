import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lanternSpot } from '../src/graphics/SceneRenderer.js';
import { AuthoritativeWorld } from '../server/AuthoritativeWorld.js';

test('lantern: пятно ложится на землю по лучу, дальность ограничена', () => {
  const origin = { x: 0, y: 1.5, z: 0 };
  // Взгляд вниз под 45°: пятно примерно в 1.5 м впереди.
  const down = lanternSpot(origin, { x: 0, y: -1, z: -1 });
  assert.ok(Math.abs(down.y - 0.06) < 1e-9);
  assert.ok(Math.abs(down.dist - 1.5 / (1 / Math.SQRT2)) < 1e-6, `dist=${down.dist}`);

  // Взгляд в горизонт: пятно упирается в предел дальности.
  const far = lanternSpot(origin, { x: 0, y: 0, z: -1 }, 30);
  assert.equal(far.dist, 30);
  assert.ok(Math.abs(far.z - -30) < 1e-6);
  assert.ok(far.radius > down.radius, 'дальнее пятно шире ближнего');
});

test('world: состояние фонаря хранится на игроке для снапшотов', () => {
  const world = new AuthoritativeWorld();
  world.ensurePlayer('p1');
  assert.equal(world.players.get('p1').lantern, false);
  world.setLantern('p1', true);
  assert.equal(world.players.get('p1').lantern, true);
  world.setLantern('p1', false);
  assert.equal(world.players.get('p1').lantern, false);
});
