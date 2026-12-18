import SwiftUI

// MARK: - Settings & Preferences Primitives + Structural Budget Contract

/// Self-validating complexity and calm-copy contract for an app's Settings surface.
public struct PoiseSettingsBudget: Equatable, Sendable {
    public static let maxSections = 5
    public static let maxControlsPerSection = 6
    public static let maxTotalControls = 15
    public static let resetThreshold = 3

    private static let osAccessibilityPatterns: [String] = [
        "reduce motion", "reduced motion", "high contrast", "increase contrast",
        "dynamic type", "voiceover", "bold text", "invert colors", "grayscale",
    ]

    public struct Control: Equatable, Sendable {
        public let label: String
        public let hint: String?

        public init(label: String, hint: String? = nil) {
            self.label = label
            self.hint = hint
        }
    }

    public struct Section: Equatable, Sendable {
        public let title: String
        public let controls: [Control]

        public init(title: String, controls: [Control]) {
            self.title = title
            self.controls = controls
        }
    }

    public let sections: [Section]
    public let hasResetToDefaults: Bool

    public init(sections: [Section], hasResetToDefaults: Bool) {
        self.sections = sections
        self.hasResetToDefaults = hasResetToDefaults
    }

    public var totalControls: Int {
        sections.reduce(0) { $0 + $1.controls.count }
    }

    public var problems: [String] {
        var found: [String] = []
        if sections.count > Self.maxSections {
            found.append("Settings has \(sections.count) sections (limit \(Self.maxSections)).")
        }
        if totalControls > Self.maxTotalControls {
            found.append("Settings has \(totalControls) total controls (limit \(Self.maxTotalControls)).")
        }
        if totalControls >= Self.resetThreshold && !hasResetToDefaults {
            found.append("Settings with \(totalControls) controls requires a one-step Reset to Defaults action.")
        }
        for section in sections {
            found.append(contentsOf: PoiseCopyContract.disclosureProblems(section.title))
            if section.controls.count > Self.maxControlsPerSection {
                found.append("Section '\(section.title)' has \(section.controls.count) controls (limit \(Self.maxControlsPerSection)).")
            }
            for control in section.controls {
                let low = control.label.lowercased()
                if Self.osAccessibilityPatterns.contains(where: { low.contains($0) }) {
                    found.append("Control '\(control.label)' duplicates an OS accessibility preference — inherit it from the system.")
                }
                for term in PoiseCopyContract.jargonTerms where low.contains(term) {
                    found.append("Control '\(control.label)' uses implementation jargon ('\(term)').")
                }
                if let hint = control.hint {
                    found.append(contentsOf: PoiseCopyContract.hintProblems(hint))
                }
            }
        }
        return found
    }

    public var isValid: Bool { problems.isEmpty }
}

/// Canonical Poise Settings shell: `.poiseGround` canvas, readable max-width column,
/// consistent gutters, optional Settings -> How it works row, and built-in one-step reset bar.
public struct PoiseSettingsPage<Content: View>: View {
    private let title: String
    private let subtitle: String?
    private let maxWidth: CGFloat
    private let onResetDefaults: (() -> Void)?
    private let onHowItWorks: (() -> Void)?
    private let content: Content

    public init(
        title: String = "Settings",
        subtitle: String? = nil,
        maxWidth: CGFloat = 680,
        onResetDefaults: (() -> Void)? = nil,
        onHowItWorks: (() -> Void)? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.subtitle = subtitle
        self.maxWidth = maxWidth
        self.onResetDefaults = onResetDefaults
        self.onHowItWorks = onHowItWorks
        self.content = content()
    }

    public var body: some View {
        PoiseSurface {
            ScrollView {
                VStack(alignment: .leading, spacing: PoiseSpacing.wideGutter) {
                    VStack(alignment: .leading, spacing: PoiseSpacing.step) {
                        Text(title)
                            .font(PoiseTypography.title)
                            .foregroundStyle(Color.poiseBone)
                            .accessibilityAddTraits(.isHeader)
                        if let subtitle, !subtitle.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                            Text(subtitle)
                                .font(PoiseTypography.label)
                                .foregroundStyle(Color.poiseMid)
                        }
                    }

                    content

                    if let onHowItWorks {
                        PoiseSettingsSection("Orientation") {
                            PoiseActionRow(
                                PoiseFirstRun.settingsTitle,
                                hint: "Reopen the short overview.",
                                buttonTitle: "Open",
                                action: onHowItWorks
                            )
                            .accessibilityIdentifier(PoiseFirstRun.settingsIdentifier)
                        }
                    }

                    if let onResetDefaults {
                        PoiseResetBar(action: onResetDefaults)
                    }
                }
                .frame(maxWidth: maxWidth, alignment: .leading)
                .padding(PoiseSpacing.wideGutter)
                .frame(maxWidth: .infinity)
            }
        }
    }
}

/// Grouped Poise settings section on a `.poiseLift` surface with uniform spacing.
public struct PoiseSettingsSection<Content: View>: View {
    private let title: String
    private let subtitle: String?
    private let content: Content

