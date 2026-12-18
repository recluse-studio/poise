extends RefCounted
class_name PoiseAttentionPolicy

## One policy per visible workspace or play session. The host owns rendering
## and permissions. A true return is eligibility, never a notification send.
const Values = preload("poise_values.gd")

enum Mode { PRACTICE, LIVE, LOCAL, CONNECTED }

var mode: Mode:
	set(value):
		if mode != value:
			input_received()
		mode = value
var recording: bool = false:
	set(value):
		if recording and not value:
			input_received()
		recording = value
var allow_notice: bool = false
var away: bool = false:
	set(value):
		if away and not value:
			_notified = false
			input_received()
		away = value
var busy: bool = false:
	set(value):
		if busy != value:
			input_received()
		busy = value
var reduce_motion: bool = false:
	set(value):
		if reduce_motion and not value:
			input_received()
		reduce_motion = value

var _notified: bool = false
var _ms: int = 0
var _quiet_at: int = 0
var _questions: Array[String] = []
var _arrival: Dictionary = {}
var _bells: Dictionary = {}


func _init(activity: Mode = Mode.LOCAL) -> void:
	mode = activity


func advance(milliseconds: int) -> void:
	if milliseconds > 0:
		_ms += milliseconds


func input_received() -> void:
	_quiet_at = _ms + int(Values.TIME.pause)


func breathing_owner() -> String:
	if mode == Mode.LIVE or busy or recording or away or reduce_motion or _ms < _quiet_at or _questions.is_empty():
		return ""
	var key := _questions[0]
	return key if _ms - int(_arrival[key]) >= int(Values.TIME.pause) else ""


func waiting_count() -> int:
	return _questions.size()


func ask(key: String) -> bool:
	if key.strip_edges().is_empty() or _arrival.has(key):
		return false
	_questions.append(key)
	_arrival[key] = _ms
	return _notice()


func resolve(key: String) -> void:
	if _arrival.erase(key):
		_questions.erase(key)
		input_received()


func request_bell(key: String, enabled: bool = true) -> void:
	if enabled and not key.strip_edges().is_empty():
		_bells[key] = true
	else:
		_bells.erase(key)


func complete(key: String) -> bool:
	if _arrival.has(key) or not _bells.erase(key):
		return false
	return _notice()


func _notice() -> bool:
	if mode not in [Mode.LOCAL, Mode.CONNECTED] or not away or busy or recording or not allow_notice or _notified:
		return false
	_notified = true
	return true
