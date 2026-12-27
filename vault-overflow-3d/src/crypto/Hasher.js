export class Hasher {
  static async sha256(input) {
    const str = typeof input === 'string' ? input : JSON.stringify(input);
    const bytes = new TextEncoder().encode(str);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }
}
