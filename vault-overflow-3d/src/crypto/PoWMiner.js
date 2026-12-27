export class PoWMiner {
  constructor(difficultyPrefix = '00') {
    this.difficulty = difficultyPrefix;
  }

  mine(index, prevHash, timestamp, txPayload) {
    return new Promise((resolve) => {
      const workerCode = `
        self.onmessage = async (e) => {
          const { index, prevHash, timestamp, dataStr, diff } = e.data;
          let nonce = 0;
          while (true) {
            const raw = index + ':' + prevHash + ':' + timestamp + ':' + dataStr + ':' + nonce;
            const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
            const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
            if (hex.startsWith(diff)) {
              self.postMessage({ nonce, hash: hex });
              break;
            }
            nonce++;
          }
        };
      `;
      const blob = new Blob([workerCode], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);

      worker.onmessage = (e) => {
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve(e.data);
      };

      worker.postMessage({
        index,
        prevHash,
        timestamp,
        dataStr: JSON.stringify(txPayload),
        diff: this.difficulty
      });
    });
  }
}
