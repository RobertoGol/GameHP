import { webcrypto } from 'node:crypto';

const subtle = webcrypto.subtle;

export class SignatureVerifier {
  static async importPublicKey(jwk) {
    return subtle.importKey(
      'jwk',
      jwk,
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['verify']
    );
  }

  static async verifyHandshake(packet) {
    if (!packet.anonId || !packet.pubKeyJwk || !packet.signature) return false;
    try {
      const key = await this.importPublicKey(packet.pubKeyJwk);
      const rawJwk = JSON.stringify(packet.pubKeyJwk);
      const hashBuf = await subtle.digest('SHA-256', new TextEncoder().encode(rawJwk));
      const expectedId = 'Anon_0x' + Buffer.from(hashBuf).subarray(0, 4).toString('hex');

      if (expectedId !== packet.anonId) return false;

      const data = new TextEncoder().encode(`AUTH:${packet.anonId}`);
      const sigBytes = Buffer.from(packet.signature, 'base64');
      return await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, sigBytes, data);
    } catch {
      return false;
    }
  }

  static async verifyTx(packet, pubKeyJwk) {
    if (!packet.txPayload || !packet.signature || !pubKeyJwk) return false;
    try {
      const key = await this.importPublicKey(pubKeyJwk);
      const payloadStr = JSON.stringify(packet.txPayload);
      const data = new TextEncoder().encode(payloadStr);
      const sigBytes = Buffer.from(packet.signature, 'base64');
      return await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, sigBytes, data);
    } catch {
      return false;
    }
  }
}
