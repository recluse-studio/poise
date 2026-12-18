extends SceneTree

const Policy = preload("res://addons/poise/attention_policy.gd")
const Hints = preload("res://addons/poise/hint_ladder_controller.gd")
const Document = preload("res://addons/poise/retention_state_controller.gd")


func _initialize() -> void:
	var path := ProjectSettings.globalize_path("res://").path_join("../../spec/traces.json")
	var traces = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not traces is Array or traces.is_empty():
		quit(1)
		return
	var failed := false
	for trace in traces:
		var policy := Policy.new()
		var hints := Hints.new()
		var doc := Document.new()
		var state := {"moves":0, "paused":false}
		var snapshot := ""
		var proposals := PackedStringArray()
		var pending := 0
		var token := 0
		for event in trace[1]:
			var parts: PackedStringArray = event.split(" ")
			var arg := parts[-1]
			match parts[0]:
				"live": policy.mode = Policy.Mode.LIVE
				"ask":
					for i in int(arg):
						policy.ask("q"+str(i))
				"finish": policy.complete("q0")
				"reduce": policy.reduce_motion = true
				"wait":
					policy.advance(int(arg))
					hints.advance(float(arg)/1000.0)
				"lesson": hints.guided_lesson = true
				"near": pass
				"miss": hints.record_wrong_attempt()
				"win": hints.record_success()
				"act":
					if not state.paused:
						state.moves += 1
					hints.reset_turn()
				"disconnect": state.paused = true
				"resume":
					state.paused = false
					state.player = arg
				"work":
					state.context = arg
					policy.busy = true
				"edit": doc.mark_working_edit()
				"save":
					pending = doc.revision
					token = doc.begin_commit()
				"ack": doc.ack_commit(token)
				"lost":
					if doc.lose_contact(token) and doc.state == Document.State.OUTCOME_UNKNOWN and doc.pending_token == token:
						state.unknown = pending
				"cite": state.source = arg
				"change": state.stale = state.source != arg
				"propose": proposals.append(arg)
				"close":
					snapshot = JSON.stringify(state)
					state.clear()
				"open": state = JSON.parse_string(snapshot)
				_: failed = true
		state.owner = policy.breathing_owner()
		state.waiting = policy.waiting_count()
		state.hint = hints.current_step
		state.retired = hints.retired
		state.revision = doc.revision
		state.retained = doc.retained_revision
		state.proposals = ",".join(proposals)
		for key in trace[2]:
			if str(state.get(key)) != trace[2][key]:
				failed = true
				printerr(trace[0], " ", key, " ", state.get(key))
		hints.free()
		doc.free()
	print("Replayed ", traces.size(), " sessions")
	quit(int(failed))
