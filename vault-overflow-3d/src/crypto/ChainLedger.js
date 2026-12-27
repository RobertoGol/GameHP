import { BlockValidator } from '../../shared/BlockValidator.js';
import { Constants } from '../../shared/Constants.js';
import { Block } from './Block.js';

// Клиентский кэш цепи: генезис детерминирован и совпадает с серверным,
// блоки приходят в S2C_BLOCK_MINED и кэшируются в IndexedDB.
export class ChainLedger {
  constructor(storageAdapter, eventBus) {
    this.storage = storageAdapter;
    this.bus = eventBus;
    this.blocks = [];
  }

  async loadFromCache() {
    try {
      const saved = await this.storage.getAllBlocks();
      if (Array.isArray(saved) && saved.length) {
        this.blocks = saved.sort((a, b) => a.index - b.index);
      }
    } catch {
      // Кэш недоступен — стартуем с генезиса.
    }
    if (!this.blocks.length) {
      const genesis = Block.genesis();
      genesis.hash = await BlockValidator.computeHash(genesis);
      this.blocks = [genesis];
      try { await this.storage.putBlock(genesis); } catch { /* без кэша */ }
    }
    this.#emit();
  }

  getLatestBlock() {
    return this.blocks[this.blocks.length - 1] || { index: -1, hash: '0'.repeat(64) };
  }

  addConfirmedBlock(block) {
    if (!block || typeof block.index !== 'number') return;
    const existing = this.blocks.findIndex((b) => b.index === block.index);
    if (existing >= 0) {
      if (this.blocks[existing].hash === block.hash) return;
      // Сервер перезапущен и цепь разошлась — откатываем локальный форк.
      this.blocks = this.blocks.slice(0, existing);
    }
    this.blocks.push(block);
    this.blocks.sort((a, b) => a.index - b.index);
    this.storage.putBlock(block).catch(() => {});
    this.#emit();
  }

  async auditChain() {
    for (let i = 1; i < this.blocks.length; i++) {
      const ok = await BlockValidator.isValidBlock(this.blocks[i], this.blocks[i - 1], Constants.POW_DIFFICULTY);
      if (!ok) return { valid: false, brokenAt: i, count: this.blocks.length };
    }
    return { valid: true, count: this.blocks.length };
  }

  #emit() {
    this.bus?.emit('chain:updated', this.blocks);
  }
}
