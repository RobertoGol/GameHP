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

  it('блокирует выход за пределы WORLD_BOUNDS', () => {
    const player = { x: Constants.WORLD_BOUNDS - 1, z: 0, yaw: 0 };
    PhysicsRules.applyMovement(player, { w: false, a: false, s: false, d: true }, 0, 1.0);

    assert.equal(player.x, Constants.WORLD_BOUNDS);
  });
});
