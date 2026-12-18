import SwiftUI

// MARK: - Calm Copy Contract & Everyday Control Primitives

/// Shared calm-copy contract used across Poise buttons, disclosures, settings, menus, and dialogs.
public enum PoiseCopyContract {
    public static let genericButtonLabels: Set<String> = [
        "ok", "okay", "yes", "no", "submit", "continue", "confirm", "click here", "got it",
    ]
    public static let vagueDisclosureLabels: Set<String> = [
        "more", "more info", "more information", "advanced", "options", "details", "misc", "miscellaneous", "other",
    ]
    public static let jargonTerms: Set<String> = [
        "telemetry", "serialization", "deserialization", "daemon", "webhook", "json", "regex",
        "stdin", "stdout", "debounce", "throttle", "cache invalidation", "mutex", "polyfill",
    ]

    /// Validate a user-facing button label. Empty means valid.
    public static func buttonProblems(_ label: String) -> [String] {
        let trimmed = label.trimmingCharacters(in: .whitespacesAndNewlines)
        var issues: [String] = []
        if trimmed.isEmpty {
            return ["Button label is empty."]
        }
        let low = trimmed.lowercased()
        if genericButtonLabels.contains(low) {
            issues.append("Generic button label '\(trimmed)' — use an exact verb and object.")
        }
        if trimmed.contains("!") {
            issues.append("Button label '\(trimmed)' uses an exclamation mark.")
        }
        return issues
    }

    /// Validate a disclosure or section label. Empty means valid.
    public static func disclosureProblems(_ label: String) -> [String] {
        let trimmed = label.trimmingCharacters(in: .whitespacesAndNewlines)
        var issues: [String] = []
        if trimmed.isEmpty {
            return ["Disclosure label is empty."]
        }
        let low = trimmed.lowercased()
        if vagueDisclosureLabels.contains(low) {
            issues.append("Vague disclosure label '\(trimmed)' — name the specific topic it reveals.")
        }
        for term in jargonTerms where low.contains(term) {
            issues.append("Disclosure label '\(trimmed)' uses implementation jargon ('\(term)').")
        }
        return issues
    }

    /// Validate a concise single-sentence hint or caption. Empty means valid.
    public static func hintProblems(_ text: String, maxCharacters: Int = 140) -> [String] {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.isEmpty { return [] }
        var issues: [String] = []
        if trimmed.count > maxCharacters {
            issues.append("Hint exceeds \(maxCharacters) characters (\(trimmed.count)) — tighten or cut.")
        }
        if trimmed.contains("!") {
            issues.append("Hint uses an exclamation mark.")
        }
        let sentenceBreaks = trimmed.components(separatedBy: ". ").count - 1
        if sentenceBreaks >= 2 {
            issues.append("Hint is a multi-sentence prose wall — keep guidance to one plain sentence.")
        }
        let words = trimmed.lowercased().split(whereSeparator: { !$0.isLetter && $0 != "-" }).map(String.init)
        if let hype = words.first(where: { PoiseFirstRunContent.hypeWords.contains($0) }) {
            issues.append("Hint uses marketing language ('\(hype)').")
        }
        return issues
    }
}

/// Visual role for Poise buttons. Keep at most one `.primary` bone action per decision.
public enum PoiseButtonRole: String, CaseIterable, Sendable {
    case primary
    case secondary
    case quiet
    case destructive
}

