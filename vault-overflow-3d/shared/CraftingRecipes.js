// Реестр рецептов верстаков. id рецепта = id предмета в ItemCatalog.js:
// скрафтил — предмет попал в инвентарь, дальше его можно экипировать/использовать.
export const CraftingRecipes = Object.freeze({
  plasma_overcharge: {
    id: 'plasma_overcharge', name: 'Plasma Rifle Overcharge (мод)', category: 'weapons',
    cost: { copper: 4, nuclear: 2 }, description: '+15 к урону плазменного карабина'
  },
  hex_emitter_mk2: {
    id: 'hex_emitter_mk2', name: 'Hex-Emitter Mk.II (мод)', category: 'weapons',
    cost: { steel: 4, circuits: 2 }, description: 'Усиливает гексагональный энергощит'
  },
  asic_hash_coprocessor: {
    id: 'asic_hash_coprocessor', name: 'ASIC Hash Co-Processor (мод)', category: 'tinker',
    cost: { circuits: 4, copper: 2 }, description: 'Ускоряет фоновый PoW-майнинг постов в Pip-Boy'
  },
  handmade_rifle: {
    id: 'handmade_rifle', name: 'Handmade Rifle', category: 'weapons',
    cost: { steel: 4, rubber: 2, circuits: 1 }, description: 'Самодельная винтовка: урон 34'
  },
  hunting_rifle: {
    id: 'hunting_rifle', name: 'Hunting Rifle', category: 'weapons',
    cost: { steel: 6, glass: 2, rubber: 1 }, description: 'Снайперская винтовка: урон 54, дальность 110'
  },
  combat_shotgun: {
    id: 'combat_shotgun', name: 'Combat Shotgun', category: 'weapons',
    cost: { steel: 5, rubber: 3, leather: 1 }, description: 'Дробовик: урон 46 вблизи'
  },
  laser_pistol: {
    id: 'laser_pistol', name: 'Laser Pistol', category: 'weapons',
    cost: { copper: 3, circuits: 3, nuclear: 1 }, description: 'Быстрый лазерный пистолет: урон 18'
  },
  plasma_repeater: {
    id: 'plasma_repeater', name: 'Plasma Repeater', category: 'weapons',
    cost: { copper: 5, circuits: 4, nuclear: 3 }, description: 'Скорострельный плазменный автомат: урон 38'
  },
  rocket_launcher: {
    id: 'rocket_launcher', name: 'Rocket Launcher', category: 'weapons',
    cost: { steel: 8, copper: 4, nuclear: 3, rubber: 2 }, description: 'Ракетница: урон 120, долгая перезарядка'
  },
  machete: {
    id: 'machete', name: 'Machete', category: 'weapons',
    cost: { steel: 2, leather: 2, rubber: 1 }, description: 'Мачете: урон 30 в ближнем бою'
  },
  leather_jacket: {
    id: 'leather_jacket', name: 'Leather Jacket', category: 'armor',
    cost: { leather: 5, rubber: 1 }, description: 'Броня 8 (нагрудник)'
  },
  metal_chest: {
    id: 'metal_chest', name: 'Metal Chestplate', category: 'armor',
    cost: { steel: 6, circuits: 1 }, description: 'Броня 14 (нагрудник)'
  },
  combat_armor: {
    id: 'combat_armor', name: 'Combat Armor', category: 'armor',
    cost: { steel: 5, leather: 3, circuits: 2 }, description: 'Броня 20 (нагрудник)'
  },
  raider_armor: {
    id: 'raider_armor', name: 'Raider Armor', category: 'armor',
    cost: { steel: 4, leather: 2, rubber: 2 }, description: 'Броня 16 (нагрудник)'
  },
  metal_helmet: {
    id: 'metal_helmet', name: 'Metal Helmet', category: 'armor',
    cost: { steel: 3, leather: 1 }, description: 'Броня 6 (шлем)'
  },
  power_armor_mk7: {
    id: 'power_armor_mk7', name: 'Power Armor Mk.VII', category: 'armor',
    cost: { steel: 10, circuits: 6, nuclear: 4, rubber: 4 }, description: 'Броня 45, скорость −12% (экзоскелет)'
  },
  purified_water: {
    id: 'purified_water', name: 'Purified Water', category: 'gear',
    cost: { glass: 1, rubber: 1 }, description: 'Очищенная вода: +35 к жажде'
  },
  canned_food: {
    id: 'canned_food', name: 'Canned Food', category: 'gear',
    cost: { leather: 1, steel: 1, rubber: 1 }, description: 'Консервы: +40 к сытости'
  },
  stimpak: {
    id: 'stimpak', name: 'Stimpak', category: 'gear',
    cost: { leather: 2, glass: 1 }, description: 'Аптечка: +42 HP при использовании'
  },
  diluted_stimpak: {
    id: 'diluted_stimpak', name: 'Diluted Stimpak', category: 'gear',
    cost: { leather: 1, glass: 1 }, description: 'Слабая аптечка: +20 HP'
  },
  stash_box: {
    id: 'stash_box', name: 'Stash Box (чертёж C.A.M.P.)', category: 'camp',
    cost: { steel: 3, rubber: 1 }, description: 'Чертёж ящика схрона для базы'
  },
  generator_01: {
    id: 'generator_01', name: 'Generator (чертёж C.A.M.P.)', category: 'camp',
    cost: { steel: 4, circuits: 2, copper: 2 }, description: 'Чертёж генератора для базы'
  },
  turret_01: {
    id: 'turret_01', name: 'Turret (чертёж C.A.M.P.)', category: 'camp',
    cost: { steel: 5, circuits: 3, copper: 2 }, description: 'Чертёж турели для базы'
  },
  wall_panel: {
    id: 'wall_panel', name: 'Wall Panel (чертёж C.A.M.P.)', category: 'camp',
    cost: { steel: 2 }, description: 'Чертёж стеновой панели для базы'
  },
  foundation: {
    id: 'foundation', name: 'Foundation (чертёж C.A.M.P.)', category: 'camp',
    cost: { steel: 1, copper: 1 }, description: 'Чертёж фундамента для базы'
  },
  robco_relay_terminal: {
    id: 'robco_relay_terminal', name: 'RobCo Relay Terminal (чертёж C.A.M.P.)', category: 'camp',
    cost: { steel: 6, copper: 3, circuits: 2 }, description: 'Чертёж терминала Vault-Overflow для C.A.M.P.'
  },
  combat_rifle: {
    id: 'combat_rifle', name: 'Combat Rifle', category: 'weapons',
    cost: { steel: 5, rubber: 2, circuits: 2 }, description: 'Боевая винтовка: урон 30'
  },
  assault_rifle: {
    id: 'assault_rifle', name: 'Assault Rifle', category: 'weapons',
    cost: { steel: 7, circuits: 3, copper: 3, rubber: 2 }, description: 'Автомат: урон 28, темп 420 мс'
  },
  submachine_gun: {
    id: 'submachine_gun', name: 'Submachine Gun', category: 'weapons',
    cost: { steel: 4, copper: 3, circuits: 1 }, description: 'Пистолет-пулемёт: урон 14, очень быстрый'
  },
  gamma_gun: {
    id: 'gamma_gun', name: 'Gamma Gun', category: 'weapons',
    cost: { copper: 4, nuclear: 2, circuits: 3 }, description: 'Гамма-пушка: урон 22 по энергии'
  },
  cryolator: {
    id: 'cryolator', name: 'Cryolator', category: 'weapons',
    cost: { copper: 4, circuits: 4, nuclear: 2, glass: 2 }, description: 'Криолятор: урон 26 по энергии'
  },
  flamer: {
    id: 'flamer', name: 'Flamer', category: 'weapons',
    cost: { steel: 5, rubber: 4, copper: 2, nuclear: 1 }, description: 'Огнемёт: урон 40 вблизи (18 м)'
  },
  minigun: {
    id: 'minigun', name: 'Minigun', category: 'weapons',
    cost: { steel: 10, circuits: 5, copper: 4, rubber: 3 }, description: 'Миниган: урон 16, шквал 120 мс'
  },
  gauss_rifle: {
    id: 'gauss_rifle', name: 'Gauss Rifle', category: 'weapons',
    cost: { steel: 6, copper: 6, circuits: 5, nuclear: 3 }, description: 'Гаусс-винтовка: урон 70, дальность 110'
  },
  crossbow: {
    id: 'crossbow', name: 'Crossbow', category: 'weapons',
    cost: { steel: 3, rubber: 3, leather: 2 }, description: 'Арбалет: урон 65, тихий выстрел'
  },
  super_sledge: {
    id: 'super_sledge', name: 'Super Sledge', category: 'weapons',
    cost: { steel: 8, leather: 3, rubber: 2 }, description: 'Кувалда: урон 55 в ближнем бою'
  },
  combat_knife: {
    id: 'combat_knife', name: 'Combat Knife', category: 'weapons',
    cost: { steel: 2, leather: 1 }, description: 'Боевой нож: урон 20, быстрый'
  },
  wood_chest: {
    id: 'wood_chest', name: 'Wood Armor', category: 'armor',
    cost: { leather: 4, rubber: 1 }, description: 'Броня 6 (нагрудник)'
  },
  robot_chest: {
    id: 'robot_chest', name: 'Robot Armor', category: 'armor',
    cost: { steel: 7, circuits: 3 }, description: 'Броня 17 (нагрудник)'
  },
  marine_chest: {
    id: 'marine_chest', name: 'Marine Armor', category: 'armor',
    cost: { steel: 8, leather: 4, rubber: 4, circuits: 2 }, description: 'Броня 24 (нагрудник)'
  },
  combat_legs: {
    id: 'combat_legs', name: 'Combat Legs', category: 'armor',
    cost: { leather: 4, steel: 3 }, description: 'Броня 9 (поножи)'
  },
  metal_legs: {
    id: 'metal_legs', name: 'Metal Legs', category: 'armor',
    cost: { steel: 5, rubber: 1 }, description: 'Броня 7 (поножи)'
  },
  marine_helmet: {
    id: 'marine_helmet', name: 'Marine Helmet', category: 'armor',
    cost: { steel: 4, rubber: 3, glass: 1 }, description: 'Броня 8 (шлем)'
  },
  gas_mask: {
    id: 'gas_mask', name: 'Gas Mask', category: 'armor',
    cost: { rubber: 3, glass: 1, leather: 1 }, description: 'Броня 4 (шлем)'
  },
  reflex_sight: {
    id: 'reflex_sight', name: 'Reflex Sight (мод)', category: 'weapons',
    cost: { glass: 2, circuits: 2, copper: 1 }, description: 'Прицел: +10% к шансу V.A.T.S.'
  },
  long_barrel: {
    id: 'long_barrel', name: 'Long Barrel (мод)', category: 'weapons',
    cost: { steel: 4 }, description: '+8 к урону обычного оружия'
  },
  drum_magazine: {
    id: 'drum_magazine', name: 'Drum Magazine (мод)', category: 'weapons',
    cost: { steel: 3, rubber: 3 }, description: 'Кулдаун оружия −15%'
  },
  super_stimpak: {
    id: 'super_stimpak', name: 'Super Stimpak', category: 'gear',
    cost: { leather: 3, glass: 2, nuclear: 1 }, description: 'Аптечка: +75 HP'
  },
  blood_pack: {
    id: 'blood_pack', name: 'Blood Pack', category: 'gear',
    cost: { leather: 2, glass: 1 }, description: 'Пакет крови: +30 HP'
  },
  quantum_cola: {
    id: 'quantum_cola', name: 'Nuka-Cola Quantum', category: 'gear',
    cost: { nuclear: 2, glass: 2, circuits: 1 }, description: '+10 HP и +60 AP'
  },
  mentats: {
    id: 'mentats', name: 'Mentats', category: 'gear',
    cost: { circuits: 2, glass: 1 }, description: '+25 AP'
  },
  buffout: {
    id: 'buffout', name: 'Buffout', category: 'gear',
    cost: { leather: 2, rubber: 1 }, description: '+10 HP и +20 AP'
  },
  water_purifier: {
    id: 'water_purifier', name: 'Water Purifier (чертёж C.A.M.P.)', category: 'camp',
    cost: { steel: 4, glass: 3, rubber: 2 }, description: 'Чертёж очистителя воды'
  },
  bedroll: {
    id: 'bedroll', name: 'Bedroll (чертёж C.A.M.P.)', category: 'camp',
    cost: { rubber: 2, leather: 3 }, description: 'Чертёж спального мешка'
  },
  watch_tower: {
    id: 'watch_tower', name: 'Watch Tower (чертёж C.A.M.P.)', category: 'camp',
    cost: { steel: 8, circuits: 2 }, description: 'Чертёж сторожевой вышки'
  },
  lamp_post: {
    id: 'lamp_post', name: 'Lamp Post (чертёж C.A.M.P.)', category: 'camp',
    cost: { steel: 2, glass: 1, copper: 1 }, description: 'Чертёж фонарного столба'
  }
});
