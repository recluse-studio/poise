extends VBoxContainer
class_name PoiseRoomLayout

## Only one instance of each panel. Folding preserves its selection, draft and scroll.
const App = preload("app.gd")
var tools := HBoxContainer.new()
var columns := HBoxContainer.new()
var navigation := App.button("Navigation")
var inspect := App.button("Details")
var rail: Control
var workspace: Control
var detail: Control
var mode := 0
var _open := ""


func _init() -> void:
	tools.add_child(navigation)
	tools.add_child(inspect)
	for item in [navigation, inspect]:
		item.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	columns.size_flags_vertical = Control.SIZE_EXPAND_FILL
	columns.add_theme_constant_override("separation", 20)
	add_child(tools)
	add_child(columns)
	navigation.pressed.connect(_toggle.bind("rail"))
	inspect.pressed.connect(_toggle.bind("detail"))
	resized.connect(_reflow)


func configure(side: Control, work: Control, information: Control = null) -> void:
	rail = side
	workspace = work
	detail = information
	rail.custom_minimum_size.x = 180
	workspace.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	columns.add_child(rail)
	columns.add_child(workspace)
	if detail:
		detail.custom_minimum_size.x = 240
		columns.add_child(detail)
	_reflow()


func _toggle(which: String) -> void:
	_open = "" if _open == which else which
	_reflow()


func _reflow() -> void:
	if not workspace:
		return
	var count := 1 if size.x <= App.V.GEOMETRY.singleColumn else (2 if size.x < App.V.GEOMETRY.columnFold else 3)
	if count != mode:
		mode = count
		_open = ""
	navigation.visible = mode == 1
	inspect.visible = detail != null and mode < 3
	tools.visible = navigation.visible or inspect.visible
	navigation.text = "Back" if _open == "rail" else "Navigation"
	inspect.text = "Back" if _open == "detail" else "Details"
	rail.visible = (mode > 1 and _open == "") or _open == "rail"
	if detail:
		detail.visible = mode == 3 or _open == "detail"
	workspace.visible = _open == ""
	for pane in [rail, detail]:
		if pane:
			pane.size_flags_horizontal = Control.SIZE_FILL if _open == "" else Control.SIZE_EXPAND_FILL


func _unhandled_input(event: InputEvent) -> void:
	if _open != "" and is_visible_in_tree() and event.is_action_pressed("ui_cancel"):
		_toggle(_open)
		get_viewport().set_input_as_handled()
