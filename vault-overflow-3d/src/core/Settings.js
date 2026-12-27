// Пользовательские настройки игры: чистые функции без DOM — нормализация,
// загрузка/сохранение в storage (localStorage в браузере, фейк в тестах).
export const SETTINGS_KEY = 'vault-overflow:settings:v1';

export const DEFAULT_SETTINGS = Object.freeze({
  sound: true,
  volume: 1, // 0..1
  sensitivity: 1, // 0.4..2 — множитель мыши
  invertY: false,
  quality: 'high' // 'high' — полный DPR до x2, 'low' — x1 (быстрее)
});

function clampNum(value, min, max, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

export function normalizeSettings(raw) {
  const d = DEFAULT_SETTINGS;
  if (!raw || typeof raw !== 'object') return { ...d };
  return {
    sound: typeof raw.sound === 'boolean' ? raw.sound : d.sound,
    volume: clampNum(raw.volume, 0, 1, d.volume),
    sensitivity: clampNum(raw.sensitivity, 0.4, 2, d.sensitivity),
    invertY: typeof raw.invertY === 'boolean' ? raw.invertY : d.invertY,
    quality: raw.quality === 'low' ? 'low' : 'high'
  };
}

export function loadSettings(storage) {
  try {
    const raw = storage?.getItem(SETTINGS_KEY);
    return normalizeSettings(raw ? JSON.parse(raw) : null);
  } catch {
    return normalizeSettings(null);
  }
}

export function saveSettings(storage, settings) {
  const normalized = normalizeSettings(settings);
  try {
    storage?.setItem(SETTINGS_KEY, JSON.stringify(normalized));
  } catch {
    // storage может быть недоступен (песочница/приватный режим) — настройки просто не сохранятся.
  }
  return normalized;
}

export function safeLocalStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
