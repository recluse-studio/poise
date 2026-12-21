mod common;
use eframe::egui;
use poise_ui::{gui::Options, Kind};
use std::time::Duration;

#[derive(Default)]
struct App(common::Notebook);
impl eframe::App for App {
    fn update(&mut self, ctx: &egui::Context, _: &mut eframe::Frame) {
        self.0.tick();
        if self.0.removed.is_some() {
            ctx.request_repaint_after(Duration::from_millis(100));
        }
        let options = Options::default();
        options.install(ctx);
        let surface = self.0.view();
        let result = if surface.kind == Kind::Confirmation {
            egui::CentralPanel::default().show(ctx, |_| {});
            options.modal(ctx, egui::Id::new("removal"), &surface)
        } else {
            egui::CentralPanel::default()
                .show(ctx, |ui| {
                    egui::ScrollArea::vertical()
                        .show(ui, |ui| {
                            ui.set_max_width(680.0);
                            ui.add_space(20.0);
                            options.show(ui, &surface)
                        })
                        .inner
                })
                .inner
        };
        if let Some(event) = result.expect("valid notebook content") {
            self.0.handle(event);
        }
    }
}

fn main() -> eframe::Result {
    let options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default().with_inner_size([560.0, 410.0]),
        ..Default::default()
    };
    eframe::run_native(
        "Field notes",
        options,
        Box::new(|_| Ok(Box::<App>::default())),
    )
}
