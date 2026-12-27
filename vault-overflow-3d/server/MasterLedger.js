import { BlockValidator } from '../shared/BlockValidator.js';
import { Constants } from '../shared/Constants.js';

export class MasterLedger {
  constructor() {
    this.chain = [];
    this.initGenesis();
  }

  async initGenesis() {
    const genesis = {
      index: 0,
      timestamp: '2026-01-01T00:00:00.000Z',
      prevHash: '0'.repeat(64),
      nonce: 0,
      data: { type: 'GENESIS', protocol: 'VAULT-OVERFLOW-v1' }
    };
    genesis.hash = await BlockValidator.computeHash(genesis);
    this.chain.push(genesis);
  }

  async appendTransaction(txPayload, nonce) {
    const prevBlock = this.chain[this.chain.length - 1];
    const candidate = {
      index: prevBlock.index + 1,
      timestamp: new Date().toISOString(),
      prevHash: prevBlock.hash,
      nonce: Number(nonce) || 0,
      data: txPayload
    };

    candidate.hash = await BlockValidator.computeHash(candidate);
    const isValid = await BlockValidator.isValidBlock(candidate, prevBlock, Constants.POW_DIFFICULTY);

    if (!isValid) return null;

    this.chain.push(candidate);
    return candidate;
  }

  getChain() {
    return this.chain;
  }
}
