import { Constants } from './Constants.js';

export class PhysicsRules {
  static applyMovement(entity, keys, yaw, dt, colliders = null) {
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
      // Коллизии со зданиями: выталкиваем из AABB по минимальной грани,
      // чтобы один и тот же код работал на сервере и в клиентском предсказании.
      if (colliders) {
        const R = 0.55;
        for (const c of colliders) {
          const x1 = Math.min(c.x1, c.x2) - R, x2 = Math.max(c.x1, c.x2) + R;
          const z1 = Math.min(c.z1, c.z2) - R, z2 = Math.max(c.z1, c.z2) + R;
          if (entity.x > x1 && entity.x < x2 && entity.z > z1 && entity.z < z2) {
            const dl = entity.x - x1, dr = x2 - entity.x, dn = entity.z - z1, df = z2 - entity.z;
            const m = Math.min(dl, dr, dn, df);
            if (m === dl) entity.x = x1;
            else if (m === dr) entity.x = x2;
            else if (m === dn) entity.z = z1;
            else entity.z = z2;
          }
        }
      }
      entity.yaw = Math.atan2(-mx, -mz);
    }
  }
}
