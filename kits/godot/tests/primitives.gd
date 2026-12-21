extends SceneTree

const App = preload("res://addons/poise/app.gd")
const Page = preload("res://addons/poise/settings_page.gd")
const Corner = preload("res://addons/poise/corner_control.gd")
const Menu = preload("res://addons/poise/menu.gd")
const Notice = preload("res://addons/poise/notice.gd")
const Room = preload("res://addons/poise/room_layout.gd")
var checks := 0
var failures := 0
var events := []


func _initialize() -> void:
	run.call_deferred()


func check(value: bool, tag: String) -> void:
	checks += 1
	if not value:
		failures += 1
		printerr("FAIL ", tag)


func key(code: Key) -> void:
	for down in [true, false]:
		var event := InputEventKey.new()
		event.keycode = code
		event.pressed = down
		Input.parse_input_event(event)
		await process_frame


func run() -> void:
	var controls := [
		{"id":"sound", "label":"Sound", "value":true},
		{"id":"page", "label":"Page size", "kind":"picker", "choices":["Letter", "A4"]},
		{"id":"volume", "label":"Volume", "kind":"slider"},
		{"id":"save", "label":"Save copy", "kind":"action"}
	]
	var sections := [{"title":"Work", "controls":controls}]
	check(App.settings_problems(sections, true).is_empty(), "Good settings")
	check(not App.settings_problems(sections, false).is_empty(), "Reset after three controls")
	check(not App.settings_problems([{"title":"More", "controls":[{"id":"motion","label":"Reduce motion"}]}], true).is_empty(), "System setting")
	check(not App.settings_problems([{"title":"Work", "controls":controls + controls}], true).is_empty(), "Crowded section")
	var page := Page.new()
	check(page.configure(sections), "Settings configured")
	page.size = Vector2(340, 480)
	root.add_child(page)
	page.changed.connect(func(id, value): events.append([id, value]))
	page.action.connect(func(id): events.append(id))
	page.reset_requested.connect(func(): events.append("reset"))
	page.how_it_works.connect(func(): events.append("guide"))
	await process_frame
	await process_frame
	for field in page.fields.values():
		check(field.size.y >= 60 and field.size.x >= 60, "Touch targets")
	check(page.get_child(0).size.x <= 340, "No horizontal clipping")
	page.fields.sound.button_pressed = false
	page.fields.volume.value = 0.5
	page.fields.page.item_selected.emit(1)
	page.fields.save.pressed.emit()
	page.get_child(0).get_child(-2).pressed.emit()
	page.get_child(0).get_child(-1).pressed.emit()
	check(events == [["sound",false],["volume",0.5],["page",1],"save","guide","reset"], "Host settings bindings")
	page.hide()
	var trigger := App.button("Sort notes")
	root.add_child(trigger)
	var items := [{"id":"date", "label":"By date"}, {"id":"size", "label":"By size", "disabled":true}, {"id":"name", "label":"By name"}]
	check(not App.menu_problems([{"id":"help","label":"Help"}]).is_empty(), "Help stays direct")
	check(not App.menu_problems([{"id":"list","label":"List","items":items}]).is_empty(), "Flat menu")
	check(not App.menu_problems(items + items + items).is_empty(), "Menu caps")
	var menu := Menu.new()
	root.add_child(menu)
	check(menu.configure(items), "Valid menu")
	menu.selected.connect(func(id): events.append(id))
	menu.open_from(trigger)
	await process_frame
	check(menu.choices[0].has_focus(), "Menu initial focus")
	await key(KEY_DOWN)
	check(menu.choices[1].has_focus(), "Skip disabled actions")
	await key(KEY_DOWN)
	check(menu.choices[0].has_focus(), "Menu wraps")
	await key(KEY_ENTER)
	check(trigger.has_focus() and not menu.visible and events.back() == "date", "Command restores focus")
	menu.open_from(trigger, true)
	await key(KEY_ESCAPE)
	check(trigger.has_focus() and not menu.visible, "Escape restores focus")
	var corner := Corner.new()
	root.add_child(corner)
	var actions := [{"id":"save","label":"Save note","mark":"sys.save"},{"id":"undo","label":"Undo change","mark":"sys.undo"}]
	var options := [{"id":"guide","label":"How it works","mark":"sys.hint"}]
	check(not corner.configure(actions, [{"id":"x","mark":"game.sword","label":"Go"}]), "Only shared marks")
	check(corner.configure(actions, options), "Corner configured")
	corner.activated.connect(func(id): events.append(id))
	await process_frame
	check(corner.primary.get_child(-1).mark_id == "sys.save", "Right handed")
	corner.handle.grab_focus()
	await key(KEY_SPACE)
	check(corner.secondary.visible and corner.secondary.get_child(0).has_focus(), "Keyboard reveal")
	await key(KEY_ESCAPE)
	check(not corner.secondary.visible and corner.handle.has_focus(), "Back from options")
	check(corner.configure(actions, options, true) and corner.primary.get_child(0).mark_id == "sys.save", "Mirror the action order")
	corner.set_expanded(true)
	corner.secondary.get_child(0).pressed.emit()
	check(events.back() == "guide" and not corner.secondary.visible, "One secondary action")
	check(Corner.flick(Vector2(0,-36),200) == 1 and Corner.flick(Vector2(0,65),800) == -1, "Flick and drag")
	check(Corner.flick(Vector2(90,-40),150) == 0 and Corner.flick(Vector2(0,-40),500) == 0, "Reject stray movement")
	corner.hide()
	var notice := Notice.new()
	root.add_child(notice)
	notice.undone.connect(func(): events.append("undo"))
	notice.expired.connect(func(): events.append("expired"))
	check(notice.show_result("Note moved.") and notice.remaining == 8, "Undo window")
	notice.get_child(1).grab_focus()
	notice._process(10)
	check(notice.remaining == 8, "Pause while focused")
	notice.get_child(1).pressed.emit()
	check(not notice.visible and events.back() == "undo", "Undo once")
	notice.show_result("Note saved.", false)
	notice._process(9)
	check(not notice.visible and events.back() == "expired", "Notice expiry")
	check(App.confirmation("Are you sure?", "", "", "OK", func(): pass) == null, "Vague confirmation rejected")
	var modal := App.confirmation("Archive note?", "The note leaves this list.", "Open Archive to restore it.", "Archive note", func(): events.append("confirm"))
	root.add_child(modal)
	check(modal.get_ok_button().text == "Archive note" and modal.get_cancel_button().text == "Cancel", "Confirmation actions")
	modal.confirmed.emit()
	check(events.back() == "confirm", "Confirmation host action")
	var room := Room.new()
	var work := App.field("Title", "Draft")
	root.add_child(room)
	room.size = Vector2(1100,480)
	room.configure(App.rail([],func(): pass, func(): pass), work, App.empty_state("Details", "Choose a note.", "Open notes", func(): pass))
	await process_frame
	check(room.mode == 3 and room.detail.visible and room.rail.visible, "Three panes")
	room.size.x = 820
	await process_frame
	check(room.mode == 2 and not room.detail.visible and room.inspect.visible, "Fold inspector")
	room.size.x = 380
	await process_frame
	check(room.mode == 1 and not room.rail.visible and room.navigation.visible, "Single pane")
	room.inspect.pressed.emit()
	check(room.detail.visible and not work.visible, "Details reachable")
	await key(KEY_ESCAPE)
	check(work.visible and work.text == "Draft", "Draft preserved")
	print("Poise Godot app controls: ", checks, " checks, ", failures, " failures")
	quit(1 if failures else 0)
