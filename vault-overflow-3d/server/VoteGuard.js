export class VoteGuard {
  constructor() {
    this.votedPairs = new Set();
  }

  checkAndRecord(anonId, txPayload) {
    if (!txPayload || typeof txPayload.type !== 'string') return false;

    if (txPayload.type === 'VOTE_CAST') {
      const targetId = txPayload.postId;
      if (!targetId) return false;

      const pairKey = `${anonId}:${targetId}`;
      if (this.votedPairs.has(pairKey)) {
        return false; // Повторный голос заблокирован
      }
      this.votedPairs.add(pairKey);
    }

    return true;
  }
}
