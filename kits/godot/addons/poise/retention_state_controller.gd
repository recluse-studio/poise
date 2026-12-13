extends Node
class_name PoiseRetentionState

const Values = preload("poise_values.gd")

## v0.1.2 working-vs-retained state controller.
## Distinguishes working edits, connected-pending commits, parked-recovery retry,
## and retained clean state while rejecting stale acknowledgments and preserving
## mid-flight edits.

enum State {
	RETAINED_CLEAN = 0,
	WORKING_UNCOMMITTED = 1,
	CONNECTED_PENDING = 2,
	PARKED_RECOVERY = 3,
	OUTCOME_UNKNOWN = 4,
}

const STATE_ICONS := {
	State.RETAINED_CLEAN: "sys.save",
	State.WORKING_UNCOMMITTED: "state.target",
	State.CONNECTED_PENDING: "state.target",
	State.PARKED_RECOVERY: "state.blocked",
	State.OUTCOME_UNKNOWN: "state.blocked",
}

const STATE_ACCESSIBLE_LABELS := {
	State.RETAINED_CLEAN: Values.ACCESS.retention.retainedClean,
	State.WORKING_UNCOMMITTED: Values.ACCESS.retention.workingUncommitted,
	State.CONNECTED_PENDING: Values.ACCESS.retention.connectedPending,
	State.PARKED_RECOVERY: Values.ACCESS.retention.parkedRecovery,
	State.OUTCOME_UNKNOWN: Values.ACCESS.retention.outcomeUnknown,
}

signal state_changed(new_state: int, revision: int)
signal stale_ack_rejected(received_token: int, expected_token: int)

var state: int = State.RETAINED_CLEAN
var revision: int = 0
var retained_revision: int = 0
var pending_token: int = 0
var _committed_revision: int = 0
var _next_token: int = 1


func mark_working_edit() -> int:
	revision += 1
	if state == State.RETAINED_CLEAN:
		_set_state(State.WORKING_UNCOMMITTED)
	return revision


func begin_commit() -> int:
	if pending_token != 0 or revision == retained_revision:
		return 0
	pending_token = _next_token
	_next_token += 1
	_committed_revision = revision
	_set_state(State.CONNECTED_PENDING)
	return pending_token


func lose_contact(token: int) -> bool:
	if token != pending_token or token <= 0:
		return false
	_set_state(State.OUTCOME_UNKNOWN)
	return true


func ack_commit(token: int) -> bool:
	if token != pending_token or token <= 0:
		stale_ack_rejected.emit(token, pending_token)
		return false
	retained_revision = _committed_revision
	pending_token = 0
	if revision == retained_revision:
		_set_state(State.RETAINED_CLEAN)
	else:
		# Newer edits arrived while commit was in flight: keep working state visible
		_set_state(State.WORKING_UNCOMMITTED)
	return true


func fail_commit(token: int) -> bool:
	if token != pending_token or token <= 0:
		stale_ack_rejected.emit(token, pending_token)
		return false
	pending_token = 0
	_set_state(State.PARKED_RECOVERY)
	return true


func retry_from_parked() -> int:
	if state != State.PARKED_RECOVERY:
		return 0
	return begin_commit()


func canonical_icon_id() -> String:
	return str(STATE_ICONS.get(state, "sys.save"))


func accessible_status_label() -> String:
	return str(STATE_ACCESSIBLE_LABELS.get(state, "Changes retained"))


func _set_state(new_state: int) -> void:
	if new_state == state:
		return
	state = new_state
	state_changed.emit(state, revision)
