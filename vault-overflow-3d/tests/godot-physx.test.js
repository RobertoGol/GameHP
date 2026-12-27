import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const exists = (rel) => existsSync(new URL(rel, import.meta.url));

test('проект выбирает PhysX-бэкенд физики одной строкой (классический модульный путь)', () => {
  assert.ok(read('../../godot/project.godot').includes('3d/physics_engine="PhysX"'));
});

test('сборочные скрипты движка с PhysX на месте (Linux + Windows)', () => {
  assert.ok(exists('../../godot/tools/build_physx_engine.sh'));
  assert.ok(exists('../../godot/tools/build_physx_engine.ps1'));
  const sh = read('../../godot/tools/build_physx_engine.sh');
  assert.ok(sh.includes('feature/physx5-module'));
  assert.ok(sh.includes('build_physx.py'));
  assert.ok(sh.includes('physx_sdk='));
  assert.ok(sh.includes('python-zstandard'));
  assert.ok(sh.includes('--depth 1'));
  assert.ok(sh.includes('PxQuat.h'));
  assert.ok(read('../../godot/PHYSX.md').includes('PhysX'));
});
