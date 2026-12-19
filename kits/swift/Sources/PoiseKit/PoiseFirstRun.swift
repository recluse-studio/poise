import SwiftUI

// MARK: - First-run orientation
//
// UNIFIED_SPEC.md §3 "First-run orientation": one calm, single screen shown
// once to a brand-new person on first launch. It says what the app does in one
// plain sentence, lists the two or three core steps, and offers one primary
// button into the app. Dismissal persists, so it never returns on its own; the
// host reopens it from Settings → How it works.

/// The words of a first-run orientation. Hosts supply their own copy.
public struct PoiseFirstRunContent: Equatable, Sendable {
    /// Two or three core steps. More belongs in the support page, not here.
    public static let stepRange = 2...3
    /// Longest plain sentence or step, in characters.
    public static let maxLength = 160
    /// Words that read as marketing rather than orientation.
    public static let hypeWords: Set<String> = [
        "amazing", "awesome", "powerful", "revolutionary", "seamless", "seamlessly",
        "magical", "magic", "incredible", "ultimate", "effortless", "effortlessly",
        "best-in-class", "game-changing", "supercharge", "unleash", "delightful",
    ]

    public let appName: String
    public let summary: String
    public let steps: [String]
    public let enterTitle: String

    /// - Parameters:
    ///   - appName: The app's name, shown as the heading.
    ///   - summary: What the app does, in one plain sentence.
    ///   - steps: The two or three core steps to use it.
    ///   - enterTitle: The single primary button on first launch.
    public init(appName: String, summary: String, steps: [String], enterTitle: String = PoiseFirstRun.enterTitle) {
        self.appName = appName
        self.summary = summary
        self.steps = steps
        self.enterTitle = enterTitle
    }

    /// Every way this copy breaks the primitive's rules. Empty means valid.
    public var problems: [String] {
        var found: [String] = []
        func blank(_ s: String) -> Bool { s.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
        if blank(appName) { found.append("appName is empty") }
        if blank(enterTitle) { found.append("enterTitle is empty") }
        if blank(summary) { found.append("summary is empty") }
        let body = summary.trimmingCharacters(in: .whitespacesAndNewlines)
        if !body.isEmpty {
            if !body.hasSuffix(".") { found.append("summary must end with a period") }
            let inner = body.dropLast()
            if inner.contains(". ") || inner.contains("? ") || inner.contains("! ") {
                found.append("summary must be one sentence")
            }
        }
        if !Self.stepRange.contains(steps.count) {
            found.append("steps must number 2 or 3 (found \(steps.count))")
        }
        for (i, step) in steps.enumerated() where blank(step) {
            found.append("step \(i + 1) is empty")
        }
        let texts = [("summary", summary)] + steps.enumerated().map { ("step \($0.offset + 1)", $0.element) }
        for (label, text) in texts {
            if text.count > Self.maxLength { found.append("\(label) is longer than \(Self.maxLength) characters") }
            if text.contains("!") { found.append("\(label) uses an exclamation mark") }
            let words = text.lowercased().split(whereSeparator: { !$0.isLetter && $0 != "-" }).map(String.init)
            if let hype = words.first(where: { Self.hypeWords.contains($0) }) {
                found.append("\(label) uses marketing language (\(hype))")
            }
        }
        return found
    }

    public var isValid: Bool { problems.isEmpty }

    /// The full text VoiceOver reads for a step, e.g. "Step 1 of 3. Scan a page."
    public func spokenStep(_ index: Int) -> String {
        "Step \(index + 1) of \(steps.count). \(steps[index])"
    }
}

/// How the orientation was opened, which decides its one button.
public enum PoiseFirstRunPresentation: String, Identifiable, Equatable, Sendable {
    /// Shown automatically, once, to a brand-new person.
    case firstLaunch
    /// Reopened on request from Settings → How it works.
    case reopened

    public var id: String { rawValue }

