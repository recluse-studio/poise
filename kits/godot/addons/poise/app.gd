extends RefCounted
class_name PoiseApp

## Native app controls. The host owns data and effects, including speech and saving.
const V = preload("poise_values.gd")
const GENERIC := ["ok", "okay", "yes", "no", "submit", "continue", "confirm", "click here", "got it"]
const DIRECT := ["settings", "preferences", "help", "getting started", "how it works", "support"]
const SYSTEM := ["reduce motion", "reduced motion", "high contrast", "increase contrast", "dynamic type", "voiceover", "grayscale", "bold text"]
const JARGON := ["telemetry", "serialization", "daemon", "webhook", "regex", "debounce", "mutex", "stdout", "stdin", "json"]


static func valid_label(text: String) -> bool:
	var short := text.strip_edges().to_lower()
	return not short.is_empty() and short not in GENERIC and not "!" in text


static func valid_hint(text: String) -> bool:
	return text.length() <= 140 and not "!" in text and not ". " in text


static func settings_problems(sections: Array, has_reset: bool) -> PackedStringArray:
	var problems := PackedStringArray()
	if sections.size() > 5:
		problems.append("Keep at most five settings sections.")
	var total := 0
	var ids := {}
	for section in sections:
		var heading := str(section.get("title", "")).strip_edges().to_lower()
		if heading in ["", "advanced", "more", "more information", "other", "options", "miscellaneous"]:
			problems.append("Name the task in each heading.")
		var rows: Array = section.get("controls", [])
		total += rows.size()
		if rows.size() > 6:
			problems.append("Keep at most six controls per section.")
		for row in rows:
			var id := str(row.get("id", ""))
			if id.is_empty() or ids.has(id):
				problems.append("Give each control a unique ID.")
			ids[id] = true
			var label := str(row.get("label", "")).strip_edges().to_lower()
			if not valid_label(label) or not valid_hint(row.get("hint", "")):
				problems.append("Name the action and keep the hint short.")
			for pattern in SYSTEM + JARGON:
				if pattern in label:
					problems.append("Inherit system preferences and describe the result in plain words.")
			match row.get("kind", "toggle"):
				"picker":
					var choices: Array = row.get("choices", [])
					var selected := int(row.get("value", 0))
					if choices.is_empty() or selected < 0 or selected >= choices.size():
						problems.append("Select an existing choice.")
				"slider":
					var low := float(row.get("min", 0))
					var high := float(row.get("max", 1))
					var value := float(row.get("value", low))
					if low >= high or value < low or value > high or float(row.get("step", 0.1)) <= 0:
						problems.append("Give the slider a valid range, step and value.")
				"toggle", "action":
					pass
				_:
					problems.append("Choose toggle, picker, slider or action.")
	if total > 15:
		problems.append("Keep at most fifteen settings.")
	if total >= 3 and not has_reset:
		problems.append("Offer Reset to defaults.")
	return problems


static func menu_problems(items: Array) -> PackedStringArray:
	var problems := PackedStringArray()
	if items.is_empty() or items.size() > 8:
		problems.append("Keep one to eight menu items.")
	var ids := {}
	for item in items:
		var title := str(item.get("label", "")).strip_edges()
		var id := str(item.get("id", ""))
		if not valid_label(title) or id.is_empty() or ids.has(id):
			problems.append("Give each action a unique ID and a specific name.")
		ids[id] = true
		if title.to_lower() in DIRECT or item.has("items") or item.has("submenu"):
			problems.append("Keep menus flat and offer Help and Settings directly.")
	return problems


static func style(fill: String, radius: int, border := false) -> StyleBoxFlat:
	var surface := StyleBoxFlat.new()
	surface.bg_color = Color(fill)
	surface.set_corner_radius_all(radius)
	surface.set_content_margin_all(12.0)
	if border:
		surface.set_border_width_all(2)
		surface.border_color = Color(V.INKS.bone)
	return surface


static func name_control(node: Control, title: String, hint := "") -> void:
	if "accessibility_name" in node:
		node.set("accessibility_name", title)
		node.set("accessibility_description", hint)
	node.focus_mode = Control.FOCUS_ALL
	node.custom_minimum_size = Vector2.ONE * float(V.GEOMETRY.touch)


