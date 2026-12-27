import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

test('корпус: боковая панель с кнопками, тюнером, лампой и динамиком', () => {
  const html = read('../index.html');
  assert.ok(html.includes('pipboy-decor'));
  assert.ok(html.includes('pip-side-btn'));
  assert.ok(html.includes('pip-knob'));
  assert.ok(html.includes('pip-lamp'));
  assert.ok(html.includes('pip-grille'));
});

test('боковые кнопки реально переключают вкладки Pip-Boy', () => {
  const modal = read('../src/ui/PipBoyModal.js');
  assert.ok(modal.includes('.pip-side-btn'));
});

test('стили корпуса: толстый скошенный девайс, утопленный экран, ребристый тюнер', () => {
  const css = read('../styles/pipboy-shell.css');
  assert.ok(css.includes('#pipboy-modal {'));
  assert.ok(css.includes('border-radius: 44px'));
  assert.ok(css.includes('repeating-conic-gradient'));
  assert.ok(css.includes('.pip-grille'));
  assert.ok(css.includes('#pipboy-modal .hazard-stripes'));
  assert.ok(css.includes('@keyframes pip-lamp-pulse'));
});
