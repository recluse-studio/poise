extends Button
class_name PoiseTile

## A borderless Button. The host assigns waiting only to the eligible owner.
const Values = preload("poise_values.gd")

var mark_id := "act.tap"
var effect := ""
var hint_marks: Array[String] = []
var quiet := false
var selected := false
var hinted := false
var waiting := false
var reduce_motion := false
var high_contrast := false
var suspended := false
var spoken_name := ""
var spoken_result := ""
var _ink := 1.0
var _wash: float = Values.LUMINANCE.wash
var _start_wash := 0.0
var _answer_ms := -1.0
var _hint_ms := -1.0
var _cycle_ms := 0.0
var _images := {}
var _keyboard_focus := false
var _surface := StyleBoxFlat.new()


func _ready() -> void:
	focus_mode = Control.FOCUS_ALL
	mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	for style in ["normal", "hover", "pressed", "disabled", "focus", "hover_pressed"]:
		add_theme_stylebox_override(style, StyleBoxEmpty.new())
	_surface.set_corner_radius_all(Values.RADIUS.sheet)
	custom_minimum_size = Vector2.ONE * float(Values.GEOMETRY.touch)
	focus_entered.connect(queue_redraw)
	focus_exited.connect(queue_redraw)
	visibility_changed.connect(_refresh)
	configure(mark_id.trim_suffix("-off"), spoken_name, spoken_result, mark_id.ends_with("-off"))


func configure(id: String, label := "", result := "", off := false) -> void:
	assert(Values.LABELS.has(id))
	var key := id + ("-off" if off else "")
	assert(Values.BODY.has(key))
	mark_id = key
	spoken_name = label if not label.is_empty() else str(Values.LABELS[id])
	spoken_result = result
	if off:
		spoken_result = Values.ACCESS.off
	# Earlier 4.x builds can forward the same names to a host speech adapter.
	if "accessibility_name" in self:
		set("accessibility_name", spoken_name)
		set("accessibility_description", spoken_result)
		set("accessibility_live", 1)
	_refresh()


func _gui_input(event: InputEvent) -> void:
	if event is InputEventKey or event is InputEventJoypadButton:
		_keyboard_focus = true
	elif event is InputEventMouseButton or event is InputEventScreenTouch:
		_keyboard_focus = false
	queue_redraw()


func show_focus(value: bool) -> void:
	_keyboard_focus = value
	queue_redraw()


func _base() -> float:
	if hinted:
		return Values.LUMINANCE.hintWash
	if high_contrast:
		return Values.LUMINANCE.contrastWash
	return Values.LUMINANCE.liftedWash if selected else Values.LUMINANCE.wash


func show_hint(value: bool) -> void:
	if value and not hinted and not reduce_motion and _answer_ms < 0.0:
		_start_wash = _wash
		_hint_ms = 0.0
	elif not value:
		_hint_ms = -1.0
	hinted = value
	_refresh()


func respond() -> void:
	_hint_ms = -1.0
	_start_wash = _wash
	_answer_ms = 0.0 if not reduce_motion else -1.0
	_refresh()


func _refresh() -> void:
	if reduce_motion:
		_answer_ms = -1.0
		_hint_ms = -1.0
	if _answer_ms < 0.0 and _hint_ms < 0.0:
		_wash = _base()
	if not waiting or reduce_motion or suspended:
		_ink = 1.0
		_cycle_ms = 0.0
	set_process(is_visible_in_tree() and not suspended and not reduce_motion and (waiting or _answer_ms >= 0.0 or _hint_ms >= 0.0))
	queue_redraw()


func _cubic(t: float, a: float, b: float) -> float:
	var u := 1.0 - t
	return 3.0 * u * u * t * a + 3.0 * u * t * t * b + t * t * t