static func text_line(title: String, heading := false) -> Label:
	var line := Label.new()
	line.text = title
	line.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	line.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	line.add_theme_color_override("font_color", Color(V.INKS.bone if heading else V.INKS.ink))
	line.add_theme_font_size_override("font_size", 22 if heading else 16)
	return line


static func button(label: String, command := Callable(), primary := false) -> Button:
	var node := Button.new()
	node.text = label
	name_control(node, label)
	node.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	node.add_theme_font_size_override("font_size", 16)
	for state in ["normal", "hover", "pressed", "focus", "disabled"]:
		var fill: String = V.SURFACES.rise if state in ["hover", "pressed"] else V.SURFACES.lift
		if primary:
			fill = V.INKS.bone
		node.add_theme_stylebox_override(state, style(fill, 30, state == "focus"))
	for font in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]:
		node.add_theme_color_override(font, Color(V.SURFACES.ground if primary else V.INKS.bone))
	if command.is_valid():
		node.pressed.connect(command)
	return node


static func field(label: String, value := "") -> LineEdit:
	var edit := LineEdit.new()
	name_control(edit, label)
	edit.placeholder_text = label
	edit.text = value
	edit.add_theme_font_size_override("font_size", V.GEOMETRY.inputText)
	edit.add_theme_color_override("font_color", Color(V.INKS.bone))
	edit.add_theme_stylebox_override("normal", style(V.SURFACES.lift, V.RADIUS.field))
	edit.add_theme_stylebox_override("focus", style(V.SURFACES.lift, V.RADIUS.field, true))
	return edit


static func panel(content: Control) -> PanelContainer:
	var node := PanelContainer.new()
	node.add_theme_stylebox_override("panel", style(V.SURFACES.lift, V.RADIUS.panel))
	node.add_child(content)
	return node


static func empty_state(title: String, hint: String, label: String, command: Callable) -> VBoxContainer:
	if title.strip_edges().is_empty() or not valid_label(label) or not valid_hint(hint) or hint.is_empty():
		return null
	var body := VBoxContainer.new()
	body.add_theme_constant_override("separation", 12)
	body.add_child(text_line(title, true))
	body.add_child(text_line(hint))
	body.add_child(button(label, command, true))
	return body


static func rail(rows: Array, settings: Callable, help: Callable) -> VBoxContainer:
	var column := VBoxContainer.new()
	for row in rows:
		var item := button(row.label, row.action)
		item.alignment = HORIZONTAL_ALIGNMENT_LEFT
		item.add_theme_stylebox_override("normal", style(V.SURFACES.rise if row.get("selected", false) else V.SURFACES.shade, V.RADIUS.key))
		column.add_child(item)
	var spacer := Control.new()
	spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	column.add_child(spacer)
	column.add_child(button("Settings", settings))
	column.add_child(button("Help", help))
	return column


static func confirmation(title: String, consequence: String, recovery: String, action: String, confirm: Callable) -> ConfirmationDialog:
	if title.strip_edges().is_empty() or "are you sure" in title.to_lower() or not valid_label(action):
		return null
	for line in [consequence, recovery]:
		if line.strip_edges().is_empty() or not valid_hint(line):
			return null
	var dialog := ConfirmationDialog.new()
	dialog.title = title
	dialog.dialog_text = consequence + "\n" + recovery
	dialog.dialog_autowrap = true
	dialog.ok_button_text = action
	dialog.cancel_button_text = "Cancel"
	dialog.exclusive = true
	dialog.transient = true
	name_control(dialog.get_ok_button(), action)
	name_control(dialog.get_cancel_button(), "Cancel")
	dialog.get_ok_button().add_theme_stylebox_override("normal", style(V.SURFACES.overlay, 24, true))
	dialog.get_cancel_button().add_theme_stylebox_override("normal", style(V.SURFACES.rise, 24))
	dialog.about_to_popup.connect(func(): dialog.get_cancel_button().grab_focus.call_deferred())
	dialog.confirmed.connect(confirm)
	return dialog
