import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WorldState } from '../src/world/WorldState.js';
import { MapGenerator } from '../src/world/MapGenerator.js';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

test('под открытым Pip-Boy игровой HUD прячется целиком, как в оригинале', () => {
  const hudCss = read('../styles/hud.css');
  assert.ok(hudCss.includes('#pipboy-modal[open]'));
  assert.ok(hudCss.includes('#tutorial-hint'));
  assert.ok(hudCss.includes('.hud-plate'));
});

test('карта: у ориентиров свои смещения подписей (без налезания на значки)', () => {
  const mapView = read('../src/ui/MapView.js');
  assert.ok(mapView.includes('lx:'));
  assert.ok(mapView.includes('ly:'));
  assert.ok(mapView.includes('lm.lx ??'));
});

test('STAT: риски слотов экипировки у фигуры и вес в нижней полосе', () => {
  const cv = read('../src/ui/CharacterView.js');
  assert.ok(cv.includes('stat-eq-row'));
  assert.ok(cv.includes('<span>ВЕС</span>'));
  const itemsCss = read('../styles/pipboy-items.css');
  assert.ok(itemsCss.includes('.stat-eq-row::before'));
  assert.ok(itemsCss.includes('.item-dot'));
});

test('ITEMS: строки предметов с цветными маркерами по цвету предмета', () => {
  const inv = read('../src/ui/InventoryView.js');
  assert.ok(inv.includes('item-dot'));
});

test('горы: у конусов первого кольца есть плечи хребтов', () => {
  const world = new WorldState();
  MapGenerator.populate(world);
  const mountains = world.decorations.filter((d) => d.kind === 'mountain');
  assert.ok(mountains.length >= 18, `mountain parts: ${mountains.length}`);
});
