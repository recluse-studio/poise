extends ScrollContainer

signal replay
const Values = preload("poise_values.gd")
const Book = preload("chapters.gd")
var _list := VBoxContainer.new()
var _first: Button
var _message := Label.new()
var _fade: Tween


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	follow_focus = true
	var margin := MarginContainer.new()
	add_child(margin)
	margin.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	for side in ["left", "top", "bottom", "right"]:
		margin.add_theme_constant_override("margin_" + side, 24)
	margin.add_child(_list)
	_list.add_theme_constant_override("separation", 10)
	var title := Label.new()
	title.text = Values.ACCESS.book
	title.add_theme_font_size_override("font_size", 24)
	title.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_list.add_child(title)
	var description := Label.new()
	description.text = Values.ACCESS.brief
	description.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_list.add_child(description)
	_first = _link(Values.ACCESS.skip, "cover")
	_link("Technical specification", "archive/read/unified")
	_link("Marks and specimen sheets", "marks")
	_link(Values.ACCESS.replay, "")
	_message.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_list.add_child(_message)
	for i in range(1, Book.PAGES.size()):
		var page: Array = Book.PAGES[i]
		_link("%02d   %s" % [i, page[1]], page[0])
	hide()


func _link(title: String, route: String) -> Button:
	var button := Button.new()
	button.text = title
	button.alignment = HORIZONTAL_ALIGNMENT_LEFT
	button.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	button.custom_minimum_size.y = Values.GEOMETRY.touch
	button.add_theme_color_override("font_color", Color(Values.INKS.bone))
	button.add_theme_color_override("font_hover_color", Color(Values.INKS.bone))
	for state in ["normal", "pressed", "hover", "hover_pressed"]:
		var style := StyleBoxFlat.new()
		style.set_corner_radius_all(Values.RADIUS.field)
		style.set_content_margin_all(12)
		style.bg_color = Color(Values.SURFACES.lift if state == "normal" else Values.SURFACES.rise)
		button.add_theme_stylebox_override(state, style)
	if "accessibility_name" in button:
		button.set("accessibility_name", title)
	button.pressed.connect(_open.bind(route))
	_list.add_child(button)
	return button


func reveal(still: bool) -> void:
	if _fade:
		_fade.kill()
	show()
	scroll_vertical = 0
	_first.grab_focus()
	modulate.a = 1.0 if still else 0.0
	if not still:
		_fade = create_tween()
		_fade.tween_property(self, "modulate:a", 1.0, Values.TIME.settle / 1000.0).set_trans(Tween.TRANS_QUART).set_ease(Tween.EASE_OUT)


func _open(route: String) -> void:
	if route.is_empty():
		replay.emit()
		return
	var file := "user://Poise-" + Values.VERSION + ".html"
	var output := FileAccess.open(file, FileAccess.WRITE)
	if output == null:
		_message.text = "The book could not be saved here."
		return
	var data := Book.html()
	output.store_buffer(data)
	output.close()
	if data.is_empty() or FileAccess.get_file_as_bytes(file) != data:
		_message.text = "The copy was incomplete. Open the book from the Poise bundle."
		return
	var path := ProjectSettings.globalize_path(file).replace("\\", "/")
	if not path.begins_with("/"):
		path = "/" + path
	var url := "file://" + path.replace("%", "%25").replace("#", "%23").replace(" ", "%20") + "#" + route
	if OS.shell_open(url) != OK:
		_message.text = "Open the local book at " + path
