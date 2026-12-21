# Poise for Rust (GUI and TUI)

`poise-ui` brings Poise’s interaction contracts, self-validating budgets, and calm UI primitives to Rust desktop apps (`egui`) and terminal apps (`ratatui`). Sync it into a project with `poise sync . --runtime rust` or adopt directly with `poise adopt . --platform gui` / `poise adopt . --platform tui`.

## Features

- **Default (contracts only):** Zero-dependency layout budgets, settings budgets (max 5 sections, 6 controls per section, 15 total, reset required at 3+), capped menus (max 8 items, no nested submenus, no buried Help/Settings), calm copy validation, confirmation consequence/recovery rules, orientation, and focus preservation.
- **`gui` / `desktop` (`egui` + `eframe` + AccessKit):** Real monochrome Poise controls with 44pt/60pt target floors, aligned settings rows, capped menus, and AccessKit semantics.
- **`tui` / `terminal` (`ratatui` + `crossterm`):** Steady plain-text terminal surfaces with cell-bound layouts, explicit `> ` focus markers, narrow (<= 40 cols) and zoomed (<= 50x15) reflow, and zero raw escape-code replay.

## Run tests and examples

```sh
cargo test --manifest-path kits/rust/Cargo.toml --all-features
cargo run --manifest-path kits/rust/Cargo.toml --example terminal --features terminal
cargo run --manifest-path kits/rust/Cargo.toml --example desktop --features desktop
```

## Verify terminal frames with Poise

Generate a TUI sweep pack and verify captured plain-text cell frames:

```sh
poise sweep path/to/tui --interface tui --output poise-sweep
poise sweep --capture poise-sweep --terminal path/to/frames
poise sweep --verify poise-sweep
```