    public func buttonTitle(for content: PoiseFirstRunContent) -> String {
        self == .firstLaunch ? content.enterTitle : PoiseFirstRun.doneTitle
    }
}

/// Names shared by every host.
public enum PoiseFirstRun {
    /// The Settings row that reopens the orientation.
    public static let settingsTitle = "How it works"
    /// The button when reopened.
    public static let doneTitle = "Done"
    /// The default button on first launch.
    public static let enterTitle = "Start"
    /// The default persistence key.
    public static let defaultKey = "poise.firstRun.seen"
    public static let accessibilityIdentifier = "poise.firstRun"
    public static let buttonIdentifier = "poise.firstRun.enter"
    public static let settingsIdentifier = "poise.firstRun.settings"
}

/// Persists that the orientation has been seen, so it never reappears by itself.
public struct PoiseFirstRunStore {
    public let defaults: UserDefaults
    public let key: String

    public init(defaults: UserDefaults = .standard, key: String = PoiseFirstRun.defaultKey) {
        self.defaults = defaults
        self.key = key
    }

    public var hasSeen: Bool { defaults.bool(forKey: key) }
    /// True only for a brand-new person who has never dismissed it.
    public var shouldShowOnLaunch: Bool { !hasSeen }
    public func markSeen() { defaults.set(true, forKey: key) }
    /// For tests and debug resets only; never called on launch.
    public func reset() { defaults.removeObject(forKey: key) }
}

/// Presentation state, independent of SwiftUI so hosts and tests share it.
public struct PoiseFirstRunModel: Equatable, Sendable {
    public private(set) var presentation: PoiseFirstRunPresentation?
    public private(set) var seen: Bool

    /// - Parameter seen: Whether the person has already dismissed it once.
    public init(seen: Bool) {
        self.seen = seen
        presentation = seen ? nil : .firstLaunch
    }

    public var isPresented: Bool { presentation != nil }

    /// Settings → How it works.
    public mutating func reopen() { presentation = .reopened }

    /// Any dismissal: the button, Escape, or the system dismiss gesture.
    /// Returns true when the seen flag changed and must be persisted.
    @discardableResult
    public mutating func dismiss() -> Bool {
        presentation = nil
        guard !seen else { return false }
        seen = true
        return true
    }
}

// MARK: - View

/// The single orientation screen. Present it in a sheet or full-screen cover,
/// or use the poiseFirstRun modifier, which also handles persistence.
public struct PoiseFirstRunView: View {
    @Environment(\.colorSchemeContrast) private var contrast
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    private let content: PoiseFirstRunContent
    private let presentation: PoiseFirstRunPresentation
    private let onDismiss: () -> Void

    public init(_ content: PoiseFirstRunContent, presentation: PoiseFirstRunPresentation, onDismiss: @escaping () -> Void) {
        self.content = content
        self.presentation = presentation
        self.onDismiss = onDismiss
    }

    private var high: Bool { contrast == .increased }
    private var gutter: CGFloat { CGFloat(PoiseValues.Geometry.gutters[1]) }
    private var gap: CGFloat { CGFloat(PoiseValues.Geometry.gutters[0]) }
    private var radius: CGFloat { CGFloat(PoiseValues.Radius.panel) }

