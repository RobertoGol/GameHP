export class VoteGuard {
  constructor() {
    this.votedPairs = new Set();
  }

  hasVoted(anonId, txPayload) {
    if (!txPayload || txPayload.type !== 'VOTE_CAST' || !txPayload.postId) return false;
    return this.votedPairs.has(`${anonId}:${txPayload.postId}`);
  }

  recordVote(anonId, txPayload) {
    if (!txPayload || txPayload.type !== 'VOTE_CAST' || !txPayload.postId) return false;
    const pairKey = `${anonId}:${txPayload.postId}`;
    if (this.votedPairs.has(pairKey)) return false;
    this.votedPairs.add(pairKey);
    return true;
  }

  // Совместимость со старым API и тестами: проверка + запись одним вызовом.
  checkAndRecord(anonId, txPayload) {
    if (!txPayload || typeof txPayload.type !== 'string') return false;
    if (txPayload.type === 'VOTE_CAST') {
      if (!txPayload.postId) return false;
      return this.recordVote(anonId, txPayload);
    }
    return true;
  }
}
