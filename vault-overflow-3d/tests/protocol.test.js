import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BlockValidator } from '../shared/BlockValidator.js';
import { MasterLedger } from '../server/MasterLedger.js';
import { VoteGuard } from '../server/VoteGuard.js';
import { AuthoritativeWorld } from '../server/AuthoritativeWorld.js';

describe('Client-timestamp PoW contract', () => {
  it('принимает nonce, замайненный клиентом под своим timestamp', async () => {
    const ledger = new MasterLedger();
    const genesis = await ledger.initGenesis();

    const tx = { type: 'QUESTION_CREATE', title: 'PoW timestamp contract', author: 'Anon_0xtest' };
    const timestamp = new Date().toISOString();
    let nonce = 0;
    let hash = '';
    while (!hash.startsWith('00')) {
      nonce++;
      hash = await BlockValidator.computeHash({ index: 1, prevHash: genesis.hash, timestamp, data: tx, nonce });
    }

    const block = await ledger.appendTransaction(tx, nonce, timestamp);
    assert.ok(block, 'блок с клиентским timestamp должен пройти валидацию');
    assert.equal(block.timestamp, timestamp);
    assert.equal(block.hash, hash);
  });

  it('VoteGuard: peek не сжигает голос, record сжигает ровно один раз', () => {
    const guard = new VoteGuard();
    const tx = { type: 'VOTE_CAST', postId: 'q_1', delta: 1 };
    assert.equal(guard.hasVoted('Anon_0x1', tx), false);
    assert.equal(guard.hasVoted('Anon_0x1', tx), false);
    assert.equal(guard.recordVote('Anon_0x1', tx), true);
    assert.equal(guard.hasVoted('Anon_0x1', tx), true);
    assert.equal(guard.recordVote('Anon_0x1', tx), false);
  });
});

describe('AuthoritativeWorld: shield / loot / camp / seq', () => {
  it('щит требует AP и дренируется в step()', () => {
    const world = new AuthoritativeWorld();
    const p = world.ensurePlayer('Anon_0xshield');
    p.ap = 10;
    assert.equal(world.processShield('Anon_0xshield', { active: true }), null);
    p.ap = 100;
    assert.ok(world.processShield('Anon_0xshield', { active: true }));
    world.step(1);
    assert.ok(p.ap < 100);
    assert.equal(p.shieldActive, true);
  });

  it('лут выдаётся только рядом и только один раз', () => {
    const world = new AuthoritativeWorld();
    const p = world.ensurePlayer('Anon_0xloot');
    assert.equal(world.processLootPickup('Anon_0xloot', { nodeId: 'loot_1' }), null);
    p.x = 7;
    p.z = -2;
    assert.ok(world.processLootPickup('Anon_0xloot', { nodeId: 'loot_1' }));
    assert.equal(world.processLootPickup('Anon_0xloot', { nodeId: 'loot_1' }), null);
  });

  it('C.A.M.P.: лимит на игрока и запрет дублей сетки', () => {
    const world = new AuthoritativeWorld();
    world.ensurePlayer('Anon_0xcamp');
    const first = world.placeCampObject('Anon_0xcamp', { itemId: 'robco', gridX: 2, gridZ: 4, rot: 0 });
    assert.ok(first);
    assert.equal(world.placeCampObject('Anon_0xcamp', { itemId: 'robco', gridX: 2, gridZ: 4, rot: 0 }), null);
    assert.ok(world.placeCampObject('Anon_0xcamp', { itemId: 'robco', gridX: 4, gridZ: 4, rot: 0 }));
  });

  it('очередь инпутов отклоняет seq <= lastSeq', () => {
    const world = new AuthoritativeWorld();
    const p = world.ensurePlayer('Anon_0xseq');
    const packet = (seq) => ({ seq, dt: 0.016, yaw: 0, keys: { w: true } });
    world.queueInput('Anon_0xseq', packet(5));
    world.queueInput('Anon_0xseq', packet(5));
    world.queueInput('Anon_0xseq', packet(3));
    world.queueInput('Anon_0xseq', packet(6));
    world.step(1 / 60);
    assert.equal(p.lastSeq, 6);
  });
});
