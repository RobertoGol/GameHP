class_name GameHud
extends CanvasLayer
## HUD (HP/AP плашки, компас, прицел) и Pip-Boy на нативных Control-нодах.
## Вкладки СТАТУС/ПРЕДМЕТЫ/КАРТА/ЛЕНТА/БЛОКИ — порт веб-версии; серверные
## данные (фаза 2) подмешаются в update_stats()/_show_tab().

const GREEN := Color(0.275, 1.0, 0.51)
const GREEN_DIM := Color(0.17, 0.37, 0.23)
const DARK_BG := Color(0.012, 0.05, 0.025, 0.92)

const TAB_TITLES := ["СТАТУС", "ПРЕДМЕТЫ", "КАРТА", "ЛЕНТА", "БЛОКИ"]
const TAB_TEXTS := [
	"СОСТОЯНИЕ\n\nВыживший-76\nHP 100/100    AP 100/100\nЕДА 100    ВОДА 100\n\nS.P.E.C.I.A.L. — фаза 2 (порт сервера и блокчейна)",
	"ПРЕДМЕТЫ (стартовый набор)\n\n— Плазменная винтовка\n— Стимпак x2\n— Очищенная вода\n— Консервы\n— Компоненты: сталь, медь, микросхемы…\n\nИнвентарь с авторитетным сервером — фаза 2",
	"КАРТА\n\nБумажная карта пустоши — фаза 2.\nОриентиры: ЧАЙНАЯ «76» (11, 33), руины\nвосток/запад, кольцо гор, река на западе.",
	"ЛЕНТА\n\nQnA-лента поверх блокчейна — фаза 2.\nВопросы и ответы подписываются ключом\nигрока и попадают в реестр блоков.",
	"БЛОКИ\n\nMasterLedger, PoW, genesis 2026-01-01 — фаза 2.\nВеб-версия: журнал блоков с подписями\nтранзакций; здесь будет тот же протокол.",
]

var _hp_bar: ProgressBar
var _ap_bar: ProgressBar
var _hp_text: Label
var _ap_text: Label
var _compass: Label
var _pipboy: Control
var _content: Label
var _date_label: Label
var _clock_label: Label
var _tab_buttons: Array[Button] = []


func _style(bg: Color, border: Color, radius: int, bw: int = 1) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.border_color = border
	s.set_border_width_all(bw)
	s.set_corner_radius_all(radius)
	s.content_margin_left = 12.0
	s.content_margin_right = 12.0
	s.content_margin_top = 8.0
	s.content_margin_bottom = 8.0
	return s


func _bar(fill: Color, w: float) -> ProgressBar:
	var b := ProgressBar.new()
	b.min_value = 0.0
	b.max_value = 100.0
	b.value = 100.0
	b.show_percentage = false
	b.custom_minimum_size = Vector2(w, 14.0)
	b.add_theme_stylebox_override("background", _style(Color(0.02, 0.09, 0.04, 0.85), GREEN_DIM, 4))
	b.add_theme_stylebox_override("fill", _style(fill, fill, 4))
	return b


func _label(text: String, size: int, color: Color = GREEN) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	return l


func _ready() -> void:
	var root := Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root)

	# Нижняя левая плашка: имя, HP
	var left := PanelContainer.new()
	left.anchor_top = 1.0
	left.anchor_bottom = 1.0
	left.offset_left = 18.0
	left.offset_top = -118.0
	left.offset_right = 292.0
	left.offset_bottom = -18.0
	left.add_theme_stylebox_override("panel", _style(Color(0.01, 0.04, 0.02, 0.55), Color(0.1, 0.25, 0.14, 0.0), 10))
	var lv := VBoxContainer.new()
	lv.add_theme_constant_override("separation", 5)
	left.add_child(lv)
	lv.add_child(_label("ВЫЖИВШИЙ-76", 15))
	_hp_bar = _bar(Color(0.55, 0.95, 0.6), 240.0)
	lv.add_child(_hp_bar)
	_hp_text = _label("HP 100/100", 14)
	lv.add_child(_hp_text)
	root.add_child(left)

	# Нижняя правая плашка: AP
	var right := PanelContainer.new()
	right.anchor_left = 1.0
	right.anchor_right = 1.0
	right.anchor_top = 1.0
	right.anchor_bottom = 1.0
	right.offset_left = -292.0
	right.offset_top = -118.0
	right.offset_right = -18.0
	right.offset_bottom = -18.0
	right.add_theme_stylebox_override("panel", _style(Color(0.01, 0.04, 0.02, 0.55), Color(0.1, 0.25, 0.14, 0.0), 10))
	var rv := VBoxContainer.new()
	rv.alignment = BoxContainer.ALIGNMENT_END
	rv.add_theme_constant_override("separation", 5)
	right.add_child(rv)
	_ap_text = _label("AP 100/100", 14)
	_ap_text.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	rv.add_child(_ap_text)
	_ap_bar = _bar(Color(0.35, 0.75, 1.0), 240.0)
	rv.add_child(_ap_bar)
	root.add_child(right)

	# Компас сверху по центру
	_compass = _label("◈ С ◈", 18)
	_compass.anchor_left = 0.5
	_compass.anchor_right = 0.5
	_compass.offset_left = -120.0
	_compass.offset_right = 120.0
	_compass.offset_top = 10.0
	_compass.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	root.add_child(_compass)

	# Прицел по центру
	var cross := _label("+", 20, Color(0.7, 1.0, 0.8, 0.8))
	cross.set_anchors_preset(Control.PRESET_CENTER)
	cross.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	root.add_child(cross)

	_build_pipboy(root)


