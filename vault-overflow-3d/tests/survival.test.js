import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AuthoritativeWorld } from '../server/AuthoritativeWorld.js';
import { getItem } from '../shared/ItemCatalog.js';
import { CraftingRecipes } from '../shared/CraftingRecipes.js';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

function makeWorld() {
  const w = new AuthoritativeWorld();
  const p = w.ensurePlayer('anon-survival');
  for (const e of w.enemies || []) e.hp = 0; // враги не вмешиваются в тест выживания
  return { w, p };
}

test('выживание: еда и вода убывают, жажда отнимает HP без регена', () => {
  const { w, p } = makeWorld();
  assert.equal(p.food, 100);
  assert.equal(p.water, 100);
  p.food = 10; p.water = 10; p.hp = 100;
  w.step(10);
  assert.ok(p.food < 10 && p.water < 10, `food=${p.food} water=${p.water}`);
  // Обезвоживание: HP падает, регенерация подавлена
  p.water = 0; p.food = 50; p.hp = 50; p.lastDamageAt = 0;
  w.step(2);
  assert.ok(p.hp < 50, `starving hp=${p.hp}`);
  // Выживание не добивает ниже 20 HP: в софтлок на 1 HP не попадаем
  p.hp = 21;
  w.step(10);
  assert.equal(p.hp, 20);
  // Снапшот шага несёт еду/воду клиенту
  const snap = w.step(0.016);
  const me = snap.players.find((pl) => pl.anonId === 'anon-survival');
  assert.ok(typeof me.food === 'number' && typeof me.water === 'number');
});

test('расходники: вода и еда восстанавливают шкалы с капом 100', () => {
  const { w, p } = makeWorld();
  p.water = 20; p.food = 20; p.hp = 100;
  const r1 = w.applyConsumable('anon-survival', 'purified_water');
  assert.equal(r1.waterGained, 35);
  assert.equal(p.water, 55);
  const r2 = w.applyConsumable('anon-survival', 'canned_food');
  assert.equal(r2.foodGained, 40);
  assert.equal(p.food, 60);
  p.food = 95;
  w.applyConsumable('anon-survival', 'canned_food');
  assert.equal(p.food, 100);
});

test('каталог и крафт: вода/еда есть, рецепты на верстак', () => {
  assert.equal(getItem('purified_water')?.water, 35);
  assert.equal(getItem('canned_food')?.food, 40);
  assert.ok((getItem('cooked_meat')?.food || 0) > 0);
  assert.ok(CraftingRecipes.purified_water);
  assert.ok(CraftingRecipes.canned_food);
});

test('река: пить можно только в русле, +30 воды', () => {
  const { w, p } = makeWorld();
  p.x = 20; p.z = 0; p.water = 10; p.hp = 50;
  assert.equal(w.drinkFromRiver('anon-survival'), null);
  assert.equal(p.water, 10);
  p.x = -34 + Math.sin(0 * 0.055) * 3;
  const r = w.drinkFromRiver('anon-survival');
  assert.equal(p.water, 40);
  assert.ok(r && p.hp === 47);
});

test('клиент: HUD и Pip-Boy STAT показывают еду/воду', () => {
  assert.ok(read('../src/ui/HudView.js').includes('hud-water-val'));
  assert.ok(read('../src/ui/CharacterView.js').includes('ВОДА'));
  assert.ok(read('../index.html').includes('id="hud-food-val"'));
});
