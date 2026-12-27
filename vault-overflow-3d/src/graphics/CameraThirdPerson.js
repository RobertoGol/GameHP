import { Mat4 } from '../math/Mat4.js';

export class CameraThirdPerson {
  constructor(distance = 6.8, heightOffset = 1.6) {
    this.distance = distance;
    this.heightOffset = heightOffset;
    this.eye = { x: 0, y: 3.5, z: 12 };
  }

  updateAndGetMatrix(targetPos, yaw, pitch = 0.35) {
    const clampedPitch = Math.max(0.1, Math.min(1.2, pitch));
    this.eye = {
      x: targetPos.x + Math.sin(yaw) * Math.cos(clampedPitch) * this.distance,
      y: targetPos.y + this.heightOffset + Math.sin(clampedPitch) * this.distance,
      z: targetPos.z + Math.cos(yaw) * Math.cos(clampedPitch) * this.distance
    };

    const lookTarget = { x: targetPos.x, y: targetPos.y + 1.3, z: targetPos.z };
    return Mat4.lookAt(this.eye, lookTarget);
  }
}

