export class Math3D {
  static distanceXZ(a, b) {
    return Math.hypot(a.x - b.x, a.z - b.z);
  }

  static distance3D(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  }

  static normalize(v) {
    const len = Math.hypot(v.x, v.y, v.z);
    if (len < 1e-6) return { x: 0, y: 0, z: 0 };
    return { x: v.x / len, y: v.y / len, z: v.z / len };
  }

  static dot(a, b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
  }

  static sub(a, b) {
    return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  }
}
