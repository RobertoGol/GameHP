// ECDSA P-256 пара. Приватный ключ неэкспортируемый (extractable: false),
// но сам объект CryptoKeyPair сохраняется в IndexedDB — личность Anon_0x
// переживает перезагрузку страницы в том же браузере.
const DB_NAME = 'VaultOverflowDB';
const STORE = 'keystore';
const KEY_ID = 'current';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      // Создаём все сторы сразу: тот же DB открывает StorageAdapter.
      if (!db.objectStoreNames.contains('blocks')) db.createObjectStore('blocks', { keyPath: 'index' });
      if (!db.objectStoreNames.contains('drafts')) db.createObjectStore('drafts', { keyPath: 'id' });
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet() {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(KEY_ID);
      req.onsuccess = () => resolve(req.result?.keyPair || null);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

async function idbPut(keyPair) {
  const db = await openDb();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put({ id: KEY_ID, keyPair });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export class KeyPairManager {
  constructor() {
    this.keyPair = null;
    this.pubKeyJwk = null;
  }

  async generate() {
    if (this.keyPair && this.pubKeyJwk) return this.pubKeyJwk;

    if (typeof indexedDB !== 'undefined') {
      try {
        const stored = await idbGet();
        if (stored?.privateKey && stored?.publicKey) {
          this.keyPair = stored;
        }
      } catch {
        // IndexedDB недоступна (приватный режим и т.п.) — работаем в памяти.
      }
    }

    if (!this.keyPair) {
      this.keyPair = await crypto.subtle.generateKey(
        { name: 'ECDSA', namedCurve: 'P-256' },
        false, // Приватный ключ неэкспортируемый (защита от XSS-выгрузки)
        ['sign', 'verify']
      );
      if (typeof indexedDB !== 'undefined') {
        try { await idbPut(this.keyPair); } catch { /* одноразовая сессия */ }
      }
    }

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
    const bytes = new Uint8Array(sigBuf);
    let binary = '';
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary);
  }
}
