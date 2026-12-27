// Подпись транзакций Q&A-сети: дополняет payload автором и подписывает ECDSA-ключом.
// Сервер проверяет ровно JSON.stringify(txPayload) — порядок полей важен, не меняем его после подписи.
export class TxSigner {
  constructor(identityOrKeyManager) {
    this.identity = identityOrKeyManager?.anonId ? identityOrKeyManager : null;
    this.keys = identityOrKeyManager?.signBytes ? identityOrKeyManager : identityOrKeyManager?.keys;
  }

  async signTransaction(tx) {
    if (!this.keys?.signBytes) throw new Error('TxSigner: ключ не инициализирован');
    const txPayload = { ...tx };
    if (this.identity?.anonId && !txPayload.author) {
      txPayload.author = this.identity.anonId;
    }
    const bytes = new TextEncoder().encode(JSON.stringify(txPayload));
    const signature = await this.keys.signBytes(bytes);
    return { txPayload, signature };
  }
}