/// Standard Poise button style for app chrome, settings, toolbars, and sheets.
/// Enforces >= 44pt targets (60pt for touch), Poise luminance states, 140ms/600ms motion,
/// reduced-motion parity, and forced/increased-contrast outlines.
public struct PoiseButtonStyle: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.colorSchemeContrast) private var contrast
    @Environment(\.isEnabled) private var enabled

    public let role: PoiseButtonRole
    public let touchTarget: Bool

    public init(_ role: PoiseButtonRole = .secondary, touchTarget: Bool = false) {
        self.role = role
        self.touchTarget = touchTarget
    }

    public func makeBody(configuration: Configuration) -> some View {
        let minSize = touchTarget ? PoiseSpacing.touch : PoiseSpacing.control
        let pressed = configuration.isPressed
        let backgroundColor: Color = {
            switch role {
            case .primary:
                return enabled ? (pressed ? Color.poiseInk : Color.poiseBone) : Color.poiseLift
            case .secondary:
                return pressed ? Color.poiseRise : Color.poiseLift
            case .quiet:
                return pressed ? Color.poiseOverlay : Color.clear
            case .destructive:
                return pressed ? Color.poiseRise : Color.poiseOverlay
            }
        }()
        let foregroundColor: Color = {
            if !enabled { return Color.poiseMid }
            switch role {
            case .primary: return Color.poiseGround
            case .secondary: return Color.poiseBone
            case .quiet: return pressed ? Color.poiseBone : Color.poiseInk
            case .destructive: return Color.poiseBone
            }
        }()

        return configuration.label
            .font(PoiseTypography.control)
            .foregroundStyle(foregroundColor)
            .padding(.horizontal, PoiseSpacing.wideGutter - PoiseSpacing.step)
            .frame(minWidth: minSize, minHeight: minSize)
            .background(backgroundColor, in: Capsule(style: .continuous))
            .overlay {
                if role == .destructive || contrast == .increased {
                    Capsule(style: .continuous)
                        .strokeBorder(
                            Color.poiseBone.opacity(role == .destructive ? 0.65 : 0.45),
                            lineWidth: role == .destructive ? 1.5 : 1
                        )
                }
            }
            .opacity(enabled ? 1.0 : PoiseValues.Luminance.disabled)
            .animation(reduceMotion ? nil : (pressed ? PoiseMotion.answer : PoiseMotion.settle), value: pressed)
            .contentShape(Capsule(style: .continuous))
    }
}

/// Calm Poise text input honoring the 16pt editable text floor and 44pt target height.
public struct PoiseField: View {
    @Environment(\.colorSchemeContrast) private var contrast
    private let label: String
    private let placeholder: String
    @Binding private var text: String

    public init(_ label: String, text: Binding<String>, placeholder: String = "") {
        self.label = label
        self._text = text
        self.placeholder = placeholder
    }

    public var body: some View {
        let shape = RoundedRectangle(cornerRadius: PoiseRadius.field, style: .continuous)
        VStack(alignment: .leading, spacing: PoiseSpacing.step) {
            Text(label)
                .font(PoiseTypography.label)
                .foregroundStyle(Color.poiseMid)
            TextField(placeholder.isEmpty ? label : placeholder, text: $text)
                .textFieldStyle(.plain)
                .font(PoiseTypography.reading)
                .foregroundStyle(Color.poiseBone)
                .padding(.horizontal, PoiseSpacing.gutter)
                .frame(minHeight: PoiseSpacing.control)
                .background(Color.poiseLift, in: shape)
                .overlay {
                    if contrast == .increased {
                        shape.strokeBorder(Color.poiseBone.opacity(0.5), lineWidth: 1)
                    }
                }
        }
    }
}

/// Single-layer Poise disclosure that avoids vague headings and divider clutter.
public struct PoiseDisclosure<Content: View>: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    private let title: String
    @State private var isExpanded: Bool
    private let content: Content

    public init(_ title: String, isExpanded: Bool = false, @ViewBuilder content: () -> Content) {
        self.title = title
        self._isExpanded = State(initialValue: isExpanded)
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: PoiseSpacing.gutter) {
            Button {
                if reduceMotion {
                    isExpanded.toggle()
                } else {
                    withAnimation(PoiseMotion.answer) { isExpanded.toggle() }
                }
            } label: {
                HStack(spacing: PoiseSpacing.gutter) {
                    Text(title)
                        .font(PoiseTypography.control)
                        .foregroundStyle(Color.poiseBone)
                    Spacer(minLength: PoiseSpacing.gutter)
                    Text(isExpanded ? "−" : "+")
                        .font(PoiseTypography.control)
                        .foregroundStyle(Color.poiseMid)
                        .accessibilityHidden(true)
                }
                .frame(minHeight: PoiseSpacing.control)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel(title)
            .accessibilityValue(isExpanded ? "Expanded" : "Collapsed")

            if isExpanded {
                content
                    .padding(.leading, PoiseSpacing.gutter)
            }
        }
        .padding(.horizontal, PoiseSpacing.gutter)
        .padding(.vertical, PoiseSpacing.step)
        .background(Color.poiseLift, in: RoundedRectangle(cornerRadius: PoiseRadius.panel, style: .continuous))
    }
}
