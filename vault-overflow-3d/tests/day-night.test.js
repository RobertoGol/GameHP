import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('day/night: основной и запасной шейдеры содержат цикл солнца', () => {
  const frag = readFileSync(new URL('../assets/shaders/wasteland.frag', import.meta.url), 'utf8');
  assert.match(frag, /sunPhase/);
  assert.match(frag, /dayFactor/);
  assert.match(frag, /stars/);
  assert.match(frag, /u_fogScale/);
  assert.match(frag, /0\.014/, 'медленный цикл: день длиннее');
  assert.match(frag, /mix\(0\.56, 1\.0, dayFactor\)/, 'ночь не слишком тёмная (земля)');
  assert.match(frag, /mix\(0\.58, 1\.0, dayFactor\)/, 'ночь не слишком тёмная (объекты)');

  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /dayFactor/, 'запасной шейдер тоже знает про день/ночь');
});
