// Базовая геометрия: одна общая коробка (36 вершин), лёгкая сфера, конус и цилиндр.
// Неиндексированные треугольники — drawArrays без индексного буфера, минимум памяти.
// Все меши в единичном масштабе (размер задаёт матрица модели), нормали — плоские/радиальные.

function createBuffer(gl, data) {
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  return buf;
}

const FACES = [
  // px, nx, py, ny, pz, nz — [нормаль, 4 угла]
  [[1, 0, 0], [[0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]]],
  [[-1, 0, 0], [[-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]]],
  [[0, 1, 0], [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]]],
  [[0, -1, 0], [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]]],
  [[0, 0, 1], [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]]],
  [[0, 0, -1], [[0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]]]
];

export class MeshFactory {
  static createBox(gl) {
    const pos = [];
    const norm = [];
    for (const [n, corners] of FACES) {
      const [a, b, c, d] = corners;
      for (const v of [a, b, c, a, c, d]) {
        pos.push(v[0], v[1], v[2]);
        norm.push(n[0], n[1], n[2]);
      }
    }
    return { vBuf: createBuffer(gl, pos), nBuf: createBuffer(gl, norm), count: 36 };
  }

  static createSphere(gl, lonSegments = 12, latSegments = 8) {
    const pos = [];
    const norm = [];
    const point = (lon, lat) => {
      const x = Math.cos(lon) * Math.sin(lat);
      const y = Math.cos(lat);
      const z = Math.sin(lon) * Math.sin(lat);
      return [x * 0.5, y * 0.5, z * 0.5];
    };
    const push = (p) => {
      pos.push(p[0], p[1], p[2]);
      const len = Math.hypot(p[0], p[1], p[2]) || 1;
      norm.push(p[0] / len, p[1] / len, p[2] / len);
    };
    for (let i = 0; i < latSegments; i++) {
      const lat0 = (i / latSegments) * Math.PI;
      const lat1 = ((i + 1) / latSegments) * Math.PI;
      for (let j = 0; j < lonSegments; j++) {
        const lon0 = (j / lonSegments) * Math.PI * 2;
        const lon1 = ((j + 1) / lonSegments) * Math.PI * 2;
        const a = point(lon0, lat0), b = point(lon1, lat0);
        const c = point(lon1, lat1), d = point(lon0, lat1);
        push(a); push(b); push(c);
        push(a); push(c); push(d);
      }
    }
    return { vBuf: createBuffer(gl, pos), nBuf: createBuffer(gl, norm), count: pos.length / 3 };
  }

  // Конус: вершина сверху (y=+0.5), основание снизу (y=-0.5). Сосны, горы, пучки травы.
  static createCone(gl, segments = 9) {
    const pos = [];
    const norm = [];
    const ring = (a) => [Math.cos(a) * 0.5, -0.5, Math.sin(a) * 0.5];
    const sideNormal = (a) => {
      const n = [Math.cos(a), 0.5, Math.sin(a)];
      const len = Math.hypot(n[0], n[1], n[2]) || 1;
      return [n[0] / len, n[1] / len, n[2] / len];
    };
    const push = (p, n) => { pos.push(p[0], p[1], p[2]); norm.push(n[0], n[1], n[2]); };
    const apex = [0, 0.5, 0];
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      const n0 = sideNormal(a0);
      const n1 = sideNormal(a1);
      push(apex, [(n0[0] + n1[0]) / 2, (n0[1] + n1[1]) / 2, (n0[2] + n1[2]) / 2]);
      push(ring(a0), n0);
      push(ring(a1), n1);
      // Нижняя крышка (обычно скрыта землёй, но камера может заглянуть снизу).
      push([0, -0.5, 0], [0, -1, 0]);
      push(ring(a1), [0, -1, 0]);
      push(ring(a0), [0, -1, 0]);
    }
    return { vBuf: createBuffer(gl, pos), nBuf: createBuffer(gl, norm), count: segments * 6 };
  }

  // Цилиндр: боковая поверхность + верхняя крышка (стволы, столбы).
  static createCylinder(gl, segments = 9) {
    const pos = [];
    const norm = [];
    const ring = (a, y) => [Math.cos(a) * 0.5, y, Math.sin(a) * 0.5];
    const radial = (a) => [Math.cos(a), 0, Math.sin(a)];
    const push = (p, n) => { pos.push(p[0], p[1], p[2]); norm.push(n[0], n[1], n[2]); };
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      const t0 = ring(a0, 0.5), t1 = ring(a1, 0.5);
      const b0 = ring(a0, -0.5), b1 = ring(a1, -0.5);
      const n0 = radial(a0), n1 = radial(a1);
      push(t0, n0); push(b0, n0); push(b1, n1);
      push(t0, n0); push(b1, n1); push(t1, n1);
      push([0, 0.5, 0], [0, 1, 0]);
      push(t1, [0, 1, 0]);
      push(t0, [0, 1, 0]);
    }
    return { vBuf: createBuffer(gl, pos), nBuf: createBuffer(gl, norm), count: segments * 9 };
  }

  // Треугольная призма: двускатная «крыша» (конёк вдоль Z, ширина по X, высота по Y).
  static createPrism(gl) {
    const A = [-0.5, -0.5], B = [0.5, -0.5], C = [0, 0.5];
    const pos = [];
    const norm = [];
    const push = (p, n) => { pos.push(p[0], p[1], p[2]); norm.push(n[0], n[1], n[2]); };
    const tri = (pts, n) => { for (const p of pts) push(p, n); };
    const slopeL = [-0.894, 0.447, 0];
    const slopeR = [0.894, 0.447, 0];
    const at = (pt, z) => [pt[0], pt[1], z];
    const F = 0.5, Bk = -0.5;
    // Левый и правый скаты
    tri([at(A, F), at(C, F), at(C, Bk)], slopeL);
    tri([at(A, F), at(C, Bk), at(A, Bk)], slopeL);
    tri([at(B, F), at(C, Bk), at(C, F)], slopeR);
    tri([at(B, F), at(B, Bk), at(C, Bk)], slopeR);
    // Низ и торцы-треугольники
    tri([at(A, F), at(B, F), at(B, Bk)], [0, -1, 0]);
    tri([at(A, F), at(B, Bk), at(A, Bk)], [0, -1, 0]);
    tri([at(A, F), at(B, F), at(C, F)], [0, 0, 1]);
    tri([at(B, Bk), at(A, Bk), at(C, Bk)], [0, 0, -1]);
    return { vBuf: createBuffer(gl, pos), nBuf: createBuffer(gl, norm), count: 24 };
  }

  // Плоский квад в плоскости XY (лицевая сторона +Z) с UV — носитель процедурных табличек.
  static createQuad(gl) {
    const pos = [
      -0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0,
      -0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0
    ];
    const uv = [
      0, 0, 1, 0, 1, 1,
      0, 0, 1, 1, 0, 1
    ];
    return { vBuf: createBuffer(gl, pos), uvBuf: createBuffer(gl, uv), count: 6 };
  }
}
