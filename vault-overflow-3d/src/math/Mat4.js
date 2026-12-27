import { Vec3 } from './Vec3.js';

export class Mat4 {
  static perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  static lookAt(eye, target, up = { x: 0, y: 1, z: 0 }) {
    const zAxis = Vec3.normalize(Vec3.sub(eye, target));
    const xAxis = Vec3.normalize(Vec3.cross(up, zAxis));
    const yAxis = Vec3.cross(zAxis, xAxis);

    return new Float32Array([
      xAxis.x, yAxis.x, zAxis.x, 0,
      xAxis.y, yAxis.y, zAxis.y, 0,
      xAxis.z, yAxis.z, zAxis.z, 0,
      -Vec3.dot(xAxis, eye), -Vec3.dot(yAxis, eye), -Vec3.dot(zAxis, eye), 1
    ]);
  }

  static transform(pos, rotY = 0, scale = { x: 1, y: 1, z: 1 }) {
    const c = Math.cos(rotY);
    const s = Math.sin(rotY);
    return new Float32Array([
      c * scale.x, 0, -s * scale.x, 0,
      0, scale.y, 0, 0,
      s * scale.z, 0, c * scale.z, 0,
      pos.x, pos.y, pos.z, 1
    ]);
  }
}

