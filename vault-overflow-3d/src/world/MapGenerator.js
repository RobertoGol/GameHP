// Генерация мира на клиенте. Координаты верстаков, терминалов, лута и врагов
// должны совпадать с сервером (AuthoritativeWorld) — сервер доверяет только им.
// Всё остальное — процедурный декор в духе Аппалачей: сосны, шоссе, руины, горы.
// Ни одного внешнего ассета: только примитивы MeshFactory и цвета шейдеров.
import { BuildingGenerator } from './BuildingGenerator.js';
import { LandmarkGenerator } from './LandmarkGenerator.js';

const RUST = [0.36, 0.23, 0.16];
const STEEL = [0.25, 0.28, 0.27];
const CONCRETE = [0.34, 0.33, 0.29];
const BARK = [0.23, 0.16, 0.11];
const PINE_DARK = [0.14, 0.22, 0.11];
const PINE_LIGHT = [0.19, 0.28, 0.14];
const DEAD_WOOD = [0.42, 0.38, 0.32];
const WIRE = [0.06, 0.06, 0.06];

export class MapGenerator {
  static populate(worldState) {
    worldState.workbenches = [
      { id: 'wb_1', x: 4, y: 0, z: 4, type: 'weapons', label: 'WEAPONS WORKBENCH' },
      { id: 'wb_2', x: -6, y: 0, z: 3, type: 'tinker', label: "TINKER'S WORKBENCH" }
    ];

    worldState.terminals = [
      { id: 'tm_1', x: 0, y: 0, z: 0, label: 'VAULT-OVERFLOW TERMINAL' },
      { id: 'tm_2', x: -14, y: 0, z: -12, label: 'RELAY NODE #02' }
    ];

    worldState.lootNodes = [
      { id: 'loot_1', x: 7, y: 0.3, z: -2, scrapType: 'copper', amount: 3, collected: false },
      { id: 'loot_2', x: -8, y: 0.3, z: -5, scrapType: 'circuits', amount: 2, collected: false },
      { id: 'loot_3', x: 3, y: 0.3, z: -9, scrapType: 'nuclear', amount: 1, collected: false },
      { id: 'loot_4', x: 12, y: 0.3, z: 6, scrapType: 'steel', amount: 4, collected: false },
      { id: 'loot_5', x: -18, y: 0.3, z: 10, scrapType: 'copper', amount: 2, collected: false },
      { id: 'loot_8', x: 3.4, y: 0.3, z: 25, scrapType: 'rubber', amount: 4, collected: false },
      { id: 'loot_9', x: 20.5, y: 0.3, z: -10.5, scrapType: 'glass', amount: 3, collected: false },
      { id: 'loot_10', x: 32.4, y: 0.3, z: 24.2, scrapType: 'circuits', amount: 3, collected: false }
    ];

    // Враги: координаты и типы обязаны совпадать с серверным AuthoritativeWorld.
    worldState.enemies = [
      { id: 'bot_1', name: 'SENTRY BOT MK.IV', type: 'bot', x: 0, y: 1.2, z: -14, hp: 300, maxHp: 300, radius: 1.4 },
      { id: 'bot_2', name: 'PROTECTRON MK.II', type: 'protectron', x: 11, y: 1.2, z: -16, hp: 180, maxHp: 180, radius: 1.1 },
      { id: 'mutant_1', name: 'SUPER MUTANT', type: 'mutant', x: -13, y: 1.3, z: -21, hp: 240, maxHp: 240, radius: 1.05 },
      { id: 'ghoul_1', name: 'FERAL GHOUL', type: 'ghoul', x: 9, y: 1.1, z: -25, hp: 90, maxHp: 90, radius: 0.9 },
      { id: 'deathclaw_1', name: 'DEATHCLAW', type: 'deathclaw', x: -25, y: 1.1, z: -4, hp: 520, maxHp: 520, radius: 1.5 }
    ];

    // NPC у верстаков и демо-C.A.M.P.: стоят на месте, разворачиваются к игроку.
    // Диалоги и подарок — заменяемые заглушки: сервер выдаёт стимпак один раз на NPC.
    worldState.npcs = [
      {
        id: 'npc_keira', name: 'КЕЙРА — ОРУЖЕЙНИК', variant: 'settler', role: 'weaponsmith',
        x: 6.5, y: 0, z: 5.5, yaw: 2.6, phase: 0,
        dialog: [
          'Кейра: Плазма у тебя в руках гудит, как потревоженный улей. Дай ей перегрузку — будет злее.',
          'Кейра: Верстак рядом. Сталь, медь, немного ядерного добра — и новая пушка готова.',
          'Кейра: Слышал про руины на востоке? Там периодически жарко — держись точки, получишь добычу.',
          'Кейра: Держи стимпак. В пустошах он нужнее, чем комплименты.'
        ]
      },
      {
        id: 'npc_bram', name: 'БРАМ — ТОРГОВЕЦ', variant: 'trader', role: 'trader',
        x: -8, y: 0, z: 4.5, yaw: 0.4, phase: 2,
        dialog: [
          'Брам: Резину, стекло и кожу тащи сюда — всё идёт в дело, всё стоит своих крышек.',
          'Брам: У верстака чини и крафти. А если найдёшь лишнее — это уже мой отдел.'
        ]
      },
      {
        id: 'npc_rook', name: 'РУК — ЖИТЕЛЬ УБЕЖИЩА', variant: 'vault', role: 'resident',
        x: -9.5, y: 0, z: 23.5, yaw: -0.6, phase: 4,
        dialog: [
          'Рук: Клавиша V — вид от первого лица, ПКМ — прицел. Со снайперкой с оптикой пустоши как на ладони.',
          'Рук: Комбинезон сидит как родной? У нас в 76 другом не учили.',
          'Рук: Говорят, за рекой старый лагерь ещё держится. Загляни на огонёк — там мой рюкзак и стимпак.'
        ]
      }
    ];

    // --- Декор: детерминированный LCG, центр спавна и POI не застраиваем ---
    let seed = 1234567;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    const range = (a, b) => a + rand() * (b - a);
    const pick = (arr) => arr[(rand() * arr.length) | 0];

    const pois = [...worldState.workbenches, ...worldState.terminals, ...worldState.lootNodes];
    const nearPoi = (x, z, r) => pois.some((p) => Math.hypot(p.x - x, p.z - z) < r);
    const nearSpawn = (x, z) => Math.hypot(x, z - 8) < 8;

    const decor = [];
    const add = (kind, part) => decor.push({ kind, ...part });

    // Камни и обломки
    const palette = [RUST, STEEL, CONCRETE];
    for (let i = 0; i < 42; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = 11 + rand() * 42;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (nearSpawn(x, z) || nearPoi(x, z, 3)) continue;
      add('rock', {
        mesh: 'box',
        pos: { x, y: 0.4 + rand() * 0.6, z },
        rotY: rand() * Math.PI,
        scale: { x: 0.6 + rand() * 1.8, y: 0.5 + rand() * 1.4, z: 0.6 + rand() * 1.8 },
        color: pick(palette),
        type: 0
      });
    }

    // Пучки сухой травы вдоль обочин и полян
    for (let i = 0; i < 64; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = 6 + rand() * 30;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (Math.abs(x) < 4 || nearPoi(x, z, 2.5)) continue;
      const s = range(0.35, 0.75);
      add('grass', {
        mesh: 'cone',
        pos: { x, y: s * 0.5, z },
        rotY: rand() * Math.PI,
        scale: { x: s, y: s * 1.3, z: s },
        color: pick([[0.38, 0.36, 0.18], [0.3, 0.34, 0.16], [0.45, 0.4, 0.2]]),
        type: 0
      });
    }

    // Сосны Аппалачей: ствол + две ярусные кроны конусами
    for (let i = 0; i < 46; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = range(13, 52);
      let x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (Math.abs(x) < 5.4) x += x < 0 ? -6 : 6;
      if (nearSpawn(x, z) || nearPoi(x, z, 4)) continue;
      const trunkH = range(1.8, 2.8);
      const crownW = range(2.0, 3.2);
      const crownH = range(2.4, 3.6);
      add('pine', {
        mesh: 'cylinder',
        pos: { x, y: trunkH / 2, z },
        scale: { x: 0.32, y: trunkH, z: 0.32 },
        color: BARK,
        type: 0
      });
      add('pine', {
        mesh: 'cone',
        pos: { x, y: trunkH + crownH / 2 - 0.4, z },
        scale: { x: crownW, y: crownH, z: crownW },
        color: PINE_DARK,
        type: 0
      });
      add('pine', {
        mesh: 'cone',
        pos: { x, y: trunkH + crownH - 0.2, z },
        scale: { x: crownW * 0.55, y: crownH * 0.7, z: crownW * 0.55 },
        color: PINE_LIGHT,
        type: 0
      });
    }

    // Сухостой: голый ствол и две кривые ветки-планки
    for (let i = 0; i < 9; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = range(12, 44);
      let x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (Math.abs(x) < 5) x += x < 0 ? -6 : 6;
      if (nearSpawn(x, z) || nearPoi(x, z, 4)) continue;
      const rot = rand() * Math.PI;
      const h = range(3, 4.4);
      add('dead-tree', {
        mesh: 'cylinder',
        pos: { x, y: h / 2, z },
        rotY: rot,
        scale: { x: 0.26, y: h, z: 0.26 },
        color: DEAD_WOOD,
        type: 0
      });
      for (const side of [-1, 1]) {
        const br = rot + side * range(0.5, 1.1);
        add('dead-tree', {
          mesh: 'box',
          pos: { x: x + Math.cos(br) * 0.8, y: h - range(0.3, 1.1), z: z + Math.sin(br) * 0.8 },
          rotY: br,
          scale: { x: range(1.4, 2.2), y: 0.1, z: 0.1 },
          color: DEAD_WOOD,
          type: 0
        });
      }
    }

    // Лиственные осенние деревья: толстый ствол + две кроны-сферы (осенняя Аппалачия)
    const AUTUMN = [[0.62, 0.34, 0.1], [0.7, 0.45, 0.12], [0.55, 0.22, 0.1], [0.65, 0.5, 0.18]];
    for (let i = 0; i < 24; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = range(12, 50);
      let x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (Math.abs(x) < 6.2) x += x < 0 ? -6.5 : 6.5;
      if (nearSpawn(x, z) || nearPoi(x, z, 5)) continue;
      const trunkH = range(2.2, 3.2);
      const crown = range(2.6, 3.8);
      add('autumn-tree', {
        mesh: 'cylinder',
        pos: { x, y: trunkH / 2, z },
        scale: { x: 0.5, y: trunkH, z: 0.5 },
        color: BARK,
        type: 0
      });
      add('autumn-tree', {
        mesh: 'sphere',
        pos: { x, y: trunkH + crown * 0.45, z },
        scale: { x: crown, y: crown * 0.85, z: crown },
        color: pick(AUTUMN),
        type: 0
      });
      add('autumn-tree', {
        mesh: 'sphere',
        pos: { x: x + range(-1, 1), y: trunkH + crown * 0.85, z: z + range(-1, 1) },
        scale: { x: crown * 0.6, y: crown * 0.5, z: crown * 0.6 },
        color: pick(AUTUMN),
        type: 0
      });
    }

    // Деревянные заборы вдоль шоссе: стойки и две жерди на пролёт
    const fenceRun = (fx, zFrom, zTo) => {
      for (let z = zFrom; z <= zTo; z += 3) {
        if (nearPoi(fx, z, 2.2)) continue;
        add('fence', {
          mesh: 'box',
          pos: { x: fx, y: 0.55, z },
          scale: { x: 0.18, y: 1.1, z: 0.18 },
          color: BARK,
          type: 0
        });
        for (const ry of [0.78, 0.4]) {
          add('fence', {
            mesh: 'box',
            pos: { x: fx, y: ry, z: z + 1.5 },
            rotY: z % 6 === 0 ? 0.05 : -0.05,
            scale: { x: 0.08, y: 0.14, z: 3.1 },
            color: pick(palette),
            type: 0
          });
        }
      }
    };
    fenceRun(-4.4, -34, 2);
    fenceRun(4.4, 12, 24);
    fenceRun(4.4, -36, -24);

    // Линия электропередач вдоль восточной обочины шоссе
    let prevPoleZ = null;
    for (const z of [18, 6, -6, -18, -30, -42]) {
      const x = 5.4;
      add('powerline', {
        mesh: 'cylinder',
        pos: { x, y: 3, z },
        scale: { x: 0.3, y: 6, z: 0.3 },
        color: BARK,
        type: 0
      });
      add('powerline', {
        mesh: 'box',
        pos: { x, y: 5.6, z },
        scale: { x: 2.4, y: 0.16, z: 0.16 },
        color: BARK,
        type: 0
      });
      if (prevPoleZ !== null) {
        const midZ = (z + prevPoleZ) / 2;
        const len = Math.abs(prevPoleZ - z);
        for (const dx of [-1, 1]) {
          add('powerline', {
            mesh: 'box',
            pos: { x: x + dx, y: 5.45, z: midZ },
            scale: { x: 0.05, y: 0.05, z: len },
            color: WIRE,
            type: 0
          });
        }
      }
      prevPoleZ = z;
    }

    // Остовы разбитых машин на шоссе
    const cars = [
      { x: -1.9, z: 17, rot: 0.06, color: [0.46, 0.18, 0.12] },
      { x: 2.0, z: -20, rot: Math.PI - 0.09, color: [0.15, 0.3, 0.32] },
      { x: -2.2, z: -38, rot: 0.14, color: [0.5, 0.38, 0.14] },
      { x: 1.8, z: 27, rot: Math.PI + 0.05, color: [0.3, 0.3, 0.3] },
      { x: -2.0, z: -9, rot: -0.12, color: [0.42, 0.3, 0.16] },
      { x: -2.1, z: 33, rot: 0.22, color: [0.2, 0.34, 0.24] }
    ];
    for (const car of cars) {
      const c = Math.cos(car.rot);
      const s = Math.sin(car.rot);
      const at = (dx, dz) => ({ x: car.x + dx * c - dz * s, z: car.z + dx * s + dz * c });
      add('car', {
        mesh: 'box',
        pos: { x: car.x, y: 0.55, z: car.z },
        rotY: car.rot,
        scale: { x: 1.9, y: 0.55, z: 4.3 },
        color: car.color,
        type: 0
      });
      const cabin = at(0, -0.25);
      add('car', {
        mesh: 'box',
        pos: { x: cabin.x, y: 1.05, z: cabin.z },
        rotY: car.rot,
        scale: { x: 1.65, y: 0.5, z: 2.1 },
        color: [0.16, 0.2, 0.22],
        type: 0
      });
      for (const [dx, dz] of [[-0.95, 1.45], [0.95, 1.45], [-0.95, -1.45], [0.95, -1.45]]) {
        const wheel = at(dx, dz);
        add('car', {
          mesh: 'box',
          pos: { x: wheel.x, y: 0.32, z: wheel.z },
          rotY: car.rot,
          scale: { x: 0.28, y: 0.64, z: 0.64 },
          color: [0.07, 0.07, 0.07],
          type: 0
        });
      }
    }

    // Дорожный указатель у обочины
    add('sign', {
      mesh: 'cylinder',
      pos: { x: -4.6, y: 1.6, z: -12 },
      scale: { x: 0.16, y: 3.2, z: 0.16 },
      color: STEEL,
      type: 0
    });
    add('sign', {
      mesh: 'box',
      pos: { x: -4.6, y: 3.1, z: -12 },
      rotY: Math.PI / 2,
      scale: { x: 0.12, y: 1.1, z: 2.6 },
      color: [0.08, 0.28, 0.18],
      type: 0
    });
    add('sign', {
      mesh: 'box',
      pos: { x: -4.72, y: 3.1, z: -12 },
      rotY: Math.PI / 2,
      scale: { x: 0.06, y: 0.2, z: 2.2 },
      color: [0.72, 0.72, 0.62],
      type: 0
    });

    // Кольцо дальних гор: конусы у горизонта тонут в дымке шейдера.
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2 + rand() * 0.35;
      const dist = range(54, 62);
      const sx = range(20, 34);
      const sy = range(15, 24);
      add('mountain', {
        mesh: 'cone',
        pos: { x: Math.cos(angle) * dist, y: sy / 2 - 1.5, z: Math.sin(angle) * dist },
        rotY: rand() * Math.PI,
        scale: { x: sx, y: sy, z: range(18, 28) },
        color: pick([[0.36, 0.33, 0.28], [0.30, 0.32, 0.27], [0.40, 0.36, 0.30]]),
        type: 0
      });
      // Плечо хребта внутрь: второй конус ломает силуэт идеальной пирамиды,
      // его эллипс целиком внутри эллипса главного конуса (RNG не трогаем)
      add('mountain', {
        mesh: 'cone',
        pos: { x: Math.cos(angle) * (dist - sx * 0.16), y: sy * 0.31 - 1.5, z: Math.sin(angle) * (dist - sx * 0.16) },
        rotY: angle,
        scale: { x: sx * 0.52, y: sy * 0.62, z: sx * 0.52 },
        color: [[0.32, 0.3, 0.26], [0.27, 0.29, 0.24], [0.36, 0.32, 0.27]][i % 3],
        type: 0
      });
    }

