extends Node
class_name PoiseHintLadder

const Values = preload("poise_values.gd")

## Only an explicitly chosen, interruptible practice lesson can advance on a clock.
## PULSE remains the public identifier for the first, now steady, highlight.
##   Step 0 (IDLE):       0s stillness window; no cue shown
##   Step 1 (PULSE):      10.0s idle OR 3 consecutive wrong attempts
##   Step 2 (SPOTLIGHT):  +8.0s after Step 1 (18.0s total idle)
##   Step 3 (GHOST_HAND): +8.0s after Step 2 (26.0s total idle)
## Auto-retires after 2 unaided successes while preserving explicit manual help escape.

enum Step {
	IDLE = 0,
	PULSE = 1,
	SPOTLIGHT = 2,
	GHOST_HAND = 3,
}

const STEP_NAMES := {
	Step.IDLE: "idle",
	Step.PULSE: "pulse",
	Step.SPOTLIGHT: "spotlight",
	Step.GHOST_HAND: "ghost_hand",
}

const ACCESSIBLE_CUES := Values.ACCESS.lessonHints

const PULSE_DELAY_S: float = Values.LESSON.firstHint / 1000.0
const SPOTLIGHT_DELAY_S: float = PULSE_DELAY_S + Values.LESSON.nextHint / 1000.0
const GHOST_HAND_DELAY_S: float = SPOTLIGHT_DELAY_S + Values.LESSON.nextHint / 1000.0
const WRONG_ATTEMPT_THRESHOLD: int = Values.LESSON.misses
const UNAIDED_RETIRE_THRESHOLD: int = Values.LESSON.mastery

signal cue_changed(step: int, cue_name: String)
signal ladder_retired(unaided_count: int)

var reduce_motion: bool = false
var guided_lesson: bool = false:
	set(value):
		guided_lesson = value
		if not value:
			reset_turn()

var current_step: int = Step.IDLE
var idle_seconds: float = 0.0
var wrong_attempts: int = 0
var unaided_successes: int = 0
var retired: bool = false
var manual_override_active: bool = false


func advance(delta: float) -> int:
	if not guided_lesson or delta <= 0.0 or not is_finite(delta):
		return current_step
	if retired and not manual_override_active:
		return current_step
	idle_seconds += delta
	_evaluate_escalation()
	return current_step


func record_wrong_attempt() -> int:
	if not guided_lesson:
		return current_step
	wrong_attempts += 1
	if not retired and current_step == Step.IDLE and wrong_attempts >= WRONG_ATTEMPT_THRESHOLD:
		_set_step(Step.PULSE)
		if idle_seconds < PULSE_DELAY_S:
			idle_seconds = PULSE_DELAY_S
	return current_step


func record_success(aided: bool = false) -> void:
	if not aided and current_step == Step.IDLE and not manual_override_active:
		unaided_successes += 1
		if unaided_successes >= UNAIDED_RETIRE_THRESHOLD and not retired:
			retired = true
			ladder_retired.emit(unaided_successes)
	reset_turn()


func request_manual_help() -> int:
	# Explicit user help escape remains available even after auto-retirement (A3/WUI-R20)
	manual_override_active = true
	if current_step < Step.GHOST_HAND:
		_set_step(current_step + 1)
	return current_step


func reset_turn() -> void:
	idle_seconds = 0.0
	wrong_attempts = 0
	manual_override_active = false
	_set_step(Step.IDLE)


func uses_looping_animation() -> bool:
	return false


func cue_name() -> String:
	return str(STEP_NAMES.get(current_step, "idle"))


func accessible_announcement() -> String:
	return str(ACCESSIBLE_CUES[current_step])


func _evaluate_escalation() -> void:
	if manual_override_active:
		return
	var next_step: int = Step.IDLE
	if idle_seconds >= GHOST_HAND_DELAY_S:
		next_step = Step.GHOST_HAND
	elif idle_seconds >= SPOTLIGHT_DELAY_S:
		next_step = Step.SPOTLIGHT
	elif idle_seconds >= PULSE_DELAY_S or wrong_attempts >= WRONG_ATTEMPT_THRESHOLD:
		next_step = Step.PULSE
	if next_step > current_step:
		_set_step(next_step)


func _set_step(new_step: int) -> void:
	if new_step == current_step:
		return
	current_step = new_step
	cue_changed.emit(current_step, cue_name())
