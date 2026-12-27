import { BUILDING_FOOTPRINTS } from '../world/BuildingGenerator.js';
import { EXTRA_FOOTPRINTS } from '../world/LandmarkGenerator.js';

const ALL_FOOTPRINTS = [...BUILDING_FOOTPRINTS, ...EXTRA_FOOTPRINTS];

// Бумажная карта в духе Pip-Boy из Fallout 76: состаренная бумага, акварельные
// пятна местности, синяя река, белое шоссе со щитами маршрутов, грунтовые
// дорожки к ключевым точкам и рисованные значки локаций с подписями.
// Север сверху (-Z), масштаб — весь мир ±60 м. Обновление: при открытии вкладки
// и не чаще 4 раз/сек по снапшотам, пока карта активна; та же отрисовка служит
// фоном меню паузы по ESC (карта на весь экран, как в FO76).
const SIZE = 640;
const HALF = 60;
const toPx = (v) => ((v + HALF) / (HALF * 2)) * SIZE;

// Та же кривая реки, что в шейдере земли (wasteland.frag, режим 1).
const riverX = (z) => -34 + Math.sin(z * 0.055) * 3;

function regionName(player) {
  if (player.x > 26) return 'CRANBERRY BOG';
  if (player.z > 26) return 'THE ASH HEAP';
  if (player.x < -26) return 'THE FOREST';
  if (player.z < -26) return 'SAVAGE DIVIDE';
  return 'CENTRAL APPALACHIA';
}

// Ключевые точки с рисованными значками (подписи как на бумажной карте).
const LANDMARKS = [
  { name: 'ХИЖИНА', x: 14, z: 18, icon: 'house', lx: 12, ly: -12 },
  { name: 'АМБАР', x: -20, z: -22, icon: 'barn', lx: -16, ly: 18 },
  { name: 'БАШНЯ', x: 26, z: -26, icon: 'tower' },
  { name: 'САМОЛЁТ', x: 30, z: 21, icon: 'plane', lx: -60, ly: 16 },
  { name: 'РУИНЫ', x: 20, z: -16, icon: 'ruins', lx: -54, ly: 17 },
  { name: 'РУИНЫ', x: -20, z: 15, icon: 'ruins' },
  { name: 'C.A.M.P.', x: -10.5, z: 20.5, icon: 'camp', lx: 12, ly: 14 },
  { name: 'ЧАЙНАЯ', x: 11, z: 33, icon: 'teapot' }
];

// Грунтовые дорожки от шоссе (x=0) к ключевым точкам: [x1,z1,x2,z2,смещение изгиба].
const DIRT_PATHS = [
  [0, 18, 14, 18, 1.5],
  [0, 21, 30, 21, -2],
  [0, -22, -20, -22, 2],
  [0, -26, 26, -26, -3],
  [0, -16, 20, -16, 2],
  [0, 33, 11, 33, 1.5]
];

// Щиты маршрутов на шоссе, как на бумажной карте 76-й.
const ROUTE_SHIELDS = [
  { n: '58', z: -38 },
  { n: '64', z: -14 },
  { n: '59', z: 6 },
  { n: '86B', z: 24 }
];

