// Процедурные разрушенные здания с интерьерами: стены с проёмами, обвалившаяся крыша,
// мебель и хлам внутри — всё собирается из примитивов MeshFactory по координатам.
// Две постройки стоят у шоссе (ось X=0): eastBuilding смотрит дверью на запад,
// westBuilding — дверью на восток. Части добавляются в world.decorations (kind),
// а таблички — в world.signs для текстового рендера CanvasTextureFactory.
const CONCRETE = [0.36, 0.34, 0.3];
const CONCRETE_DARK = [0.27, 0.26, 0.23];
const BRICK = [0.42, 0.26, 0.19];
const BRICK_DARK = [0.33, 0.2, 0.15];
const FLOOR = [0.24, 0.23, 0.2];
const WOOD = [0.38, 0.27, 0.15];
const WOOD_DARK = [0.28, 0.19, 0.11];
const METAL = [0.3, 0.34, 0.35];
const RUST = [0.38, 0.24, 0.16];
const OLIVE = [0.28, 0.32, 0.2];

// Контуры двух главных зданий для карты Pip-Boy (MapView).
export const BUILDING_FOOTPRINTS = [
  { id: 'east-building', x1: 10.5, x2: 21.5, z1: -17, z2: -9 },
  { id: 'west-building', x1: -21.5, x2: -12.5, z1: 9.5, z2: 16.5 }
];

