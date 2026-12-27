import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORLD_COLLIDERS } from '../src/world/Colliders.js';
import { PhysicsRules } from '../shared/PhysicsRules.js';
import { WorldState } from '../src/world/WorldState.js';
import { MapGenerator } from '../src/world/MapGenerator.js';

// Сырая точка внутри формы (без запаса игрока R) — для проверок геометрии мира.
function insideAny(x, z) {
  return WORLD_COLLIDERS.some((c) => {
    if (c.r !== undefined) return Math.hypot(x - c.x, z - c.z) < c.r;
    if (c.rx !== undefined) {
      const cos = Math.cos(c.rot || 0), sin = Math.sin(c.rot || 0);
      const dx = x - c.x, dz = z - c.z;
      const lx = cos * dx - sin * dz;
      const lz = sin * dx + cos * dz;
      return (lx * lx) / (c.rx * c.rx) + (lz * lz) / (c.rz * c.rz) < 1;
    }
    return x > c.x1 && x < c.x2 && z > c.z1 && z < c.z2;
  });
}

test('colliders: производны от декора — горы покрыты эллипсами один в один', () => {
  const world = new WorldState();
  MapGenerator.populate(world);
  const mountains = world.decorations.filter((d) => d.kind === 'mountain' || d.kind === 'mountain-far');
  const ellipses = WORLD_COLLIDERS.filter((c) => c.rx !== undefined);
  assert.ok(mountains.length >= 16, `гор в мире: ${mountains.length}`);
  assert.equal(ellipses.length, mountains.length);
  assert.ok(WORLD_COLLIDERS.length > 200, `коллайдеров: ${WORLD_COLLIDERS.length}`);
  for (const c of WORLD_COLLIDERS) {
    const nums = c.r !== undefined ? [c.x, c.z, c.r] : c.rx !== undefined ? [c.x, c.z, c.rx, c.rz] : [c.x1, c.x2, c.z1, c.z2];
    assert.ok(nums.every(Number.isFinite), `битый коллайдер ${JSON.stringify(c)}`);
  }
});

test('colliders: интерьеры открыты, стены и двери — на месте', () => {
  // Внутренности зданий и ангара свободны, центр башни между ног проходим.
  assert.equal(insideAny(16, -11.5), false, 'восточное здание внутри открыто');
  assert.equal(insideAny(-17, 15.2), false, 'западное здание внутри открыто');
  assert.equal(insideAny(-11, 21), false, 'ангар лагеря открыт с юга');
  assert.equal(insideAny(26, -26), false, 'под водонапорной башней проходимо');
  // Стены на месте, дверные проёмы — нет.
  assert.equal(insideAny(10.5, -15), true, 'западная стена восточного здания');
  assert.equal(insideAny(10.5, -13), false, 'дверной проём восточного здания');
  assert.equal(insideAny(-16, -22), true, 'восточная стена амбара с воротами');
});

test('colliders: сквозь дверной проём заходишь, в глухую стену — нет', () => {
  const throughDoor = { x: 8, z: -13, yaw: 0, ap: 100 };
  for (let i = 0; i < 24; i++) PhysicsRules.applyMovement(throughDoor, { d: true }, 0, 0.1, WORLD_COLLIDERS);
  assert.ok(throughDoor.x > 12, `вошёл внутрь: x=${throughDoor.x.toFixed(2)}`);

  const intoWall = { x: 8, z: -15.5, yaw: 0, ap: 100 };
  for (let i = 0; i < 24; i++) PhysicsRules.applyMovement(intoWall, { d: true }, 0, 0.1, WORLD_COLLIDERS);
  assert.ok(intoWall.x < 10.3 && intoWall.x > 9.2, `упёрся в стену: x=${intoWall.x.toFixed(2)}`);

  const westDoor = { x: -9, z: 13, yaw: 0, ap: 100 };
  for (let i = 0; i < 24; i++) PhysicsRules.applyMovement(westDoor, { a: true }, 0, 0.1, WORLD_COLLIDERS);
  assert.ok(westDoor.x < -14, `вошёл в западное здание: x=${westDoor.x.toFixed(2)}`);
});

test('colliders: гора не даёт зайти внутрь конуса', () => {
  const hill = WORLD_COLLIDERS.find((c) => c.rx !== undefined);
  assert.ok(hill, 'есть хотя бы одна гора');
  // Идём от центра горы наружу вдоль +X: старт у центра обязан вытолкнуться на границу.
  const walker = { x: hill.x, z: hill.z, yaw: 0, ap: 100 };
  PhysicsRules.applyMovement(walker, { d: true }, 0, 0.016, WORLD_COLLIDERS);
  assert.equal(insideAny(walker.x, walker.z), false, 'вытолкнуло из эллипса');
});
