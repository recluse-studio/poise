extends PanelContainer
class_name PoiseMenu

## Embed above the current room. Pass the trigger to open_from for focus return.
const App = preload("app.gd")
signal selected(id: String)
signal dismissed
var problems := PackedStringArray()
var choices: Array[Button] = []
var _trigger: Control


func configure(items: Array) -> bool:
	problems = App.menu_problems(items)
	if items.all(func(item): return item.get("disabled", false)):
		problems.append("Offer a reachable action.")
	if not problems.is_empty():
		return false
	hide()
	for old in get_children():
		remove_child(old)
		old.queue_free()
	choices.clear()
	add_theme_stylebox_override("panel", App.style(App.V.SURFACES.overlay, App.V.RADIUS.sheet))
	var scroll := ScrollContainer.new()
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	scroll.follow_focus = true
	add_child(scroll)
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.add_child(list)
	for item in items:
		var option := App.button(item.label, _choose.bind(item.id))
		option.alignment = HORIZONTAL_ALIGNMENT_LEFT
		option.disabled = item.get("disabled", false)
		list.add_child(option)
		if not option.disabled:
			choices.append(option)
		else:
			option.focus_mode = Control.FOCUS_NONE
	for index in choices.size():
		var option := choices[index]
		option.focus_neighbor_top = option.get_path_to(choices[index - 1])
		option.focus_neighbor_bottom = option.get_path_to(choices[(index + 1) % choices.size()])
	return true


func open_from(trigger: Control, last := false) -> void:
	if choices.is_empty():
		return
	_trigger = trigger
	var bounds := get_viewport_rect().size
	size = Vector2(minf(300, bounds.x - 24), minf(24 + get_child(0).get_child(0).get_child_count() * 64, bounds.y - 24))
	var anchor := trigger.get_global_rect()
	global_position = (anchor.position + Vector2(0, anchor.size.y)).clamp(Vector2.ONE * 12, bounds - size - Vector2.ONE * 12)
	show()
	move_to_front()
	choices[-1 if last else 0].grab_focus()


func close() -> void:
	if not visible:
		return
	hide()
	if is_instance_valid(_trigger) and _trigger.is_visible_in_tree():
		_trigger.grab_focus()
	dismissed.emit()


func _choose(id: String) -> void:
	close()
	selected.emit(id)


func _input(event: InputEvent) -> void:
	if not is_visible_in_tree():
		return
	if event.is_action_pressed("ui_cancel") or event.is_action_pressed("ui_focus_next") or event.is_action_pressed("ui_focus_prev"):
		close()
	elif event.is_action_pressed("ui_home"):
		choices[0].grab_focus()
	elif event.is_action_pressed("ui_end"):
		choices[-1].grab_focus()
	elif (event is InputEventMouseButton or event is InputEventScreenTouch) and event.pressed and not get_global_rect().has_point(event.position):
		close()
	else:
		return
	get_viewport().set_input_as_handled()