    // Второй, дальний ярус гор — голубые силуэты поверх дымки
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 + 0.18 + rand() * 0.25;
      const dist = range(63, 72);
      const sx = range(26, 40);
      const sy = range(20, 30);
      add('mountain-far', {
        mesh: 'cone',
        pos: { x: Math.cos(angle) * dist, y: sy / 2 - 2, z: Math.sin(angle) * dist },
        rotY: rand() * Math.PI,
        scale: { x: sx, y: sy, z: range(22, 32) },
        color: pick([[0.42, 0.5, 0.48], [0.38, 0.46, 0.52], [0.45, 0.52, 0.46]]),
        type: 0
      });
    }

    worldState.decorations = decor;

    // Два разрушенных здания с интерьерами по сторонам шоссе (+ лут внутри).
    BuildingGenerator.populate(worldState);
    LandmarkGenerator.populate(worldState);
    worldState.lootNodes.push(...worldState.buildingLoot);

    // Руины по периметру мира — дальний силуэт пустоши.
    worldState.ruins = [];
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + rand() * 0.3;
      const dist = 50 + rand() * 5;
      worldState.ruins.push({
        kind: 'ruin',
        mesh: 'box',
        pos: { x: Math.cos(angle) * dist, y: 3.5 + rand() * 3, z: Math.sin(angle) * dist },
        rotY: angle,
        scale: { x: 3 + rand() * 5, y: 7 + rand() * 7, z: 2 + rand() * 3 },
        color: CONCRETE,
        type: 0
      });
    }

    // --- Придорожный декор по референсам FO76: гигантский чайник у шоссе,
    // детская площадка, лесопилка с козловым краном, бочки, мусор, билборд ---
    const propBox = (x, y, z, sx, sy, sz, color, rotY = 0, type = 0) =>
      add('prop', { mesh: 'box', pos: { x, y, z }, rotY, scale: { x: sx, y: sy, z: sz }, color, type });
    const propCyl = (x, y, z, sx, sy, sz, color) =>
      add('prop', { mesh: 'cylinder', pos: { x, y, z }, scale: { x: sx, y: sy, z: sz }, color, type: 0 });
    const propCone = (x, y, z, sx, sy, sz, color) =>
      add('prop', { mesh: 'cone', pos: { x, y, z }, scale: { x: sx, y: sy, z: sz }, color, type: 0 });
    const propSphere = (x, y, z, sx, sy, sz, color) =>
      add('prop', { mesh: 'sphere', pos: { x, y, z }, scale: { x: sx, y: sy, z: sz }, color, type: 0 });

    const TEAPOT = [0.35, 0.52, 0.5];
    const TEAPOT_DARK = [0.26, 0.4, 0.38];
    const CREAM = [0.74, 0.64, 0.45];
    const RUST_RED = [0.52, 0.24, 0.14];
    const GLOW_WARM = [0.95, 0.62, 0.22];

    // Гигантский чайник-магазин у шоссе (11,33): постамент с дверью и окнами,
    // тело-сфера, крышка, ступенчатый носик к дороге, ручка-скоба с востока.
    propBox(11, 1.1, 33, 4.6, 2.2, 5.2, CREAM);
    propBox(11, 2.35, 33, 5.0, 0.3, 5.6, RUST_RED);
    propBox(8.68, 1.05, 33, 0.1, 2.0, 1.0, [0.12, 0.09, 0.06]);
    propBox(8.68, 1.5, 31.9, 0.08, 0.8, 1.0, GLOW_WARM, 0, 2);
    propBox(8.68, 1.5, 34.1, 0.08, 0.8, 1.0, GLOW_WARM, 0, 2);
    propSphere(11, 4.6, 33, 4.4, 3.4, 4.4, TEAPOT);
    propCone(11, 6.7, 33, 2.0, 1.0, 2.0, RUST_RED);
    propSphere(11, 7.4, 33, 0.5, 0.5, 0.5, TEAPOT_DARK);
    propCyl(8.7, 4.2, 33, 0.95, 1.7, 0.95, TEAPOT);
    propCyl(8.1, 5.0, 33, 0.65, 1.4, 0.65, TEAPOT);
    propCyl(7.7, 5.8, 33, 0.4, 1.1, 0.4, TEAPOT_DARK);
    propBox(13.45, 4.6, 33, 0.35, 2.2, 0.35, TEAPOT_DARK);
    propBox(12.95, 5.6, 33, 1.3, 0.35, 0.35, TEAPOT_DARK);
    propBox(12.95, 3.6, 33, 1.3, 0.35, 0.35, TEAPOT_DARK);

    // Детская площадка за чайной: качели, карусель и горка-ступени
    propBox(16.5, 1.15, 38.0, 0.14, 2.3, 0.14, STEEL);
    propBox(16.5, 1.15, 40.8, 0.14, 2.3, 0.14, STEEL);
    propBox(16.5, 2.35, 39.4, 0.14, 0.14, 3.2, STEEL);
    propBox(16.5, 1.95, 38.95, 0.05, 0.75, 0.05, WIRE);
    propBox(16.5, 1.95, 39.85, 0.05, 0.75, 0.05, WIRE);
    propBox(16.5, 1.52, 39.4, 0.52, 0.08, 0.5, [0.42, 0.3, 0.16]);
    propCyl(18.6, 0.24, 39.4, 2.3, 0.18, 2.3, RUST_RED);
    propCyl(18.6, 0.75, 39.4, 0.18, 1.5, 0.18, STEEL);
    propBox(20.4, 1.18, 39.4, 1.3, 0.14, 1.3, STEEL);
    for (const [lx, lz] of [[19.85, 38.85], [20.95, 38.85], [19.85, 39.95], [20.95, 39.95]]) {
      propBox(lx, 0.55, lz, 0.12, 1.1, 0.12, STEEL);
    }
    propBox(19.55, 0.92, 39.4, 0.75, 0.12, 0.95, RUST_RED);
    propBox(18.9, 0.58, 39.4, 0.7, 0.12, 0.95, RUST_RED);
    propBox(18.25, 0.27, 39.4, 0.65, 0.12, 0.95, RUST_RED);
    propBox(21.15, 0.72, 39.4, 0.5, 0.14, 1.0, BARK);
    propBox(21.7, 0.36, 39.4, 0.5, 0.14, 1.0, BARK);

    // Лесопилка на юго-западе (-27,20): козловой кран с подвешенным штабелем,
    // стопки досок, квадратичные «брёвна» и пильный стол
    const LUMBER = [0.55, 0.42, 0.24];
    const LUMBER_LIGHT = [0.66, 0.52, 0.32];
    for (const px of [-28.5, -25.5]) {
      propBox(px, 2.6, 18.5, 0.35, 5.2, 0.35, STEEL);
      propBox(px, 2.6, 22.5, 0.35, 5.2, 0.35, STEEL);
      propBox(px, 5.3, 20.5, 0.4, 0.4, 5.2, STEEL);
    }
    propBox(-27, 5.3, 18.5, 3.4, 0.35, 0.35, STEEL);
    propBox(-27, 5.3, 22.5, 3.4, 0.35, 0.35, STEEL);
    propBox(-27, 4.1, 20.5, 0.06, 2.2, 0.06, WIRE);
    propBox(-27, 2.75, 20.5, 2.4, 0.5, 1.2, LUMBER_LIGHT);
    propBox(-27, 3.2, 20.5, 2.2, 0.4, 1.1, LUMBER);
    const plankStack = (cx, cz, rot) => {
      for (let layer = 0; layer < 3; layer++) {
        propBox(cx, 0.22 + layer * 0.3, cz, 3.2, 0.26, 1.1, layer % 2 ? LUMBER : LUMBER_LIGHT, rot + (layer - 1) * 0.05);
      }
    };
    plankStack(-25.3, 21.6, 0);
    plankStack(-24.6, 18.6, 0.55);
    propBox(-29.2, 0.32, 23.2, 3.6, 0.5, 0.55, BARK);
    propBox(-29.2, 0.32, 23.85, 3.6, 0.5, 0.55, BARK);
    propBox(-29.2, 0.82, 23.5, 3.6, 0.5, 0.55, LUMBER);
    propBox(-26, 0.95, 19.6, 2.0, 0.12, 1.0, STEEL);
    for (const [lx, lz] of [[-26.85, 19.25], [-25.15, 19.25], [-26.85, 19.95], [-25.15, 19.95]]) {
      propBox(lx, 0.45, lz, 0.12, 0.9, 0.12, STEEL);
    }
    propCyl(-26, 1.28, 19.6, 0.75, 0.07, 0.75, [0.62, 0.64, 0.64]);

    // Бочки кластерами у построек и дороги
    const barrel = (x, z, color) => propCyl(x, 0.55, z, 0.62, 1.1, 0.62, color);
    barrel(9.7, -7.6, RUST);
    barrel(10.35, -6.85, TEAPOT_DARK);
    barrel(8.7, 35.7, RUST_RED);
    barrel(9.35, 36.25, STEEL);
    barrel(-24.7, 23.6, RUST);
    barrel(-24.1, 24.2, TEAPOT_DARK);
    barrel(6.8, 14.6, RUST);

    // Мусорные кучи вдоль обочин: плоские коробки и конусы (шагабельно)
    const trashPile = (x, z, flip) => {
      add('rubble', { mesh: 'box', pos: { x, y: 0.22, z }, rotY: flip * 0.4, scale: { x: 1.1, y: 0.4, z: 0.9 }, color: CONCRETE, type: 0 });
      add('rubble', { mesh: 'box', pos: { x: x + flip * 0.5, y: 0.3, z: z - flip * 0.35 }, rotY: -flip * 0.7, scale: { x: 0.7, y: 0.5, z: 0.6 }, color: RUST, type: 0 });
      add('rubble', { mesh: 'cone', pos: { x: x - flip * 0.4, y: 0.3, z: z + flip * 0.3 }, scale: { x: 0.7, y: 0.6, z: 0.7 }, color: STEEL, type: 0 });
    };
    trashPile(-4.3, 14, 1);
    trashPile(4.5, -16, -1);
    trashPile(-4.4, -27, 1);
    trashPile(4.4, 30, -1);
    trashPile(-4.5, 36.5, 1);
    trashPile(4.6, -33, -1);

    // Билборд у восточной обочины (7.6,-2): опоры и щит (текстура — в signs ниже)
    propCyl(7.6, 2.3, -4.4, 0.28, 4.6, 0.28, STEEL);
    propCyl(7.6, 2.3, 0.4, 0.28, 4.6, 0.28, STEEL);
    propBox(7.6, 4.6, -2, 0.18, 2.7, 7.2, [0.3, 0.28, 0.24]);
    propBox(7.48, 4.6, -2, 0.06, 2.5, 7.0, CREAM);

    // --- Башенный кран лесопилки (-30,13): основание, мачта из стоек и связей,
    // стрела на восток над глазом лесопилки, противовес и подвешенный штабель ---
    propBox(-30, 0.5, 13, 2.6, 1.0, 2.6, CONCRETE);
    for (const [ox, oz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) {
      propBox(-30 + ox, 6.0, 13 + oz, 0.22, 10, 0.22, STEEL);
    }
    for (const by of [2.75, 5.5, 8.25, 10.75]) {
      propBox(-30, by, 12.3, 1.6, 0.16, 0.16, STEEL);
      propBox(-30, by, 13.7, 1.6, 0.16, 0.16, STEEL);
      propBox(-30.7, by, 13, 0.16, 0.16, 1.6, STEEL);
      propBox(-29.3, by, 13, 0.16, 0.16, 1.6, STEEL);
    }
    propBox(-30, 11.6, 13, 1.9, 1.2, 1.9, [0.24, 0.27, 0.26]);
    propBox(-24.3, 12.1, 13, 9.6, 0.4, 0.55, STEEL);
    propBox(-33.6, 12.1, 13, 4.6, 0.4, 0.55, STEEL);
    propBox(-35.4, 11.2, 13, 0.9, 1.8, 1.3, CONCRETE);
    propBox(-30, 12.9, 13, 0.4, 1.8, 0.4, STEEL);
    propBox(-26, 10.0, 13, 0.07, 3.4, 0.07, WIRE);
    propBox(-26, 8.0, 13, 2.6, 0.5, 1.2, LUMBER_LIGHT);

    // --- Разрушенная заправка у восточной обочины (9,-32): навес на стойках,
    // колонки, киоск за ней и щит-стойка ---
    propBox(9, 3.6, -32, 6.5, 0.35, 5.0, RUST_RED);
    for (const [px, pz] of [[6.3, -34.1], [11.7, -34.1], [6.3, -29.9], [11.7, -29.9]]) {
      propBox(px, 1.8, pz, 0.3, 3.6, 0.3, STEEL);
    }
    for (const px of [8.2, 9.8]) {
      propBox(px, 0.75, -32, 0.7, 1.5, 0.5, [0.62, 0.22, 0.14]);
      propBox(px, 1.62, -32, 0.78, 0.24, 0.56, CREAM);
      propBox(px + 0.42, 1.0, -32, 0.1, 0.9, 0.12, [0.1, 0.1, 0.1]);
    }
    propBox(9, 1.2, -35.6, 4.5, 2.4, 1.6, CREAM);
    propBox(9, 1.7, -34.74, 3.4, 0.9, 0.08, [0.14, 0.16, 0.18], 0, 2);
    propCyl(5.8, 2.2, -29.3, 0.22, 4.4, 0.22, STEEL);
    propBox(5.8, 4.4, -29.3, 0.15, 1.2, 3.2, TEAPOT);

    // Металлический забор за заправкой: стойки и две направляющие
    for (let z = -38; z <= -26; z += 3) {
      propCyl(13.8, 0.9, z, 0.14, 1.8, 0.14, STEEL);
    }
    propBox(13.8, 1.7, -32, 0.08, 0.1, 12.4, STEEL);
    propBox(13.8, 0.9, -32, 0.06, 0.08, 12.4, STEEL);

    // --- Грузовик у восточного здания (14.5,-5): кабина, капот, кузов с бортами ---
    {
      const tx = 14.5, tz = -5.0, rot = 0.45;
      const c = Math.cos(rot), s = Math.sin(rot);
      const at = (dx, dz) => ({ x: tx + dx * c - dz * s, z: tz + dx * s + dz * c });
      const OLIVE = [0.3, 0.36, 0.22];
      const truckBox = (dx, dz, y, sx, sy, sz, color) => {
        const p = at(dx, dz);
        propBox(p.x, y, p.z, sx, sy, sz, color, rot);
      };
      truckBox(0, 2.2, 1.05, 1.85, 1.5, 1.7, OLIVE);
      truckBox(0, 3.35, 0.8, 1.8, 0.95, 0.9, OLIVE);
      truckBox(0, 2.2, 1.95, 1.7, 0.55, 1.5, [0.16, 0.2, 0.22]);
      truckBox(0, -1.1, 0.95, 2.0, 1.1, 3.6, [0.36, 0.4, 0.26]);
      truckBox(-0.95, -1.1, 1.75, 0.12, 0.5, 3.6, OLIVE);
      truckBox(0.95, -1.1, 1.75, 0.12, 0.5, 3.6, OLIVE);
      truckBox(0, -2.85, 1.75, 2.0, 0.5, 0.12, OLIVE);
      for (const [dx, dz] of [[-1.0, 2.6], [1.0, 2.6], [-1.0, -1.9], [1.0, -1.9]]) {
        const p = at(dx, dz);
        propBox(p.x, 0.42, p.z, 0.32, 0.84, 0.84, [0.07, 0.07, 0.07], rot);
      }
    }

    // Текстурированные таблички (CanvasTextureFactory): шоссе, постеры, билборд чайной
    worldState.signs = [
      { texture: 'highway', pos: { x: -4.6, y: 3.1, z: -12.12 }, rotY: Math.PI, scale: { x: 2.4, y: 1.0, z: 1 } },
      { texture: 'highway', pos: { x: -4.6, y: 3.1, z: -11.88 }, rotY: 0, scale: { x: 2.4, y: 1.0, z: 1 } },
      { texture: 'mine', pos: { x: -12.28, y: 1.75, z: 15.4 }, rotY: Math.PI / 2, scale: { x: 1.05, y: 1.3, z: 1 } },
      { texture: 'trust', pos: { x: 10.28, y: 1.8, z: -11.2 }, rotY: -Math.PI / 2, scale: { x: 1.05, y: 1.3, z: 1 } },
      { texture: 'teapot', pos: { x: 7.42, y: 4.6, z: -2 }, rotY: -Math.PI / 2, scale: { x: 6.8, y: 2.45, z: 1 } }
    ];
  }
}
