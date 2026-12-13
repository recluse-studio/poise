extends SceneTree

const Scene = preload("res://addons/poise/Orientation.tscn")
const V = preload("res://addons/poise/poise_values.gd")
const Attention = preload("res://addons/poise/attention_policy.gd")
const Hints = preload("res://addons/poise/hint_ladder_controller.gd")
const Retention = preload("res://addons/poise/retention_state_controller.gd")
const Book = preload("res://addons/poise/chapters.gd")
var checks := 0
var failures := 0


func _initialize() -> void:
	run.call_deferred()


func check(value: bool, tag: String) -> void:
	checks += 1
	if not value:
		failures += 1
		printerr("FAIL ", tag)


func key(code: Key, shift := false) -> void:
	for down in [true, false]:
		var event := InputEventKey.new()
		event.keycode = code
		event.shift_pressed = shift
		event.pressed = down
		Input.parse_input_event(event)
		await process_frame


func run() -> void:
	var demo = Scene.instantiate()
	root.add_child(demo)
	await process_frame
	check(demo.tile.has_focus(), "Initial keyboard focus")
	check(demo.tile.text.is_empty() and demo.book.text.is_empty() and not demo.reader.visible, "Wordless entry")
	check(demo.tile.waiting and demo.tile.is_processing(), "Waiting")
	check(demo.tile.accessibility_name == V.OPENING[0].label and demo.book.accessibility_name == V.ACCESS.skip, "Spoken names")
	var count := 0
	for key in V.LABELS:
		var texture = demo.tile.texture_for(key)
		check(texture != null and texture.get_size().x >= 24, "Drawing " + key)
		check(not V.LABELS[key].is_empty(), "Name " + key)
		if "." in key:
			count += 1
	check(count == 29, "29 marks")
	for name in ["sys.motion", "sys.hint", "sys.sound"]:
		check(demo.tile.texture_for(name + "-off") != null, "Off state")
	demo.tile._process(2.0)
	check(is_equal_approx(demo.tile._ink, 1.0), "Bright at two seconds")
	demo.tile._process(2.0)
	check(is_equal_approx(demo.tile._ink, V.LUMINANCE.breathLow), "Four seconds")
	demo.advance(30000)
	check(demo.hint_level == 0, "No idle teaching")
	demo.tile.pressed.emit()
	check(demo.tile.mark_id == "act.place" and not demo.tile.waiting, "Preview")
	demo.tile._process(0.14)
	check(is_equal_approx(demo.tile._wash, V.LUMINANCE.pressWash), "140 ms contact")
	demo.tile._process(0.6)
	check(is_equal_approx(demo.tile._wash, V.LUMINANCE.wash), "600 ms settle")
	demo.suspend(true)
	demo.advance(27000)
	check(demo.hint_level == 0, "Pause when inactive")
	demo.suspend(false)
	for delta in [9999, 1, 8000, 8000]:
		demo.advance(delta)
		var level: int = [9999, 10000, 18000, 26000].find(int(demo.elapsed_ms))
		check(demo.hint_level == level and demo.tile.hint_marks.size() == [0,0,1,3][level], "Hint " + str(level))
	demo.tile._process(0.6)
	check(is_equal_approx(demo.tile._wash, V.LUMINANCE.hintWash), "Preview hint settles in place")
	demo.tile.pressed.emit()
	check(demo.tile.mark_id == "sys.undo" and demo.tile.effect == "placed" and demo.hint_level == 0, "Commit")
	demo.tile._process(0.75)
	var committed: float = demo.tile._wash
	demo.advance(V.LESSON.firstHint)
	demo.tile._process(0.6)
	check(demo.tile._wash > committed and demo.tile.hinted, "Hint remains visible after placement")
	check(demo.tile.spoken_result == V.ACCESS.hints[1], "Hint has a spoken equivalent")
	check(not demo.tile.is_processing(), "Hint stays still after settling")
	demo.tile.pressed.emit()
	check(not demo.tile.hinted, "Clear the hint on action")
	check(demo.tile.mark_id == "act.place" and demo.tile.effect == "", "Undo")
	demo.advance(1000)
	check(demo.reading and demo.reader.visible and demo.reader._first.has_focus(), "Reading focus")
	check(Book.html().get_string_from_utf8().contains("archive/read/unified") and Book.PAGES.size() == 21, "Offline reader")
	demo.reduce_motion = true
	demo.replay()
	check(not demo.tile.is_processing(), "Still equivalent")
	demo.high_contrast = true
	demo.activate()
	demo.advance(V.LESSON.firstHint)
	check(demo.tile._wash > V.LUMINANCE.contrastWash and not demo.tile.is_processing(), "Still high contrast hint")
	demo.high_contrast = false
	for i in range(4):
		demo.replay()
		for j in range(i):
			demo.activate()
		check(demo.tile.accessibility_name == V.OPENING[i].label, "Voice parity")
		demo.book.pressed.emit()
		check(demo.reader.visible and not demo.tile.visible, "Skip")
	demo.replay()
	await key(KEY_TAB)
	check(demo.book.has_focus(), "Tab reaches the book")
	await key(KEY_TAB, true)
	check(demo.tile.has_focus(), "Shift Tab returns to the tile")
	await key(KEY_ENTER)
	check(demo.position_index == 1, "Enter previews")
	await key(KEY_SPACE)
	check(demo.position_index == 2, "Space commits")
	await key(KEY_ENTER)
	check(demo.position_index == 3, "Enter undoes")
	demo.advance(1000)
	check(demo.reader.visible, "Keyboard reaches the book")
	demo.replay()
	await key(KEY_ESCAPE)
	check(demo.reader.visible, "Escape opens the book")
	var toggle = preload("res://addons/poise/tile.gd").new()
	toggle.configure("sys.sound", "", "", true)
	root.add_child(toggle)
	check(toggle.mark_id == "sys.sound-off" and toggle.spoken_result == V.ACCESS.off, "Initial off state")
	toggle.free()
	var policy = Attention.new()
	policy.ask("page")
	policy.ask("chart")
	policy.advance(2000)
	check(policy.breathing_owner() == "page", "Oldest question")
	policy.recording = true
	check(policy.breathing_owner().is_empty(), "Protected input")
	var controller = Hints.new()
	check(controller.accessible_announcement() == V.ACCESS.lessonHints[0], "Lesson announcement")
	check(controller.advance(27.0) == 0, "Ordinary idle")
	controller.guided_lesson = true
	check(controller.advance(26.0) == 3, "Chosen lesson")
	var state = Retention.new()
	state.mark_working_edit()
	var token: int = state.begin_commit()
	state.mark_working_edit()
	state.lose_contact(token)
	check(state.begin_commit() == 0 and not state.ack_commit(token+1), "Lost reply")
	check(state.ack_commit(token) and state.retained_revision == 1 and state.revision == 2, "Draft preserved")
	check(V.LABELS.has(state.canonical_icon_id()), "Draft name")
	controller.free()
	state.free()
	demo.free()
	print("POISE GODOT ", checks, " checks, ", failures, " failures")
	quit(1 if failures else 0)
