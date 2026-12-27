export class KeyPairManager {
  constructor() {
    this.keyPair = null;
    this.pubKeyJwk = null;
  }

  async generate() {
    this.keyPair = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      false, // Приватный ключ неэкспортируемый (защита от XSS)
      ['sign', 'verify']
    );
    this.pubKeyJwk = await crypto.subtle.exportKey('jwk', this.keyPair.publicKey);
    return this.pubKeyJwk;
  }

  async signBytes(dataBytes) {
    if (!this.keyPair) throw new Error('KeyPair not initialized');
    const sigBuf = await crypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      this.keyPair.privateKey,
      dataBytes
    );
    return btoa(String.fromCharCode(...new Uint8Array(sigBuf)));
  }
}