    public var body: some View {
        PoiseSurface {
            ScrollView {
                PoiseFirstRunText(content: content)
                    .frame(maxWidth: 560, alignment: .leading)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(gutter)
            }
            .safeAreaInset(edge: .bottom, spacing: 0) {
                button
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier(PoiseFirstRun.accessibilityIdentifier)
        .accessibilityAction(.escape, onDismiss)
        .onKeyPress(.escape) {
            onDismiss()
            return .handled
        }
        #if os(macOS)
        .onExitCommand(perform: onDismiss)
        #endif
        .transaction { if reduceMotion { $0.animation = nil } }
    }

    private var button: some View {
        Button(action: onDismiss) {
            Text(presentation.buttonTitle(for: content))
                .font(PoiseSerif.font(.headline))
                .multilineTextAlignment(.center)
                .foregroundStyle(Color.poiseGround)
                .padding(.horizontal, gap)
                .padding(.vertical, gap)
                .frame(maxWidth: 560, minHeight: CGFloat(PoiseValues.Geometry.control))
                .background {
                    RoundedRectangle(cornerRadius: radius, style: .continuous).fill(Color.poiseBone)
                }
                .overlay {
                    if high {
                        RoundedRectangle(cornerRadius: radius, style: .continuous)
                            .strokeBorder(Color.poiseGround, lineWidth: CGFloat(PoiseValues.Geometry.stroke))
                            .padding(3)
                    }
                }
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .keyboardShortcut(.defaultAction)
        .accessibilityIdentifier(PoiseFirstRun.buttonIdentifier)
        .accessibilityHint(Text(presentation == .firstLaunch ? "Opens \(content.appName)." : "Closes How it works."))
        .frame(maxWidth: .infinity)
        .padding(gutter)
        .background(Color.poiseGround)
    }
}

/// The heading, sentence and numbered steps. Wraps at every text size.
struct PoiseFirstRunText: View {
    @Environment(\.colorSchemeContrast) private var contrast
    let content: PoiseFirstRunContent
    private var secondary: Color { contrast == .increased ? .poiseBone : Color(poiseHex: PoiseValues.Inks.ink) }
    private var gutter: CGFloat { CGFloat(PoiseValues.Geometry.gutters[1]) }
    private var gap: CGFloat { CGFloat(PoiseValues.Geometry.gutters[0]) }

    var body: some View {
        VStack(alignment: .leading, spacing: gutter) {
            Text(content.appName)
                .font(PoiseSerif.font(.largeTitle))
                .foregroundStyle(Color.poiseBone)
                .accessibilityAddTraits(.isHeader)
            Text(content.summary)
                .font(PoiseSerif.font(.title3))
                .foregroundStyle(Color.poiseBone)
            VStack(alignment: .leading, spacing: gap) {
                ForEach(Array(content.steps.enumerated()), id: \.offset) { index, step in
                    HStack(alignment: .firstTextBaseline, spacing: gap) {
                        Text(String(index + 1))
                            .font(.body.monospacedDigit().weight(.semibold))
                            .foregroundStyle(secondary)
                        Text(step)
                            .font(PoiseSerif.font(.body))
                            .foregroundStyle(secondary)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel(Text(content.spokenStep(index)))
                }
            }
        }
        .fixedSize(horizontal: false, vertical: true)
    }
}

// MARK: - Host modifier

private struct PoiseFirstRunHost: ViewModifier {
    let content: PoiseFirstRunContent
    let store: PoiseFirstRunStore
    @Binding var presentation: PoiseFirstRunPresentation?
    let enabled: Bool

    func body(content host: Content) -> some View {
        host
            .onAppear {
                if enabled, presentation == nil, store.shouldShowOnLaunch { presentation = .firstLaunch }
            }
            .sheet(item: $presentation, onDismiss: { store.markSeen() }) { shown in
                PoiseFirstRunView(content, presentation: shown) {
                    store.markSeen()
                    presentation = nil
                }
                #if os(macOS)
                .frame(minWidth: 420, idealWidth: 480, minHeight: 420, idealHeight: 520)
                #endif
            }
    }
}

public extension View {
    /// Shows the first-run orientation once to a brand-new person, persists its
    /// dismissal (button, Escape or swipe-down), and reopens it whenever
    /// presentation is set to .reopened from Settings → How it works.
    ///
    /// - Parameter showOnLaunch: Pass false where automatic presentation must
    ///   not happen (snapshot fixtures, UI tests); reopening still works.
    func poiseFirstRun(
        _ content: PoiseFirstRunContent,
        presentation: Binding<PoiseFirstRunPresentation?>,
        store: PoiseFirstRunStore = PoiseFirstRunStore(),
        showOnLaunch: Bool = true
    ) -> some View {
        modifier(PoiseFirstRunHost(content: content, store: store, presentation: presentation, enabled: showOnLaunch))
    }
}
