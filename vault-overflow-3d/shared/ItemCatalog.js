// Каталог предметов — единый реестр для клиента и сервера.
// ВНИМАНИЕ (для замены): здесь живут имена, статы, цвета и «виды» моделей (kind).
// Когда появятся собственные ассеты, заменяются именно поля этого файла
// и фабрики в FalloutPropFactory — игровая логика от представлений не зависит.
const weapon = (id, name, kind, damage, cooldownMs, range, extra = {}) => ({
  id, name, category: 'weapon', kind, damage, cooldownMs, range,
  energy: Boolean(extra.energy),
  scope: Boolean(extra.scope),
  adsFov: extra.adsFov || null,
  color: extra.color || [0.32, 0.33, 0.35],
  weight: extra.weight ?? 3, value: extra.value ?? 100,
  rarity: extra.rarity || 'common',
  description: extra.description || ''
});
const armor = (id, name, slot, rating, color, extra = {}) => ({
  id, name, category: 'armor', slot, armor: rating, color,
  speedMult: extra.speedMult ?? 1,
  weight: extra.weight ?? 4, value: extra.value ?? 80,
  rarity: extra.rarity || 'common',
  description: extra.description || ''
});
const consumable = (id, name, extra = {}) => ({
  id, name, category: 'consumable',
  heal: extra.heal || 0, ap: extra.ap || 0,
  food: extra.food || 0, water: extra.water || 0,
  color: extra.color || [0.8, 0.3, 0.25],
  weight: extra.weight ?? 0.5, value: extra.value ?? 25,
  rarity: extra.rarity || 'common',
  description: extra.description || ''
});
const mod = (id, name, slot, extra = {}) => ({
  id, name, category: 'mod', slot,
  damageBonus: extra.damageBonus || 0,
  shieldDrainMult: extra.shieldDrainMult ?? 1,
  color: extra.color || [0.4, 0.75, 0.9],
  weight: extra.weight ?? 1, value: extra.value ?? 120,
  rarity: extra.rarity || 'uncommon',
  description: extra.description || ''
});
const camp = (id, name, cost, extra = {}) => ({
  id, name, category: 'camp', camp: true, cost,
  color: extra.color || [0.4, 0.42, 0.4],
  weight: extra.weight ?? 5, value: extra.value ?? 50,
  rarity: extra.rarity || 'common',
  description: extra.description || ''
});

