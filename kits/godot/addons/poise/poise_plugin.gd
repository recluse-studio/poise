@tool
extends EditorPlugin

# The addon has no autoload or background process. The scene owns its state.
func _get_plugin_name() -> String:
	return "Poise"