    public init(_ title: String, subtitle: String? = nil, @ViewBuilder content: () -> Content) {
        self.title = title
        self.subtitle = subtitle
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: PoiseSpacing.gutter) {
            PoiseSectionHeader(title, subtitle: subtitle)
            PoisePanel(role: .lift, cornerRadius: PoiseRadius.panel, padding: PoiseSpacing.gutter) {
                VStack(alignment: .leading, spacing: PoiseSpacing.gutter) {
                    content
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
    }
}

/// Base two-column aligned row for every Poise settings control.
public struct PoiseSettingsRow<Control: View>: View {
    private let title: String
    private let hint: String?
    private let control: Control

    public init(_ title: String, hint: String? = nil, @ViewBuilder control: () -> Control) {
        self.title = title
        self.hint = hint
        self.control = control()
    }

    public var body: some View {
        HStack(alignment: .center, spacing: PoiseSpacing.wideGutter) {
            VStack(alignment: .leading, spacing: PoiseSpacing.step) {
                Text(title)
                    .font(PoiseTypography.control)
                    .foregroundStyle(Color.poiseBone)
                if let hint, !hint.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    Text(hint)
                        .font(PoiseTypography.label)
                        .foregroundStyle(Color.poiseMid)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)

            control
                .fixedSize(horizontal: true, vertical: false)
        }
        .frame(minHeight: PoiseSpacing.control)
        .padding(.horizontal, PoiseSpacing.step)
    }
}

/// Aligned Poise toggle row.
public struct PoiseToggleRow: View {
    private let title: String
    private let hint: String?
    @Binding private var isOn: Bool

    public init(_ title: String, hint: String? = nil, isOn: Binding<Bool>) {
        self.title = title
        self.hint = hint
        self._isOn = isOn
    }

    public var body: some View {
        PoiseSettingsRow(title, hint: hint) {
            Toggle(title, isOn: $isOn)
                .labelsHidden()
                .tint(Color.poiseBone)
                .accessibilityLabel(title)
        }
    }
}

/// Aligned Poise picker row.
public struct PoisePickerRow<SelectionValue: Hashable, Content: View>: View {
    private let title: String
    private let hint: String?
    @Binding private var selection: SelectionValue
    private let content: Content

    public init(
        _ title: String,
        hint: String? = nil,
        selection: Binding<SelectionValue>,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.hint = hint
        self._selection = selection
        self.content = content()
    }

    public var body: some View {
        PoiseSettingsRow(title, hint: hint) {
            Picker(title, selection: $selection) {
                content
            }
            .labelsHidden()
            .font(PoiseTypography.control)
            .tint(Color.poiseBone)
            .accessibilityLabel(title)
        }
    }
}

/// Aligned Poise slider row with a monospaced value readout.
public struct PoiseSliderRow: View {
    private let title: String
    private let hint: String?
    @Binding private var value: Double
    private let range: ClosedRange<Double>
    private let step: Double?
    private let format: (Double) -> String

    public init(
        _ title: String,
        hint: String? = nil,
        value: Binding<Double>,
        in range: ClosedRange<Double>,
        step: Double? = nil,
        format: @escaping (Double) -> String = { "\(Int($0.rounded()))" }
    ) {
        self.title = title
        self.hint = hint
        self._value = value
        self.range = range
        self.step = step
        self.format = format
    }

    public var body: some View {
        PoiseSettingsRow(title, hint: hint) {
            HStack(spacing: PoiseSpacing.gutter) {
                if let step {
                    Slider(value: $value, in: range, step: step)
                        .frame(width: 140)
                        .tint(Color.poiseBone)
                        .accessibilityLabel(title)
                } else {
                    Slider(value: $value, in: range)
                        .frame(width: 140)
                        .tint(Color.poiseBone)
                        .accessibilityLabel(title)
                }
                Text(format(value))
                    .font(PoiseTypography.value)
                    .foregroundStyle(Color.poiseInk)
                    .frame(minWidth: 36, alignment: .trailing)
            }
        }
    }
}

/// Aligned Poise action row for opening a sub-sheet, choosing a folder, or reopening How it works.
public struct PoiseActionRow: View {
    private let title: String
    private let hint: String?
    private let value: String?
    private let buttonTitle: String
    private let role: PoiseButtonRole
    private let action: () -> Void

    public init(
        _ title: String,
        hint: String? = nil,
        value: String? = nil,
        buttonTitle: String,
        role: PoiseButtonRole = .secondary,
        action: @escaping () -> Void
    ) {
        self.title = title
        self.hint = hint
        self.value = value
        self.buttonTitle = buttonTitle
        self.role = role
        self.action = action
    }

    public var body: some View {
        PoiseSettingsRow(title, hint: hint) {
            HStack(spacing: PoiseSpacing.gutter) {
                if let value, !value.isEmpty {
                    Text(value)
                        .font(PoiseTypography.value)
                        .foregroundStyle(Color.poiseMid)
                }
                Button(buttonTitle, action: action)
                    .buttonStyle(PoiseButtonStyle(role))
            }
        }
    }
}

/// Consistent one-step Reset to Defaults bar for any Settings screen with >= 3 controls.
public struct PoiseResetBar: View {
    private let label: String
    private let buttonTitle: String
    private let action: () -> Void

    public init(
        label: String = "Restore all settings on this screen to their defaults.",
        buttonTitle: String = "Reset defaults",
        action: @escaping () -> Void
    ) {
        self.label = label
        self.buttonTitle = buttonTitle
        self.action = action
    }

    public var body: some View {
        PoisePanel(role: .shade, cornerRadius: PoiseRadius.panel, padding: PoiseSpacing.gutter) {
            HStack(spacing: PoiseSpacing.wideGutter) {
                Text(label)
                    .font(PoiseTypography.label)
                    .foregroundStyle(Color.poiseMid)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Button(buttonTitle, action: action)
                    .buttonStyle(PoiseButtonStyle(.secondary))
            }
        }
    }
}
