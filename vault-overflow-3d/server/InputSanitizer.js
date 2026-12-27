const MAX_PACKETS_PER_SEC = 90;
const MAX_ALLOWED_DT = 0.05;

function finiteNumber(value, fallback = 0) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export class InputSanitizer {
  static parse(rawBuffer, session) {
    const now = Date.now();
    if (now - session.lastPacketTime >= 1000) {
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

    if (data.type === 'C2S_INPUT_TICK') {
      // Жёсткое ограничение шага времени против спидхака
      if (typeof data.dt !== 'number' || !Number.isFinite(data.dt) || data.dt <= 0 || data.dt > MAX_ALLOWED_DT) {
        data.dt = 1 / 60;
      }
      data.yaw = finiteNumber(data.yaw, 0);
      if (!Number.isInteger(data.seq)) data.seq = 0;
      data.keys = {
        w: Boolean(data.keys?.w),
        a: Boolean(data.keys?.a),
        s: Boolean(data.keys?.s),
        d: Boolean(data.keys?.d),
        sprint: Boolean(data.keys?.sprint)
      };
    } else if (data.type === 'C2S_ACTION_FIRE') {
      const d = data.aimDir;
      if (!d || !Number.isFinite(d.x) || !Number.isFinite(d.y) || !Number.isFinite(d.z)) return null;
      const len = Math.hypot(d.x, d.y, d.z);
      if (len < 1e-6) return null;
      data.aimDir = { x: d.x / len, y: d.y / len, z: d.z / len };
      data.isVats = Boolean(data.isVats);
      data.targetId = typeof data.targetId === 'string' ? data.targetId : null;
    } else if (data.type === 'C2S_EQUIP') {
      data.weaponId = typeof data.weaponId === 'string' ? data.weaponId : null;
      data.armorIds = Array.isArray(data.armorIds) ? data.armorIds.filter((v) => typeof v === 'string').slice(0, 4) : [];
      data.mods = Array.isArray(data.mods) ? data.mods.filter((v) => typeof v === 'string').slice(0, 2) : [];
    } else if (data.type === 'C2S_USE_ITEM') {
      if (typeof data.itemId !== 'string' || !data.itemId) return null;
    } else if (data.type === 'C2S_NPC_GIFT') {
      if (typeof data.npcId !== 'string' || !data.npcId) return null;
    } else if (data.type === 'C2S_PROFILE') {
      const pr = data.profile && typeof data.profile === 'object' ? data.profile : {};
      data.profile = {
        name: typeof pr.name === 'string' ? pr.name.slice(0, 24) : '',
        special: pr.special && typeof pr.special === 'object' ? pr.special : {},
        suitColor: Array.isArray(pr.suitColor) ? pr.suitColor.slice(0, 3) : [],
        accessories: { backpack: Boolean(pr.accessories?.backpack), hat: Boolean(pr.accessories?.hat) }
      };
    } else if (data.type === 'C2S_CAMP_PLACE') {
      data.gridX = finiteNumber(data.gridX, NaN);
      data.gridZ = finiteNumber(data.gridZ, NaN);
      data.rot = finiteNumber(data.rot, 0);
      if (!Number.isFinite(data.gridX) || !Number.isFinite(data.gridZ)) return null;
    }

    return data;
  }
}
