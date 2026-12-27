import { PostModel } from './PostModel.js';

export class QnAStore {
  constructor(txSigner, powMiner, chainLedger, socketClient, eventBus) {
    this.signer = txSigner;
    this.miner = powMiner;
    this.ledger = chainLedger;
    this.net = socketClient;
    this.bus = eventBus;
    this.posts = [];

    this.#seedInitial();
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
    const tags = tagsRaw ? tagsRaw.split(',') : ['general'];
    const rawTx = { type: 'QUESTION_CREATE', title, code, tags };
    const signed = await this.signer.signTransaction(rawTx);

    const latest = this.ledger.getLatestBlock();
    const { nonce, hash } = await this.miner.mine(
      latest.index + 1,
      latest.hash,
      new Date().toISOString(),
      signed.txPayload
    );

    const post = PostModel.createQuestion({
      author: signed.txPayload.author,
      title,
      code,
      tags,
      txHash: hash
    });

    this.posts.unshift(post);
    this.net.send({ type: 'C2S_TX_SUBMIT', txPayload: signed.txPayload, signature: signed.signature, nonce });
    this.bus.emit('qna:updated', this.posts);
  }

  async castVote(postId, delta) {
    const post = this.posts.find(p => p.id === postId);
    if (!post) return;

    const signed = await this.signer.signTransaction({ type: 'VOTE_CAST', postId, delta });
    const latest = this.ledger.getLatestBlock();
    const { nonce } = await this.miner.mine(latest.index + 1, latest.hash, new Date().toISOString(), signed.txPayload);

    post.votes += delta;
    this.net.send({ type: 'C2S_TX_SUBMIT', txPayload: signed.txPayload, signature: signed.signature, nonce });
    this.bus.emit('qna:updated', this.posts);
  }
}
