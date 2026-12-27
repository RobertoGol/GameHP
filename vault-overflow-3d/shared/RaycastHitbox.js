import { Math3D } from './Math3D.js';

export class RaycastHitbox {
  static intersectSphere(origin, dir, center, radius) {
    const oc = Math3D.sub(origin, center);
    const b = Math3D.dot(oc, dir);
    const c = Math3D.dot(oc, oc) - radius * radius;
    const discriminant = b * b - c;

    if (discriminant < 0) return -1;
    const t = -b - Math.sqrt(discriminant);
    return t > 0 ? t : -1;
  }

  static findHit(origin, rawDir, targets) {
    const dir = Math3D.normalize(rawDir);
    let closestTarget = null;
    let minDist = Infinity;

    for (const target of targets) {
      if (target.hp <= 0) continue;
      const dist = this.intersectSphere(origin, dir, target, target.radius || 1.2);
      if (dist > 0 && dist < minDist) {
        minDist = dist;
        closestTarget = target;
      }
    }

    return closestTarget;
  }
}
