import { BUILDING_FOOTPRINTS } from '../world/BuildingGenerator.js';
import { EXTRA_FOOTPRINTS } from '../world/LandmarkGenerator.js';

const ALL_FOOTPRINTS = [...BUILDING_FOOTPRINTS, ...EXTRA_FOOTPRINTS];

// Карта Pip-Boy: вся местность рисуется Canvas 2D в рантайме из состояния мира.
// Север сверху (-Z), масштаб — весь мир ±60 м. Обновление: при открытии вкладки
// и не чаще 4 раз/сек по снапшотам, пока карта активна. Та же отрисовка служит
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

// Чистая отрисовка карты в квадрат size×size внутри ctx (канвас может быть
// больше — тогда квадрат центрируется, остальное заливается фоном).
export function drawWorldMap(ctx, world, size, blotches, peaks) {
  const cw = ctx.canvas?.width || size;
  const ch = ctx.canvas?.height || size;
  ctx.fillStyle = '#0b1710';
  ctx.fillRect(0, 0, cw, ch);

  ctx.save();
  ctx.translate((cw - size) / 2, (ch - size) / 2);
  ctx.scale(size / SIZE, size / SIZE);

  const p = world.localPlayer;

  // Пятна местности
  for (const b of blotches) {
    ctx.fillStyle = b.c;
    ctx.beginPath();
    ctx.ellipse(toPx(b.x), toPx(b.z), b.r * (SIZE / 120), b.r * 0.7 * (SIZE / 120), b.x, 0, Math.PI * 2);
    ctx.fill();
  }

  // Сетка 10 м
  ctx.strokeStyle = 'rgba(110,255,150,0.10)';
  ctx.lineWidth = 1;
  for (let v = -HALF; v <= HALF; v += 10) {
    ctx.beginPath(); ctx.moveTo(toPx(v), 0); ctx.lineTo(toPx(v), SIZE); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, toPx(v)); ctx.lineTo(SIZE, toPx(v)); ctx.stroke();
  }

  // Река
  ctx.strokeStyle = 'rgba(80,150,175,0.85)';
  ctx.lineWidth = 15;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let z = -HALF; z <= HALF; z += 4) {
    const px = toPx(riverX(z));
    const py = toPx(z);
    if (z === -HALF) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Шоссе с разметкой
  ctx.fillStyle = 'rgba(150,142,112,0.55)';
  ctx.fillRect(toPx(-3.2), 0, toPx(3.2) - toPx(-3.2), SIZE);
  ctx.fillStyle = 'rgba(230,200,110,0.8)';
  for (let z = -HALF; z < HALF; z += 9) {
    ctx.fillRect(toPx(0) - 1.5, toPx(z), 3, toPx(z + 4) - toPx(z));
  }

  // Горные пики по краям
  ctx.fillStyle = 'rgba(170,190,170,0.75)';
  ctx.font = '16px monospace';
  ctx.textAlign = 'center';
  for (const peak of peaks) ctx.fillText('▲', toPx(peak.x), toPx(peak.z));

  // Здания
  ctx.strokeStyle = 'rgba(230,200,110,0.9)';
  ctx.fillStyle = 'rgba(230,200,110,0.16)';
  ctx.lineWidth = 1.5;
  for (const b of ALL_FOOTPRINTS) {
    const x = toPx(b.x1), y = toPx(b.z1);
    const w = toPx(b.x2) - x, h = toPx(b.z2) - y;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
  }

  const marker = (x, z) => [toPx(x), toPx(z)];

  // Лут — циан-точки
  ctx.fillStyle = '#54e0ff';
  for (const node of world.lootNodes) {
    if (node.collected) continue;
    const [x, y] = marker(node.x, node.z);
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Верстаки — янтарные квадраты
  ctx.fillStyle = '#ffb000';
  for (const wb of world.workbenches) {
    const [x, y] = marker(wb.x, wb.z);
    ctx.fillRect(x - 5, y - 5, 10, 10);
  }
  // Терминалы — зелёные ромбы
  ctx.fillStyle = '#46ff82';
  for (const tm of world.terminals) {
    const [x, y] = marker(tm.x, tm.z);
    ctx.beginPath();
    ctx.moveTo(x, y - 7); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 7); ctx.lineTo(x - 7, y);
    ctx.closePath(); ctx.fill();
  }
  // Враги — красные треугольники
  ctx.fillStyle = '#ff5a4d';
  for (const en of world.enemies) {
    if (en.hp <= 0) continue;
    const [x, y] = marker(en.x, en.z);
    ctx.beginPath();
    ctx.moveTo(x, y - 7); ctx.lineTo(x + 6, y + 5); ctx.lineTo(x - 6, y + 5);
    ctx.closePath(); ctx.fill();
  }
  // Объекты C.A.M.P.
  ctx.fillStyle = '#e8e4d4';
  for (const obj of world.campObjects) {
    const [x, y] = marker(obj.x, obj.z);
    ctx.fillRect(x - 3, y - 3, 6, 6);
  }

  // Игрок — стрелка по yaw (fwd = (-sin yaw, -cos yaw) в мировых x/z)
  const [px, py] = marker(p.x, p.z);
  const fx = -Math.sin(p.yaw);
  const fz = -Math.cos(p.yaw);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(Math.atan2(fz, fx));
  ctx.fillStyle = '#f4ffe8';
  ctx.beginPath();
  ctx.moveTo(11, 0); ctx.lineTo(-7, -6); ctx.lineTo(-3, 0); ctx.lineTo(-7, 6);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // Рамка, заголовок региона, координаты, легенда
  ctx.strokeStyle = 'rgba(120,255,160,0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 6, SIZE - 12, SIZE - 12);
  ctx.fillStyle = '#7dff9a';
  ctx.font = 'bold 21px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(regionName(p), 18, 32);
  ctx.font = '15px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`X ${Math.round(p.x)} · Z ${Math.round(p.z)}`, SIZE - 52, 32);
  ctx.beginPath();
  ctx.arc(SIZE - 30, 24, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillText('N', SIZE - 30, 30);

  ctx.textAlign = 'left';
  ctx.font = '14px monospace';
  ctx.fillStyle = 'rgba(160,255,185,0.9)';
  ctx.fillText('◆ TERMINAL   ■ BENCH   ▲ HOSTILE   ● SCRAP   □ C.A.M.P.', 18, SIZE - 16);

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
    this.canvas.style.cssText = 'width:100%;height:auto;display:block;background:#0b1710';
    this.ctx = this.canvas.getContext('2d');
    this.container.appendChild(this.canvas);

    // Фоновый канвас меню паузы (ESC поверх карты).
    this.pauseCanvas = document.getElementById('pause-map');
    this.pauseCtx = this.pauseCanvas?.getContext('2d') || null;
    this.pauseActive = false;
    this._lastPause = 0;

    // Детерминированные пятна местности и пики гор на горизонте карты
    let seed = 424242;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    this._blotches = Array.from({ length: 46 }, () => ({
      x: -HALF + rand() * HALF * 2,
      z: -HALF + rand() * HALF * 2,
      r: 4 + rand() * 13,
      c: ['rgba(74,116,56,0.20)', 'rgba(146,94,40,0.16)', 'rgba(96,102,84,0.18)'][(rand() * 3) | 0]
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
    drawWorldMap(this.ctx, this.world, SIZE, this._blotches, this._peaks);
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
    drawWorldMap(this.pauseCtx, this.world, Math.min(w, h), this._blotches, this._peaks);
  }
}
