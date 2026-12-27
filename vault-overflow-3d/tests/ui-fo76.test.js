import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const html = read('../index.html');
const hudCss = read('../styles/hud.css');
const hudExtras = read('../styles/hud-extras.css');
const shellCss = read('../styles/pipboy-shell.css');
const itemsCss = read('../styles/pipboy-items.css');
const characterView = read('../src/ui/CharacterView.js');
const inventoryView = read('../src/ui/InventoryView.js');
const pipModal = read('../src/ui/PipBoyModal.js');
const hudView = read('../src/ui/HudView.js');

test('FO76 HUD: плашки HP/AP внизу, старая статус-коробка убрана', () => {
  assert.ok(html.includes('hud-plate hud-plate-left'));
  assert.ok(html.includes('hud-plate hud-plate-right'));
  assert.ok(!html.includes('hud-status-box'));
  for (const id of ['hud-anon-id', 'hud-hp-bar', 'hud-hp-val', 'hud-ap-bar', 'hud-ap-val', 'hud-weapon', 'hud-blocks']) {
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  }
  assert.ok(hudCss.includes('.hud-track-ap .bar-fill-ap'));
  assert.ok(hudCss.includes('repeating-linear-gradient(90deg'));
  assert.ok(hudExtras.includes('#objective-text::before'));
});

test('Pip-Boy: порядок вкладок FO76 и открытие на СТАТУС', () => {
  const order = ['data-tab="stat"', 'data-tab="inv"', 'data-tab="map"', 'data-tab="qna"', 'data-tab="chain"']
    .map((needle) => html.indexOf(needle));
  assert.ok(order.every((i) => i >= 0));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.ok(pipModal.includes("this.lastTab = 'stat'"));
  assert.ok(html.includes('pipboy-hints'));
  assert.ok(shellCss.includes('dialog.modal-shell::after'));
});

test('STAT: подвкладки СОСТОЯНИЕ/S.P.E.C.I.A.L., статус читает экипировку и HP/AP', () => {
  assert.ok(characterView.includes('data-subtab="status"'));
  assert.ok(characterView.includes('data-subtab="special"'));
  assert.ok(characterView.includes('СОСТОЯНИЕ'));
  assert.ok(characterView.includes('#statusHtml'));
  assert.ok(characterView.includes('armorRatingFor'));
  assert.ok(itemsCss.includes('.stat-figure-ring'));
  assert.ok(itemsCss.includes('.inv-filter.active'));
});

test('ITEMS: фильтры категорий и суммарный вес', () => {
  assert.ok(inventoryView.includes("this.filter = 'all'"));
  assert.ok(inventoryView.includes('data-filter='));
  assert.ok(inventoryView.includes('totalWeight'));
});

test('HUD: имя из профиля на плашку жителя', () => {
  assert.ok(hudView.includes('player.profile?.name'));
});
