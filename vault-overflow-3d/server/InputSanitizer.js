const MAX_PACKETS_PER_SEC = 75;
const MAX_ALLOWED_DT = 0.05;

export class InputSanitizer {
  static parse(rawBuffer, session) {
    const now = Date.now();
    if (now - session.lastPacketTime > 1000) {
      session.lastPacketTime = now;
      session.packetCount = 0;
    }

    session.packetCount++;
    if (session.packetCount > MAX_PACKETS_PER_SEC) return null;

    let data;
    try {
      data = JSON.parse(rawBuffer.toString());
    } catch {
      return null;
    }

    if (!data || typeof data.type !== 'string') return null;

    // Неавторизованным разрешён только хендшейк
    if (!session.anonId && data.type !== 'C2S_AUTH_HANDSHAKE') return null;

    // Жёсткое ограничение шага времени против спидхака
    if (data.type === 'C2S_INPUT_TICK') {
      if (typeof data.dt !== 'number' || data.dt <= 0 || data.dt > MAX_ALLOWED_DT) {
        data.dt = 1 / 60;
      }
      data.keys = {
        w: Boolean(data.keys?.w),
        a: Boolean(data.keys?.a),
        s: Boolean(data.keys?.s),
        d: Boolean(data.keys?.d)
      };
    }

    return data;
  }
}

