//! Terminal controls use words, an explicit cursor and cell widths. No blink or timed hints.
#[cfg(any(test, feature = "terminal"))]
use crate::Key;
use crate::{values, Focus, Surface};
use ratatui::{
    buffer::Buffer,
    layout::Rect,
    style::{Color, Modifier, Style},
    widgets::Widget,
};
use unicode_segmentation::UnicodeSegmentation;
use unicode_width::UnicodeWidthStr;

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Palette {
    #[default]
    Plain,
    TrueColor,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Row {
    pub text: String,
    pub selected: bool,
    pub heading: bool,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Frame {
    pub rows: Vec<Row>,
    pub above: bool,
    pub below: bool,
}
impl Frame {
    /// Printable text for pipes, a screen reader transcript or a deterministic host snapshot.
    pub fn plain(&self) -> String {
        self.rows
            .iter()
            .map(|r| r.text.as_str())
            .collect::<Vec<_>>()
            .join("\n")
    }
}

fn wrap(text: &str, width: usize) -> Vec<String> {
    let mut rows = vec![];
    let mut line = String::new();
    let width = width.max(1);
    // Terminal escape sequences and embedded line breaks cannot take over a row.
    let clean: String = text.chars().filter(|c| !c.is_control()).collect();
    for word in clean.split_whitespace() {
        if !line.is_empty() {
            if line.width() + 1 + word.width() <= width {
                line.push(' ');
            } else {
                rows.push(std::mem::take(&mut line));
            }
        }
        for glyph in word.graphemes(true) {
            let glyph = if glyph.width() > width { "?" } else { glyph };
            if line.width() + glyph.width() > width {
                rows.push(std::mem::take(&mut line));
            }
            line.push_str(glyph);
        }
    }
    if !line.is_empty() {
        rows.push(line);
    }
    rows
}

/// A Ratatui widget and its exact plain-text equivalent. The host owns terminal mode.
pub struct PoiseTerminal<'s, 'a> {
    pub surface: &'s Surface<'a>,
    pub focus: &'s Focus,
    pub palette: Palette,
    pub scroll: usize,
}
impl<'s, 'a> PoiseTerminal<'s, 'a> {
    pub fn new(surface: &'s Surface<'a>, focus: &'s Focus) -> Self {
        Self {
            surface,
            focus,
            palette: Palette::Plain,
            scroll: 0,
        }
    }
    pub fn layout(&self, width: u16, height: u16) -> Frame {
        if width == 0 || height == 0 {
            return Frame {
                rows: vec![],
                above: false,
                below: true,
            };
        }
        let cols = usize::from(width);
        let limit = usize::from(height);
        let selected = self.focus.current(self.surface);
        let mut rows = Vec::new();
        let mut push = |line: &str, heading: bool, action: bool, current: bool| {
            let indent = if action {
                2.min(cols.saturating_sub(1))
            } else {
                0
            };
            for (index, text) in wrap(line, cols - indent).into_iter().enumerate() {
                let marker = if current && index == 0 { "> " } else { "  " };
                rows.push(Row {
                    text: format!("{}{}", &marker[..indent], text),
                    selected: current,
                    heading,
                });
            }
        };
        push(self.surface.title, true, false, false);
        for line in &self.surface.lines {
            push(line, false, false, false);
        }
        for (title, actions) in self
            .surface
            .sections
            .iter()
            .map(|s| (s.title, s.actions.as_slice()))
            .chain(std::iter::once(("", self.surface.footer.as_slice())))
        {
            if !title.is_empty() {
                push(title, true, false, false);
            }
            for item in actions {
                let chosen = selected == Some(item.id);
                let mut line = item.text();
                if !item.enabled {
                    line.push_str(" (unavailable)");
                }
                push(&line, false, true, chosen);
                if chosen && !item.hint.is_empty() {
                    push(item.hint, false, false, false);
                }
            }
        }
        let total = rows.len();
        let mut offset = self.scroll.min(total.saturating_sub(limit));
        if let Some(index) = rows.iter().position(|row| row.selected) {
            let end = rows
                .iter()
                .skip(index)
                .take_while(|r| r.selected)
                .count()
                .min(limit)
                + index;
            offset = offset.min(index).max(end.saturating_sub(limit));
        }
        Frame {
            rows: rows.into_iter().skip(offset).take(limit).collect(),
            above: offset > 0,
            below: offset + limit < total,
        }
    }
}
fn rgb([r, g, b]: [u8; 3]) -> Color {
    Color::Rgb(r, g, b)
}
impl Widget for PoiseTerminal<'_, '_> {
    fn render(self, area: Rect, buf: &mut Buffer) {
        let area = area.intersection(buf.area);
        if area.is_empty() {
            return;
        }
        let base = match self.palette {
            Palette::Plain => Style::reset(),
            Palette::TrueColor => Style::reset().fg(rgb(values::INK)).bg(rgb(values::GROUND)),
        };
        // Clear the previous frame, including any wide glyphs, when a menu shrinks.
        for y in area.top()..area.bottom() {
            for x in area.left()..area.right() {
                buf[(x, y)].reset();
            }
        }
        buf.set_style(area, base);
        for (line, row) in self.layout(area.width, area.height).rows.iter().enumerate() {
            let mut style = base;
            if row.heading || row.selected {
                style = style.add_modifier(Modifier::BOLD);
            }
            if row.selected && self.palette == Palette::TrueColor {
                style = style.fg(rgb(values::BONE)).bg(rgb(values::RISE));
            }
            buf.set_stringn(
                area.x,
                area.y + line as u16,
                &row.text,
                area.width as usize,
                style,
            );
        }
    }
}

/// Optional Crossterm bindings. Ctrl shortcuts and release events stay with the host.
#[cfg(feature = "terminal")]
pub fn key(event: crossterm::event::KeyEvent) -> Option<Key> {
    use crossterm::event::{KeyCode, KeyEventKind, KeyModifiers};
    if event.kind == KeyEventKind::Release
        || event
            .modifiers
            .intersects(KeyModifiers::CONTROL | KeyModifiers::ALT)
    {
        return None;
    }
    Some(match event.code {
        KeyCode::Up | KeyCode::BackTab | KeyCode::Char('k') => Key::Previous,
        KeyCode::Down | KeyCode::Tab | KeyCode::Char('j') => Key::Next,
        KeyCode::Home => Key::First,
        KeyCode::End => Key::Last,
        KeyCode::Enter | KeyCode::Char(' ') if event.kind == KeyEventKind::Press => Key::Activate,
        KeyCode::Esc => Key::Back,
        KeyCode::Char('?') | KeyCode::F(1) => Key::Help,
        KeyCode::Char(',') => Key::Settings,
        _ => return None,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{Action, Kind};
    use ratatui::{backend::TestBackend, Terminal};

    #[test]
    fn renders_real_cells_and_preserves_focus_after_resize() {
        let surface = Surface::new(Kind::Menu, "Notes")
            .action(Action::new("one", "Open note"))
            .action(Action::new("two", "Open 東京 journal"))
            .action(Action::new("three", "Export note"));
        let mut focus = Focus::default();
        focus.input(&surface, Key::Last);
        let mut terminal = Terminal::new(TestBackend::new(14, 2)).unwrap();
        terminal
            .draw(|f| f.render_widget(PoiseTerminal::new(&surface, &focus), f.area()))
            .unwrap();
        assert_eq!(terminal.backend().buffer()[(0, 1)].symbol(), ">");
        let screen = PoiseTerminal::new(&surface, &focus);
        for width in 0..80 {
            let frame = screen.layout(width, 4);
            assert!(frame.rows.iter().all(|r| r.text.width() <= width as usize));
            if width >= 3 {
                assert!(frame.plain().contains("> "));
            }
        }
        assert!(screen.layout(40, 10).plain().contains("東京"));
        assert!(screen.layout(40, 10).plain().contains("> Export note"));
    }
    #[test]
    fn plain_text_stays_steady_and_never_replays_control_codes() {
        let screen = Surface::new(Kind::Workspace, "\x1b[2JE\u{301}té").line("A small note");
        assert!(screen.validate().is_err());
        let focus = Focus::default();
        let value = PoiseTerminal::new(&screen, &focus).layout(18, 4).plain();
        assert!(!value.contains('\x1b'));
        assert!(value.contains("E\u{301}té"));
    }
}
