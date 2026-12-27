// Детерминированный генезис-блок: клиент и сервер обязаны вычислять один и тот же хэш,
// иначе индексы и prevHash разойдутся с первого же блока.
export const GENESIS_TIMESTAMP = '2026-01-01T00:00:00.000Z';
export const GENESIS_DATA = Object.freeze({ type: 'GENESIS', protocol: 'VAULT-OVERFLOW-v1' });

export function createGenesisBlock(prevHash = '0'.repeat(64)) {
  return {
    index: 0,
    timestamp: GENESIS_TIMESTAMP,
    prevHash,
    nonce: 0,
    data: { ...GENESIS_DATA }
  };
}
