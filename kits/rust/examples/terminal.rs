mod common;
use crossterm::event::{self, Event, KeyCode, KeyModifiers};
use poise_ui::{
    tui::{self, Palette, PoiseTerminal},
    Focus, Kind,
};
use std::{
    io::{self, IsTerminal},
    path::Path,
    time::Duration,
};

fn snapshots(folder: &Path) -> io::Result<()> {
    std::fs::create_dir_all(folder)?;
    for (id, page, width, height) in [
        ("workspace-normal", Kind::Workspace, 100, 30),
        ("workspace-narrow", Kind::Workspace, 40, 20),
        ("workspace-large-text", Kind::Workspace, 50, 15),
        ("empty-or-first-run", Kind::FirstRun, 80, 24),
        ("settings-aligned", Kind::Settings, 80, 24),
        ("menus-and-rail", Kind::Menu, 80, 24),
        ("overlays-and-confirmations", Kind::Confirmation, 80, 24),
    ] {
        let mut app = common::Notebook::default();
        app.page = Some(page);
        let surface = app.view();
        surface.validate().expect("valid screen");
        let mut terminal =
            ratatui::Terminal::new(ratatui::backend::TestBackend::new(width, height))?;
        let focus = Focus::default();
        terminal.draw(|frame| {
            frame.render_widget(PoiseTerminal::new(&surface, &focus), frame.area())
        })?;
        let cells = terminal.backend().buffer();
        let mut text = String::new();
        for y in 0..height {
            for x in 0..width {
                text.push_str(cells[(x, y)].symbol());
            }
            text.push('\n');
        }
        std::fs::write(folder.join(format!("{id}.txt")), text)?;
    }
    Ok(())
}

fn run(terminal: &mut ratatui::DefaultTerminal) -> io::Result<()> {
    let mut app = common::Notebook::default();
    let mut focus = Focus::default();
    let color = std::env::var_os("NO_COLOR").is_none()
        && matches!(
            std::env::var("COLORTERM").as_deref(),
            Ok("truecolor" | "24bit")
        );
    loop {
        app.tick();
        let surface = app.view();
        surface.validate().expect("valid notebook content");
        terminal.draw(|frame| {
            let mut widget = PoiseTerminal::new(&surface, &focus);
            if color {
                widget.palette = Palette::TrueColor;
            }
            frame.render_widget(widget, frame.area());
        })?;
        if app.removed.is_some() && !event::poll(Duration::from_millis(150))? {
            continue;
        }
        if let Event::Key(input) = event::read()? {
            if input.code == KeyCode::Char('q')
                || (input.code == KeyCode::Char('c')
                    && input.modifiers.contains(KeyModifiers::CONTROL))
            {
                return Ok(());
            }
            if let Some(event) = tui::key(input).and_then(|key| focus.input(&surface, key)) {
                app.handle(event);
                if app.view().kind != surface.kind {
                    focus = Focus::default();
                }
            }
        }
    }
}
fn main() -> io::Result<()> {
    let args: Vec<_> = std::env::args_os().collect();
    if args.len() == 3 && args[1] == "--snapshots" {
        return snapshots(Path::new(&args[2]));
    }
    if !io::stdout().is_terminal() || !io::stdin().is_terminal() {
        let surface = common::Notebook::default().view();
        println!(
            "{}",
            PoiseTerminal::new(&surface, &Focus::default())
                .layout(80, 24)
                .plain()
        );
        return Ok(());
    }
    let mut terminal = ratatui::init();
    let result = run(&mut terminal);
    ratatui::restore();
    result
}