func _ease(progress: float, curve: Array) -> float:
	if progress <= 0.0 or progress >= 1.0:
		return clampf(progress, 0.0, 1.0)
	var low := 0.0
	var high := 1.0
	for i in range(14):
		var mid := (low + high) / 2.0
		if _cubic(mid, curve[0], curve[2]) < progress:
			low = mid
		else:
			high = mid
	return _cubic((low + high) / 2.0, curve[1], curve[3])


func _process(delta: float) -> void:
	if suspended or reduce_motion or not is_visible_in_tree():
		_refresh()
		return
	if waiting:
		_cycle_ms = fmod(_cycle_ms + delta * 1000.0, Values.TIME.breath)
		var phase := 1.0 - absf(2.0 * _cycle_ms / Values.TIME.breath - 1.0)
		_ink = lerpf(Values.LUMINANCE.contrastLow if high_contrast else Values.LUMINANCE.breathLow, 1.0, _ease(phase, Values.CURVES.breath))
	if _hint_ms >= 0.0:
		_hint_ms += delta * 1000.0
		var amount := _ease(_hint_ms / Values.TIME.settle, Values.CURVES.settle)
		_wash = lerpf(_start_wash, _base(), amount)
		if _hint_ms >= Values.TIME.settle:
			_hint_ms = -1.0
			_refresh()
	if _answer_ms >= 0:
		_answer_ms += delta * 1000.0
		if _answer_ms < Values.TIME.answer:
			_wash = lerpf(_start_wash, Values.LUMINANCE.pressWash, _ease(_answer_ms / Values.TIME.answer, Values.CURVES.answer))
		else:
			var progress: float = (_answer_ms - Values.TIME.answer) / Values.TIME.settle
			_wash = lerpf(Values.LUMINANCE.pressWash, _base(), _ease(progress, Values.CURVES.settle))
			if progress >= 1.0:
				_answer_ms = -1.0
				_refresh()
	queue_redraw()


func texture_for(id: String) -> Texture2D:
	if not _images.has(id):
		var ink: String = Values.BODY[id].replace("currentColor", "#ffffff")
		var svg := '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">' + ink + '</svg>'
		var image := Image.new()
		var error := image.load_svg_from_string(svg, 6.0)
		if error != OK:
			push_error("Cannot draw " + id)
			return null
		_images[id] = ImageTexture.create_from_image(image)
	return _images[id]


func _draw_mark(id: String, center: Vector2, side: float, opacity: float) -> void:
	var color := Color(Values.INKS.bone)
	color.a = opacity
	draw_texture_rect(texture_for(id), Rect2(center - Vector2.ONE * side / 2.0, Vector2.ONE * side), false, color)


func _draw() -> void:
	var center := size / 2.0
	var side := minf(size.x, size.y)
	var glyph := 26.0 if quiet else minf(Values.GEOMETRY.glyph, side * 0.44)
	if not quiet:
		_surface.bg_color = Color(Color(Values.INKS.bone), _wash)
		draw_style_box(_surface, Rect2(Vector2.ZERO, size))
	var level: float = Values.LUMINANCE.quiet if quiet else Values.LUMINANCE.rest
	if waiting:
		level = _ink
	if disabled:
		level = Values.LUMINANCE.disabled
	if high_contrast and not disabled and not waiting:
		level = Values.LUMINANCE.active
	if not effect.is_empty():
		_draw_mark(effect, center, glyph, 1.0)
		_draw_mark(mark_id, Vector2(center.x, side * 0.85), glyph / 2.0, level)
	else:
		_draw_mark(mark_id, center, glyph, level)
	for i in range(hint_marks.size()):
		var x := center.x + 40.0 * (i - (hint_marks.size() - 1.0) / 2.0)
		_draw_mark(hint_marks[i], Vector2(x, size.y + 30.0), 28.0, Values.LUMINANCE.quiet)
	if _keyboard_focus and has_focus():
		draw_rect(Rect2(Vector2.ZERO, size).grow(5.0), Color(Values.INKS.bone), false, 2.0, true)
