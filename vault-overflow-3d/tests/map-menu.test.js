import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawWorldMap } from '../src/ui/MapView.js';

// Стаб CanvasRenderingContext2D: записывает вызовы, ничего не рисует.
function stubCtx() {
  const calls = { fillText: [], arc: 0, fillRect: 0, strokeRect: 0 };
  const ctx = {
    canvas: { width: 900, height: 700 },
    calls,
    fillStyle: '', strokeStyle: '', lineWidth: 0, lineJoin: '', lineCap: '', font: '', textAlign: '',
    save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, fill() {}, stroke() {},
    ellipse() {}, quadraticCurveTo() {}, setLineDash() {},
    fillRect() { calls.fillRect += 1; },
    strokeRect() { calls.strokeRect += 1; },
    arc() { calls.arc += 1; },
    fillText(text) { calls.fillText.push(String(text)); },
    createRadialGradient() { return { addColorStop() {} }; }
  };
  return ctx;
}

function stubWorld() {
  return {
    localPlayer: { x: 0, z: 0, yaw: 0 },
    lootNodes: [{ x: 5, z: 5, collected: false }, { x: 6, z: 6, collected: true }],
    workbenches: [{ x: 4, z: 4 }],
    terminals: [{ x: 1, z: 1 }],
    enemies: [{ x: 10, z: 10, hp: 50 }, { x: 11, z: 11, hp: 0 }],
    campObjects: [{ x: 2, z: 2 }],
    npcs: [{ id: 'npc_keira', x: 6.5, z: 5.5 }],
    eventPoint: { x: 20, z: -16 }
  };
}

test('map: бумажная drawWorldMap рисует регион, координаты, пики и точки', () => {
  const ctx = stubCtx();
  drawWorldMap(ctx, stubWorld(), 600, [], [{ x: 50, z: 0 }, { x: -50, z: 10 }], 1000);

  assert.ok(ctx.calls.fillText.includes('CENTRAL APPALACHIA'), 'заголовок региона');
  assert.ok(ctx.calls.fillText.includes('X 0 · Z 0'), 'координаты игрока');
  assert.equal(ctx.calls.fillText.filter((t) => t === '▲').length, 2, 'два горных пика');
  assert.ok(ctx.calls.fillText.includes('БАШНЯ'), 'подпись ключевой точки');
  assert.ok(ctx.calls.fillText.includes('EVENT'), 'метка события');
  assert.ok(ctx.calls.arc >= 2, 'точка лута + круг компаса');
  assert.ok(ctx.calls.fillRect > 3, 'бумага, шоссе и здания');
  assert.ok(ctx.calls.strokeRect >= 1, 'рамка карты');
});

test('map: регион игрока зависит от позиции', () => {
  const ctx = stubCtx();
  const world = stubWorld();
  world.localPlayer = { x: 40, z: 0, yaw: 0 };
  drawWorldMap(ctx, world, 640, [], [], 0);
  assert.ok(ctx.calls.fillText.includes('CRANBERRY BOG'));
});
