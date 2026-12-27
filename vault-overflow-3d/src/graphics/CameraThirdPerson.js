import { Mat4 } from '../math/Mat4.js';
import { WORLD_COLLIDER_BOXES } from '../world/Colliders.js';

// t пересечения отрезка (o + d*t, t∈[0,1]) с AABB, или null.
function segmentBoxT(ox, oy, oz, dx, dy, dz, x1, y1, z1, x2, y2, z2) {
  let tmin = 0, tmax = 1;
  const axes = [[ox, dx, x1, x2], [oy, dy, y1, y2], [oz, dz, z1, z2]];
  for (const [o, d, lo, hi] of axes) {
    if (Math.abs(d) < 1e-9) {
      if (o < lo || o > hi) return null;
      continue;
    }
    let t1 = (lo - o) / d, t2 = (hi - o) / d;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }
  return tmin;
}

// Камера жителя: орбитальная от третьего лица с плавным следованием (lerp)
// и вид от первого лица (глаз в голове) — переключение клавишей V, как в Fallout 76.
// Последняя view-матрица кэшируется в lastView — VATS-оверлей переиспользует её,
// а не пересчитывает проекцию (и не сдвигает сглаживание второй раз за кадр).
export class CameraThirdPerson {
  constructor(distance = 6.8, heightOffset = 1.6) {
    this.distance = distance;
    this.heightOffset = heightOffset;
    this.eye = { x: 0, y: 3.5, z: 12 };
    this.lastView = null;
    this._smoothTarget = null;
  }

  updateAndGetMatrix(targetPos, yaw, pitch = 0.35, viewMode = 'third') {
    const clampedPitch = Math.max(0.1, Math.min(1.2, pitch));
    this.isFirstPerson = viewMode === 'first';

    if (!this._smoothTarget) {
      this._smoothTarget = { x: targetPos.x, y: targetPos.y, z: targetPos.z };
    } else {
      const k = 0.16;
      this._smoothTarget.x += (targetPos.x - this._smoothTarget.x) * k;
      this._smoothTarget.y += (targetPos.y - this._smoothTarget.y) * k;
      this._smoothTarget.z += (targetPos.z - this._smoothTarget.z) * k;
    }

    if (this.isFirstPerson) {
      // Вид от первого лица: глаз в голове, без сглаживания (иначе прицел «плавает»).
      // Сглаженную цель держим синхронно, чтобы возврат в третье лицо не дёргался.
      this._smoothTarget = { x: targetPos.x, y: targetPos.y, z: targetPos.z };
      this.eye = { x: targetPos.x, y: targetPos.y + 1.62, z: targetPos.z };
      const a = Math.max(-0.9, Math.min(0.9, (clampedPitch - 0.35) * 0.9));
      const dir = {
        x: -Math.sin(yaw) * Math.cos(a),
        y: -Math.sin(a),
        z: -Math.cos(yaw) * Math.cos(a)
      };
      const lookTarget = { x: this.eye.x + dir.x, y: this.eye.y + dir.y, z: this.eye.z + dir.z };
      this.lastView = Mat4.lookAt(this.eye, lookTarget);
      return this.lastView;
    }

    const t = this._smoothTarget;

    let eye = {
      x: t.x + Math.sin(yaw) * Math.cos(clampedPitch) * this.distance,
      y: Math.max(0.7, t.y + this.heightOffset + Math.sin(clampedPitch) * this.distance),
      z: t.z + Math.cos(yaw) * Math.cos(clampedPitch) * this.distance
    };

    // Камера не залезает внутрь зданий и гор: укорачиваем отрезок голова→глаз
    // до первого твёрдого бокса (высота — реальная верхняя грань объекта, запас 0.3 м).
    const head = { x: t.x, y: t.y + this.heightOffset, z: t.z };
    const dx = eye.x - head.x, dy = eye.y - head.y, dz = eye.z - head.z;
    let allowed = 1;
    for (const c of WORLD_COLLIDER_BOXES) {
      const hit = segmentBoxT(head.x, head.y, head.z, dx, dy, dz, c.x1 - 0.3, 0, c.z1 - 0.3, c.x2 + 0.3, c.h ?? 5.5, c.z2 + 0.3);
      if (hit !== null && hit < allowed) allowed = hit;
    }
    if (allowed < 1) {
      const k = Math.max(0.12, allowed * 0.92);
      eye = { x: head.x + dx * k, y: Math.max(0.7, head.y + dy * k), z: head.z + dz * k };
    }
    this.eye = eye;

    const lookTarget = { x: targetPos.x, y: targetPos.y + 1.3, z: targetPos.z };
    this.lastView = Mat4.lookAt(this.eye, lookTarget);
    return this.lastView;
  }
}
