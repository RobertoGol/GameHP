import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WorldState } from '../src/world/WorldState.js';
import { MapGenerator } from '../src/world/MapGenerator.js';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

test('придорожный декор FO76: чайник, площадка, лесопилка, билборд', () => {
  const world = new WorldState();
  MapGenerator.populate(world);
  const near = (x, z, r = 3.2) => world.decorations.filter((p) => Math.hypot(p.pos.x - x, p.pos.z - z) < r);
  // Гигантский чайник (11,33): тело-сфера и постамент-бокс
  assert.ok(near(11, 33).some((p) => p.mesh === 'sphere'), 'teapot body');
  assert.ok(near(11, 33).some((p) => p.mesh === 'box' && p.pos.y < 2), 'teapot pedestal');
  // Площадка (18.6,39.4): карусель-цилиндр
  assert.ok(near(18.6, 39.4, 1.6).some((p) => p.mesh === 'cylinder'));
  // Лесопилка (-27,20.5): балка козлового крана на высоте > 5
  assert.ok(world.decorations.some((p) => Math.hypot(p.pos.x + 27, p.pos.z - 20.5) < 2 && p.pos.y > 5), 'gantry beam');
  // Билборд (7.6,-2): щит высоко над землёй
  assert.ok(near(7.6, -2, 1).some((p) => p.mesh === 'box' && p.pos.y > 4), 'billboard board');
  // Машин на шоссе стало больше
  assert.ok(world.decorations.filter((p) => p.kind === 'car').length >= 30);
});

test('текстурированные таблички: появляются в мире и рисуются рендером', () => {
  const world = new WorldState();
  MapGenerator.populate(world);
  const textures = new Set((world.signs || []).map((s) => s.texture));
  for (const t of ['highway', 'mine', 'trust', 'teapot']) assert.ok(textures.has(t), `missing sign texture ${t}`);
  const renderer = read('../src/graphics/SceneRenderer.js');
  assert.ok(renderer.includes('#drawSign'));
  assert.ok(renderer.includes('worldState.signs'));
  const factory = read('../src/graphics/CanvasTextureFactory.js');
  assert.ok(factory.includes('teapot:'));
});

test('земля: гравийные обочины и вытоптанная земля у построек в обоих шейдерах', () => {
  const frag = read('../assets/shaders/wasteland.frag');
  assert.ok(frag.includes('shoulder'));
  assert.ok(frag.includes('vec2(11.0, 33.0)'));
  const main = read('../src/main.js');
  assert.ok(main.includes('shoulder'));
});

test('Pip-Boy STAT: фигура жителя SVG вместо символа', () => {
  const cv = read('../src/ui/CharacterView.js');
  assert.ok(cv.includes('stat-figure-svg'));
  assert.ok(cv.includes('#figureSvg'));
  assert.ok(!cv.includes('☢'));
});
