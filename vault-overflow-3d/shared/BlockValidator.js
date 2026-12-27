export class BlockValidator {
  static async computeHash(block) {
    const payload = `${block.index}:${block.prevHash}:${block.timestamp}:${JSON.stringify(block.data)}:${block.nonce}`;
    const encoded = new TextEncoder().encode(payload);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  static async isValidBlock(block, prevBlock, difficultyPrefix = '00') {
    if (!block || !prevBlock) return false;
    if (block.index !== prevBlock.index + 1) return false;
    if (block.prevHash !== prevBlock.hash) return false;
    if (!block.hash.startsWith(difficultyPrefix)) return false;

    const recalculated = await this.computeHash(block);
    return block.hash === recalculated;
  }
}
