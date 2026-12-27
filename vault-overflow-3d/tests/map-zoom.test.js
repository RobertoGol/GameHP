import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/ui/MapView.js', import.meta.url), 'utf8');

test('карта: drawWorldMap принимает вид (зум/центр), по умолчанию — весь мир', () => {
  assert.ok(src.includes('view = null'));
  assert.ok(src.includes('view.zoom'));
  assert.ok(src.includes('ctx.scale(view.zoom, view.zoom)'));
});

test('карта Pip-Boy: зум колесом к курсору, панорама драгом, сброс двойным кликом', () => {
  assert.ok(src.includes("addEventListener('wheel'"));
  assert.ok(src.includes("addEventListener('pointerdown'"));
  assert.ok(src.includes("addEventListener('pointermove'"));
  assert.ok(src.includes("addEventListener('dblclick'"));
  assert.ok(src.includes('Math.min(4, this.view.zoom * factor)'));
  assert.ok(src.includes('drawWorldMap(this.ctx, this.world, SIZE, this._blotches, this._peaks, now, this.view)'));
});
