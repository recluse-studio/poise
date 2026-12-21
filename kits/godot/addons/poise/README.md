# Poise for Godot 4

Copy this directory to `res://addons/poise/` or use `poise sync . --runtime godot`. Open `Orientation.tscn` or instance it as a full-screen Control. The plugin needs no autoload. Set `reduce_motion` and `high_contrast` from the host’s accessibility settings.

```gdscript
const Tile = preload("res://addons/poise/tile.gd")

func _ready() -> void:
    var undo := Tile.new()
    add_child(undo)
    undo.configure("sys.undo", "Undo placement")
    undo.pressed.connect(restore_piece)
```

Use `respond()` on contact and `configure()` when the object changes. The host owns the undo operation. The scene emits `step_changed` and `book_entered`. It includes a native chapter guide and a local HTML edition it can open in the system browser. It needs no network connection.

Use an engine with native accessibility properties for screen-reader output. An earlier 4.x host must forward `spoken_name`, `spoken_result` and result signals to its assistive adapter. Check that route on the target device. The automated native tests use Godot 4.7.2. The embedded private edition carries its own license texts.

## App primitives

For full Godot applications and microapps, compose the Poise app controls alongside `tile.gd` and `Orientation.tscn`:

- `room_layout.gd` — Adaptive workspace and sidebar layout that collapses cleanly at narrow widths.
- `settings_page.gd` — Aligned settings shell with built-in How it works, Reset to Defaults, and section/control budget validation.
- `menu.gd` — Capped action menu (<= 8 items, no nested submenus, never buries Help or Settings).
- `notice.gd` — Plain-language 8-second undo/status notice and destructive confirmation support.
- `corner_control.gd` — Universal bottom-corner one-thumb control with 44pt/60pt hit targets and handedness mirroring.
- `app.gd` — Shared Poise app contracts, copy checks, and host helpers.

Run `godot --headless --path kits/godot --script tests/primitives.gd` in a source checkout to verify all 41 primitive checks.
