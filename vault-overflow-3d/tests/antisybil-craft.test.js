import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { VoteGuard } from '../server/VoteGuard.js';
import { InventoryService } from '../server/InventoryService.js';
import { CraftingValidator } from '../server/CraftingValidator.js';

describe('Anti-Sybil VoteGuard & CraftingValidator', () => {
  it('разрешает только 1 голос с одного AnonID на конкретный пост', () => {
    const guard = new VoteGuard();
    const tx = { type: 'VOTE_CAST', postId: 'q_101', delta: 1 };

    assert.equal(guard.checkAndRecord('Anon_0x1111', tx), true);
    assert.equal(guard.checkAndRecord('Anon_0x1111', tx), false); // Повторная накрутка заблокирована
    assert.equal(guard.checkAndRecord('Anon_0x2222', tx), true);  // Другой игрок может голосовать
  });

  it('блокирует крафт, если игрок стоит слишком далеко от верстака', () => {
    const inv = new InventoryService();
    const mockWorld = {
      players: new Map([['Anon_0x1111', { x: 50, z: 50 }]]), // Игрок далеко от верстака (4, 4)
      workbenches: [{ id: 'wb_1', x: 4, z: 4 }]
    };

    const validator = new CraftingValidator(inv, mockWorld);
    const res = validator.tryCraft('Anon_0x1111', 'plasma_overcharge', 'wb_1');

    assert.equal(res.ok, false);
    assert.equal(res.reason, 'TOO_FAR_FROM_WORKBENCH');
  });
});
