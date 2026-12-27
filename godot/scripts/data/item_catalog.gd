class_name ItemCatalog
extends RefCounted
## СГЕНЕРИРОВАНО из vault-overflow-3d/shared/ItemCatalog.js — не править руками.
## Перегенерация: python3 godot/tools/gen_data.py

const ITEMS := {
	"vault_suit_76": {"id": "vault_suit_76", "name": "Vault Suit 76", "category": "armor", "slot": "chest", "armor": 2, "color": [0.12, 0.35, 0.75], "speedMult": 1, "weight": 1, "value": 40, "rarity": "common", "description": "Комбинезон Убежища 76."},
	"pipboy_mk1": {"id": "pipboy_mk1", "name": "Pip-Boy Mk.I", "category": "apparel", "slot": "accessory", "armor": 0, "color": [0.22, 0.5, 0.25], "weight": 1, "value": 200, "rarity": "uncommon", "description": "Наручный терминал. Без него никуда."},
	"plasma_rifle": {"id": "plasma_rifle", "name": "Plasma Rifle", "category": "weapon", "kind": "rifle", "damage": 25, "cooldownMs": 350, "range": 75, "energy": true, "scope": false, "adsFov": null, "color": [0.35, 0.8, 1], "weight": 3.2, "value": 180, "rarity": "common", "description": "Энергетический карабин Убежища."},
	"laser_pistol": {"id": "laser_pistol", "name": "Laser Pistol", "category": "weapon", "kind": "pistol", "damage": 18, "cooldownMs": 260, "range": 60, "energy": true, "scope": false, "adsFov": null, "color": [0.85, 0.35, 0.25], "weight": 1.6, "value": 150, "rarity": "common", "description": "Лёгкий и быстрый, бьёт точно."},
	"handmade_rifle": {"id": "handmade_rifle", "name": "Handmade Rifle", "category": "weapon", "kind": "rifle", "damage": 34, "cooldownMs": 700, "range": 90, "energy": false, "scope": false, "adsFov": null, "color": [0.42, 0.3, 0.18], "weight": 3.8, "value": 140, "rarity": "common", "description": "Самодельная винтовка из хлама."},
	"hunting_rifle": {"id": "hunting_rifle", "name": "Hunting Rifle", "category": "weapon", "kind": "rifle", "damage": 54, "cooldownMs": 1200, "range": 110, "energy": false, "scope": true, "adsFov": 0.3141592653589793, "color": [0.3, 0.24, 0.18], "weight": 4.2, "value": 220, "rarity": "uncommon", "description": "Снайперская винтовка с оптикой: ПКМ — дальний прицел. Один выстрел — один труп."},
	"combat_shotgun": {"id": "combat_shotgun", "name": "Combat Shotgun", "category": "weapon", "kind": "shotgun", "damage": 46, "cooldownMs": 900, "range": 45, "energy": false, "scope": false, "adsFov": null, "color": [0.35, 0.26, 0.18], "weight": 4.5, "value": 200, "rarity": "uncommon", "description": "Огромный урон вблизи, слабеет с дистанцией."},
	"plasma_repeater": {"id": "plasma_repeater", "name": "Plasma Repeater", "category": "weapon", "kind": "rifle", "damage": 38, "cooldownMs": 300, "range": 80, "energy": true, "scope": false, "adsFov": null, "color": [0.45, 0.9, 0.95], "weight": 3.4, "value": 340, "rarity": "rare", "description": "Скорострельный плазменный автомат."},
	"rocket_launcher": {"id": "rocket_launcher", "name": "Rocket Launcher", "category": "weapon", "kind": "launcher", "damage": 120, "cooldownMs": 2000, "range": 65, "energy": false, "scope": false, "adsFov": null, "color": [0.4, 0.42, 0.3], "weight": 9, "value": 520, "rarity": "epic", "description": "Одно попадание решает спор."},
	"machete": {"id": "machete", "name": "Machete", "category": "weapon", "kind": "melee", "damage": 30, "cooldownMs": 500, "range": 4, "energy": false, "scope": false, "adsFov": null, "color": [0.6, 0.62, 0.64], "weight": 1.2, "value": 60, "rarity": "common", "description": "Холодное оружие для ближнего боя."},
	"leather_jacket": {"id": "leather_jacket", "name": "Leather Jacket", "category": "armor", "slot": "chest", "armor": 8, "color": [0.36, 0.24, 0.14], "speedMult": 1, "weight": 4, "value": 80, "rarity": "common", "description": "Куртка из выделанной кожи."},
	"metal_chest": {"id": "metal_chest", "name": "Metal Chestplate", "category": "armor", "slot": "chest", "armor": 14, "color": [0.5, 0.52, 0.54], "speedMult": 1, "weight": 4, "value": 80, "rarity": "common", "description": "Латный нагрудник из листового металла."},
	"combat_armor": {"id": "combat_armor", "name": "Combat Armor", "category": "armor", "slot": "chest", "armor": 20, "color": [0.3, 0.34, 0.24], "speedMult": 1, "weight": 4, "value": 80, "rarity": "uncommon", "description": "Военный комплект. Хорош со всех сторон."},
	"raider_armor": {"id": "raider_armor", "name": "Raider Armor", "category": "armor", "slot": "chest", "armor": 16, "color": [0.5, 0.26, 0.16], "speedMult": 1, "weight": 4, "value": 80, "rarity": "common", "description": "Доспех из того, что попалось под руку и бывшего владельца."},
	"vault_helmet": {"id": "vault_helmet", "name": "Vault Helmet", "category": "armor", "slot": "helmet", "armor": 3, "color": [0.16, 0.38, 0.72], "speedMult": 1, "weight": 1.5, "value": 50, "rarity": "common", "description": "Шлем Убежища с визором."},
	"metal_helmet": {"id": "metal_helmet", "name": "Metal Helmet", "category": "armor", "slot": "helmet", "armor": 6, "color": [0.52, 0.54, 0.56], "speedMult": 1, "weight": 2.5, "value": 90, "rarity": "common", "description": "Тяжёлый шлем из листовой стали."},
	"power_armor_mk7": {"id": "power_armor_mk7", "name": "Power Armor Mk.VII", "category": "armor", "slot": "power", "armor": 45, "color": [0.62, 0.66, 0.68], "speedMult": 0.88, "weight": 28, "value": 900, "rarity": "epic", "description": "Сервоприводной экзоскелет. Медленно, зато неуязвимо."},
	"plasma_overcharge": {"id": "plasma_overcharge", "name": "Plasma Overcharge", "category": "mod", "slot": "weapon_mod", "damageBonus": 15, "shieldDrainMult": 1, "color": [0.4, 0.75, 0.9], "weight": 1, "value": 120, "rarity": "uncommon", "description": "+15 к урону энергетического оружия."},
	"hex_emitter_mk2": {"id": "hex_emitter_mk2", "name": "Hex-Emitter Mk.II", "category": "mod", "slot": "weapon_mod", "damageBonus": 0, "shieldDrainMult": 0.6, "color": [0.3, 0.7, 0.95], "weight": 1, "value": 120, "rarity": "uncommon", "description": "Гекс-щит держит заряд на 40% дольше."},
	"asic_hash_coprocessor": {"id": "asic_hash_coprocessor", "name": "ASIC Hash Co-Processor", "category": "mod", "slot": "pipboy_mod", "damageBonus": 0, "shieldDrainMult": 1, "color": [0.9, 0.65, 0.2], "weight": 1, "value": 120, "rarity": "uncommon", "description": "Ускоритель PoW в Pip-Boy (косметика до сетевого майнинга)."},
	"stimpak": {"id": "stimpak", "name": "Stimpak", "category": "consumable", "heal": 42, "ap": 0, "food": 0, "water": 0, "color": [0.8, 0.3, 0.25], "weight": 0.5, "value": 25, "rarity": "common", "description": "Восстанавливает 42 HP."},
	"diluted_stimpak": {"id": "diluted_stimpak", "name": "Diluted Stimpak", "category": "consumable", "heal": 20, "ap": 0, "food": 0, "water": 0, "color": [0.8, 0.5, 0.35], "weight": 0.5, "value": 25, "rarity": "common", "description": "Слабый стимулятор: +20 HP."},
	"nuka_cola": {"id": "nuka_cola", "name": "Nuka-Cola", "category": "consumable", "heal": 0, "ap": 35, "food": 0, "water": 12, "color": [0.75, 0.25, 0.15], "weight": 0.5, "value": 40, "rarity": "common", "description": "Газировка с секретом: +35 AP."},
	"cooked_meat": {"id": "cooked_meat", "name": "Cooked Meat", "category": "consumable", "heal": 18, "ap": 0, "food": 25, "water": 0, "color": [0.55, 0.32, 0.2], "weight": 0.5, "value": 25, "rarity": "common", "description": "Горячая еда: +18 HP."},
	"radaway": {"id": "radaway", "name": "Radaway", "category": "consumable", "heal": 0, "ap": 10, "food": 0, "water": 0, "color": [0.85, 0.8, 0.4], "weight": 0.5, "value": 25, "rarity": "common", "description": "Выводит радиацию и проясняет голову: +10 AP."},
	"fusion_core": {"id": "fusion_core", "name": "Fusion Core", "category": "consumable", "heal": 0, "ap": 50, "food": 0, "water": 0, "color": [0.35, 0.85, 1], "weight": 0.5, "value": 300, "rarity": "rare", "description": "Ядерная батарея: +50 AP мгновенно."},
	"foundation": {"id": "foundation", "name": "Foundation", "category": "camp", "camp": true, "cost": {"steel": 1, "copper": 1}, "color": [0.4, 0.42, 0.4], "weight": 5, "value": 50, "rarity": "common", "description": ""},
	"wall_panel": {"id": "wall_panel", "name": "Wall Panel", "category": "camp", "camp": true, "cost": {"steel": 2}, "color": [0.4, 0.42, 0.4], "weight": 5, "value": 50, "rarity": "common", "description": ""},
	"stash_box": {"id": "stash_box", "name": "Stash Box", "category": "camp", "camp": true, "cost": {"steel": 3, "rubber": 1}, "color": [0.4, 0.42, 0.4], "weight": 5, "value": 50, "rarity": "common", "description": ""},
	"generator_01": {"id": "generator_01", "name": "Generator", "category": "camp", "camp": true, "cost": {"steel": 4, "circuits": 2, "copper": 2}, "color": [0.4, 0.42, 0.4], "weight": 5, "value": 50, "rarity": "common", "description": ""},
	"turret_01": {"id": "turret_01", "name": "Turret", "category": "camp", "camp": true, "cost": {"steel": 5, "circuits": 3, "copper": 2}, "color": [0.4, 0.42, 0.4], "weight": 5, "value": 50, "rarity": "common", "description": ""},
	"robco_relay_terminal": {"id": "robco_relay_terminal", "name": "RobCo Relay Terminal", "category": "camp", "camp": true, "cost": {"steel": 6, "copper": 3, "circuits": 2}, "color": [0.4, 0.42, 0.4], "weight": 5, "value": 50, "rarity": "uncommon", "description": "Личный терминал Vault-Overflow для базы."},
	"combat_rifle": {"id": "combat_rifle", "name": "Combat Rifle", "category": "weapon", "kind": "rifle", "damage": 30, "cooldownMs": 550, "range": 85, "energy": false, "scope": false, "adsFov": null, "color": [0.38, 0.34, 0.3], "weight": 3.6, "value": 160, "rarity": "common", "description": "Надёжная боевая винтовка."},
	"assault_rifle": {"id": "assault_rifle", "name": "Assault Rifle", "category": "weapon", "kind": "rifle", "damage": 28, "cooldownMs": 420, "range": 80, "energy": false, "scope": false, "adsFov": null, "color": [0.42, 0.4, 0.36], "weight": 4.1, "value": 210, "rarity": "uncommon", "description": "Армейский автомат: баланс урона и темпа."},
	"submachine_gun": {"id": "submachine_gun", "name": "Submachine Gun", "category": "weapon", "kind": "pistol", "damage": 14, "cooldownMs": 180, "range": 55, "energy": false, "scope": false, "adsFov": null, "color": [0.3, 0.3, 0.32], "weight": 2.4, "value": 150, "rarity": "common", "description": "Шквал огня на короткой дистанции."},
	"gamma_gun": {"id": "gamma_gun", "name": "Gamma Gun", "category": "weapon", "kind": "pistol", "damage": 22, "cooldownMs": 300, "range": 50, "energy": true, "scope": false, "adsFov": null, "color": [0.5, 1, 0.3], "weight": 1.8, "value": 230, "rarity": "uncommon", "description": "Излучает радиацию и зелёные разряды."},
	"cryolator": {"id": "cryolator", "name": "Cryolator", "category": "weapon", "kind": "rifle", "damage": 26, "cooldownMs": 380, "range": 60, "energy": true, "scope": false, "adsFov": null, "color": [0.6, 0.9, 1], "weight": 3.5, "value": 320, "rarity": "rare", "description": "Струя жидкого азота: холодно и убедительно."},
	"flamer": {"id": "flamer", "name": "Flamer", "category": "weapon", "kind": "flamer", "damage": 40, "cooldownMs": 120, "range": 18, "energy": false, "scope": false, "adsFov": null, "color": [0.55, 0.3, 0.16], "weight": 6.5, "value": 280, "rarity": "uncommon", "description": "Огнемётные очереди вблизи. Дальше 18 м бесполезен."},
	"minigun": {"id": "minigun", "name": "Minigun", "category": "weapon", "kind": "heavy", "damage": 16, "cooldownMs": 120, "range": 70, "energy": false, "scope": false, "adsFov": null, "color": [0.4, 0.42, 0.4], "weight": 11, "value": 480, "rarity": "epic", "description": "Шестиствольный ужас: давит массой огня."},
	"gauss_rifle": {"id": "gauss_rifle", "name": "Gauss Rifle", "category": "weapon", "kind": "rifle", "damage": 70, "cooldownMs": 1500, "range": 110, "energy": true, "scope": true, "adsFov": 0.3490658503988659, "color": [0.4, 0.95, 0.8], "weight": 4.8, "value": 540, "rarity": "epic", "description": "Магнитный ускоритель с оптикой: долго заряжается, бьёт насквозь."},
	"crossbow": {"id": "crossbow", "name": "Crossbow", "category": "weapon", "kind": "rifle", "damage": 65, "cooldownMs": 1300, "range": 95, "energy": false, "scope": true, "adsFov": 0.3141592653589793, "color": [0.4, 0.3, 0.18], "weight": 2.8, "value": 190, "rarity": "common", "description": "Тихий болт с огромным уроном и оптикой."},
	"super_sledge": {"id": "super_sledge", "name": "Super Sledge", "category": "weapon", "kind": "melee", "damage": 55, "cooldownMs": 900, "range": 4, "energy": false, "scope": false, "adsFov": null, "color": [0.5, 0.32, 0.2], "weight": 5.5, "value": 240, "rarity": "uncommon", "description": "Кувалда, которой чинят пустоши и врагов."},
	"combat_knife": {"id": "combat_knife", "name": "Combat Knife", "category": "weapon", "kind": "melee", "damage": 20, "cooldownMs": 350, "range": 3, "energy": false, "scope": false, "adsFov": null, "color": [0.62, 0.64, 0.66], "weight": 0.6, "value": 70, "rarity": "common", "description": "Быстрый нож для ближнего боя."},
	"wood_chest": {"id": "wood_chest", "name": "Wood Armor", "category": "armor", "slot": "chest", "armor": 6, "color": [0.45, 0.36, 0.22], "speedMult": 1, "weight": 4, "value": 80, "rarity": "common", "description": "Нагрудник из крепкого дерева и кожи."},
	"robot_chest": {"id": "robot_chest", "name": "Robot Armor", "category": "armor", "slot": "chest", "armor": 17, "color": [0.55, 0.58, 0.6], "speedMult": 1, "weight": 4, "value": 80, "rarity": "uncommon", "description": "Панцирь робота, перекованный в броню."},
	"marine_chest": {"id": "marine_chest", "name": "Marine Armor", "category": "armor", "slot": "chest", "armor": 24, "color": [0.3, 0.42, 0.5], "speedMult": 1, "weight": 6, "value": 320, "rarity": "rare", "description": "Морская броня: толстые пластины и хорошая посадка."},
	"combat_legs": {"id": "combat_legs", "name": "Combat Legs", "category": "armor", "slot": "legs", "armor": 9, "color": [0.3, 0.34, 0.24], "speedMult": 1, "weight": 4, "value": 80, "rarity": "common", "description": "Поножи военного образца."},
	"metal_legs": {"id": "metal_legs", "name": "Metal Legs", "category": "armor", "slot": "legs", "armor": 7, "color": [0.5, 0.52, 0.54], "speedMult": 1, "weight": 4, "value": 80, "rarity": "common", "description": "Стальные поножи из листового металла."},
	"marine_helmet": {"id": "marine_helmet", "name": "Marine Helmet", "category": "armor", "slot": "helmet", "armor": 8, "color": [0.34, 0.46, 0.54], "speedMult": 1, "weight": 3, "value": 180, "rarity": "rare", "description": "Шлем морпеха с бронированным визором."},
	"gas_mask": {"id": "gas_mask", "name": "Gas Mask", "category": "armor", "slot": "helmet", "armor": 4, "color": [0.28, 0.3, 0.24], "speedMult": 1, "weight": 1.2, "value": 60, "rarity": "common", "description": "Противогаз: дышится легче, видится хуже."},
	"reflex_sight": {"id": "reflex_sight", "name": "Reflex Sight", "category": "mod", "slot": "weapon_mod", "damageBonus": 0, "shieldDrainMult": 1, "color": [0.9, 0.8, 0.3], "weight": 1, "value": 120, "rarity": "uncommon", "description": "Коллиматорный прицел: +10% к шансу V.A.T.S."},
	"long_barrel": {"id": "long_barrel", "name": "Long Barrel", "category": "mod", "slot": "weapon_mod", "damageBonus": 8, "shieldDrainMult": 1, "color": [0.6, 0.62, 0.64], "weight": 1, "value": 120, "rarity": "uncommon", "description": "+8 к урону обычного (не энергетического) оружия."},
	"drum_magazine": {"id": "drum_magazine", "name": "Drum Magazine", "category": "mod", "slot": "weapon_mod", "damageBonus": 0, "shieldDrainMult": 1, "color": [0.55, 0.45, 0.3], "weight": 1, "value": 120, "rarity": "uncommon", "description": "Барабанный магазин: перезарядка на 15% быстрее."},
	"super_stimpak": {"id": "super_stimpak", "name": "Super Stimpak", "category": "consumable", "heal": 75, "ap": 0, "food": 0, "water": 0, "color": [0.85, 0.25, 0.3], "weight": 0.5, "value": 90, "rarity": "rare", "description": "Усиленная аптечка: +75 HP."},
	"blood_pack": {"id": "blood_pack", "name": "Blood Pack", "category": "consumable", "heal": 30, "ap": 0, "food": 0, "water": 0, "color": [0.7, 0.2, 0.2], "weight": 0.5, "value": 25, "rarity": "common", "description": "Пакет крови: +30 HP."},
	"quantum_cola": {"id": "quantum_cola", "name": "Nuka-Cola Quantum", "category": "consumable", "heal": 10, "ap": 60, "food": 0, "water": 0, "color": [0.3, 0.6, 1], "weight": 0.5, "value": 150, "rarity": "epic", "description": "Светящаяся классика: +10 HP и +60 AP."},
	"mentats": {"id": "mentats", "name": "Mentats", "category": "consumable", "heal": 0, "ap": 25, "food": 0, "water": 0, "color": [0.85, 0.75, 0.4], "weight": 0.5, "value": 25, "rarity": "common", "description": "Мятные таблетки: +25 AP и ясность мысли."},
	"buffout": {"id": "buffout", "name": "Buffout", "category": "consumable", "heal": 10, "ap": 20, "food": 0, "water": 0, "color": [0.7, 0.5, 0.3], "weight": 0.5, "value": 25, "rarity": "common", "description": "Стимулятор: +10 HP и +20 AP."},
	"purified_water": {"id": "purified_water", "name": "Purified Water", "category": "consumable", "heal": 0, "ap": 0, "food": 0, "water": 35, "color": [0.35, 0.65, 0.9], "weight": 0.6, "value": 30, "rarity": "common", "description": "Очищенная вода: +35 к жажде."},
	"canned_food": {"id": "canned_food", "name": "Canned Food", "category": "consumable", "heal": 8, "ap": 0, "food": 40, "water": 0, "color": [0.75, 0.6, 0.3], "weight": 0.8, "value": 35, "rarity": "common", "description": "Консервы из пустошей: +40 к сытости и +8 HP."},
	"water_purifier": {"id": "water_purifier", "name": "Water Purifier", "category": "camp", "camp": true, "cost": {"steel": 4, "glass": 3, "rubber": 2}, "color": [0.45, 0.55, 0.6], "weight": 5, "value": 50, "rarity": "common", "description": "Бак очистки воды для базы."},
	"bedroll": {"id": "bedroll", "name": "Bedroll", "category": "camp", "camp": true, "cost": {"rubber": 2, "leather": 3}, "color": [0.5, 0.38, 0.24], "weight": 5, "value": 50, "rarity": "common", "description": "Спальный мешок: сон под открытым небом."},
	"watch_tower": {"id": "watch_tower", "name": "Watch Tower", "category": "camp", "camp": true, "cost": {"steel": 8, "circuits": 2}, "color": [0.42, 0.44, 0.42], "weight": 5, "value": 50, "rarity": "common", "description": "Сторожевая вышка с крышей."},
	"lamp_post": {"id": "lamp_post", "name": "Lamp Post", "category": "camp", "camp": true, "cost": {"steel": 2, "glass": 1, "copper": 1}, "color": [0.3, 0.32, 0.3], "weight": 5, "value": 50, "rarity": "common", "description": "Светящийся фонарный столб."},
}


