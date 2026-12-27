// Твёрдые AABB зданий для коллизий игрока (сервер + клиентское предсказание)
// и камеры третьего лица. Площадка лагеря и основание водонапорной башни
// намеренно не твёрдые: там точки событий, игрок должен свободно ходить.
import { BUILDING_FOOTPRINTS } from './BuildingGenerator.js';
import { EXTRA_FOOTPRINTS } from './LandmarkGenerator.js';

const SOLID_EXTRA = new Set(['cabin', 'barn']);

export const WORLD_COLLIDERS = [
  ...BUILDING_FOOTPRINTS,
  ...EXTRA_FOOTPRINTS.filter((f) => SOLID_EXTRA.has(f.id))
].map((f) => ({
  id: f.id,
  x1: Math.min(f.x1, f.x2),
  x2: Math.max(f.x1, f.x2),
  z1: Math.min(f.z1, f.z2),
  z2: Math.max(f.z1, f.z2)
}));
