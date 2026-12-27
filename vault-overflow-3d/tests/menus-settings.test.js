import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SETTINGS_KEY,
  DEFAULT_SETTINGS,
  normalizeSettings,
  loadSettings,
  saveSettings
} from '../src/core/Settings.js';

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); }
  };
}

test('settings: дефолты на пустом/мусорном вводе', () => {
  assert.deepEqual(normalizeSettings(null), { ...DEFAULT_SETTINGS });
  assert.deepEqual(normalizeSettings('мусор'), { ...DEFAULT_SETTINGS });
  assert.deepEqual(normalizeSettings(42), { ...DEFAULT_SETTINGS });
  assert.deepEqual(normalizeSettings({}), { ...DEFAULT_SETTINGS });
});

test('settings: значения клампятся в разумные диапазоны', () => {
  const s = normalizeSettings({ volume: 5, sensitivity: 99, quality: 'ultra', sound: 'да' });
  assert.equal(s.volume, 1);
  assert.equal(s.sensitivity, 2);
  assert.equal(s.quality, 'high');
  assert.equal(s.sound, true);

  const s2 = normalizeSettings({ volume: -3, sensitivity: 0.01, quality: 'low', invertY: true });
  assert.equal(s2.volume, 0);
  assert.equal(s2.sensitivity, 0.4);
  assert.equal(s2.quality, 'low');
  assert.equal(s2.invertY, true);
});

test('settings: round-trip через storage и битый JSON не ломает загрузку', () => {
  const storage = fakeStorage();
  saveSettings(storage, { sound: false, volume: 0.3, sensitivity: 1.5, invertY: true, quality: 'low' });
  assert.ok(storage.data[SETTINGS_KEY].includes('"sound":false'));
  assert.deepEqual(loadSettings(storage), {
    sound: false, volume: 0.3, sensitivity: 1.5, invertY: true, quality: 'low'
  });

  const broken = fakeStorage({ [SETTINGS_KEY]: '{не json' });
  assert.deepEqual(loadSettings(broken), { ...DEFAULT_SETTINGS });
  assert.deepEqual(loadSettings(null), { ...DEFAULT_SETTINGS });
});
