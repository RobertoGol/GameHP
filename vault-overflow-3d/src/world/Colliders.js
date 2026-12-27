// Твёрдые коллайдеры мира выводятся из фактически сгенерированного декора:
// стены зданий с дверными проёмами, хижина, амбар, ангар лагеря, скалы, заборы,
// деревья, машины, столбы и кольцо гор получают свои AABB/круги/эллипсы ровно
// там, где их нарисовал генератор. Один и тот же список используют сервер,
// клиентское предсказание, сверка с сервером и камера третьего лица —
// поэтому картинка и физика не могут разойтись.
// Формы: AABB {x1,x2,z1,z2}, круг {x,z,r}, эллипс {x,z,rx,rz,rot}; у всех есть h (высота, для камеры).
import { MapGenerator } from './MapGenerator.js';

const _world = {};
MapGenerator.populate(_world);
const PARTS = [...(_world.decorations || []), ...(_world.ruins || [])];

const PLAYER_TOP = 1.7; // выше этого коллайдер игрока не цепляет (крыши, балки, провода)

function circle(id, x, z, r, h) {
  return { id, x, z, r: Math.max(0.12, r), h };
}

function derive(part) {
  const { pos, scale } = part;
  if (!pos || !scale || part.type === 2) return []; // светящиеся панели/экраны не твёрдые
  const bottom = pos.y - scale.y / 2;
  const top = pos.y + scale.y / 2;
  const kind = part.kind;
  if ((bottom > PLAYER_TOP && kind !== 'ruin') || top < 0.8) return [];
  if (kind === 'grass' || kind === 'rubble') return []; // траву и низкий хлам перешагиваем, не упираемся

  // Деревья: твёрдый только ствол-цилиндр, кроны — воздух для камеры/игрока.
  if (kind === 'pine' || kind === 'autumn-tree' || kind === 'dead-tree') {
    return part.mesh === 'cylinder'
      ? [circle(kind, pos.x, pos.z, Math.max(scale.x, scale.z) / 2, top)]
      : [];
  }

  // Горы: эллипс основания конуса (радиус ~0.94 от номинального — конус сужается от низа).
  if (kind === 'mountain' || kind === 'mountain-far') {
    return [{
      id: kind,
      x: pos.x, z: pos.z,
      rx: Math.max(1, (scale.x / 2) * 0.94),
      rz: Math.max(1, (scale.z / 2) * 0.94),
      rot: part.rotY || 0,
      h: scale.y
    }];
  }

  if (part.mesh === 'cone' || part.mesh === 'cylinder') {
    return [circle(kind, pos.x, pos.z, Math.max(scale.x, scale.z) / 2, top)];
  }
  if (part.mesh !== 'box') return []; // призмы-крыши и сферы-кроны проходные

  const rot = part.rotY || 0;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const q = Math.PI / 2;
  let dev = ((rot % q) + q) % q;
  dev = Math.min(dev, q - dev);

  if (dev < 0.12) {
    // Почти ось-параллельный бокс: точный AABB по повёрнутым углам.
    const ex = (Math.abs(cos) * scale.x + Math.abs(sin) * scale.z) / 2;
    const ez = (Math.abs(sin) * scale.x + Math.abs(cos) * scale.z) / 2;
    return [{ id: kind, x1: pos.x - ex, x2: pos.x + ex, z1: pos.z - ez, z2: pos.z + ez, h: top }];
  }

  // Повёрнутый бокс: цепочка кругов вдоль длинной локальной оси.
  // Mat4.transform: локальная +X → мир (cos, -sin), локальная +Z → мир (sin, cos).
  const alongX = scale.x >= scale.z;
  const len = alongX ? scale.x : scale.z;
  const rad = Math.max(0.16, (alongX ? scale.z : scale.x) / 2);
  const n = Math.max(2, Math.ceil(len / (rad * 2.2)));
  const dirx = alongX ? cos : sin;
  const dirz = alongX ? -sin : cos;
  const span = Math.max(0, len / 2 - rad * 0.5);
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = -span + (2 * span) * (i / (n - 1));
    out.push(circle(kind, pos.x + dirx * t, pos.z + dirz * t, rad, top));
  }
  return out;
}

export const WORLD_COLLIDERS = PARTS.flatMap(derive);

// AABB-проекции для камеры третьего лица (сегментная проверка отрезка голова→глаз).
export const WORLD_COLLIDER_BOXES = WORLD_COLLIDERS.map((c) => {
  if (c.r !== undefined) {
    return { x1: c.x - c.r, x2: c.x + c.r, z1: c.z - c.r, z2: c.z + c.r, h: c.h ?? 5.5 };
  }
  if (c.rx !== undefined) {
    const cos = Math.abs(Math.cos(c.rot || 0));
    const sin = Math.abs(Math.sin(c.rot || 0));
    const ex = cos * c.rx + sin * c.rz;
    const ez = sin * c.rx + cos * c.rz;
    return { x1: c.x - ex, x2: c.x + ex, z1: c.z - ez, z2: c.z + ez, h: c.h ?? 24 };
  }
  return c;
});
