import { Mat4 } from '../math/Mat4.js';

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

    this.eye = {
      x: t.x + Math.sin(yaw) * Math.cos(clampedPitch) * this.distance,
      y: Math.max(0.7, t.y + this.heightOffset + Math.sin(clampedPitch) * this.distance),
      z: t.z + Math.cos(yaw) * Math.cos(clampedPitch) * this.distance
    };

    const lookTarget = { x: targetPos.x, y: targetPos.y + 1.3, z: targetPos.z };
    this.lastView = Mat4.lookAt(this.eye, lookTarget);
    return this.lastView;
  }
}
