import { PostModel } from '../qna/PostModel.js';

export class ChainView {
  constructor(chainLedger, eventBus) {
    this.ledger = chainLedger;
    this.bus = eventBus;
    this.container = document.getElementById('tab-chain');

    this.bus.on('chain:updated', () => this.render());
    this.render();
  }

  render() {
    const blocks = [...this.ledger.blocks].reverse();
    this.container.innerHTML = `
      <div class="chain-toolbar">
        <span>ВСЕГО БЛОКОВ В РЕЕСТРЕ: <b class="accent-amber">${blocks.length}</b></span>
        <button id="btn-audit-chain" class="dock-btn accent-btn">🔍 АУДИТ ЦЕЛОСТНОСТИ (SHA-256)</button>
      </div>
      <div>
        ${blocks.map((b) => `
          <div class="block-item">
            <div class="block-header">
              <span>BLOCK #${b.index} [NONCE: ${b.nonce}]</span>
              <span>${PostModel.sanitize(b.timestamp)}</span>
            </div>
            <div class="block-hash-row">PREV: ${PostModel.sanitize(b.prevHash)}</div>
            <div class="block-hash-row">HASH: <b>${PostModel.sanitize(b.hash)}</b></div>
            <div class="block-payload">DATA: ${PostModel.sanitize(JSON.stringify(b.data))}</div>
          </div>
        `).join('')}
      </div>
    `;

    document.getElementById('btn-audit-chain')?.addEventListener('click', async () => {
      const res = await this.ledger.auditChain();
      alert(res.valid ? `Цепь валидна! Проверено блоков: ${res.count}` : `Нарушение на блоке #${res.brokenAt}`);
    });
  }
}
