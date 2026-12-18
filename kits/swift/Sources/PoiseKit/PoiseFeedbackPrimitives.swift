import SwiftUI

// MARK: - Confirmations, Notices, Empty States & Persistent Help Primitives

/// Self-validating copy contract for destructive or high-consequence confirmations (UNIFIED_SPEC.md §4).
public struct PoiseConfirmationContent: Equatable, Sendable {
    public let title: String
    public let consequence: String
    public let recovery: String
    public let confirmTitle: String
    public let cancelTitle: String

    public init(
        title: String,
        consequence: String,
        recovery: String,
        confirmTitle: String,
        cancelTitle: String = "Cancel"
    ) {
        self.title = title
        self.consequence = consequence
        self.recovery = recovery
        self.confirmTitle = confirmTitle
        self.cancelTitle = cancelTitle
    }

    public var problems: [String] {
        var found: [String] = []
        let t = title.trimmingCharacters(in: .whitespacesAndNewlines)
        if t.isEmpty {
            found.append("Confirmation title is empty.")
        } else if t.lowercased().contains("are you sure") {
            found.append("Vague confirmation title '\(t)' — name the exact object and action instead of 'Are you sure?'.")
        }
        if consequence.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            found.append("Confirmation must state the exact consequence before commitment.")
        }
        if recovery.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            found.append("Confirmation must state whether there is a way back or that the action cannot be undone.")
        }
        found.append(contentsOf: PoiseCopyContract.buttonProblems(confirmTitle))
        found.append(contentsOf: PoiseCopyContract.hintProblems(consequence))
        found.append(contentsOf: PoiseCopyContract.hintProblems(recovery))
        return found
    }

    public var isValid: Bool { problems.isEmpty }
}

/// Calm Poise confirmation sheet/dialog with safe exit first in keyboard order.
public struct PoiseConfirmation: View {
    private let content: PoiseConfirmationContent
    private let onCancel: () -> Void
    private let onConfirm: () -> Void

    public init(
        _ content: PoiseConfirmationContent,
        onCancel: @escaping () -> Void,
        onConfirm: @escaping () -> Void
    ) {
        self.content = content
        self.onCancel = onCancel
        self.onConfirm = onConfirm
    }

    public var body: some View {
        PoisePanel(role: .overlay, cornerRadius: PoiseRadius.sheet, padding: PoiseSpacing.wideGutter) {
            VStack(alignment: .leading, spacing: PoiseSpacing.gutter) {
                Text(content.title)
                    .font(PoiseTypography.sectionTitle)
                    .foregroundStyle(Color.poiseBone)
                    .accessibilityAddTraits(.isHeader)
                Text(content.consequence)
                    .font(PoiseTypography.reading)
                    .foregroundStyle(Color.poiseInk)
                    .fixedSize(horizontal: false, vertical: true)
                Text(content.recovery)
                    .font(PoiseTypography.label)
                    .foregroundStyle(Color.poiseMid)
                    .fixedSize(horizontal: false, vertical: true)

                HStack(spacing: PoiseSpacing.gutter) {
                    Spacer(minLength: 0)
                    Button(content.cancelTitle, role: .cancel, action: onCancel)
                        .buttonStyle(PoiseButtonStyle(.secondary))
                        .keyboardShortcut(.cancelAction)
                    Button(content.confirmTitle, role: .destructive, action: onConfirm)
                        .buttonStyle(PoiseButtonStyle(.destructive))
                }
                .padding(.top, PoiseSpacing.step)
            }
        }
        .frame(maxWidth: 440)
    }
}

/// Calm inline or floating notice with Poise's 8-second reversible Undo window (`PoiseValues.Time.undo`).
public struct PoiseNotice: View {
    public static let undoDurationMilliseconds = PoiseValues.Time.undo

    private let message: String
    private let undoTitle: String?
    private let onUndo: (() -> Void)?
    private let onDismiss: (() -> Void)?