static func get_item(id: String) -> Dictionary:
	return ITEMS.get(id, {})


static func ads_fov_for(weapon_id: String) -> float:
	var item: Dictionary = ITEMS.get(weapon_id, {})
	if item.is_empty() or String(item.get("category", "")) != "weapon":
		return PI / 3.0
	if item.get("adsFov"):
		return float(item["adsFov"])
	match String(item.get("kind", "")):
		"rifle":
			return PI / 5.0
		"pistol":
			return PI / 4.2
		"shotgun":
			return PI / 4.0
		"heavy":
			return PI / 4.5
		"launcher":
			return PI / 4.5
		"flamer":
			return PI / 4.0
	return PI / 3.0


static func armor_rating_for(armor_ids: Array = []) -> int:
	var total := 0
	for id in armor_ids:
		var item: Dictionary = ITEMS.get(String(id), {})
		if String(item.get("category", "")) == "armor":
			total += int(item.get("armor", 0))
	return total


static func weapon_damage_for(weapon_id: String, mods: Array = []) -> int:
	var item: Dictionary = ITEMS.get(weapon_id, {})
	if item.is_empty():
		return 0
	var damage := int(item.get("damage", 0))
	var energy := bool(item.get("energy", false))
	if energy and mods.has("plasma_overcharge"):
		damage += 15
	if not energy and mods.has("long_barrel"):
		damage += 8
	return damage
