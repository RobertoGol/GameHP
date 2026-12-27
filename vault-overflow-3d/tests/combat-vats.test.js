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

  it('ограничивает шанс V.A.T.S. в диапазоне [5%, 95%]', () => {
    const p = { x: 0, y: 0, z: 0 };
    const pointBlank = { x: 0, y: 0, z: -1 };
    const sniperRange = { x: 0, y: 0, z: -100 };

    assert.equal(VatsMath.calculateHitChance(p, pointBlank, 50, 0), Constants.VATS_MAX_CHANCE);
    assert.equal(VatsMath.calculateHitChance(p, sniperRange, 0, 20), Constants.VATS_MIN_CHANCE);
  });
});
