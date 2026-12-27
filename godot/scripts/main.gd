extends Node3D
## Главная сцена десктопного порта: свет/небо, мир, игрок, HUD, Pip-Boy по Tab.

var player: PlayerController
var state: GameState
var hud: GameHud
var pipboy_open := false


func _ready() -> void:
	_build_environment()

	var world := WorldBuilder.new()
	add_child(world)
	world.build()

	player = PlayerController.new()
	player.position = Vector3(0.0, 0.2, 10.0)
	add_child(player)

	state = GameState.new()

	hud = GameHud.new()
	add_child(hud)

	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED


func _build_environment() -> void:
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-52.0, -35.0, 0.0)
	sun.shadow_enabled = true
	sun.light_energy = 1.1
	add_child(sun)

	var sky_mat := ProceduralSkyMaterial.new()
	sky_mat.sky_top_color = Color(0.3, 0.5, 0.78)
	sky_mat.sky_horizon_color = Color(0.86, 0.8, 0.66)
	sky_mat.ground_bottom_color = Color(0.45, 0.4, 0.32)
	sky_mat.ground_horizon_color = Color(0.86, 0.8, 0.66)
	var sky := Sky.new()
	sky.sky_material = sky_mat

	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_energy = 0.6

	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey:
		var k := event as InputEventKey
		if k.pressed and not k.echo and k.physical_keycode == KEY_TAB:
			_toggle_pipboy()
		elif k.pressed and not k.echo and k.physical_keycode == KEY_ESCAPE and pipboy_open:
			_toggle_pipboy()
	elif event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		if mb.pressed and not pipboy_open and Input.mouse_mode != Input.MOUSE_MODE_CAPTURED:
			Input.mouse_mode = Input.MOUSE_MODE_CAPTURED


func _toggle_pipboy() -> void:
	pipboy_open = not pipboy_open
	hud.set_open(pipboy_open)
	player.controls_enabled = not pipboy_open
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE if pipboy_open else Input.MOUSE_MODE_CAPTURED


func _process(_delta: float) -> void:
	var yaw_deg := -rad_to_deg(player.rotation.y)
	while yaw_deg < 0.0:
		yaw_deg += 360.0
	while yaw_deg >= 360.0:
		yaw_deg -= 360.0
	hud.set_heading(yaw_deg)
	hud.update_stats(state.hp, player.ap)