export const ItemCatalog = Object.freeze({
  // --- Стартовое снаряжение ---
  vault_suit_76: armor('vault_suit_76', 'Vault Suit 76', 'chest', 2, [0.12, 0.35, 0.75], { weight: 1, value: 40, description: 'Комбинезон Убежища 76.' }),
  pipboy_mk1: { id: 'pipboy_mk1', name: 'Pip-Boy Mk.I', category: 'apparel', slot: 'accessory', armor: 0, color: [0.22, 0.5, 0.25], weight: 1, value: 200, rarity: 'uncommon', description: 'Наручный терминал. Без него никуда.' },

  // --- Оружие ---
  plasma_rifle: weapon('plasma_rifle', 'Plasma Rifle', 'rifle', 25, 350, 75, { energy: true, color: [0.35, 0.8, 1], weight: 3.2, value: 180, description: 'Энергетический карабин Убежища.' }),
  laser_pistol: weapon('laser_pistol', 'Laser Pistol', 'pistol', 18, 260, 60, { energy: true, color: [0.85, 0.35, 0.25], weight: 1.6, value: 150, description: 'Лёгкий и быстрый, бьёт точно.' }),
  handmade_rifle: weapon('handmade_rifle', 'Handmade Rifle', 'rifle', 34, 700, 90, { color: [0.42, 0.3, 0.18], weight: 3.8, value: 140, description: 'Самодельная винтовка из хлама.' }),
  hunting_rifle: weapon('hunting_rifle', 'Hunting Rifle', 'rifle', 54, 1200, 110, { color: [0.3, 0.24, 0.18], weight: 4.2, value: 220, rarity: 'uncommon', scope: true, adsFov: Math.PI / 10, description: 'Снайперская винтовка с оптикой: ПКМ — дальний прицел. Один выстрел — один труп.' }),
  combat_shotgun: weapon('combat_shotgun', 'Combat Shotgun', 'shotgun', 46, 900, 45, { color: [0.35, 0.26, 0.18], weight: 4.5, value: 200, rarity: 'uncommon', description: 'Огромный урон вблизи, слабеет с дистанцией.' }),
  plasma_repeater: weapon('plasma_repeater', 'Plasma Repeater', 'rifle', 38, 300, 80, { energy: true, color: [0.45, 0.9, 0.95], weight: 3.4, value: 340, rarity: 'rare', description: 'Скорострельный плазменный автомат.' }),
  rocket_launcher: weapon('rocket_launcher', 'Rocket Launcher', 'launcher', 120, 2000, 65, { color: [0.4, 0.42, 0.3], weight: 9, value: 520, rarity: 'epic', description: 'Одно попадание решает спор.' }),
  machete: weapon('machete', 'Machete', 'melee', 30, 500, 4, { color: [0.6, 0.62, 0.64], weight: 1.2, value: 60, description: 'Холодное оружие для ближнего боя.' }),

  // --- Броня ---
  leather_jacket: armor('leather_jacket', 'Leather Jacket', 'chest', 8, [0.36, 0.24, 0.14], { description: 'Куртка из выделанной кожи.' }),
  metal_chest: armor('metal_chest', 'Metal Chestplate', 'chest', 14, [0.5, 0.52, 0.54], { description: 'Латный нагрудник из листового металла.' }),
  combat_armor: armor('combat_armor', 'Combat Armor', 'chest', 20, [0.3, 0.34, 0.24], { rarity: 'uncommon', description: 'Военный комплект. Хорош со всех сторон.' }),
  raider_armor: armor('raider_armor', 'Raider Armor', 'chest', 16, [0.5, 0.26, 0.16], { description: 'Доспех из того, что попалось под руку и бывшего владельца.' }),
  vault_helmet: armor('vault_helmet', 'Vault Helmet', 'helmet', 3, [0.16, 0.38, 0.72], { weight: 1.5, value: 50, description: 'Шлем Убежища с визором.' }),
  metal_helmet: armor('metal_helmet', 'Metal Helmet', 'helmet', 6, [0.52, 0.54, 0.56], { weight: 2.5, value: 90, description: 'Тяжёлый шлем из листовой стали.' }),
  power_armor_mk7: armor('power_armor_mk7', 'Power Armor Mk.VII', 'power', 45, [0.62, 0.66, 0.68], { speedMult: 0.88, weight: 28, value: 900, rarity: 'epic', description: 'Сервоприводной экзоскелет. Медленно, зато неуязвимо.' }),

  // --- Моды ---
  plasma_overcharge: mod('plasma_overcharge', 'Plasma Overcharge', 'weapon_mod', { damageBonus: 15, description: '+15 к урону энергетического оружия.' }),
  hex_emitter_mk2: mod('hex_emitter_mk2', 'Hex-Emitter Mk.II', 'weapon_mod', { shieldDrainMult: 0.6, color: [0.3, 0.7, 0.95], description: 'Гекс-щит держит заряд на 40% дольше.' }),
  asic_hash_coprocessor: mod('asic_hash_coprocessor', 'ASIC Hash Co-Processor', 'pipboy_mod', { color: [0.9, 0.65, 0.2], description: 'Ускоритель PoW в Pip-Boy (косметика до сетевого майнинга).' }),

  // --- Расходники ---
  stimpak: consumable('stimpak', 'Stimpak', { heal: 42, description: 'Восстанавливает 42 HP.' }),
  diluted_stimpak: consumable('diluted_stimpak', 'Diluted Stimpak', { heal: 20, color: [0.8, 0.5, 0.35], description: 'Слабый стимулятор: +20 HP.' }),
  nuka_cola: consumable('nuka_cola', 'Nuka-Cola', { ap: 35, water: 12, color: [0.75, 0.25, 0.15], value: 40, description: 'Газировка с секретом: +35 AP.' }),
  cooked_meat: consumable('cooked_meat', 'Cooked Meat', { heal: 18, food: 25, color: [0.55, 0.32, 0.2], description: 'Горячая еда: +18 HP.' }),
  radaway: consumable('radaway', 'Radaway', { ap: 10, color: [0.85, 0.8, 0.4], description: 'Выводит радиацию и проясняет голову: +10 AP.' }),
  fusion_core: consumable('fusion_core', 'Fusion Core', { ap: 50, color: [0.35, 0.85, 1], value: 300, rarity: 'rare', description: 'Ядерная батарея: +50 AP мгновенно.' }),

  // --- Объекты C.A.M.P. (ставятся из редактора строительства) ---
  foundation: camp('foundation', 'Foundation', { steel: 1, copper: 1 }),
  wall_panel: camp('wall_panel', 'Wall Panel', { steel: 2 }),
  stash_box: camp('stash_box', 'Stash Box', { steel: 3, rubber: 1 }),
  generator_01: camp('generator_01', 'Generator', { steel: 4, circuits: 2, copper: 2 }),
  turret_01: camp('turret_01', 'Turret', { steel: 5, circuits: 3, copper: 2 }),
  robco_relay_terminal: camp('robco_relay_terminal', 'RobCo Relay Terminal', { steel: 6, copper: 3, circuits: 2 }, { rarity: 'uncommon', description: 'Личный терминал Vault-Overflow для базы.' }),

  // --- Оружие (расширение) ---
  combat_rifle: weapon('combat_rifle', 'Combat Rifle', 'rifle', 30, 550, 85, { color: [0.38, 0.34, 0.3], weight: 3.6, value: 160, description: 'Надёжная боевая винтовка.' }),
  assault_rifle: weapon('assault_rifle', 'Assault Rifle', 'rifle', 28, 420, 80, { color: [0.42, 0.4, 0.36], weight: 4.1, value: 210, rarity: 'uncommon', description: 'Армейский автомат: баланс урона и темпа.' }),
  submachine_gun: weapon('submachine_gun', 'Submachine Gun', 'pistol', 14, 180, 55, { color: [0.3, 0.3, 0.32], weight: 2.4, value: 150, description: 'Шквал огня на короткой дистанции.' }),
  gamma_gun: weapon('gamma_gun', 'Gamma Gun', 'pistol', 22, 300, 50, { energy: true, color: [0.5, 1, 0.3], weight: 1.8, value: 230, rarity: 'uncommon', description: 'Излучает радиацию и зелёные разряды.' }),
  cryolator: weapon('cryolator', 'Cryolator', 'rifle', 26, 380, 60, { energy: true, color: [0.6, 0.9, 1], weight: 3.5, value: 320, rarity: 'rare', description: 'Струя жидкого азота: холодно и убедительно.' }),
  flamer: weapon('flamer', 'Flamer', 'flamer', 40, 120, 18, { color: [0.55, 0.3, 0.16], weight: 6.5, value: 280, rarity: 'uncommon', description: 'Огнемётные очереди вблизи. Дальше 18 м бесполезен.' }),
  minigun: weapon('minigun', 'Minigun', 'heavy', 16, 120, 70, { color: [0.4, 0.42, 0.4], weight: 11, value: 480, rarity: 'epic', description: 'Шестиствольный ужас: давит массой огня.' }),
  gauss_rifle: weapon('gauss_rifle', 'Gauss Rifle', 'rifle', 70, 1500, 110, { energy: true, color: [0.4, 0.95, 0.8], weight: 4.8, value: 540, rarity: 'epic', scope: true, adsFov: Math.PI / 9, description: 'Магнитный ускоритель с оптикой: долго заряжается, бьёт насквозь.' }),
  crossbow: weapon('crossbow', 'Crossbow', 'rifle', 65, 1300, 95, { color: [0.4, 0.3, 0.18], weight: 2.8, value: 190, scope: true, adsFov: Math.PI / 10, description: 'Тихий болт с огромным уроном и оптикой.' }),
  super_sledge: weapon('super_sledge', 'Super Sledge', 'melee', 55, 900, 4, { color: [0.5, 0.32, 0.2], weight: 5.5, value: 240, rarity: 'uncommon', description: 'Кувалда, которой чинят пустоши и врагов.' }),
  combat_knife: weapon('combat_knife', 'Combat Knife', 'melee', 20, 350, 3, { color: [0.62, 0.64, 0.66], weight: 0.6, value: 70, description: 'Быстрый нож для ближнего боя.' }),

  // --- Броня (расширение) ---
  wood_chest: armor('wood_chest', 'Wood Armor', 'chest', 6, [0.45, 0.36, 0.22], { description: 'Нагрудник из крепкого дерева и кожи.' }),
  robot_chest: armor('robot_chest', 'Robot Armor', 'chest', 17, [0.55, 0.58, 0.6], { rarity: 'uncommon', description: 'Панцирь робота, перекованный в броню.' }),
  marine_chest: armor('marine_chest', 'Marine Armor', 'chest', 24, [0.3, 0.42, 0.5], { rarity: 'rare', weight: 6, value: 320, description: 'Морская броня: толстые пластины и хорошая посадка.' }),
  combat_legs: armor('combat_legs', 'Combat Legs', 'legs', 9, [0.3, 0.34, 0.24], { description: 'Поножи военного образца.' }),
  metal_legs: armor('metal_legs', 'Metal Legs', 'legs', 7, [0.5, 0.52, 0.54], { description: 'Стальные поножи из листового металла.' }),
  marine_helmet: armor('marine_helmet', 'Marine Helmet', 'helmet', 8, [0.34, 0.46, 0.54], { rarity: 'rare', weight: 3, value: 180, description: 'Шлем морпеха с бронированным визором.' }),
  gas_mask: armor('gas_mask', 'Gas Mask', 'helmet', 4, [0.28, 0.3, 0.24], { weight: 1.2, value: 60, description: 'Противогаз: дышится легче, видится хуже.' }),

  // --- Моды (расширение) ---
  reflex_sight: mod('reflex_sight', 'Reflex Sight', 'weapon_mod', { color: [0.9, 0.8, 0.3], description: 'Коллиматорный прицел: +10% к шансу V.A.T.S.' }),
  long_barrel: mod('long_barrel', 'Long Barrel', 'weapon_mod', { damageBonus: 8, color: [0.6, 0.62, 0.64], description: '+8 к урону обычного (не энергетического) оружия.' }),
  drum_magazine: mod('drum_magazine', 'Drum Magazine', 'weapon_mod', { color: [0.55, 0.45, 0.3], description: 'Барабанный магазин: перезарядка на 15% быстрее.' }),

  // --- Расходники (расширение) ---
  super_stimpak: consumable('super_stimpak', 'Super Stimpak', { heal: 75, color: [0.85, 0.25, 0.3], value: 90, rarity: 'rare', description: 'Усиленная аптечка: +75 HP.' }),
  blood_pack: consumable('blood_pack', 'Blood Pack', { heal: 30, color: [0.7, 0.2, 0.2], description: 'Пакет крови: +30 HP.' }),
  quantum_cola: consumable('quantum_cola', 'Nuka-Cola Quantum', { heal: 10, ap: 60, color: [0.3, 0.6, 1], value: 150, rarity: 'epic', description: 'Светящаяся классика: +10 HP и +60 AP.' }),
  mentats: consumable('mentats', 'Mentats', { ap: 25, color: [0.85, 0.75, 0.4], description: 'Мятные таблетки: +25 AP и ясность мысли.' }),
  buffout: consumable('buffout', 'Buffout', { heal: 10, ap: 20, color: [0.7, 0.5, 0.3], description: 'Стимулятор: +10 HP и +20 AP.' }),
  purified_water: consumable('purified_water', 'Purified Water', { water: 35, color: [0.35, 0.65, 0.9], weight: 0.6, value: 30, description: 'Очищенная вода: +35 к жажде.' }),
  canned_food: consumable('canned_food', 'Canned Food', { food: 40, heal: 8, color: [0.75, 0.6, 0.3], weight: 0.8, value: 35, description: 'Консервы из пустошей: +40 к сытости и +8 HP.' }),

  // --- Объекты C.A.M.P. (расширение) ---
  water_purifier: camp('water_purifier', 'Water Purifier', { steel: 4, glass: 3, rubber: 2 }, { color: [0.45, 0.55, 0.6], description: 'Бак очистки воды для базы.' }),
  bedroll: camp('bedroll', 'Bedroll', { rubber: 2, leather: 3 }, { color: [0.5, 0.38, 0.24], description: 'Спальный мешок: сон под открытым небом.' }),
  watch_tower: camp('watch_tower', 'Watch Tower', { steel: 8, circuits: 2 }, { color: [0.42, 0.44, 0.42], description: 'Сторожевая вышка с крышей.' }),
  lamp_post: camp('lamp_post', 'Lamp Post', { steel: 2, glass: 1, copper: 1 }, { color: [0.3, 0.32, 0.3], description: 'Светящийся фонарный столб.' })
});

