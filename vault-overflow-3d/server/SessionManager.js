import crypto from 'node:crypto';

export class SessionManager {
  constructor() {
    this.sessions = new Map();
  }

  create(ws) {
    const id = crypto.randomUUID();
    const session = {
      id,
      ws,
      anonId: null,
      pubKeyJwk: null,
      lastPacketTime: Date.now(),
      packetCount: 0
    };
    this.sessions.set(id, session);
    return session;
  }

  bindIdentity(sessionId, anonId, pubKeyJwk) {
    const s = this.sessions.get(sessionId);
    if (!s) return;
    s.anonId = anonId;
    s.pubKeyJwk = pubKeyJwk;
    s.ws.send(JSON.stringify({ type: 'S2C_AUTH_OK', anonId }));
  }

  remove(sessionId) {
    this.sessions.delete(sessionId);
  }

  broadcast(payload) {
    const msg = JSON.stringify(payload);
    for (const s of this.sessions.values()) {
      if (s.ws.readyState === 1 && s.anonId) {
        s.ws.send(msg);
      }
    }
  }
}