    public init(
        _ message: String,
        undoTitle: String? = "Undo",
        onUndo: (() -> Void)? = nil,
        onDismiss: (() -> Void)? = nil
    ) {
        self.message = message
        self.undoTitle = undoTitle
        self.onUndo = onUndo
        self.onDismiss = onDismiss
    }

    public var body: some View {
        HStack(spacing: PoiseSpacing.gutter) {
            Text(message)
                .font(PoiseTypography.control)
                .foregroundStyle(Color.poiseBone)
                .frame(maxWidth: .infinity, alignment: .leading)
            if let onUndo, let undoTitle {
                Button(undoTitle, action: onUndo)
                    .buttonStyle(PoiseButtonStyle(.secondary))
            }
            if let onDismiss {
                Button("Dismiss", action: onDismiss)
                    .buttonStyle(PoiseButtonStyle(.quiet))
            }
        }
        .padding(.horizontal, PoiseSpacing.gutter)
        .padding(.vertical, PoiseSpacing.step * 2)
        .background(Color.poiseOverlay, in: RoundedRectangle(cornerRadius: PoiseRadius.panel, style: .continuous))
        .accessibilityElement(children: .contain)
    }
}

/// Self-validating calm empty-state copy contract.
public struct PoiseEmptyStateContent: Equatable, Sendable {
    public let title: String
    public let message: String
    public let actionTitle: String?

    public init(title: String, message: String, actionTitle: String? = nil) {
        self.title = title
        self.message = message
        self.actionTitle = actionTitle
    }

    public var problems: [String] {
        var found: [String] = []
        if title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            found.append("Empty state title is empty.")
        }
        if title.contains("!") {
            found.append("Empty state title uses an exclamation mark.")
        }
        found.append(contentsOf: PoiseCopyContract.hintProblems(message))
        if let actionTitle {
            found.append(contentsOf: PoiseCopyContract.buttonProblems(actionTitle))
        }
        return found
    }

    public var isValid: Bool { problems.isEmpty }
}

/// Calm Poise empty state: plain sentence, optional single primary action, no marketing fluff.
public struct PoiseEmptyState: View {
    private let content: PoiseEmptyStateContent
    private let mark: String?
    private let onAction: (() -> Void)?

    public init(
        _ content: PoiseEmptyStateContent,
        mark: String? = nil,
        onAction: (() -> Void)? = nil
    ) {
        self.content = content
        self.mark = mark
        self.onAction = onAction
    }

    public var body: some View {
        VStack(spacing: PoiseSpacing.gutter) {
            if let mark {
                PoiseMark(mark, size: 24)
                    .foregroundStyle(Color.poiseMid)
            }
            Text(content.title)
                .font(PoiseTypography.sectionTitle)
                .foregroundStyle(Color.poiseBone)
                .multilineTextAlignment(.center)
            Text(content.message)
                .font(PoiseTypography.reading)
                .foregroundStyle(Color.poiseMid)
                .multilineTextAlignment(.center)
                .frame(maxWidth: 420)
            if let actionTitle = content.actionTitle, let onAction {
                Button(actionTitle, action: onAction)
                    .buttonStyle(PoiseButtonStyle(.primary))
                    .padding(.top, PoiseSpacing.step)
            }
        }
        .padding(PoiseSpacing.wideGutter)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

/// Consistent, directly reachable Help entry point so Help is never buried inside an ellipsis menu.
public struct PoiseHelpEntry: View {
    private let title: String
    private let action: () -> Void

    public init(_ title: String = "Help", action: @escaping () -> Void) {
        self.title = title
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            HStack(spacing: PoiseSpacing.step * 2) {
                PoiseMark("sys.book", size: 18)
                Text(title)
            }
        }
        .buttonStyle(PoiseButtonStyle(.quiet))
        .accessibilityLabel(title)
        .accessibilityIdentifier("poise.help.entry")
    }
}