// Чистая отрисовка карты в квадрат size×size внутри ctx (канвас может быть
// больше — тогда квадрат центрируется на бумажном фоне).
export function drawWorldMap(ctx, world, size, blotches, peaks, now = 0, view = null) {
  const cw = ctx.canvas?.width || size;
  const ch = ctx.canvas?.height || size;
  const INK = '#4a3b22';
  const INK_SOFT = 'rgba(74,59,34,0.75)';

  // Лист бумаги с тёплым оттенком.
  ctx.fillStyle = '#d9c69c';
  ctx.fillRect(0, 0, cw, ch);

  ctx.save();
  ctx.translate((cw - size) / 2, (ch - size) / 2);
  ctx.scale(size / SIZE, size / SIZE);

  const p = world.localPlayer;

  // Лист внутри квадрата чуть светлее полей.
  ctx.fillStyle = '#e0cfa5';
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Вид карты (зум/панорама Pip-Boy): масштаб вокруг центра листа у точки (cx,cz).
  // Рамка и заголовки ниже рисуются уже без этого трансформа — в обычных координатах.
  ctx.save();
  if (view && (view.zoom !== 1 || view.cx || view.cz)) {
    ctx.translate(SIZE / 2, SIZE / 2);
    ctx.scale(view.zoom, view.zoom);
    ctx.translate(-toPx(view.cx || 0), -toPx(view.cz || 0));
  }

  // Акварельные пятна местности.
  for (const b of blotches) {
    ctx.fillStyle = b.c;
    ctx.beginPath();
    ctx.ellipse(toPx(b.x), toPx(b.z), b.r * (SIZE / 120), b.r * 0.7 * (SIZE / 120), b.x, 0, Math.PI * 2);
    ctx.fill();
  }

  // Крапинки породы: детерминированный шум, стабилен между кадрами.
  let seed = 987123;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(101,78,42,${(0.04 + rnd() * 0.09).toFixed(3)})`;
    ctx.fillRect(rnd() * SIZE, rnd() * SIZE, 1.8, 1.8);
  }

  // Контуры вокруг горных пиков + треугольники вершин.
  ctx.strokeStyle = 'rgba(122,102,66,0.35)';
  ctx.lineWidth = 1.2;
  for (const peak of peaks) {
    const px = toPx(peak.x), py = toPx(peak.z);
    for (const r of [11, 20, 30]) {
      ctx.beginPath();
      ctx.ellipse(px, py, r * 1.35, r, 0.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#6e5836';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'center';
  for (const peak of peaks) ctx.fillText('▲', toPx(peak.x), toPx(peak.z));

  // Река: синяя лента с бликом посередине.
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const riverPath = () => {
    ctx.beginPath();
    for (let z = -HALF; z <= HALF; z += 4) {
      const px = toPx(riverX(z));
      const py = toPx(z);
      if (z === -HALF) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
  };
  riverPath();
  ctx.strokeStyle = '#7fa8c4';
  ctx.lineWidth = 13;
  ctx.stroke();
  riverPath();
  ctx.strokeStyle = '#a9c9de';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Грунтовые дорожки к ключевым точкам.
  ctx.strokeStyle = 'rgba(233,225,198,0.85)';
  ctx.lineWidth = 5;
  for (const [x1, z1, x2, z2, bend] of DIRT_PATHS) {
    ctx.beginPath();
    ctx.moveTo(toPx(x1), toPx(z1));
    ctx.quadraticCurveTo(toPx((x1 + x2) / 2 + bend), toPx((z1 + z2) / 2), toPx(x2), toPx(z2));
    ctx.stroke();
  }

  // Шоссе по x=0: тёмная подложка, светлая лента, пунктир-середина.
  const roadW = toPx(3.2) - toPx(-3.2);
  ctx.beginPath();
  ctx.moveTo(toPx(0), -4);
  ctx.lineTo(toPx(0), SIZE + 4);
  ctx.strokeStyle = '#9a8663';
  ctx.lineWidth = roadW + 3;
  ctx.stroke();
  ctx.strokeStyle = '#ece2c4';
  ctx.lineWidth = roadW;
  ctx.stroke();
  ctx.setLineDash([11, 15]);
  ctx.strokeStyle = '#a37f2f';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.setLineDash([]);

  // Щиты маршрутов на шоссе.
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  for (const sh of ROUTE_SHIELDS) {
    const cx = toPx(0) + roadW / 2 + 16;
    const cy = toPx(sh.z);
    ctx.fillStyle = '#f4ecd4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(cx - 13, cy - 9, 26, 18);
    ctx.strokeRect(cx - 13, cy - 9, 26, 18);
    ctx.fillStyle = INK;
    ctx.fillText(sh.n, cx, cy + 4);
  }

  // Здания — тушёные прямоугольники следов.
  ctx.fillStyle = 'rgba(122,102,66,0.30)';
  ctx.strokeStyle = 'rgba(74,59,34,0.85)';
  ctx.lineWidth = 1.2;
  for (const b of ALL_FOOTPRINTS) {
    const x = toPx(b.x1), y = toPx(b.z1);
    const w = toPx(b.x2) - x, h = toPx(b.z2) - y;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
  }

  const marker = (x, z) => [toPx(x), toPx(z)];

  // Значки ключевых точек с подписями.
  const label = (text, px, py, dx = 11, dy = 4) => {
    ctx.fillStyle = 'rgba(58,47,28,0.92)';
    ctx.font = '600 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(text, px + dx, py + dy);
  };
  for (const lm of LANDMARKS) {
    const [px, py] = marker(lm.x, lm.z);
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    if (lm.icon === 'house') {
      ctx.fillStyle = '#7a6742';
      ctx.fillRect(px - 6, py - 2, 12, 9);
      ctx.beginPath();
      ctx.moveTo(px - 8, py - 2); ctx.lineTo(px, py - 10); ctx.lineTo(px + 8, py - 2);
      ctx.closePath();
      ctx.fillStyle = '#5d4c2e';
      ctx.fill();
    } else if (lm.icon === 'barn') {
      ctx.fillStyle = '#96604a';
      ctx.fillRect(px - 8, py - 4, 16, 11);
      ctx.beginPath();
      ctx.moveTo(px - 9, py - 3); ctx.lineTo(px - 4, py - 10); ctx.lineTo(px + 4, py - 10); ctx.lineTo(px + 9, py - 3);
      ctx.closePath();
      ctx.fillStyle = '#6e4634';
      ctx.fill();
    } else if (lm.icon === 'tower') {
      ctx.beginPath();
      ctx.moveTo(px - 5, py + 9); ctx.lineTo(px - 2, py - 7);
      ctx.moveTo(px + 5, py + 9); ctx.lineTo(px + 2, py - 7);
      ctx.moveTo(px - 4, py + 2); ctx.lineTo(px + 4, py + 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(px, py - 9, 7, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#7a6742';
      ctx.fill();
      ctx.stroke();
    } else if (lm.icon === 'plane') {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.65);
      ctx.beginPath();
      ctx.moveTo(11, 0); ctx.lineTo(-3, -3); ctx.lineTo(-11, -2); ctx.lineTo(-7, 0); ctx.lineTo(-11, 2); ctx.lineTo(-3, 3);
      ctx.closePath();
      ctx.fillStyle = '#5d5d52';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(1, -8); ctx.lineTo(4, 0); ctx.lineTo(1, 8); ctx.lineTo(-2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (lm.icon === 'teapot') {
      ctx.fillStyle = '#5d7a6e';
      ctx.strokeStyle = '#4a3b22';
      ctx.beginPath();
      ctx.ellipse(px, py + 2, 8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px - 7, py + 1); ctx.lineTo(px - 12, py - 4); ctx.lineTo(px - 6, py + 4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px + 9, py + 2, 4, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(px, py - 4, 3.5, 2, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    } else if (lm.icon === 'ruins') {
      ctx.fillStyle = 'rgba(122,102,66,0.45)';
      ctx.fillRect(px - 9, py - 3, 9, 10);
      ctx.fillRect(px + 2, py - 6, 8, 13);
      ctx.strokeStyle = INK_SOFT;
      ctx.strokeRect(px - 9, py - 3, 9, 10);
      ctx.strokeRect(px + 2, py - 6, 8, 13);
    } else if (lm.icon === 'camp') {
      ctx.beginPath();
      ctx.moveTo(px, py + 8); ctx.lineTo(px, py - 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px, py - 8); ctx.lineTo(px + 11, py - 4); ctx.lineTo(px, py);
      ctx.closePath();
      ctx.fillStyle = '#b3542e';
      ctx.fill();
    }
    label(lm.name, px, py, lm.lx ?? (lm.x > 18 ? -64 : 12), lm.ly ?? (lm.z < -18 ? 16 : 4));
  }

  // Лут — мягкие синие точки.
  ctx.fillStyle = '#4a7fa5';
  for (const node of world.lootNodes || []) {
    if (node.collected) continue;
    const [x, y] = marker(node.x, node.z);
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  // Верстаки — коричнево-золотые квадраты с обводкой.
  for (const wb of world.workbenches || []) {
    const [x, y] = marker(wb.x, wb.z);
    ctx.fillStyle = '#b37b00';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(x - 5, y - 5, 10, 10);
    ctx.strokeRect(x - 5, y - 5, 10, 10);
  }
  // Терминалы — тёмно-зелёные ромбы.
  ctx.fillStyle = '#3f7a3a';
  for (const tm of world.terminals || []) {
    const [x, y] = marker(tm.x, tm.z);
    ctx.beginPath();
    ctx.moveTo(x, y - 7); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 7); ctx.lineTo(x - 7, y);
    ctx.closePath(); ctx.fill();
  }
  // Враги — приглушённо-красные треугольники.
  ctx.fillStyle = '#a33327';
  for (const en of world.enemies || []) {
    if (en.hp <= 0) continue;
    const [x, y] = marker(en.x, en.z);
    ctx.beginPath();
    ctx.moveTo(x, y - 7); ctx.lineTo(x + 6, y + 5); ctx.lineTo(x - 6, y + 5);
    ctx.closePath(); ctx.fill();
  }
  // Объекты C.A.M.P. — тёмные квадраты.
  ctx.fillStyle = '#5b4a2f';
  for (const obj of world.campObjects || []) {
    const [x, y] = marker(obj.x, obj.z);
    ctx.fillRect(x - 3, y - 3, 6, 6);
  }
  // NPC — бирюзовые точки с белым центром (Keira, Bram, Rook).
  for (const npc of world.npcs || []) {
    const [x, y] = marker(npc.x, npc.z);
    ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#2f7f8f'; ctx.fill();
    ctx.strokeStyle = '#e8f4f6'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fillStyle = '#e8f4f6'; ctx.fill();
  }

  // Точка мирового события — пульсирующий пурпурный ромб с подписью.
  const ep = world.eventPoint;
  const ex = Array.isArray(ep) ? ep[0] : ep?.x;
  const ez = Array.isArray(ep) ? ep[1] : ep?.z;
  if (Number.isFinite(ex) && Number.isFinite(ez)) {
    const [x, y] = marker(ex, ez);
    const r = 12 * (1 + 0.16 * Math.sin(now / 280));
    ctx.beginPath();
    ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y);
    ctx.closePath();
    ctx.fillStyle = 'rgba(214,51,132,0.85)';
    ctx.fill();
    ctx.strokeStyle = '#7a1040';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#a3134f';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('EVENT', x + r + 5, y + 4);
  }

  // Игрок — белая стрелка с тенью и тушёной обводкой.
  const [px, py] = marker(p.x, p.z);
  const fx = -Math.sin(p.yaw);
  const fz = -Math.cos(p.yaw);
  const drawArrow = (ox, oy, fill) => {
    ctx.save();
    ctx.translate(px + ox, py + oy);
    ctx.rotate(Math.atan2(fz, fx));
    ctx.beginPath();
    ctx.moveTo(12, 0); ctx.lineTo(-8, -7); ctx.lineTo(-3, 0); ctx.lineTo(-8, 7);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  };
  drawArrow(2, 2, 'rgba(58,47,28,0.45)');
  drawArrow(0, 0, '#fdfcf5');

  ctx.restore();

  // Сгибы листа и кольцо от кружки.
  ctx.strokeStyle = 'rgba(255,248,225,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(190, 0); ctx.lineTo(262, SIZE); ctx.stroke();
  ctx.strokeStyle = 'rgba(101,78,42,0.14)';
  ctx.beginPath(); ctx.moveTo(194, 0); ctx.lineTo(266, SIZE); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 468); ctx.lineTo(SIZE, 452); ctx.stroke();
  ctx.strokeStyle = 'rgba(101,62,28,0.20)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(SIZE - 84, 104, 25, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(101,62,28,0.10)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(SIZE - 84, 104, 20, 0, Math.PI * 2); ctx.stroke();

  // Рамка двойной линией, заголовок региона, координаты, компас, легенда.
  ctx.strokeStyle = 'rgba(90,70,38,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 6, SIZE - 12, SIZE - 12);
  ctx.strokeStyle = 'rgba(90,70,38,0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(11, 11, SIZE - 22, SIZE - 22);

  ctx.fillStyle = '#43351d';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(regionName(p), 18, 34);
  ctx.font = '13px monospace';
  ctx.fillStyle = 'rgba(67,53,29,0.85)';
  ctx.textAlign = 'right';
  ctx.fillText(`X ${Math.round(p.x)} · Z ${Math.round(p.z)}`, SIZE - 58, 34);

  // Компас: круг, роза из четырёх линий и N сверху.
  const cxN = SIZE - 32, cyN = 30;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(cxN, cyN, 14, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cxN, cyN - 13); ctx.lineTo(cxN, cyN + 13);
  ctx.moveTo(cxN - 13, cyN); ctx.lineTo(cxN + 13, cyN);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', cxN, cyN - 18);

  ctx.textAlign = 'left';
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(67,53,29,0.9)';
  ctx.fillText('◆ TERMINAL · ■ WORKBENCH · ▲ HOSTILE · ● LOOT · □ C.A.M.P.', 18, SIZE - 18);

  // Виньетка состаренной бумаги по краям листа.
  const grad = ctx.createRadialGradient(SIZE / 2, SIZE / 2, SIZE * 0.32, SIZE / 2, SIZE / 2, SIZE * 0.74);
  grad.addColorStop(0, 'rgba(90,64,32,0)');
  grad.addColorStop(1, 'rgba(90,64,32,0.26)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SIZE, SIZE);

  ctx.restore();
}

export class MapView {
  constructor(worldState, eventBus) {
    this.world = worldState;
    this.bus = eventBus;
    this.container = document.getElementById('tab-map');
    this.active = false;
    this._lastRender = 0;

    this.canvas = document.createElement('canvas');
    this.canvas.width = SIZE;
    this.canvas.height = SIZE;
    this.canvas.style.cssText = 'height:100%;width:auto;max-width:100%;display:block;margin:0 auto;background:#0b1710';
    this.ctx = this.canvas.getContext('2d');
    this.container.appendChild(this.canvas);

    // Зум колесом (к точке курсора), панорама перетаскиванием, сброс — двойным кликом.
    this.view = { zoom: 1, cx: 0, cz: 0 };
    const PX_PER_M = SIZE / (HALF * 2);
    const clampCenter = () => {
      this.view.cx = Math.max(-HALF, Math.min(HALF, this.view.cx));
      this.view.cz = Math.max(-HALF, Math.min(HALF, this.view.cz));
    };
    const cursorPx = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / Math.max(1, r.width)) * SIZE,
        y: ((e.clientY - r.top) / Math.max(1, r.height)) * SIZE
      };
    };
    const toWorld = (e) => {
      const u = cursorPx(e);
      return {
        x: this.view.cx + (u.x - SIZE / 2) / (PX_PER_M * this.view.zoom),
        z: this.view.cz + (u.y - SIZE / 2) / (PX_PER_M * this.view.zoom)
      };
    };
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const before = toWorld(e);
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      this.view.zoom = Math.max(1, Math.min(4, this.view.zoom * factor));
      const u = cursorPx(e);
      this.view.cx = before.x - (u.x - SIZE / 2) / (PX_PER_M * this.view.zoom);
      this.view.cz = before.z - (u.y - SIZE / 2) / (PX_PER_M * this.view.zoom);
      clampCenter();
      this.render(true);
    }, { passive: false });
    let drag = null;
    this.canvas.addEventListener('pointerdown', (e) => {
      drag = { x: e.clientX, y: e.clientY };
      this.canvas.setPointerCapture(e.pointerId);
      this.canvas.style.cursor = 'grabbing';
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const r = this.canvas.getBoundingClientRect();
      const dxw = ((e.clientX - drag.x) / Math.max(1, r.width)) * SIZE / (PX_PER_M * this.view.zoom);
      const dzw = ((e.clientY - drag.y) / Math.max(1, r.height)) * SIZE / (PX_PER_M * this.view.zoom);
      this.view.cx -= dxw;
      this.view.cz -= dzw;
      clampCenter();
      drag = { x: e.clientX, y: e.clientY };
      this.render(true);
    });
    const endDrag = () => { drag = null; this.canvas.style.cursor = 'grab'; };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
    this.canvas.addEventListener('dblclick', () => {
      this.view = { zoom: 1, cx: 0, cz: 0 };
      this.render(true);
    });
    this.canvas.style.cursor = 'grab';
    const hint = document.createElement('div');
    hint.textContent = 'Колесо мыши — зум · перетаскивание — панорама · двойной клик — сброс вида';
    hint.style.cssText = 'text-align:center;font-size:11px;opacity:0.75;padding-top:4px';
    this.container.appendChild(hint);

    // Фоновый канвас меню паузы (ESC поверх карты).
    this.pauseCanvas = document.getElementById('pause-map');
    this.pauseCtx = this.pauseCanvas?.getContext('2d') || null;
    this.pauseActive = false;
    this._lastPause = 0;

    // Детерминированные акварельные пятна местности и пики гор на горизонте карты
    let seed = 424242;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    this._blotches = Array.from({ length: 46 }, () => ({
      x: -HALF + rand() * HALF * 2,
      z: -HALF + rand() * HALF * 2,
      r: 4 + rand() * 13,
      c: ['rgba(122,139,87,0.20)', 'rgba(169,138,95,0.17)', 'rgba(96,102,84,0.15)'][(rand() * 3) | 0]
    }));
    this._peaks = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 + rand() * 0.3;
      const d = 52 + rand() * 7;
      return { x: Math.cos(a) * d, z: Math.sin(a) * d };
    });

    this.bus.on('pipboy:tab', (tab) => {
      this.active = tab === 'map';
      if (this.active) this.render(true);
    });
    this.bus.on('menu:paused', () => {
      this.pauseActive = true;
      this.renderPause(true);
    });
    this.bus.on('menu:resumed', () => { this.pauseActive = false; });
    this.bus.on('net:S2C_WORLD_SNAPSHOT', () => {
      const now = performance.now();
      if (this.active && now - this._lastRender > 250) this.render(false, now);
      if (this.pauseActive && now - this._lastPause > 250) this.renderPause(false, now);
    });
    this.render(true);
  }

  render(force = false, now = performance.now()) {
    if (!force && now - this._lastRender < 250) return;
    this._lastRender = now;
    drawWorldMap(this.ctx, this.world, SIZE, this._blotches, this._peaks, now, this.view);
  }

  renderPause(force = false, now = performance.now()) {
    if (!this.pauseCanvas || !this.pauseCtx || this.pauseCanvas.clientWidth === 0) return;
    if (!force && now - this._lastPause < 250) return;
    this._lastPause = now;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(320, Math.floor(this.pauseCanvas.clientWidth * dpr));
    const h = Math.max(320, Math.floor(this.pauseCanvas.clientHeight * dpr));
    if (this.pauseCanvas.width !== w || this.pauseCanvas.height !== h) {
      this.pauseCanvas.width = w;
      this.pauseCanvas.height = h;
    }
    drawWorldMap(this.pauseCtx, this.world, Math.min(w, h), this._blotches, this._peaks, now);
  }
}
