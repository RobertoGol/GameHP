import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RaycastHitbox } from '../shared/RaycastHitbox.js';
import { VatsMath } from '../shared/VatsMath.js';
import { Constants } from '../shared/Constants.js';

describe('Combat Raycast & V.A.T.S. Math', () => {
  it('фиксирует попадание луча в ближайший сферический хитбокс', () => {
    const origin = { x: 0, y: 1, z: 0 };
    const dir = { x: 0, y: 0, z: -1 };
    const enemies = [
      { id: 'far_bot', x: 0, y: 1, z: -20, hp: 100, radius: 1.5 },
      { id: 'near_bot', x: 0, y: 1, z: -8, hp: 100, radius: 1.5 }
    ];

    const hit = RaycastHitbox.findHit(origin, dir, enemies);
    assert.equal(hit?.id, 'near_bot');
  });

  it('игнорирует мёртвые цели (hp <= 0) и промахи', () => {
    const origin = { x: 0, y: 1, z: 0 };
    const enemies = [
      { id: 'dead_bot', x: 0, y: 1, z: -5, hp: 0, radius: 1.5 }
    ];

    assert.equal(RaycastHitbox.findHit(origin, { x: 0, y: 0, z: -1 }, enemies), null);
    assert.equal(RaycastHitbox.findHit(origin, { x: 1, y: 0, z: 0 }, enemies), null);
  });

  it('кривая шанса V.A.T.S.: база 68%, спад 2.2%/м (свободная стрельба важнее)', () => {
    const p = { x: 0, y: 0, z: 0 };
    assert.equal(VatsMath.calculateHitChance(p, { x: 0, y: 0, z: -10 }), 46); // 68 - 10*2.2
    assert.equal(VatsMath.calculateHitChance(p, { x: 0, y: 0, z: -25 }), 13); // 68 - 25*2.2
    assert.equal(Constants.VATS_AP_COST, 15);
  });

  it('свободная стрельба снисходительна: луч чуть мимо центра всё равно попадает', () => {
    const origin = { x: 0, y: 1, z: 0 };
    const dir = { x: 0, y: 0, z: -1 };
    // Боковое отклонение 1.5 при «честном» радиусе 1.4 — промах; с доводкой ×1.15 — попадание.
    const grazed = [{ id: 'graze', x: 1.5, y: 1, z: -10, hp: 100, radius: 1.4 }];
    assert.equal(RaycastHitbox.findHit(origin, dir, grazed)?.id, 'graze');
    const far = [{ id: 'far', x: 1.9, y: 1, z: -10, hp: 100, radius: 1.4 }];
    assert.equal(RaycastHitbox.findHit(origin, dir, far), null);
  });

  it('ограничивает шанс V.A.T.S. в диапазоне [MIN, MAX] из Constants', () => {
    const p = { x: 0, y: 0, z: 0 };
    const pointBlank = { x: 0, y: 0, z: -1 };
    const sniperRange = { x: 0, y: 0, z: -100 };

    assert.equal(VatsMath.calculateHitChance(p, pointBlank, 50, 0), Constants.VATS_MAX_CHANCE);
    assert.equal(VatsMath.calculateHitChance(p, sniperRange, 0, 20), Constants.VATS_MIN_CHANCE);
  });
});
