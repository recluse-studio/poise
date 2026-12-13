extends Control
class_name PoiseOrientation

## Start with one local choice. The first press selects the practice lesson.
signal book_entered
signal step_changed(id: String, result: String)

const Values = preload("poise_values.gd")
const Tile = preload("tile.gd")
const Reader = preload("reader.gd")
@export var reduce_motion := false:
	set(value):
		reduce_motion = value
		if is_node_ready():
			_render()
@export var high_contrast := false:
	set(value):
		high_contrast = value
		if is_node_ready():
			_render()

var tile := Tile.new()
var book := Tile.new()
var reader := Reader.new()
var position_index := 0
var elapsed_ms := 0.0
var hint_level := 0
var reading := false
var suspended := false


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var ground := ColorRect.new()
	ground.color = Color(Values.SURFACES.ground)
	ground.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(ground)
	ground.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	tile.name = "Action"
	book.name = "Book"
	book.quiet = true
	add_child(tile)
	add_child(book)
	book.configure("index", Values.ACCESS.skip)
	tile.pressed.connect(activate)
	book.pressed.connect(enter_book)
	resized.connect(_layout)
	reader.name = "Reader"
	add_child(reader)
	reader.replay.connect(replay)
	replay()


func _layout() -> void:
	var side := clampf(minf(size.x * 0.43, size.y * 0.24), 88, Values.GEOMETRY.tile)
	tile.size = Vector2.ONE * side
	tile.position = (size - tile.size) / 2
	book.size = Vector2.ONE * float(Values.GEOMETRY.touch)
	book.position = Vector2(size.x - book.size.x - 12, 12)


func _input(event: InputEvent) -> void:
	if reading or suspended or not is_visible_in_tree():
		return
	if event.is_action_pressed("ui_cancel"):
		get_viewport().set_input_as_handled()
		enter_book()
	elif event is InputEventKey or event is InputEventJoypadButton:
		tile.show_focus(true)
		book.show_focus(true)


func replay() -> void:
	reading = false
	reader.hide()
	tile.show()
	book.show()
	position_index = 0
	elapsed_ms = 0
	hint_level = 0
	_layout()
	_render()
	tile.grab_focus()


func _notification(what: int) -> void:
	if not is_node_ready():
		return
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT:
		suspend(true)
	elif what == NOTIFICATION_APPLICATION_FOCUS_IN:
		suspend(false)


func suspend(value: bool) -> void:
	suspended = value
	tile.suspended = value
	_render()


func _render() -> void:
	if reading:
		set_process(false)
		return
	var step: Dictionary = Values.OPENING[position_index]
	tile.waiting = step.id == "waiting"
	tile.reduce_motion = reduce_motion
	tile.high_contrast = high_contrast
	book.high_contrast = high_contrast
	tile.selected = step.id == "committed"
	tile.show_hint(hint_level > 0)
	tile.effect = step.get("effect", "")
	tile.hint_marks.clear()
	if hint_level >= 2:
		if hint_level == 3:
			tile.hint_marks.append(step.mark)
			tile.hint_marks.append("state.flow")
		tile.hint_marks.append(Values.OPENING[2].effect if step.id == "preview" else Values.OPENING[1].mark)
	tile.configure(step.mark, step.label, Values.ACCESS.hints[hint_level] if hint_level else step.result)
	book.queue_redraw()
	set_process(not suspended and position_index > 0 and hint_level < 3)


func activate() -> void:
	if reading or suspended:
		return
	if position_index == Values.OPENING.size() - 1:
		enter_book()
		return
	position_index += 1
	elapsed_ms = 0
	hint_level = 0
	tile.respond()
	_render()
	step_changed.emit(Values.OPENING[position_index].id, tile.spoken_result)


func _process(delta: float) -> void:
	advance(delta * 1000.0)


func advance(milliseconds: float) -> void:
	if reading or suspended or not is_visible_in_tree() or position_index == 0 or milliseconds <= 0:
		return
	elapsed_ms += milliseconds
	if Values.OPENING[position_index].id == "recovered":
		if elapsed_ms >= Values.TIME.check:
			enter_book()
		return
	if elapsed_ms >= Values.LESSON.firstHint:
		var next := mini(3, 1 + floori((elapsed_ms - Values.LESSON.firstHint) / Values.LESSON.nextHint))
		if next != hint_level:
			hint_level = next
			_render()


func enter_book() -> void:
	if reading:
		return
	reading = true
	set_process(false)
	tile.hide()
	book.hide()
	reader.reveal(reduce_motion)
	book_entered.emit()
