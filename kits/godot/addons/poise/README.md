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
