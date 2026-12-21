//! egui surfaces use the same actions and validation as the terminal renderer.
use crate::{values, Action, Event, Kind, Role, Surface};
use egui::{Button, Color32, Context, Id, Key, Response, RichText, Stroke, Ui, Vec2};

fn color([r, g, b]: [u8; 3]) -> Color32 {
    Color32::from_rgb(r, g, b)
}

#[derive(Clone, Copy, Debug, Default)]
pub struct Options {
    pub touch: bool,
    pub high_contrast: bool,
    pub reduced_motion: bool,
}
impl Options {
    pub fn target(self) -> f32 {
        (if self.touch {
            values::TOUCH
        } else {
            values::CONTROL
        }) as f32
    }

    pub fn install(self, ctx: &Context) {
        ctx.style_mut(|s| {
            s.animation_time = if self.reduced_motion {
                0.0
            } else {
                values::ANSWER as f32 / 1000.0
            };
            s.spacing.item_spacing = Vec2::new(12.0, 8.0);
            s.spacing.interact_size = Vec2::splat(self.target());
            s.spacing.button_padding = Vec2::new(16.0, 8.0);
            let mut v = egui::Visuals::dark();
            v.panel_fill = color(values::GROUND);
            v.window_fill = color(values::OVERLAY);
            v.extreme_bg_color = color(values::HOLLOW);
            v.selection.bg_fill = color(values::RISE);
            v.selection.stroke = Stroke::new(2.0_f32, color(values::BONE));
            v.hyperlink_color = color(values::BONE);
            v.override_text_color = Some(color(if self.high_contrast {
                values::BONE
            } else {
                values::INK
            }));
            for (state, fill) in [
                (&mut v.widgets.inactive, values::LIFT),
                (&mut v.widgets.hovered, values::RISE),
                (&mut v.widgets.active, values::OVERLAY),
                (&mut v.widgets.open, values::OVERLAY),
            ] {
                state.bg_fill = color(fill);
                state.weak_bg_fill = color(fill);
                state.bg_stroke = if self.high_contrast {
                    Stroke::new(1.5_f32, color(values::BONE))
                } else {
                    Stroke::NONE
                };
                state.fg_stroke = Stroke::new(1.5_f32, color(values::BONE));
                state.expansion = 0.0;
            }
            s.visuals = v;
        });
    }

    /// A full-size native widget with an explicit primary, toggle or destructive state.
    pub fn button(self, ui: &mut Ui, action: &Action<'_>) -> Response {
        let mut label = RichText::new(action.text()).monospace();
        let primary = action.role == Role::Primary && action.enabled;
        if primary {
            label = label.color(color(values::GROUND));
        }
        let mut button = Button::new(label)
            .min_size(Vec2::splat(self.target()))
            .wrap()
            .corner_radius((self.target() / 2.0) as u8);
        if primary {
            button = button.fill(color(values::BONE));
        }
        if action.role == Role::Destructive {
            button = button.stroke(Stroke::new(1.5_f32, color(values::BONE)));
        }
        let response = ui
            .push_id(action.id, |ui| ui.add_enabled(action.enabled, button))
            .inner;
        if response.has_focus() {
            ui.painter().rect_stroke(
                response.rect.expand(2.0),
                self.target() / 2.0,
                Stroke::new(2.0_f32, color(values::BONE)),
                egui::StrokeKind::Outside,
            );
        }
        response
    }

    pub fn field(self, ui: &mut Ui, id: Id, label: &str, text: &mut String) -> Response {
        let name = ui.label(RichText::new(label).monospace());
        let input = egui::TextEdit::singleline(text)
            .id(id)
            .font(egui::FontId::proportional(values::INPUT_TEXT as f32))
            .min_size(Vec2::splat(self.target()));
        ui.add(input).labelled_by(name.id)
    }

    /// Draw in the caller's panel or modal. Validation happens before any action can fire.
    pub fn show<'a>(
        self,
        ui: &mut Ui,
        surface: &Surface<'a>,
    ) -> Result<Option<Event<'a>>, Vec<String>> {
        surface.validate()?;
        let mut outcome = None;
        let key = ui.id().with(("poise-surface", surface.title));
        let pass = ui.ctx().cumulative_pass_nr();
        let initial = ui.data_mut(|d| d.get_temp::<u64>(key).is_none_or(|old| old + 1 < pass));
        ui.data_mut(|d| d.insert_temp(key, pass));
        ui.heading(RichText::new(surface.title).color(color(values::BONE)));
        for line in &surface.lines {
            ui.label(*line);
        }
        let mut first = true;
        let mut render = |ui: &mut Ui, item: &Action<'a>| {
            let response = self.button(ui, item);
            if item.enabled && first {
                if initial
                    && matches!(
                        surface.kind,
                        Kind::Confirmation | Kind::Menu | Kind::FirstRun
                    )
                {
                    response.request_focus();
                }
                first = false;
            }
            if !item.hint.is_empty() {
                ui.label(item.hint);
            }
            if response.clicked() {
                outcome = Some(Event::Action(item.id));
            }
        };
        for section in &surface.sections {
            egui::Frame::new()
                .fill(color(values::LIFT))
                .corner_radius(values::PANEL as u8)
                .inner_margin(16)
                .show(ui, |ui| {
                    ui.strong(section.title);
                    for item in &section.actions {
                        render(ui, item);
                    }
                });
        }
        if surface.kind == Kind::Menu {
            for item in &surface.footer {
                render(ui, item);
            }
        } else {
            ui.horizontal_wrapped(|ui| {
                for item in &surface.footer {
                    render(ui, item);
                }
            });
        }
        if ui.input(|i| i.key_pressed(Key::Escape)) {
            outcome = Some(Event::Back);
        }
        Ok(outcome)
    }

    /// The top modal owns pointer and keyboard input. Escape or a backdrop click cancels.
    pub fn modal<'a>(
        self,
        ctx: &Context,
        id: Id,
        surface: &Surface<'a>,
    ) -> Result<Option<Event<'a>>, Vec<String>> {
        let response = egui::Modal::new(id).show(ctx, |ui| {
            ui.set_max_width((ctx.content_rect().width() - 40.0).clamp(self.target(), 440.0));
            self.show(ui, surface)
        });
        let close = response.should_close();
        response
            .inner
            .map(|event| if close { Some(Event::Back) } else { event })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn draws_and_sizes_real_controls() {
        for (touch, min) in [(false, 44.0), (true, 60.0)] {
            let ctx = Context::default();
            let options = Options {
                touch,
                high_contrast: true,
                reduced_motion: true,
            };
            options.install(&ctx);
            let frame = ctx.run(Default::default(), |ctx| {
                egui::CentralPanel::default().show(ctx, |ui| {
                    let rect = options.button(ui, &Action::new("a", "Open note")).rect;
                    assert!(rect.width() >= min && rect.height() >= min);
                    assert_eq!(ui.style().animation_time, 0.0);
                    assert!(
                        options
                            .field(ui, Id::new("name"), "Title", &mut String::new())
                            .rect
                            .height()
                            >= min
                    );
                });
            });
            assert!(!frame.shapes.is_empty());
        }
    }
    #[test]
    fn invalid_menu_cannot_render_a_hidden_help_command() {
        let ctx = Context::default();
        let _ = ctx.run(Default::default(), |ctx| {
            egui::CentralPanel::default().show(ctx, |ui| {
                let menu = Surface::new(Kind::Menu, "File").action(Action::new("help", "Help"));
                assert!(Options::default().show(ui, &menu).is_err());
            });
        });
    }
}
