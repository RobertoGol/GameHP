import { Constants } from './Constants.js';

export class PhysicsRules {
  static applyMovement(entity, keys, yaw, dt) {
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    const rx = Math.cos(yaw);
    const rz = -Math.sin(yaw);

    let mx = 0;
    let mz = 0;

    if (keys.w) { mx += fx; mz += fz; }
    if (keys.s) { mx -= fx; mz -= fz; }
    if (keys.d) { mx += rx; mz += rz; }
    if (keys.a) { mx -= rx; mz -= rz; }

    const len = Math.hypot(mx, mz);
    if (len > 0) {
      const sprinting = Boolean(keys.sprint) && entity.ap > 0;
      const speed = Constants.MAX_SPEED * (entity.speedMult || 1) * (sprinting ? 1.45 : 1);
      const nx = entity.x + (mx / len) * speed * dt;
      const nz = entity.z + (mz / len) * speed * dt;

      entity.x = Math.max(-Constants.WORLD_BOUNDS, Math.min(Constants.WORLD_BOUNDS, nx));
      entity.z = Math.max(-Constants.WORLD_BOUNDS, Math.min(Constants.WORLD_BOUNDS, nz));
      entity.yaw = Math.atan2(-mx, -mz);
    }
  }
}