export function getItem(id) {
  return ItemCatalog[id] || null;
}

// Поле зрения в прицеливании (ПКМ): у оптики снайперок — узкое, у холодного оружия — без зума.
export function adsFovFor(weaponId) {
  const item = ItemCatalog[weaponId];
  if (!item || item.category !== 'weapon') return Math.PI / 3;
  if (item.adsFov) return item.adsFov;
  switch (item.kind) {
    case 'rifle': return Math.PI / 5;
    case 'pistol': return Math.PI / 4.2;
    case 'shotgun': return Math.PI / 4;
    case 'heavy': return Math.PI / 4.5;
    case 'launcher': return Math.PI / 4.5;
    case 'flamer': return Math.PI / 4;
    default: return Math.PI / 3; // melee и прочее — без приближения
  }
}

export function armorRatingFor(armorIds = []) {
  let total = 0;
  for (const id of armorIds) {
    const item = ItemCatalog[id];
    if (item?.category === 'armor') total += item.armor || 0;
  }
  return total;
}

export function weaponDamageFor(weaponId, mods = []) {
  const item = ItemCatalog[weaponId];
  if (!item) return 0;
  let damage = item.damage || 0;
  if (item.energy && mods.includes('plasma_overcharge')) damage += 15;
  if (!item.energy && mods.includes('long_barrel')) damage += 8;
  return damage;
}
