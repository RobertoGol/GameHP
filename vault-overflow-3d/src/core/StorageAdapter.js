// Обёртка над IndexedDB (VaultOverflowDB v1).
// Стор `blocks` — кэш цепи; `drafts` и `keystore` создаются здесь же,
// чтобы первый открывший базу код не «застолбил» версию без чужих стор.
const STORES = {
  blocks: { keyPath: 'index' },
  drafts: { keyPath: 'id' },
  keystore: { keyPath: 'id' }
};

export class StorageAdapter {
  constructor(dbName = 'VaultOverflowDB', storeName = 'blocks') {
    this.dbName = dbName;
    this.storeName = storeName;
  }

  #open() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(this.dbName, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const [name, opts] of Object.entries(STORES)) {
          if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, opts);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async putBlock(block) {
    const db = await this.#open();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(this.storeName, 'readwrite');
        tx.objectStore(this.storeName).put(block);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  }

  async getAllBlocks() {
    const db = await this.#open();
    try {
      return await new Promise((resolve, reject) => {
        const req = db.transaction(this.storeName, 'readonly').objectStore(this.storeName).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } finally {
      db.close();
    }
  }
}