func _build_pipboy(root: Control) -> void:
	_pipboy = Control.new()
	_pipboy.set_anchors_preset(Control.PRESET_FULL_RECT)
	_pipboy.mouse_filter = Control.MOUSE_FILTER_STOP
	_pipboy.visible = false
	root.add_child(_pipboy)

	var dim := ColorRect.new()
	dim.color = Color(0.0, 0.0, 0.0, 0.4)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	_pipboy.add_child(dim)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	_pipboy.add_child(center)

	var panel := PanelContainer.new()
	panel.custom_minimum_size = Vector2(940.0, 560.0)
	panel.add_theme_stylebox_override("panel", _style(DARK_BG, Color(0.09, 0.24, 0.14), 26, 3))
	center.add_child(panel)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 20)
	margin.add_theme_constant_override("margin_right", 20)
	margin.add_theme_constant_override("margin_top", 16)
	margin.add_theme_constant_override("margin_bottom", 16)
	panel.add_child(margin)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 12)
	margin.add_child(vbox)

	var tabs := HBoxContainer.new()
	tabs.add_theme_constant_override("separation", 8)
	vbox.add_child(tabs)
	var group := ButtonGroup.new()
	for i in TAB_TITLES.size():
		var btn := Button.new()
		btn.text = TAB_TITLES[i]
		btn.toggle_mode = true
		btn.button_group = group
		btn.custom_minimum_size = Vector2(130.0, 40.0)
		btn.add_theme_font_size_override("font_size", 16)
		btn.add_theme_color_override("font_color", GREEN)
		btn.add_theme_stylebox_override("normal", _style(Color(0.02, 0.09, 0.045, 0.9), GREEN_DIM, 8))
		btn.add_theme_stylebox_override("hover", _style(Color(0.05, 0.2, 0.1, 0.95), GREEN, 8))
		btn.add_theme_stylebox_override("pressed", _style(GREEN, GREEN, 8))
		btn.add_theme_color_override("font_pressed_color", Color(0.01, 0.07, 0.03))
		var idx := i
		btn.pressed.connect(func() -> void: _show_tab(idx))
		tabs.add_child(btn)
		_tab_buttons.append(btn)
	_tab_buttons[0].button_pressed = true

	var sep := HSeparator.new()
	vbox.add_child(sep)

	_content = _label(TAB_TEXTS[0], 17)
	_content.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_content.size_flags_vertical = Control.SIZE_EXPAND_FILL
	vbox.add_child(_content)

	var bottom := HBoxContainer.new()
	bottom.add_theme_constant_override("separation", 16)
	vbox.add_child(bottom)
	var hints := _label("TAB — закрыть  ·  WASD — движение  ·  SHIFT — спринт  ·  SPACE — прыжок", 12, GREEN_DIM)
	hints.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bottom.add_child(hints)
	_date_label = _label("-- --- ----", 14, Color(0.85, 0.92, 0.78))
	bottom.add_child(_date_label)
	_clock_label = _label("--:--", 14, Color(0.85, 0.92, 0.78))
	bottom.add_child(_clock_label)

	var timer := Timer.new()
	timer.wait_time = 1.0
	timer.autostart = true
	timer.timeout.connect(_tick_clock)
	add_child(timer)
	_tick_clock()


func _tick_clock() -> void:
	if _date_label == null:
		return
	var now := Time.get_datetime_dict_from_system()
	var months := ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
	_date_label.text = "%02d %s %d" % [now["day"], months[int(now["month"]) - 1], int(now["year"]) + 76]
	_clock_label.text = "%02d:%02d" % [now["hour"], now["minute"]]


func _show_tab(idx: int) -> void:
	_content.text = TAB_TEXTS[idx]


func set_open(open: bool) -> void:
	_pipboy.visible = open


func update_stats(hp: float, ap: float) -> void:
	_hp_bar.value = hp
	_ap_bar.value = ap
	_hp_text.text = "HP %d/100" % int(round(hp))
	_ap_text.text = "AP %d/100" % int(round(ap))


func set_heading(yaw_deg: float) -> void:
	var dirs := ["С", "СВ", "В", "ЮВ", "Ю", "ЮЗ", "З", "СЗ"]
	var idx := int(round(yaw_deg / 45.0)) % 8
	if idx < 0:
		idx += 8
	_compass.text = "◈ %s ◈" % dirs[idx]
