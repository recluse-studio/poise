extends VBoxContainer
class_name PoiseCornerControl

## Mount in the host's safe-area Control. The first action stays closest to the thumb.
const Tile = preload("tile.gd")
const V = preload("poise_values.gd")
signal activated(id: String)
signal expanded_changed(open: bool)
var left_handed := false
var haptics := false
var reduce_motion := false
var high_contrast := false
var primary := HBoxContainer.new()
var secondary := HBoxContainer.new()
var handle := Tile.new()
var _started := -1
var _origin := Vector2.ZERO
var _suppress_click := false


func _init() -> void:
	add_child(secondary)
	add_child(primary)
	secondary.hide()
	add_theme_constant_override("separation", 8)
	for row in [primary, secondary]:
		row.add_theme_constant_override("separation", 4)
	handle.pressed.connect(_toggle)
	primary.add_child(handle)


static func flick(delta: Vector2, elapsed_ms: int) -> int:
	if delta.length() < 36.0 or absf(delta.y) < 0.001:
		return 0
	if rad_to_deg(atan2(absf(delta.x), absf(delta.y))) > 35.0:
		return 0
	if not (elapsed_ms > 0 and elapsed_ms <= 220) and absf(delta.y) < 64:
		return 0
	return 1 if delta.y < 0 else -1


func configure(actions: Array, options: Array, left := false) -> bool:
	if actions.is_empty() or actions.size() > 4 or options.is_empty() or options.size() > 5:
		return false
	var ids := {}
	for item in actions + options:
		var id := str(item.get("id", ""))
		if id.is_empty() or ids.has(id) or not V.LABELS.has(item.get("mark", "")) or str(item.get("label", "")).strip_edges().is_empty():
			return false
		ids[id] = true
	left_handed = left
	for row in [primary, secondary]:
		for child in row.get_children():
			if child != handle:
				row.remove_child(child)
				child.queue_free()
		row.alignment = BoxContainer.ALIGNMENT_BEGIN if left else BoxContainer.ALIGNMENT_END
		var items: Array = actions if row == primary else options
		for item in items:
			var tile := Tile.new()
			tile.reduce_motion = reduce_motion
			tile.high_contrast = high_contrast
			tile.configure(item.mark, item.label)
			tile.pressed.connect(_activate.bind(item.id, tile, row == secondary))
			tile.focus_entered.connect(tile.show_focus.bind(true))
			row.add_child(tile)
			if not left:
				row.move_child(tile, 1 if row == primary else 0)
	primary.move_child(handle, -1 if left else 0)
	handle.quiet = true
	handle.high_contrast = high_contrast
	handle.reduce_motion = reduce_motion
	handle.configure("nav.levels", "Show options")
	secondary.hide()
	_anchor()
	return true


func _anchor() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT if left_handed else Control.PRESET_BOTTOM_RIGHT, Control.PRESET_MODE_MINSIZE, 8)
	grow_horizontal = Control.GROW_DIRECTION_END if left_handed else Control.GROW_DIRECTION_BEGIN
	grow_vertical = Control.GROW_DIRECTION_BEGIN


func _tick() -> void:
	if haptics and OS.has_feature("mobile"):
		Input.vibrate_handheld(12, 0.35)


func _activate(id: String, tile: Button, option: bool) -> void:
	if _suppress_click:
		return
	tile.respond()
	_tick()
	if option or secondary.visible:
		set_expanded(false)
	activated.emit(id)


func _toggle() -> void:
	if not _suppress_click:
		set_expanded(not secondary.visible)


func set_expanded(open: bool) -> void:
	if secondary.visible == open or secondary.get_child_count() == 0:
		return
	secondary.visible = open
	handle.configure("nav.close" if open else "nav.levels", "Hide options" if open else "Show options")
	if open:
		_tick()
		secondary.get_child(0 if left_handed else -1).grab_focus()
	else:
		handle.grab_focus()
	_anchor()
	expanded_changed.emit(open)


func _input(event: InputEvent) -> void:
	if not is_visible_in_tree():
		return
	if secondary.visible and event.is_action_pressed("ui_cancel"):
		set_expanded(false)
		get_viewport().set_input_as_handled()
	if not (event is InputEventScreenTouch or (event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT)):
		return
	if event.pressed:
		_suppress_click = false
		_started = -1
		if get_global_rect().has_point(event.position):
			_started = Time.get_ticks_msec()
			_origin = event.position
		elif secondary.visible:
			set_expanded(false)
			get_viewport().set_input_as_handled()
	elif _started >= 0:
		var direction := flick(event.position - _origin, Time.get_ticks_msec() - _started)
		_started = -1
		if direction != 0:
			_suppress_click = true
			set_expanded(direction > 0)
			set.call_deferred("_suppress_click", false)
