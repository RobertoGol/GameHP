class_name WorldBuilder
extends Node3D
## Процедурный мир: порт карты веб-версии.
## Дорога вдоль x=0, река x=-34+sin(z*0.055)*3, руины восток/запад с дверными
## проёмами, кольцо гор в два ряда с плечами хребтов, гигантская чайная (11, 33).

var _rng := RandomNumberGenerator.new()


func _mat(c: Color, rough: float = 1.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rough
	return m


func _box(parent: Node, pos: Vector3, size: Vector3, color: Color, rot_y: float = 0.0, collide: bool = true) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	mi.mesh = mesh
	mi.material_override = _mat(color)
	mi.position = pos
	mi.rotation.y = rot_y
	parent.add_child(mi)
	if collide:
		var body := StaticBody3D.new()
		body.position = pos
		body.rotation.y = rot_y
		var shape := CollisionShape3D.new()
		var b := BoxShape3D.new()
		b.size = size
		shape.shape = b
		body.add_child(shape)
		parent.add_child(body)
	return mi


func _sign(pos: Vector3, text: String, color: Color) -> void:
	var l := Label3D.new()
	l.text = text
	l.font_size = 128
	l.pixel_size = 0.01
	l.modulate = color
	l.position = pos
	l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	l.outline_size = 12
	l.outline_modulate = Color(0.0, 0.0, 0.0, 0.6)
	add_child(l)


func _mountain(dist: float, angle: float, sx: float, sy: float, color: Color, collide: bool) -> void:
	var mi := MeshInstance3D.new()
	var cone := CylinderMesh.new()
	cone.top_radius = 0.001
	cone.bottom_radius = 1.0
	cone.height = 1.0
	cone.radial_segments = 18
	mi.mesh = cone
	mi.material_override = _mat(color)
	var base := Vector3(cos(angle) * dist, sy * 0.5 - 1.5, sin(angle) * dist)
	mi.position = base
	mi.scale = Vector3(sx, sy, sx * 0.82)
	mi.rotation.y = angle
	add_child(mi)
	if collide:
		var body := StaticBody3D.new()
		body.position = base
		var cs := CollisionShape3D.new()
		var cyl := CylinderShape3D.new()
		cyl.radius = sx * 0.32
		cyl.height = sy
		cs.shape = cyl
		body.add_child(cs)
		add_child(body)


func _ruin(cx: float, cz: float, w: float, d: float, door_side: String) -> void:
	var wall := Color(0.55, 0.5, 0.45)
	var dark := Color(0.4, 0.38, 0.35)
	var h := 3.2
	var t := 0.4
	# Северная и южная стены целиком
	_box(self, Vector3(cx, h * 0.5, cz - d * 0.5 + t * 0.5), Vector3(w, h, t), wall)
	_box(self, Vector3(cx, h * 0.5, cz + d * 0.5 - t * 0.5), Vector3(w, h, t), wall)
	# Боковые стены: у двери — разрыв 1.6 м по центру + перемычка над проёмом
	var seg_len := d * 0.5 - 0.8
	for side in ["west", "east"]:
		var wx := cx - w * 0.5 + t * 0.5 if side == "west" else cx + w * 0.5 - t * 0.5
		if side == door_side:
			_box(self, Vector3(wx, h * 0.5, cz - 0.8 - seg_len * 0.5), Vector3(t, h, seg_len), wall)
			_box(self, Vector3(wx, h * 0.5, cz + 0.8 + seg_len * 0.5), Vector3(t, h, seg_len), wall)
			_box(self, Vector3(wx, 2.7, cz), Vector3(t, 1.0, 1.6), wall)
		else:
			_box(self, Vector3(wx, h * 0.5, cz), Vector3(t, h, d), wall)
	# Плита крыши и ящики внутри
	_box(self, Vector3(cx, h + 0.12, cz), Vector3(w + 0.4, 0.25, d + 0.4), dark)
	_box(self, Vector3(cx - 2.0, 0.5, cz + 1.5), Vector3(1.0, 1.0, 1.0), Color(0.45, 0.36, 0.25))
	_box(self, Vector3(cx + 2.5, 0.4, cz - 2.0), Vector3(0.8, 0.8, 0.8), Color(0.5, 0.42, 0.3))


func _teapot() -> void:
	var bp := Vector3(11.0, 0.0, 33.0)
	_box(self, bp + Vector3(0, 1.1, 0), Vector3(4.6, 2.2, 5.2), Color(0.5, 0.48, 0.44))
	var cream := _mat(Color(0.92, 0.88, 0.8), 0.55)

	var body_mi := MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = 2.3
	sm.height = 4.6
	sm.radial_segments = 24
	sm.rings = 16
	body_mi.mesh = sm
	body_mi.material_override = cream
	body_mi.position = bp + Vector3(0, 3.9, 0)
	body_mi.scale = Vector3(1.0, 0.78, 1.0)
	add_child(body_mi)

	var lid := MeshInstance3D.new()
	var lm := SphereMesh.new()
	lm.radius = 0.95
	lm.height = 1.9
	lid.mesh = lm
	lid.material_override = cream
	lid.position = bp + Vector3(0, 5.55, 0)
	lid.scale = Vector3(1.0, 0.6, 1.0)
	add_child(lid)

	var knob := MeshInstance3D.new()
	var km := SphereMesh.new()
	km.radius = 0.3
	km.height = 0.6
	knob.mesh = km
	knob.material_override = _mat(Color(0.55, 0.2, 0.15), 0.5)
	knob.position = bp + Vector3(0, 6.15, 0)
	add_child(knob)

	var spout := MeshInstance3D.new()
	var spm := CylinderMesh.new()
	spm.top_radius = 0.32
	spm.bottom_radius = 0.55
	spm.height = 2.6
	spm.radial_segments = 12
	spout.mesh = spm
	spout.material_override = cream
	spout.position = bp + Vector3(-2.5, 4.7, 0)
	spout.rotation_degrees.z = 52.0
	add_child(spout)

	var handle := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 1.05
	tm.outer_radius = 1.45
	handle.mesh = tm
	handle.material_override = cream
	handle.position = bp + Vector3(2.6, 4.1, 0)
	handle.rotation_degrees.x = 90.0
	add_child(handle)

	_sign(bp + Vector3(0, 7.4, 0), "ЧАЙНАЯ «76»", Color(0.95, 0.9, 0.75))


func _loot_box(pos: Vector3) -> void:
	var mi := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = Vector3(0.55, 0.55, 0.55)
	mi.mesh = mesh
	var m := _mat(Color(1.0, 0.62, 0.15), 0.4)
	m.emission_enabled = true
	m.emission = Color(1.0, 0.55, 0.1)
	mi.material_override = m
	mi.position = pos
	add_child(mi)


func build() -> void:
	_rng.seed = 1234567

	# Земля и её коллизия
	var ground := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(170.0, 170.0)
	ground.mesh = pm
	ground.material_override = _mat(Color(0.72, 0.64, 0.47))
	add_child(ground)
	var gbody := StaticBody3D.new()
	var gshape := CollisionShape3D.new()
	gshape.shape = WorldBoundaryShape3D.new()
	gbody.add_child(gshape)
	add_child(gbody)

	# Шоссе вдоль x=0 с разметкой
	_box(self, Vector3(0, 0.03, 0), Vector3(6.0, 0.06, 170.0), Color(0.16, 0.16, 0.15), 0.0, false)
	var zi := -84.0
	while zi <= 84.0:
		_box(self, Vector3(0, 0.07, zi), Vector3(0.25, 0.02, 2.2), Color(0.85, 0.83, 0.75), 0.0, false)
		zi += 6.0

	# Река: сегменты по той же кривой, что в веб-версии
	var river_mat := _mat(Color(0.25, 0.45, 0.62, 0.85), 0.25)
	river_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	var rz := -84
	while rz <= 84:
		var rx := -34.0 + sin(float(rz) * 0.055) * 3.0
		var seg := _box(self, Vector3(rx, 0.04, float(rz)), Vector3(5.0, 0.06, 4.2), Color(0.25, 0.45, 0.62), 0.0, false)
		seg.material_override = river_mat
		rz += 4

	# Руины: восток с дверью на запад, запад — зеркально
	_ruin(16.0, -13.0, 11.0, 8.0, "west")
	_ruin(-17.0, 13.0, 9.0, 7.0, "east")

	# Терминал в точке (0,0)
	_box(self, Vector3(0, 0.55, 0), Vector3(1.2, 1.1, 0.8), Color(0.3, 0.42, 0.32))
	var screen := _box(self, Vector3(0, 1.35, 0), Vector3(1.0, 0.7, 0.1), Color(0.2, 0.9, 0.45), 0.0, false)
	screen.rotation.x = -0.35

	_teapot()

	# Горы: два кольца + плечи хребтов у первого
	var rock_colors := [Color(0.38, 0.35, 0.3), Color(0.32, 0.34, 0.28), Color(0.42, 0.38, 0.32)]
	for i in 9:
		var a := TAU * float(i) / 9.0 + _rng.randf_range(-0.1, 0.1)
		var dist := _rng.randf_range(54.0, 62.0)
		var sx := _rng.randf_range(26.0, 34.0)
		var sy := _rng.randf_range(15.0, 23.0)
		_mountain(dist, a, sx, sy, rock_colors[i % 3], true)
		_mountain(dist - sx * 0.16, a, sx * 0.52, sy * 0.62, rock_colors[(i + 1) % 3], false)
	for i in 10:
		var a2 := TAU * float(i) / 10.0 + 0.31 + _rng.randf_range(-0.1, 0.1)
		var dist2 := _rng.randf_range(66.0, 74.0)
		var sx2 := _rng.randf_range(30.0, 40.0)
		var sy2 := _rng.randf_range(20.0, 28.0)
		_mountain(dist2, a2, sx2, sy2, rock_colors[i % 3], false)

	# Сосны: ствол с коллизией + конусная крона
	for i in 46:
		var a3 := _rng.randf_range(0.0, TAU)
		var dist3 := _rng.randf_range(16.0, 48.0)
		var tx := cos(a3) * dist3
		var tz := sin(a3) * dist3
		if absf(tx) < 5.0:
			continue
		_box(self, Vector3(tx, 1.1, tz), Vector3(0.36, 2.2, 0.36), Color(0.32, 0.22, 0.14))
		var crown := MeshInstance3D.new()
		var cm := CylinderMesh.new()
		cm.top_radius = 0.001
		cm.bottom_radius = 1.6
		cm.height = 3.4
		cm.radial_segments = 10
		crown.mesh = cm
		crown.material_override = _mat(Color(0.16, 0.3, 0.18))
		crown.position = Vector3(tx, 3.7, tz)
		add_child(crown)

	# Ржавые автомобили вдоль шоссе
	var car_colors := [Color(0.5, 0.25, 0.15), Color(0.3, 0.38, 0.42), Color(0.45, 0.42, 0.3)]
	var car_zs := [-34.0, -12.0, 8.0, 26.0, 44.0]
	for i in car_zs.size():
		var cx2 := 2.1 if i % 2 == 0 else -2.1
		var cz2: float = car_zs[i]
		_box(self, Vector3(cx2, 0.62, cz2), Vector3(1.8, 0.6, 4.4), car_colors[i % 3])
		_box(self, Vector3(cx2, 1.15, cz2 - 0.2), Vector3(1.6, 0.55, 2.2), car_colors[i % 3], 0.0, false)

	# Валуны
	for i in 16:
		var a4 := _rng.randf_range(0.0, TAU)
		var dist4 := _rng.randf_range(14.0, 46.0)
		var r := _rng.randf_range(0.5, 1.4)
		var rock := MeshInstance3D.new()
		var rmesh := SphereMesh.new()
		rmesh.radius = r
		rmesh.height = r * 2.0
		rmesh.radial_segments = 10
		rmesh.rings = 6
		rock.mesh = rmesh
		rock.material_override = _mat(Color(0.45, 0.44, 0.4))
		rock.position = Vector3(cos(a4) * dist4, r * 0.4, sin(a4) * dist4)
		rock.scale = Vector3(1.0, 0.7, 1.0)
		add_child(rock)

	# Светящиеся точки лута в руинах и у чайной
	_loot_box(Vector3(14.0, 1.2, -11.0))
	_loot_box(Vector3(-18.0, 1.2, 14.5))
	_loot_box(Vector3(8.0, 0.8, 32.0))

	_sign(Vector3(7.6, 3.2, -2.0), "ЧАЙНАЯ «76» →", Color(0.9, 0.85, 0.7))
