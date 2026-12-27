import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PhysicsRules } from '../shared/PhysicsRules.js';
import { Constants } from '../shared/Constants.js';

describe('PhysicsRules (Anti-Cheat Movement)', () => {
  it('перемещает игрока строго на MAX_SPEED за 1 секунду', () => {
    const player = { x: 0, z: 0, yaw: 0 };
    PhysicsRules.applyMovement(player, { w: true, a: false, s: false, d: false }, 0, 1.0);

    assert.equal(Math.round(player.x * 100) / 100, 0);
    assert.equal(Math.round(player.z * 100) / 100, -Constants.MAX_SPEED);
  });

  it('нормализует диагональное движение (W + D не даёт прирост скорости x1.41)', () => {
    const player = { x: 0, z: 0, yaw: 0 };
    PhysicsRules.applyMovement(player, { w: true, a: false, s: false, d: true }, 0, 1.0);

    const traveled = Math.hypot(player.x, player.z);
    assert.ok(Math.abs(traveled - Constants.MAX_SPEED) < 1e-5);
  });

  it('спринт (Shift) ускоряет ×1.45, но только при AP > 0', () => {
    const sprinter = { x: 0, z: 0, yaw: 0, ap: 50 };
    PhysicsRules.applyMovement(sprinter, { w: true, sprint: true }, 0, 1.0);
    assert.ok(Math.abs(Math.abs(sprinter.z) - Constants.MAX_SPEED * 1.45) < 1e-5);

    const tired = { x: 0, z: 0, yaw: 0, ap: 0 };
    PhysicsRules.applyMovement(tired, { w: true, sprint: true }, 0, 1.0);
    assert.ok(Math.abs(Math.abs(tired.z) - Constants.MAX_SPEED) < 1e-5);
  });

  it('не проходит сквозь здания: выталкивается по грани AABB', () => {
    const box = [{ x1: 2, x2: 4, z1: -1, z2: 1 }];
    const walker = { x: 0, z: 0, yaw: 0, ap: 100 };
    // Вправо (+X) шагами по 0.1 c — встал у западной грани с запасом R=0.55.
    for (let i = 0; i < 10; i++) PhysicsRules.applyMovement(walker, { d: true }, 0, 0.1, box);
    assert.ok(Math.abs(walker.x - 1.45) < 1e-9, `x=${walker.x}`);
    assert.equal(walker.z, 0);

    // Вне полосы здания — проходит свободно.
    const passer = { x: 0, z: 5, yaw: 0, ap: 100 };
    PhysicsRules.applyMovement(passer, { d: true }, 0, 1.0, box);
    assert.ok(passer.x > 4);
  });

  it('круглый коллайдер (дерево/бочка) останавливает на границе r+R', () => {
    const circle = [{ x: 3, z: 0, r: 1 }];
    const walker = { x: 0, z: 0, yaw: 0, ap: 100 };
    for (let i = 0; i < 10; i++) PhysicsRules.applyMovement(walker, { d: true }, 0, 0.1, circle);
    assert.ok(Math.abs(walker.x - 1.45) < 1e-9, `x=${walker.x} (3 - (1+0.55))`);
    assert.equal(walker.z, 0);
  });

  it('эллипс горы останавливает у подножия, а не внутри конуса', () => {
    const hill = [{ x: 0, z: -5, rx: 2, rz: 1, rot: 0 }];
    const climber = { x: 0, z: 0, yaw: 0, ap: 100 };
    for (let i = 0; i < 10; i++) PhysicsRules.applyMovement(climber, { w: true }, 0, 0.1, hill);
    // Граница: центр z=-5 + (rz+R)=1.55 → z=-3.45.
    assert.ok(Math.abs(climber.z - -3.45) < 1e-9, `z=${climber.z}`);
    assert.ok(Math.abs(climber.x) < 1e-9);
  });

  it('блокирует выход за пределы WORLD_BOUNDS', () => {
    const player = { x: Constants.WORLD_BOUNDS - 1, z: 0, yaw: 0 };
    PhysicsRules.applyMovement(player, { w: false, a: false, s: false, d: true }, 0, 1.0);

    assert.equal(player.x, Constants.WORLD_BOUNDS);
  });
});
