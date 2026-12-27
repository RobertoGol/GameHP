import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CameraThirdPerson } from '../src/graphics/CameraThirdPerson.js';

test('camera: третье лицо — глаз позади и выше цели', () => {
  const cam = new CameraThirdPerson(6.8, 1.6);
  const view = cam.updateAndGetMatrix({ x: 0, y: 0, z: 0 }, 0, 0.35, 'third');
  assert.ok(view, 'view-матрица существует');
  assert.equal(cam.isFirstPerson, false);
  // yaw=0: позади по +Z на cos(pitch)*dist, выше на heightOffset + sin(pitch)*dist
  assert.ok(Math.abs(cam.eye.z - Math.cos(0.35) * 6.8) < 1e-6, `eye.z=${cam.eye.z}`);
  assert.ok(Math.abs(cam.eye.y - (1.6 + Math.sin(0.35) * 6.8)) < 1e-6, `eye.y=${cam.eye.y}`);
  assert.ok(Math.abs(cam.eye.x) < 1e-6);
});

test('camera: первое лицо — глаз в голове, взгляд по yaw', () => {
  const cam = new CameraThirdPerson(6.8, 1.6);
  cam.updateAndGetMatrix({ x: 5, y: 0.5, z: -3 }, 0, 0.35, 'first');
  assert.equal(cam.isFirstPerson, true);
  assert.deepEqual(cam.eye, { x: 5, y: 0.5 + 1.62, z: -3 });
  assert.ok(cam.lastView, 'FP view-матрица существует для V.A.T.S.');

  // ПокаFP-кадры: цель уезжает далеко; сглаживание обязано следовать за ней,
  // иначе возврат в третье лицо даст большой прыжок камеры.
  for (let i = 0; i < 5; i++) {
    cam.updateAndGetMatrix({ x: 20, y: 0, z: 10 }, 0, 0.35, 'first');
  }
  cam.updateAndGetMatrix({ x: 20, y: 0, z: 10 }, 0, 0.35, 'third');
  assert.ok(cam.eye.x > 15, `eye.x=${cam.eye.x} — сглаживание синхронизировано в FP`);
});
