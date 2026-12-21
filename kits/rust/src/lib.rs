//! Small, host-owned screens shared by graphical and terminal applications.
//! The core has no dependencies. Enable `gui` or `tui` independently.

#[cfg(feature = "gui")]
pub mod gui;
#[cfg(feature = "tui")]
pub mod tui;
pub mod values;

use std::collections::HashSet;
use std::time::Duration;

pub const MAX_SECTIONS: usize = 5;
pub const MAX_PER_SECTION: usize = 6;
pub const MAX_SETTINGS: usize = 15;
pub const MAX_MENU: usize = 8;
pub const RESET_AT: usize = 3;
pub const UNDO_WINDOW: Duration = Duration::from_millis(values::UNDO as u64);

#[derive(Debug, PartialEq, Eq, Clone, Copy)]
pub enum Layout {
    Single,
    Rail,
    Detail,
}
impl Layout {
    pub fn points(width: u32) -> Self {
        if width <= values::SINGLE_COLUMN {
            Self::Single
        } else if width < values::COLUMN_FOLD {
            Self::Rail
        } else {
            Self::Detail
        }
    }
    /// Columns are terminal cells, never device pixels.
    pub fn columns(width: u16) -> Self {
        match width {
            0..=59 => Self::Single,
            60..=99 => Self::Rail,
            _ => Self::Detail,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    Workspace,
    Menu,
    Settings,
    Confirmation,
    Empty,
    FirstRun,
    Help,
    Notice,
}
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Role {
    Action,
    Primary,
    Toggle(bool),
    Choice,
    Help,
    Settings,
    Reset,
    Cancel,
    Destructive,
    Undo,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Action<'a> {
    pub id: &'a str,
    pub label: &'a str,
    pub role: Role,
    pub value: &'a str,
    pub hint: &'a str,
    pub enabled: bool,
}
impl<'a> Action<'a> {
    pub fn new(id: &'a str, label: &'a str) -> Self {
        Self {
            id,
            label,
            role: Role::Action,
            value: "",
            hint: "",
            enabled: true,
        }
    }
    pub fn role(mut self, role: Role) -> Self {
        self.role = role;
        self
    }
    pub fn hint(mut self, hint: &'a str) -> Self {
        self.hint = hint;
        self
    }
    pub fn choice(mut self, value: &'a str) -> Self {
        self.role = Role::Choice;
        self.value = value;
        self
    }
    pub fn enabled(mut self, enabled: bool) -> Self {
        self.enabled = enabled;
        self
    }
    pub fn text(&self) -> String {
        match self.role {
            Role::Toggle(true) => format!("[x] {}", self.label),
            Role::Toggle(false) => format!("[ ] {}", self.label),
            Role::Choice => format!("{}  {}", self.label, self.value),
            _ => self.label.to_owned(),
        }
    }
}

#[derive(Debug, Clone)]
pub struct Section<'a> {
    pub title: &'a str,
    pub actions: Vec<Action<'a>>,
}
impl<'a> Section<'a> {
    pub fn new(title: &'a str, actions: Vec<Action<'a>>) -> Self {
        Self { title, actions }
    }
}

/// The rendered inventory is the budget. A hidden overflow list cannot supply Help or Reset.
#[derive(Debug, Clone)]
pub struct Surface<'a> {
    pub kind: Kind,
    pub title: &'a str,
    pub lines: Vec<&'a str>,
    pub sections: Vec<Section<'a>>,
    pub footer: Vec<Action<'a>>,
}

pub fn valid_label(label: &str) -> bool {
    let s = label.trim().to_lowercase();
    !s.is_empty()
        && !label.chars().any(char::is_control)
        && !s.contains('!')
        && !matches!(
            s.as_str(),
            "ok" | "okay"
                | "yes"
                | "no"
                | "submit"
                | "confirm"
                | "click here"
                | "got it"
                | "continue"
        )
}
fn plain(text: &str, limit: usize) -> bool {
    !text.trim().is_empty()
        && text.chars().count() <= limit
        && !text.chars().any(char::is_control)
        && !text.contains('!')
        && !text.contains(". ")
        && !text
            .to_lowercase()
            .split(|c: char| !c.is_alphabetic())
            .any(|word| {
                matches!(
                    word,
                    "amazing"
                        | "awesome"
                        | "powerful"
                        | "revolutionary"
                        | "seamless"
                        | "magical"
                        | "incredible"
                        | "ultimate"
                        | "effortless"
                        | "supercharge"
                        | "unleash"
                )
            })
}

