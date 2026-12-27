import { PhysicsRules } from '../shared/PhysicsRules.js';
import { RaycastHitbox } from '../shared/RaycastHitbox.js';
import { Constants } from '../shared/Constants.js';

export class AuthoritativeWorld {
  constructor() {
    this.tick = 0;
    this.players = new Map();
    this.inputQueues = new Map();
    this.workbenches = [
      { id: 'wb_1', x: 4, y: 0, z: 4, type: 'weapons' },
      { id: 'wb_2', x: -6, y: 0, z: 3, type: 'tinker' }
    ];
    this.enemies = [
      { id: 'bot_1', x: 0, y: 1.2, z: -14, hp: 300, maxHp: 300, radius: 1.4 }
    ];
  }

  ensurePlayer(anonId) {
    if (!this.players.has(anonId)) {
      this.players.set(anonId, {
        anonId,
        x: 0, y: 0, z: 8,
        yaw: 0,
        hp: 100, ap: 100,
        lastSeq: 0,
        lastFireTime: 0
      });
      this.inputQueues.set(anonId, []);
    }
    return this.players.get(anonId);
  }

  removePlayer(anonId) {
    this.players.delete(anonId);
    this.inputQueues.delete(anonId);
  }

  queueInput(anonId, inputPacket) {
    this.ensurePlayer(anonId);
    const q = this.inputQueues.get(anonId);
    if (q.length < 20) q.push(inputPacket);
  }

  processShot(anonId, packet) {
    const p = this.players.get(anonId);
    const now = Date.now();
    if (!p || now - p.lastFireTime < Constants.FIRE_COOLDOWN_MS) return null;

    p.lastFireTime = now;
    const origin = { x: p.x, y: p.y + 1.4, z: p.z };
    const target = RaycastHitbox.findHit(origin, packet.aimDir, this.enemies);
    if (!target) return null;

    target.hp = Math.max(0, target.hp - Constants.PLASMA_DAMAGE);
    return { attackerId: anonId, targetId: target.id, dmg: Constants.PLASMA_DAMAGE, hpLeft: target.hp };
  }

  step(dt) {
    this.tick++;
    for (const [anonId, queue] of this.inputQueues.entries()) {
      const p = this.players.get(anonId);
      while (queue.length > 0) {
        const inp = queue.shift();
        PhysicsRules.applyMovement(p, inp.keys, inp.yaw, inp.dt);
        p.lastSeq = inp.seq;
      }
      p.ap = Math.min(100, p.ap + 15 * dt);
    }

    return {
      tick: this.tick,
      players: Array.from(this.players.values()),
      enemies: this.enemies
    };
  }
}

