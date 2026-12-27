import { PostModel } from './PostModel.js';

// Лента анонимных вопросов. Отправка: подпись -> PoW-майнинг (Web Worker) ->
// C2S_TX_SUBMIT вместе с timestamp (сервер валидирует nonce под тем же timestamp).
// Чужие блоки из S2C_BLOCK_MINED применяются в ленту без перезагрузки.
export class QnAStore {
  constructor(txSigner, powMiner, chainLedger, socketClient, eventBus) {
    this.signer = txSigner;
    this.miner = powMiner;
    this.ledger = chainLedger;
    this.net = socketClient;
    this.bus = eventBus;
    this.posts = [];
    this._ownTxHashes = new Set();
    this._busy = false;

    this.#seedInitial();
    this.bus.on('net:S2C_BLOCK_MINED', ({ block }) => this.applyMinedBlock(block));
  }

  #seedInitial() {
    this.posts.push(PostModel.createQuestion({
      id: 'q_seed_1',
      author: 'Anon_0x7f3a91c2',
      title: 'Lock-free очередь сообщений на Rust без Mutex',
      code: 'use std::sync::atomic::{AtomicUsize, Ordering};\nstatic HEAD: AtomicUsize = AtomicUsize::new(0);',
      tags: ['rust', 'concurrency', 'lock-free'],
      txHash: '00a8f9c2e1b4d7093f8a11204c9e'
    }));
  }

  async submitQuestion(title, tagsRaw, code) {
    if (this._busy) return;
    this._busy = true;
    try {
      const tags = tagsRaw ? tagsRaw.split(',').map((t) => t.trim()).filter(Boolean) : ['general'];
      const postId = crypto.randomUUID();
      const signed = await this.signer.signTransaction({ type: 'QUESTION_CREATE', id: postId, title, code, tags });

      const latest = this.ledger.getLatestBlock();
      const timestamp = new Date().toISOString();
      const { nonce, hash } = await this.miner.mine(latest.index + 1, latest.hash, timestamp, signed.txPayload);
      this._ownTxHashes.add(hash);

      const post = PostModel.createQuestion({
        id: postId,
        author: signed.txPayload.author,
        title,
        code,
        tags,
        txHash: hash
      });

      this.posts.unshift(post);
      this.net.send({ type: 'C2S_TX_SUBMIT', txPayload: signed.txPayload, signature: signed.signature, nonce, timestamp });
      this.bus.emit('qna:updated', this.posts);
      this.bus.emit('ui:log', 'Вопрос подписан и отправлен в блокчейн');
    } finally {
      this._busy = false;
    }
  }

  async castVote(postId, delta) {
    const post = this.posts.find((p) => p.id === postId);
    if (!post || this._busy) return;
    this._busy = true;
    try {
      const signed = await this.signer.signTransaction({ type: 'VOTE_CAST', postId, delta });
      const latest = this.ledger.getLatestBlock();
      const timestamp = new Date().toISOString();
      const { nonce, hash } = await this.miner.mine(latest.index + 1, latest.hash, timestamp, signed.txPayload);
      this._ownTxHashes.add(hash);

      post.votes += delta;
      this.net.send({ type: 'C2S_TX_SUBMIT', txPayload: signed.txPayload, signature: signed.signature, nonce, timestamp });
      this.bus.emit('qna:updated', this.posts);
    } finally {
      this._busy = false;
    }
  }

  applyMinedBlock(block) {
    const tx = block?.data;
    if (!tx || this._ownTxHashes.has(block.hash)) return;
    if (tx.type === 'QUESTION_CREATE') {
      if (this.posts.some((p) => p.txHash === block.hash || (tx.id && p.id === tx.id))) return;
      this.posts.unshift(PostModel.createQuestion({
        id: tx.id || block.hash,
        author: tx.author || 'Anon_0x0000',
        title: tx.title || 'Без названия',
        code: tx.code || '',
        tags: Array.isArray(tx.tags) ? tx.tags : ['general'],
        txHash: block.hash
      }));
      this.bus.emit('qna:updated', this.posts);
    } else if (tx.type === 'VOTE_CAST') {
      const post = this.posts.find((p) => p.id === tx.postId);
      if (post && Number.isFinite(tx.delta)) {
        post.votes += tx.delta;
        this.bus.emit('qna:updated', this.posts);
      }
    }
  }
}
