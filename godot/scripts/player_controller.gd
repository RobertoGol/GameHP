class_name PlayerController
extends CharacterBody3D
## FPS-контроллер игрока: захват мыши, WASD, Shift-спринт за AP, Space-прыжок.
## controls_enabled снимает main.gd, когда открыт Pip-Boy.

var controls_enabled := true
var speed := 6.0
var sprint_mult := 1.45
var mouse_sens := 0.0025
var ap := 100.0
var camera: Camera3D

var _pitch := 0.0


func _ready() -> void:
	var shape := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.4
	capsule.height = 1.8
	shape.shape = capsule
	shape.position = Vector3(0.0, 0.9, 0.0)
	add_child(shape)

	camera = Camera3D.new()
	camera.position = Vector3(0.0, 1.62, 0.0)
	camera.current = true
	add_child(camera)


func _unhandled_input(event: InputEvent) -> void:
	if not controls_enabled:
		return
	if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		var mm := event as InputEventMouseMotion
		rotate_y(-mm.relative.x * mouse_sens)
		_pitch = clampf(_pitch - mm.relative.y * mouse_sens, -1.45, 1.45)
		camera.rotation.x = _pitch


func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y -= 9.8 * delta
	elif controls_enabled and Input.is_physical_key_pressed(KEY_SPACE):
		velocity.y = 4.5

	var input_dir := Vector3.ZERO
	if controls_enabled:
		if Input.is_physical_key_pressed(KEY_W):
			input_dir.z -= 1.0
		if Input.is_physical_key_pressed(KEY_S):
			input_dir.z += 1.0
		if Input.is_physical_key_pressed(KEY_A):
			input_dir.x -= 1.0
		if Input.is_physical_key_pressed(KEY_D):
			input_dir.x += 1.0

	var sprint := controls_enabled and Input.is_physical_key_pressed(KEY_SHIFT) \
			and ap > 0.0 and input_dir != Vector3.ZERO
	if sprint:
		ap = maxf(0.0, ap - 12.0 * delta)
	else:
		ap = minf(100.0, ap + 15.0 * delta)

	var dir := Vector3.ZERO
	if input_dir != Vector3.ZERO:
		dir = (transform.basis * input_dir).normalized()
	var spd := speed * (sprint_mult if sprint else 1.0)
	velocity.x = dir.x * spd
	velocity.z = dir.z * spd
	move_and_slide()
