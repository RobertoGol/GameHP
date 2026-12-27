import { Hasher } from './Hasher.js';

export class AnonIdentity {
  constructor(keyPairManager) {
    this.keys = keyPairManager;
    this.anonId = null;
  }

  async init() {
    const jwk = await this.keys.generate();
    const hash = await Hasher.sha256(JSON.stringify(jwk));
    this.anonId = 'Anon_0x' + hash.slice(0, 8);
    return this.anonId;
  }

  async createHandshakePacket() {
    if (!this.anonId) await this.init();
    const payload = new TextEncoder().encode(`AUTH:${this.anonId}`);
    const signature = await this.keys.signBytes(payload);

    return {
      type: 'C2S_AUTH_HANDSHAKE',
      anonId: this.anonId,
      pubKeyJwk: this.keys.pubKeyJwk,
      signature
    };
  }
}
