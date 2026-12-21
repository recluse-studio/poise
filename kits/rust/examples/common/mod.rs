//! One application state for both examples. Poise never persists host data.
use poise_ui::{Action, Event, Kind, Role, Section, Surface, UNDO_WINDOW};
use std::time::Instant;

#[derive(Default)]
pub struct Notebook {
    pub page: Option<Kind>,
    pub removed: Option<Instant>,
    pub empty: bool,
    wrap: bool,
    spacing: bool,
    wide: bool,
}

impl Notebook {
    pub fn view(&self) -> Surface<'static> {
        match self.page.unwrap_or(Kind::Workspace) {
            Kind::Settings => Surface::new(Kind::Settings, "Settings")
                .section(Section::new(
                    "Reading",
                    vec![
                        Action::new("wrap", "Wrap lines").role(Role::Toggle(self.wrap)),
                        Action::new("spacing", "Extra line spacing")
                            .role(Role::Toggle(self.spacing)),
                        Action::new("width", "Page width").choice(if self.wide {
                            "Wide"
                        } else {
                            "Reading"
                        }),
                    ],
                ))
                .action(Action::new("reset", "Reset to defaults").role(Role::Reset))
                .action(Action::new("help", "How it works").role(Role::Help))
                .action(Action::new("back", "Done")),
            Kind::Menu => Surface::new(Kind::Menu, "Note actions")
                .action(Action::new("back", "Read note"))
                .action(Action::new("remove", "Remove note")),
            Kind::Confirmation => Surface::confirmation(
                "Remove this note?",
                "The note leaves this notebook.",
                "You can undo this for eight seconds.",
                Action::new("confirm", "Remove note"),
            ),
            Kind::FirstRun | Kind::Help => Surface::first_run(
                "Field notes",
                "Keep a notebook on this device.",
                &[
                    "Read the selected note.",
                    "Choose Note actions to remove it.",
                ],
                self.page == Some(Kind::Help),
            ),
            _ if self.removed.is_some() => Surface::new(Kind::Notice, "Note removed.")
                .action(Action::new("undo", "Undo").role(Role::Undo))
                .action(Action::new("dismiss", "Dismiss")),
            _ if self.empty => Surface::new(Kind::Empty, "A blank notebook")
                .line("Start with a new note.")
                .action(Action::new("new", "New note").role(Role::Primary)),
            _ => Surface::new(Kind::Workspace, "North shore")
                .line("A low tide left the rocks bare.")
                .action(Action::new("menu", "Note actions").role(Role::Primary))
                .action(Action::new("settings", "Settings").role(Role::Settings))
                .action(Action::new("help", "Help").role(Role::Help)),
        }
    }
    pub fn tick(&mut self) {
        if self.removed.is_some_and(|t| t.elapsed() >= UNDO_WINDOW) {
            self.removed = None;
        }
    }
    pub fn handle(&mut self, event: Event<'_>) {
        self.tick();
        let previous = self.page.take();
        match event {
            Event::Help | Event::Action("help") => self.page = Some(Kind::Help),
            Event::Settings | Event::Action("settings") => self.page = Some(Kind::Settings),
            Event::Action("menu") => self.page = Some(Kind::Menu),
            Event::Action("remove") => self.page = Some(Kind::Confirmation),
            Event::Action("wrap" | "width" | "spacing" | "reset") => {
                self.page = previous;
                match event {
                    Event::Action("wrap") => self.wrap = !self.wrap,
                    Event::Action("width") => self.wide = !self.wide,
                    Event::Action("spacing") => self.spacing = !self.spacing,
                    _ => {
                        self.wrap = false;
                        self.wide = false;
                        self.spacing = false;
                    }
                }
            }
            Event::Action("confirm") => {
                self.removed = Some(Instant::now());
                self.empty = true;
            }
            Event::Action("undo") if self.removed.take().is_some() => self.empty = false,
            Event::Action("new") => self.empty = false,
            Event::Action("dismiss") => self.removed = None,
            _ if previous == Some(Kind::Confirmation) => self.page = Some(Kind::Menu),
            _ => {}
        }
    }
}
