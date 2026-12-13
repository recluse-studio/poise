import SwiftUI
import WebKit

/// A reusable first encounter with a local, fully readable design book.
/// Hosts may supply their own destination with the onRead callback.
public struct PoiseOrientation: View {
    @Environment(\.accessibilityReduceMotion) private var reduced
    @Environment(\.scenePhase) private var scene
    @State private var lesson = PoiseLesson()
    @FocusState private var focus: Control?
    private enum Control: Hashable { case tile, book }
    private let onRead: (() -> Void)?

    public init(onRead: (() -> Void)? = nil) {
        self.onRead = onRead
    }

    public var body: some View {
        PoiseSurface {
            if lesson.reading && onRead == nil {
                PoiseBook()
                    .transition(reduced ? .identity : .opacity)
            } else {
                orientation
            }
        }
        .animation(reduced ? nil : PoiseMotion.settle, value: lesson.reading)
        .onChange(of: lesson.reading) { _, reading in
            if reading { onRead?() }
        }
    }

    private var orientation: some View {
        let step = lesson.step
        let size = CGFloat(PoiseValues.Geometry.tile)
        let glyph = CGFloat(PoiseValues.Geometry.glyph)
        let hint = lesson.hint
        let status = hint == 0 ? step.result : PoiseValues.Access.hints[hint]
        let state: PoiseBrightness = step.id == "waiting" ? .waiting :
            (step.id == "committed" || hint > 0 ? .active : .rest)
        return ZStack {
            Button {
                lesson.act()
            } label: {
                ZStack(alignment: .bottom) {
                    PoiseMark(step.effect.isEmpty ? step.mark : step.effect, size: glyph)
                        .frame(width: size, height: size)
                    if !step.effect.isEmpty {
                        PoiseMark(step.mark, size: glyph / 2).padding(.bottom, 6)
                    }
                }
                .accessibilityHidden(true)
            }
            .buttonStyle(PoiseTileStyle(state, answering: lesson.answering, hinted: hint > 0))
            .accessibilityLabel(Text(step.label))
            .accessibilityValue(Text(status))
            .accessibilityIdentifier("poise.tile")
            .accessibilitySortPriority(1)
            .focused($focus, equals: .tile)
            .keyboardShortcut(.defaultAction)
            .overlay(alignment: .bottom) {
                HStack(spacing: 12) {
                    ForEach(lesson.hintMarks, id: \.self) { name in
                        PoiseMark(name, size: 28)
                    }
                }.offset(y: 46).opacity(PoiseValues.Luminance.quiet)
                    .accessibilityHidden(true).allowsHitTesting(false)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .overlay(alignment: .topTrailing) {
            Button {
                lesson.skip()
            } label: {
                PoiseMark("index", size: 26)
                    .frame(width: CGFloat(PoiseValues.Geometry.touch), height: CGFloat(PoiseValues.Geometry.touch))
                    .contentShape(Rectangle()).accessibilityHidden(true)
            }
            .buttonStyle(.plain)
            .opacity(focus == .book ? 1 : PoiseValues.Luminance.quiet)
            .focused($focus, equals: .book)
            .keyboardShortcut(.cancelAction)
            .accessibilityLabel(Text(PoiseValues.Access.skip))
            .accessibilityIdentifier("poise.book")
            .padding(12)
        }
        .onChange(of: status) { _, newValue in
            AccessibilityNotification.Announcement(newValue).post()
        }
        .task(id: "\(step.id)/\(scene == .active)") {
            guard scene == .active, step.id != "waiting" else { return }
            let time = PoiseValues.Time.self
            let cue = PoiseValues.Lesson.self
            let deadlines = [time.answer, time.answer + time.settle] + (step.id == "recovered"
                ? [time.check] : [cue.firstHint, cue.firstHint + cue.nextHint, cue.firstHint + 2 * cue.nextHint])
            for deadline in deadlines where deadline > lesson.elapsed {
                let delay = deadline - lesson.elapsed
                do { try await Task.sleep(for: .milliseconds(delay)) } catch { return }
                guard !Task.isCancelled, lesson.step.id == step.id else { return }
                lesson.advance(milliseconds: delay)
            }
        }
    }
}

public struct PoiseBook: View {
    public init() {}
    public static var url: URL {
        Bundle.module.url(forResource: "Poise", withExtension: "html")!.appending(fragment: "cover")
    }
    public var body: some View { Reader() }
}

private extension URL {
    func appending(fragment: String) -> URL {
        var parts = URLComponents(url: self, resolvingAgainstBaseURL: false)!
        parts.fragment = fragment
        return parts.url!
    }
}

@MainActor
private func makeReader() -> WKWebView {
    let web = WKWebView()
    let url = PoiseBook.url
    web.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
    return web
}

#if os(macOS)
private struct Reader: NSViewRepresentable {
    func makeNSView(context: Context) -> WKWebView { makeReader() }
    func updateNSView(_ view: WKWebView, context: Context) {}
}
#else
private struct Reader: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView { makeReader() }
    func updateUIView(_ view: WKWebView, context: Context) {}
}
#endif