impl<'a> Surface<'a> {
    pub fn new(kind: Kind, title: &'a str) -> Self {
        Self {
            kind,
            title,
            lines: vec![],
            sections: vec![],
            footer: vec![],
        }
    }
    pub fn line(mut self, line: &'a str) -> Self {
        self.lines.push(line);
        self
    }
    pub fn section(mut self, section: Section<'a>) -> Self {
        self.sections.push(section);
        self
    }
    pub fn action(mut self, action: Action<'a>) -> Self {
        self.footer.push(action);
        self
    }
    pub fn actions(&self) -> impl Iterator<Item = &Action<'a>> + Clone {
        self.sections
            .iter()
            .flat_map(|section| &section.actions)
            .chain(self.footer.iter())
    }
    pub fn confirmation(
        title: &'a str,
        consequence: &'a str,
        recovery: &'a str,
        confirm: Action<'a>,
    ) -> Self {
        Self::new(Kind::Confirmation, title)
            .line(consequence)
            .line(recovery)
            .action(Action::new("cancel", "Cancel").role(Role::Cancel))
            .action(confirm.role(Role::Destructive))
    }
    pub fn first_run(title: &'a str, summary: &'a str, steps: &[&'a str], reopened: bool) -> Self {
        let mut view = Self::new(Kind::FirstRun, title).line(summary);
        view.lines.extend(steps);
        view.action(
            Action::new("dismiss", if reopened { "Done" } else { "Start" }).role(Role::Primary),
        )
    }
    pub fn problems(&self) -> Vec<String> {
        let mut errors = vec![];
        let mut check = |valid: bool, message: &str| {
            if !valid {
                errors.push(message.to_owned())
            }
        };
        let mut ids = HashSet::new();
        check(
            !self.title.trim().is_empty() && !self.title.chars().any(char::is_control),
            "Name the screen.",
        );
        check(
            self.lines
                .iter()
                .all(|line| !line.chars().any(char::is_control)),
            "Separate lines and remove terminal controls.",
        );
        for action in self.actions() {
            check(
                !action.id.trim().is_empty() && ids.insert(action.id),
                "Give actions distinct IDs.",
            );
            check(
                valid_label(action.label),
                "Give the button a specific action.",
            );
            check(
                action.hint.is_empty() || plain(action.hint, 140),
                "Use one calm sentence per hint.",
            );
            check(
                !action.value.chars().any(char::is_control),
                "Remove control characters from the displayed value.",
            );
        }
        check(
            self.actions().filter(|a| a.role == Role::Primary).count() <= 1,
            "Choose one primary action.",
        );
        let count = self.actions().count();
        match self.kind {
            Kind::Settings => {
                check(
                    self.sections.len() <= MAX_SECTIONS,
                    "Keep at most five settings sections.",
                );
                let controls = self
                    .actions()
                    .filter(|a| !matches!(a.role, Role::Help | Role::Reset | Role::Cancel))
                    .count();
                check(controls <= MAX_SETTINGS, "Keep at most fifteen settings.");
                check(
                    controls < RESET_AT
                        || self
                            .footer
                            .iter()
                            .any(|a| a.role == Role::Reset && a.enabled),
                    "Offer Reset to defaults for three or more settings.",
                );
                for section in &self.sections {
                    check(
                        plain(section.title, 80)
                            && !matches!(
                                section.title.trim().to_lowercase().as_str(),
                                "more"
                                    | "more information"
                                    | "advanced"
                                    | "options"
                                    | "miscellaneous"
                                    | "other"
                            ),
                        "Name the settings section by task.",
                    );
                    check(
                        section.actions.len() <= MAX_PER_SECTION,
                        "Keep at most six controls per section.",
                    );
                }
                for action in self.actions() {
                    let label = action.label.to_lowercase();
                    check(
                        ![
                            "reduce motion",
                            "reduced motion",
                            "high contrast",
                            "increase contrast",
                            "dynamic type",
                            "voiceover",
                            "bold text",
                            "invert colors",
                            "grayscale",
                        ]
                        .iter()
                        .any(|term| label.contains(term)),
                        "Inherit the system accessibility preference.",
                    );
                    check(
                        ![
                            "telemetry",
                            "serialization",
                            "daemon",
                            "webhook",
                            "json",
                            "regex",
                            "debounce",
                            "mutex",
                            "stdin",
                            "stdout",
                        ]
                        .iter()
                        .any(|term| label.contains(term)),
                        "Name what the setting changes.",
                    );
                }
            }
            Kind::Menu => {
                check(
                    (1..=MAX_MENU).contains(&count),
                    "Keep one to eight menu actions.",
                );
                check(self.sections.is_empty(), "Use a flat menu.");
                for action in self.actions() {
                    check(
                        !matches!(action.role, Role::Settings | Role::Help)
                            && ![
                                "help",
                                "settings",
                                "preferences",
                                "support",
                                "how it works",
                                "getting started",
                            ]
                            .iter()
                            .any(|s| action.label.trim().eq_ignore_ascii_case(s)),
                        "Keep Settings and Help one step away.",
                    );
                }
            }
            Kind::Confirmation => {
                check(
                    !self.title.to_lowercase().contains("are you sure"),
                    "Name the object and consequence.",
                );
                check(
                    self.lines.len() == 2 && self.lines.iter().all(|s| plain(s, 140)),
                    "State consequence and recovery.",
                );
                check(
                    count == 2
                        && self
                            .actions()
                            .next()
                            .is_some_and(|a| a.role == Role::Cancel && a.enabled)
                        && self
                            .actions()
                            .last()
                            .is_some_and(|a| a.role == Role::Destructive),
                    "Focus Cancel before the destructive action.",
                );
            }
            Kind::FirstRun => {
                check(
                    (3..=4).contains(&self.lines.len()) && self.lines.iter().all(|s| plain(s, 160)),
                    "Give one summary and two or three steps.",
                );
                check(
                    count == 1 && self.actions().any(|a| a.enabled && a.role == Role::Primary),
                    "Offer one way into the app.",
                );
            }
            Kind::Empty => check(
                count <= 1 && self.lines.len() == 1 && plain(self.lines[0], 140),
                "An empty state needs one sentence and at most one action.",
            ),
            Kind::Notice => check(
                count <= 2 && plain(self.title, 140),
                "Keep notices short and recoverable.",
            ),
            _ => {}
        }
        errors
    }
    pub fn validate(&self) -> Result<(), Vec<String>> {
        let errors = self.problems();
        if errors.is_empty() {
            Ok(())
        } else {
            Err(errors)
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Key {
    Previous,
    Next,
    First,
    Last,
    Activate,
    Back,
    Help,
    Settings,
}
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Event<'a> {
    Action(&'a str),
    Back,
    Help,
    Settings,
}

/// Store the focus ID rather than a row number so insertion and removal preserve the user's place.
#[derive(Default, Debug, Clone)]
pub struct Focus {
    selected: Option<String>,
}
impl Focus {
    pub fn current<'a>(&self, surface: &Surface<'a>) -> Option<&'a str> {
        let mut enabled = surface.actions().filter(|a| a.enabled);
        enabled
            .clone()
            .find(|a| self.selected.as_deref() == Some(a.id))
            .or_else(|| enabled.next())
            .map(|a| a.id)
    }
    pub fn select(&mut self, id: &str) {
        self.selected = Some(id.to_owned());
    }
    pub fn input<'a>(&mut self, surface: &Surface<'a>, key: Key) -> Option<Event<'a>> {
        match key {
            Key::Back => return Some(Event::Back),
            Key::Help => return Some(Event::Help),
            Key::Settings => return Some(Event::Settings),
            _ => {}
        }
        let enabled: Vec<_> = surface
            .actions()
            .filter(|a| a.enabled)
            .map(|a| a.id)
            .collect();
        if enabled.is_empty() {
            return None;
        }
        let pos = enabled
            .iter()
            .position(|id| Some(*id) == self.selected.as_deref())
            .unwrap_or(0);
        let next = match key {
            Key::Previous => (pos + enabled.len() - 1) % enabled.len(),
            Key::Next => (pos + 1) % enabled.len(),
            Key::First => 0,
            Key::Last => enabled.len() - 1,
            Key::Activate => return Some(Event::Action(enabled[pos])),
            _ => unreachable!(),
        };
        self.select(enabled[next]);
        None
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn geometry_and_undo_match_the_kits() {
        assert_eq!(Layout::points(680), Layout::Single);
        assert_eq!(Layout::points(999), Layout::Rail);
        assert_eq!(Layout::points(1000), Layout::Detail);
        assert_eq!(Layout::columns(40), Layout::Single);
        assert_eq!(values::MARKS.len(), 29);
        assert_eq!(UNDO_WINDOW, Duration::from_secs(8));
    }
    #[test]
    fn settings_count_the_rendered_rows() {
        let screen = Surface::new(Kind::Settings, "Settings").section(Section::new(
            "Reading",
            vec![
                Action::new("a", "Width"),
                Action::new("b", "Wrap lines"),
                Action::new("c", "Line spacing"),
            ],
        ));
        assert!(screen.validate().is_err());
        assert!(screen
            .action(Action::new("reset", "Reset to defaults").role(Role::Reset))
            .validate()
            .is_ok());
        let dense = Surface::new(Kind::Settings, "Settings").section(Section::new(
            "Advanced",
            vec![Action::new("a", "High contrast"); 7],
        ));
        assert!(dense.problems().len() >= 4);
    }
    #[test]
    fn menu_copy_orientation_and_focus() {
        assert!(Surface::new(Kind::Menu, "File")
            .action(Action::new("h", "Help"))
            .validate()
            .is_err());
        assert!(Surface::first_run(
            "Notes",
            "Keep short notes.",
            &["Write a note.", "Pick it again."],
            false
        )
        .validate()
        .is_ok());
        assert!(Surface::first_run("Notes", "Amazing!", &["Start"], true)
            .validate()
            .is_err());
        assert!(
            Surface::confirmation("Are you sure?", "", "", Action::new("go", "OK"))
                .problems()
                .len()
                >= 3
        );
        let menu = Surface::new(Kind::Menu, "Note")
            .action(Action::new("a", "Open note"))
            .action(Action::new("b", "Save note").enabled(false))
            .action(Action::new("c", "Copy note"));
        let mut f = Focus::default();
        assert_eq!(f.input(&menu, Key::Activate), Some(Event::Action("a")));
        f.input(&menu, Key::Previous);
        assert_eq!(f.current(&menu), Some("c"));
        f.input(&menu, Key::Next);
        assert_eq!(f.current(&menu), Some("a"));
        assert_eq!(f.input(&menu, Key::Back), Some(Event::Back));
    }
}
