import { BlockValidator } from '../shared/BlockValidator.js';
import { Constants } from '../shared/Constants.js';
import { createGenesisBlock } from '../shared/Genesis.js';

// Эталонный реестр. Транзакции сериализуются очередью промисов:
// два параллельных append не могут построить блоки с одним index/prevHash.
// Timestamp приходит от клиента (под ним майнился nonce) и валидируется по skew.
const MAX_TIMESTAMP_SKEW_MS = 10 * 60 * 1000;

export class MasterLedger {
  constructor() {
    this.chain = [];
    this._queue = Promise.resolve();
    this._genesisPromise = null;
    this.ready = this.initGenesis();
  }

  initGenesis() {
    if (!this._genesisPromise) {
      this._genesisPromise = (async () => {
        const genesis = createGenesisBlock();
        genesis.hash = await BlockValidator.computeHash(genesis);
        this.chain.push(genesis);
        return genesis;
      })();
    }
    return this._genesisPromise;
  }

  appendTransaction(txPayload, nonce, clientTimestamp) {
    const run = async () => {
      await this.ready;
      const prevBlock = this.chain[this.chain.length - 1];
      if (!prevBlock) return null;

      let timestamp = new Date().toISOString();
      if (typeof clientTimestamp === 'string') {
        const parsed = Date.parse(clientTimestamp);
        if (!Number.isNaN(parsed) && Math.abs(Date.now() - parsed) <= MAX_TIMESTAMP_SKEW_MS) {
          timestamp = clientTimestamp;
        }
      }

      const candidate = {
        index: prevBlock.index + 1,
        timestamp,
        prevHash: prevBlock.hash,
        nonce: Number(nonce) || 0,
        data: txPayload
      };

      candidate.hash = await BlockValidator.computeHash(candidate);
      const isValid = await BlockValidator.isValidBlock(candidate, prevBlock, Constants.POW_DIFFICULTY);
      if (!isValid) return null;

      this.chain.push(candidate);
      return candidate;
    };

    const result = this._queue.then(run, run);
    this._queue = result.then(
      () => {},
      () => {}
    );
    return result;
  }

  getChain() {
    return this.chain;
  }
}
