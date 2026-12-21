extends ScrollContainer
class_name PoiseSettingsPage

const App = preload("app.gd")
signal changed(id: String, value: Variant)
signal action(id: String)
signal how_it_works
signal reset_requested

var fields := {}
var problems := PackedStringArray()


## Configure before mounting. Bind the signals to the same model used to build the page.
func configure(sections: Array, has_reset := true) -> bool:
	problems = App.settings_problems(sections, has_reset)
	if not problems.is_empty():
		return false
	for old in get_children():
		remove_child(old)
		old.queue_free()
	fields.clear()
	horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	follow_focus = true
	var page := VBoxContainer.new()
	page.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	page.add_theme_constant_override("separation", 20)
	add_child(page)
	page.add_child(App.text_line("Settings", true))
	for section in sections:
		var group := VBoxContainer.new()
		group.add_theme_constant_override("separation", 12)
		group.add_child(App.text_line(section.title, true))
		for row in section.get("controls", []):
			_add_row(group, row)
		page.add_child(App.panel(group))
	page.add_child(App.button("How it works", func(): how_it_works.emit()))
	if has_reset:
		page.add_child(App.button("Reset to defaults", func(): reset_requested.emit()))
	return true


func _add_row(parent: Control, row: Dictionary) -> void:
	var id: String = row.id
	var title: String = row.label
	var node: Control
	match row.get("kind", "toggle"):
		"toggle":
			var toggle := CheckButton.new()
			toggle.text = title
			toggle.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			toggle.button_pressed = bool(row.get("value", false))
			toggle.toggled.connect(func(on: bool): changed.emit(id, on))
			node = toggle
		"picker":
			parent.add_child(App.text_line(title))
			var picker := OptionButton.new()
			for option in row.choices:
				picker.add_item(option)
			picker.selected = int(row.get("value", 0))
			picker.item_selected.connect(func(index: int): changed.emit(id, index))
			node = picker
		"slider":
			var slider := HSlider.new()
			slider.min_value = float(row.get("min", 0))
			slider.max_value = float(row.get("max", 1))
			slider.step = float(row.get("step", 0.1))
			slider.value = float(row.get("value", slider.min_value))
			var heading := App.text_line(title + "  " + str(slider.value))
			parent.add_child(heading)
			slider.value_changed.connect(func(value: float):
				heading.text = title + "  " + str(value)
				changed.emit(id, value))
			node = slider
		"action":
			node = App.button(title, func(): action.emit(id))
	App.name_control(node, title, row.get("hint", ""))
	node.add_theme_stylebox_override("focus", App.style(App.V.SURFACES.rise, App.V.RADIUS.field, true))
	fields[id] = node
	parent.add_child(node)
	if not str(row.get("hint", "")).is_empty():
		parent.add_child(App.text_line(row.hint))
