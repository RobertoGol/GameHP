import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

test('корпус: механические счётчики даты и часов под экраном (как в FO76)', () => {
  assert.ok(read('../index.html').includes('id="pipboy-date"'));
  assert.ok(read('../index.html').includes('id="pipboy-clock"'));
  assert.ok(read('../src/ui/PipBoyModal.js').includes('pipboy-clock'));
  assert.ok(read('../styles/pipboy-shell.css').includes('.pipboy-counters'));
});

test('стекло экрана: диагональный блик и виньетка поверх сканлайнов', () => {
  const css = read('../styles/pipboy-shell.css');
  assert.ok(css.includes('115deg'));
  assert.ok(css.includes('radial-gradient(ellipse at center'));
  assert.ok(css.includes('text-shadow'));
});

test('ПРЕДМЕТЫ: кукла со слотами, нижняя полоса и панель ВЕС/ЦЕНА', () => {
  const inv = read('../src/ui/InventoryView.js');
  assert.ok(inv.includes('inv-doll'));
  assert.ok(inv.includes('inv-bottom-strip'));
  assert.ok(inv.includes('item-wv'));
  assert.ok(inv.includes('weaponDamageFor(eq.weaponId'));
});

test('выбранная строка — яркая зелёная плашка с тёмным текстом (как в оригинале)', () => {
  const css = read('../styles/pipboy-items.css');
  assert.ok(css.includes('.item-row.selected .item-row-name'));
  assert.ok(css.includes('.inv-tick'));
  assert.ok(css.includes('.inv-bottom-strip'));
});
