export const Constants = Object.freeze({
  MAX_SPEED: 7.5,
  WORLD_BOUNDS: 58.0,
  INTERACT_RADIUS: 3.2,

  FIRE_COOLDOWN_MS: 350,
  PLASMA_DAMAGE: 25,
  SHIELD_MIN_COST: 25,
  SHIELD_DRAIN_PER_SEC: 18,

  // V.A.T.S. — помощник, а не замена прицеливания: база 68%, спад 2.2%/м, потолок 90%,
  // выстрел стоит 15 AP. Свободная стрельба от камеры на дистанции честнее и точнее.
  VATS_BASE_ACCURACY: 68,
  VATS_DIST_PENALTY: 2.2,
  VATS_MIN_CHANCE: 5,
  VATS_MAX_CHANCE: 90,
  VATS_AP_COST: 15,

  POW_DIFFICULTY: '00'
});
