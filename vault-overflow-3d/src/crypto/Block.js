import { createGenesisBlock } from '../../shared/Genesis.js';

export { GENESIS_TIMESTAMP, GENESIS_DATA } from '../../shared/Genesis.js';

// Модель блока: чистые фабрики черновиков (без хэша — его считает BlockValidator).
export class Block {
  static genesis(prevHash = '0'.repeat(64)) {
    return createGenesisBlock(prevHash);
  }

  static draft({ index, prevHash, timestamp, data, nonce = 0 }) {
    return { index, prevHash, timestamp, nonce: Number(nonce) || 0, data };
  }
}
