export class WorldToScreen {
  static project(pos3D, viewMat, projMat, viewportWidth, viewportHeight) {
    // Умножение вектора [x, y, z, 1] на viewMat
    const vx = viewMat[0] * pos3D.x + viewMat[4] * pos3D.y + viewMat[8] * pos3D.z + viewMat[12];
    const vy = viewMat[1] * pos3D.x + viewMat[5] * pos3D.y + viewMat[9] * pos3D.z + viewMat[13];
    const vz = viewMat[2] * pos3D.x + viewMat[6] * pos3D.y + viewMat[10] * pos3D.z + viewMat[14];
    const vw = viewMat[3] * pos3D.x + viewMat[7] * pos3D.y + viewMat[11] * pos3D.z + viewMat[15];

    // Умножение на projMat (Clip Space)
    const cx = projMat[0] * vx + projMat[4] * vy + projMat[8] * vz + projMat[12] * vw;
    const cy = projMat[1] * vx + projMat[5] * vy + projMat[9] * vz + projMat[13] * vw;
    const cw = projMat[3] * vx + projMat[7] * vy + projMat[11] * vz + projMat[15] * vw;

    // Цель за спиной камеры
    if (cw <= 0.001) return null;

    // Normalized Device Coordinates (NDC) -> Экранные пиксели
    const ndcX = cx / cw;
    const ndcY = cy / cw;

    return {
      x: (ndcX * 0.5 + 0.5) * viewportWidth,
      y: (-ndcY * 0.5 + 0.5) * viewportHeight,
      visible: ndcX >= -1 && ndcX <= 1 && ndcY >= -1 && ndcY <= 1
    };
  }
}
