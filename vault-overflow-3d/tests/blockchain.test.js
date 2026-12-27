import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BlockValidator } from '../shared/BlockValidator.js';
import { MasterLedger } from '../server/MasterLedger.js';

describe('Proof-of-Code Blockchain & Ledger', () => {
  it('принимает валидный замайненный блок и отклоняет подделку данных', async () => {
    const ledger = new MasterLedger();
    await ledger.initGenesis();

    const prev = ledger.getChain()[0];
    const tx = { type: 'QUESTION_CREATE', title: 'Rust Mutex vs Atomic' };
    let nonce = 0;
    let hash = '';

    // Подбираем валидный nonce
    while (!hash.startsWith('00')) {
      nonce++;
      hash = await BlockValidator.computeHash({
        index: 1,
        prevHash: prev.hash,
        timestamp: '2026-12-26T12:00:00.000Z',
        data: tx,
        nonce
      });
    }

    const validBlock = {
      index: 1,
      prevHash: prev.hash,
      timestamp: '2026-12-26T12:00:00.000Z',
      data: tx,
      nonce,
      hash
    };

    assert.equal(await BlockValidator.isValidBlock(validBlock, prev, '00'), true);

    // Попытка читера изменить содержимое транзакции задним числом
    const tamperedBlock = { ...validBlock, data: { type: 'HACKED_KARMA', amount: 9999 } };
    assert.equal(await BlockValidator.isValidBlock(tamperedBlock, prev, '00'), false);
  });
});
