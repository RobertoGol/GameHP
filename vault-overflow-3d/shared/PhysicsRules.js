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

      const sx0 = entity.x;
      const sz0 = entity.z;
      const tx = Math.max(-Constants.WORLD_BOUNDS, Math.min(Constants.WORLD_BOUNDS, nx));
      const tz = Math.max(-Constants.WORLD_BOUNDS, Math.min(Constants.WORLD_BOUNDS, nz));

      if (!colliders) {
        entity.x = tx;
        entity.z = tz;
      } else {
        // Двигаемся сабстепами ≤0.25 м и выталкиваемся на каждом: иначе шаг
        // сквозь тонкую стену перескакивает её центр, и пуш-аут ошибочно
        // выталкивает уже за стену. Один код — на сервере и в предсказании.
        const R = 0.55;
        const resolve = () => {
          for (const c of colliders) {
            if (c.r !== undefined) {
              const dx = entity.x - c.x, dz = entity.z - c.z;
              const rr = c.r + R;
              const d2 = dx * dx + dz * dz;
              if (d2 < rr * rr) {
                const d = Math.sqrt(d2) || 0.001;
                entity.x = c.x + (dx / d) * rr;
                entity.z = c.z + (dz / d) * rr;
              }
              continue;
            }
            if (c.rx !== undefined) {
              // Эллипс основания горы: мир→локальные (rot по конвенции Mat4.transform), вытолкнуть на границу.
              const cos = Math.cos(c.rot || 0), sin = Math.sin(c.rot || 0);
              const dx = entity.x - c.x, dz = entity.z - c.z;
              let lx = cos * dx - sin * dz;
              let lz = sin * dx + cos * dz;
              const erx = c.rx + R, erz = c.rz + R;
              const qq = (lx * lx) / (erx * erx) + (lz * lz) / (erz * erz);
              if (qq < 1) {
                if (qq < 1e-12) { lx = erx; lz = 0; }
                else { const k = 1 / Math.sqrt(qq); lx *= k; lz *= k; }
                entity.x = c.x + cos * lx + sin * lz;
                entity.z = c.z - sin * lx + cos * lz;
              }
              continue;
            }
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
        };
        const dist = Math.hypot(tx - sx0, tz - sz0);
        const steps = Math.min(12, Math.max(1, Math.ceil(dist / 0.25)));
        const stepX = (tx - sx0) / steps;
        const stepZ = (tz - sz0) / steps;
        for (let i = 0; i < steps; i++) {
          entity.x += stepX;
          entity.z += stepZ;
          resolve();
        }
      }
      entity.yaw = Math.atan2(-mx, -mz);
    }
  }
}