export class BuildingGenerator {
  static populate(worldState) {
    let seed = 987654321;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    const range = (a, b) => a + rand() * (b - a);
    const pick = (arr) => arr[(rand() * arr.length) | 0];

    const parts = [];
    const box = (kind, x, y, z, sx, sy, sz, color, type = 0, rotY = 0) => {
      parts.push({ kind, mesh: 'box', pos: { x, y, z }, rotY, scale: { x: sx, y: sy, z: sz }, color, type });
    };
    const cyl = (kind, x, y, z, sx, sy, sz, color) => {
      parts.push({ kind, mesh: 'cylinder', pos: { x, y, z }, scale: { x: sx, y: sy, z: sz }, color, type: 0 });
    };
    // Стена вдоль X на фиксированном z (толщина .35), участок [x1..x2] × [y1..y2].
    const wallX = (z, x1, x2, y1, y2, color) => box('building', (x1 + x2) / 2, (y1 + y2) / 2, z, Math.abs(x2 - x1), y2 - y1, 0.35, color);
    // Стена вдоль Z на фиксированном x.
    const wallZ = (x, z1, z2, y1, y2, color) => box('building', x, (y1 + y2) / 2, (z1 + z2) / 2, 0.35, y2 - y1, Math.abs(z2 - z1), color);
    const rubble = (cx, cz, w, d, count) => {
      for (let i = 0; i < count; i++) {
        const s = range(0.3, 0.85);
        box('rubble', cx + range(-w / 2, w / 2), s / 2, cz + range(-d / 2, d / 2), s, s * range(0.5, 0.9), s * range(0.6, 1.2), pick([CONCRETE, CONCRETE_DARK, BRICK_DARK]), 0, rand() * Math.PI);
      }
    };

    // ---------- EAST BUILDING: центр (16,-13), x 10.5..21.5, z -17..-9 ----------
    const EX1 = 10.5, EX2 = 21.5, EZ1 = -17, EZ2 = -9, EH = 3.3;
    box('building', 16, 0.06, -13, 11.4, 0.12, 8.4, FLOOR);
    // Западная стена с дверным проёмом z -13.8..-12.2 (дверь на шоссе)
    wallZ(EX1, EZ1, -13.8, 0, EH, BRICK);
    wallZ(EX1, -12.2, EZ2, 0, EH, BRICK);
    wallZ(EX1, -13.8, -12.2, 2.3, EH, BRICK);
    // Восточная глухая стена
    wallZ(EX2, EZ1, EZ2, 0, EH, BRICK_DARK);
    // Северная стена с окном x 14..15.6, y 1.3..2.4
    wallX(EZ1, EX1, 14, 0, EH, BRICK);
    wallX(EZ1, 15.6, EX2, 0, EH, BRICK);
    wallX(EZ1, 14, 15.6, 0, 1.3, BRICK);
    wallX(EZ1, 14, 15.6, 2.4, EH, BRICK);
    // Южная стена частично обрушена: целая западная половина + низкая огрызок-стена
    wallX(EZ2, EX1, 15, 0, EH, BRICK);
    wallX(EZ2, 15, 18, 0, 1.1, BRICK_DARK);
    // Крыша сохранилась только над восточной половиной, балки торчат над западной
    box('building', 18.6, EH + 0.15, -13, 6.2, 0.25, 8.1, CONCRETE_DARK);
    for (const bx of [11.8, 13.7, 15.6]) box('prop', bx, EH - 0.05, -13, 0.18, 0.18, 7.7, WOOD_DARK);
    // Интерьер: стеллаж у восточной стены
    for (const sz of [-15.6, -13.4]) box('prop', 21.0, 1, sz, 0.5, 2, 0.16, WOOD_DARK);
    for (const sy of [0.5, 1.15, 1.8]) {
      box('prop', 21.0, sy, -14.5, 0.55, 0.1, 2.4, WOOD);
      box('prop', 21.0, sy + 0.22, -15.2 + range(0, 0.5), 0.4, 0.34, 0.5, pick([RUST, OLIVE, METAL]));
      box('prop', 21.0, sy + 0.22, -13.9 + range(0, 0.5), 0.4, 0.34, 0.45, pick([METAL, WOOD, RUST]));
    }
    // Стол с терминалом у северной стены
    box('prop', 12.6, 0.95, -15.9, 2.3, 0.14, 1.0, WOOD_DARK);
    box('prop', 11.7, 0.45, -15.9, 0.14, 0.9, 0.9, WOOD_DARK);
    box('prop', 13.5, 0.45, -15.9, 0.14, 0.9, 0.9, WOOD_DARK);
    box('prop', 12.6, 1.45, -16.05, 0.95, 0.7, 0.1, [0.1, 0.16, 0.12], 2);
    box('prop', 12.6, 0.5, -15.1, 0.55, 0.5, 0.55, RUST, 0, 0.3);
    // Холодильник, бочки, ящики
    box('prop', 20.8, 1.05, -10.3, 1.0, 2.1, 0.9, METAL);
    box('prop', 20.25, 1.2, -10.3, 0.08, 0.5, 0.08, CONCRETE_DARK);
    cyl('prop', 19.4, 0.55, -10.4, 0.8, 1.1, 0.8, RUST);
    cyl('prop', 18.5, 0.55, -10.1, 0.8, 1.1, 0.8, [0.18, 0.3, 0.32]);
    box('prop', 11.9, 0.45, -10.6, 0.9, 0.9, 0.9, WOOD, 0, 0.2);
    box('prop', 11.9, 1.32, -10.6, 0.75, 0.8, 0.75, WOOD_DARK, 0, -0.15);
    rubble(17.5, -14.5, 6, 3, 9);
    rubble(13, -11, 3, 2, 5);

    // ---------- WEST BUILDING: центр (-17,13), x -21.5..-12.5, z 9.5..16.5 ----------
    const WX1 = -21.5, WX2 = -12.5, WZ1 = 9.5, WZ2 = 16.5, WH = 3.1;
    box('building', -17, 0.06, 13, 9.4, 0.12, 7.4, FLOOR);
    // Восточная стена с дверным проёмом z 12.2..13.8 (дверь на шоссе)
    wallZ(WX2, WZ1, 12.2, 0, WH, CONCRETE);
    wallZ(WX2, 13.8, WZ2, 0, WH, CONCRETE);
    wallZ(WX2, 12.2, 13.8, 2.25, WH, CONCRETE);
    // Западная стена с окном z 11..12.4, y 1.2..2.3
    wallZ(WX1, WZ1, 11, 0, WH, CONCRETE);
    wallZ(WX1, 12.4, WZ2, 0, WH, CONCRETE);
    wallZ(WX1, 11, 12.4, 0, 1.2, CONCRETE);
    wallZ(WX1, 11, 12.4, 2.3, WH, CONCRETE);
    // Южная глухая, северная частично обрушена (восточная половина низкая)
    wallX(WZ2, WX1, WX2, 0, WH, CONCRETE);
    wallX(WZ1, WX1, -17.5, 0, WH, CONCRETE);
    wallX(WZ1, -17.5, WX2, 0, 1.0, CONCRETE_DARK);
    // Крыша над западной половиной
    box('building', -19.3, WH + 0.15, 13, 4.8, 0.25, 7.1, CONCRETE_DARK);
    for (const bx of [-16.2, -14.8, -13.4]) box('prop', bx, WH - 0.05, 13, 0.18, 0.18, 6.7, WOOD_DARK);
    // Интерьер: кровати у западной стены
    for (const bz of [11.2, 14.8]) {
      box('prop', -20.4, 0.4, bz, 1.1, 0.5, 2.6, METAL);
      box('prop', -20.4, 0.72, bz, 1.0, 0.14, 2.5, [0.36, 0.3, 0.2]);
      box('prop', -20.4, 0.82, bz, 1.0, 0.1, 1.6, pick([OLIVE, RUST]));
    }
    // Полка с банками у северной стены
    box('prop', -19.5, 1.0, 10.0, 2.6, 0.1, 0.5, WOOD);
    box('prop', -19.5, 1.55, 10.0, 2.6, 0.1, 0.5, WOOD);
    for (let i = 0; i < 5; i++) {
      cyl('prop', -20.5 + i * 0.5, 1.22, 10.0, 0.24, 0.34, 0.24, pick([METAL, RUST, [0.5, 0.42, 0.2]]));
      if (i % 2 === 0) cyl('prop', -20.3 + i * 0.5, 1.74, 10.0, 0.22, 0.3, 0.22, pick([OLIVE, METAL]));
    }
    // Стол с терминалом у южной стены, стул, ящики, бочка
    box('prop', -14.6, 0.95, 15.9, 2.2, 0.14, 1.0, WOOD_DARK);
    box('prop', -14.6, 1.45, 16.15, 0.9, 0.65, 0.1, [0.1, 0.16, 0.12], 2);
    box('prop', -14.6, 0.5, 15.1, 0.55, 0.5, 0.55, WOOD, 0, -0.2);
    box('prop', -13.4, 0.45, 11.2, 0.9, 0.9, 0.9, WOOD_DARK, 0, 0.25);
    cyl('prop', -20.8, 0.55, 15.9, 0.8, 1.1, 0.8, RUST);
    rubble(-15, 12.5, 5, 4, 8);
    rubble(-19, 13, 3, 3, 5);

    worldState.decorations.push(...parts);

    // Таблички: текстуры рисует CanvasTextureFactory, рендерит SceneRenderer.
    worldState.signs = [
      // Дорожный знак у шоссе (панель уже есть в MapGenerator, тут — её лицо)
      { texture: 'highway', pos: { x: -4.6, y: 3.1, z: -11.88 }, rotY: 0, scale: { x: 2.5, y: 1.05 } },
      // Постер на наружной западной стене восточного здания
      { texture: 'mine', pos: { x: 10.28, y: 1.9, z: -11.2 }, rotY: Math.PI / 2, scale: { x: 1.5, y: 1.9 } },
      // Постер на внутренней северной стене западного здания
      { texture: 'trust', pos: { x: -18.5, y: 1.85, z: 9.82 }, rotY: 0, scale: { x: 1.7, y: 2.05 } }
    ];

    // Лут внутри зданий (координаты обязан повторять сервер)
    worldState.buildingLoot = [
      { id: 'loot_6', x: 20.2, y: 0.3, z: -15.5, scrapType: 'circuits', amount: 3, collected: false },
      { id: 'loot_7', x: -20.3, y: 0.3, z: 15.0, scrapType: 'copper', amount: 3, collected: false }
    ];
    void EX2; void WX1;
  }
}
