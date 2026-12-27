class_name GameState
extends RefCounted
## Клиентское состояние игрока: зеркало веб-версии (WorldState +
## ServerReconciliation). Авторитетные значения приходят снапшотами сервера
## (apply_snapshot); офлайн работает локальный тик выживания с серверными
## ставками — еда 0.02/с, вода 0.03/с, голод/жажда не опускают HP ниже 20.

const STARTER_SCRAP := {
	"copper": 6, "steel": 8, "circuits": 4, "nuclear": 2,
	"rubber": 6, "glass": 4, "leather": 5,
}
const STARTER_ITEMS := [
	"vault_suit_76", "pipboy_mk1", "plasma_rifle", "stimpak",
	"purified_water", "canned_food", "foundation", "wall_panel",
]

var player_name := "Выживший-76"
var hp := 100.0
var ap := 100.0
var food := 100.0
var water := 100.0
var scrap: Dictionary = {}
var inventory: Array = []
var weapon_id := ""
var armor_ids: Array = []
var mods: Array = []
var special: Dictionary = {"S": 4, "P": 4, "E": 4, "C": 4, "I": 4, "A": 4, "L": 4}


func _init() -> void:
	reset_starter()


func reset_starter() -> void:
	hp = 100.0
	ap = 100.0
	food = 100.0
	water = 100.0
	scrap = STARTER_SCRAP.duplicate()
	inventory = STARTER_ITEMS.duplicate()
	weapon_id = "plasma_rifle"
	armor_ids = []
	mods = []


func count_of(id: String) -> int:
	var n := 0
	for it in inventory:
		if String(it) == id:
			n += 1
	return n


func total_weight() -> float:
	var w := 0.0
	for it in inventory:
		var item: Dictionary = ItemCatalog.get_item(String(it))
		if not item.is_empty():
			w += float(item.get("weight", 0.0))
	return w


func total_armor() -> int:
	return ItemCatalog.armor_rating_for(armor_ids)


func weapon_damage() -> int:
	return ItemCatalog.weapon_damage_for(weapon_id, mods)


## Применение авторитетного снапшота игрока (поля — как в веб-протоколе:
## hp/ap/food/water сверху, inventory{items,scrap}, equipment{weaponId,...}).
func apply_snapshot(p: Dictionary) -> void:
	hp = float(p.get("hp", hp))
	ap = float(p.get("ap", ap))
	food = float(p.get("food", food))
	water = float(p.get("water", water))
	if p.has("inventory"):
		var inv: Dictionary = p["inventory"]
		inventory = (inv.get("items", []) as Array).duplicate()
		scrap = (inv.get("scrap", {}) as Dictionary).duplicate()
	if p.has("equipment"):
		var eq: Dictionary = p["equipment"]
		weapon_id = String(eq.get("weaponId", weapon_id))
		armor_ids = (eq.get("armorIds", []) as Array).duplicate()
		mods = (eq.get("mods", []) as Array).duplicate()


## Офлайн-тик выживания: те же ставки и пол HP 20, что на сервере.
## Регенерация HP — только при еде и воде выше нуля (как на сервере).
func tick_survival(delta: float) -> void:
	if hp <= 0.0:
		return
	food = maxf(0.0, food - 0.02 * delta)
	water = maxf(0.0, water - 0.03 * delta)
	if food > 0.0 and water > 0.0:
		hp = minf(100.0, hp + 2.0 * delta)
		return
	var drain := 0.0
	if water <= 0.0:
		drain += 0.5 * delta
	if food <= 0.0:
		drain += 0.25 * delta
	hp = maxf(20.0, hp - drain)
