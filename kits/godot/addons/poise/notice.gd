extends HBoxContainer
class_name PoiseNotice

## Host should keep another recovery route in history after this window closes.
const App = preload("app.gd")
signal undone
signal expired
var _label := App.text_line("")
var _undo := App.button("Undo")
var remaining := 0.0
var _hovered := false


func _init() -> void:
	add_child(_label)
	add_child(_undo)
	if "accessibility_live" in _label:
		_label.set("accessibility_live", 1)
	_undo.pressed.connect(func():
		if remaining > 0:
			_clear()
			undone.emit())
	_undo.mouse_entered.connect(func(): _hovered = true)
	_undo.mouse_exited.connect(func(): _hovered = false)
	_clear()


func show_result(message: String, undoable := true) -> bool:
	if message.strip_edges().is_empty() or not App.valid_hint(message):
		return false
	_label.text = message
	_undo.visible = undoable
	remaining = App.V.TIME.undo / 1000.0
	show()
	set_process(true)
	return true


func _clear() -> void:
	remaining = 0
	_hovered = false
	hide()
	set_process(false)


func _process(delta: float) -> void:
	if not is_visible_in_tree() or _hovered or _undo.has_focus():
		return
	remaining -= delta
	if remaining <= 0:
		_clear()
		expired.emit()
