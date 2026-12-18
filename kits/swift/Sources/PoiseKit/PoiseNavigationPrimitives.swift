import SwiftUI

// MARK: - Navigation Chrome, Sidebars, Toolbars & Capped Overflow Menus

/// Self-validating complexity and orientation contract for any Poise menu or overflow trigger.
public struct PoiseMenuContract: Equatable, Sendable {
    public static let maxItems = 8
    private static let forbiddenBuriedItems: [String] = [
        "help", "getting started", "how it works", "support", "settings", "preferences",
    ]

    public struct Item: Equatable, Sendable {
        public let title: String
        public let isDestructive: Bool

        public init(title: String, isDestructive: Bool = false) {
            self.title = title
            self.isDestructive = isDestructive
        }
    }

    public let items: [Item]
    public let hasNestedSubmenus: Bool

    public init(items: [Item], hasNestedSubmenus: Bool = false) {
        self.items = items
        self.hasNestedSubmenus = hasNestedSubmenus
    }

    public var problems: [String] {
        var found: [String] = []
        if items.count > Self.maxItems {
            found.append("Menu has \(items.count) items (limit \(Self.maxItems)) — promote primary actions or prune low-value options.")
        }
        if hasNestedSubmenus {
            found.append("Menu contains nested submenus — flatten navigation to two layers.")
        }
        for item in items {
            found.append(contentsOf: PoiseCopyContract.buttonProblems(item.title))
            let low = item.title.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
            if Self.forbiddenBuriedItems.contains(where: { low == $0 || low.hasPrefix($0 + " ") }) {
                found.append("'\(item.title)' should not be buried inside an overflow menu — give Help and Settings direct, consistent placement.")
            }
        }
        return found
    }

    public var isValid: Bool { problems.isEmpty }
}

/// Actionable item rendered inside a `PoiseMenu`.
public struct PoiseMenuItem: Identifiable {
    public let id: String
    public let title: String
    public let mark: String?
    public let isDestructive: Bool
    public let action: () -> Void

    public init(
        id: String? = nil,
        title: String,
        mark: String? = nil,
        isDestructive: Bool = false,
        action: @escaping () -> Void
    ) {
        self.id = id ?? title
        self.title = title
        self.mark = mark
        self.isDestructive = isDestructive
        self.action = action
    }
}

/// Flat, capped Poise menu (max 8 items, no nested submenus, >= 44pt hit target).
public struct PoiseMenu: View {
    private let label: String
    private let mark: String?
    private let items: [PoiseMenuItem]

    public init(_ label: String = "Actions", mark: String? = nil, items: [PoiseMenuItem]) {
        self.label = label
        self.mark = mark
        self.items = Array(items.prefix(PoiseMenuContract.maxItems))
    }

    public var body: some View {
        Menu {
            ForEach(items) { item in
                Button(role: item.isDestructive ? .destructive : nil, action: item.action) {
                    Text(item.title)
                }
            }
        } label: {
            HStack(spacing: PoiseSpacing.step * 2) {
                if let mark {
                    PoiseMark(mark, size: 18)
                }
                Text(label)
                    .font(PoiseTypography.control)
            }
            .foregroundStyle(Color.poiseBone)
            .padding(.horizontal, PoiseSpacing.gutter)
            .frame(minWidth: PoiseSpacing.control, minHeight: PoiseSpacing.control)
            .background(Color.poiseLift, in: Capsule(style: .continuous))
        }
        .menuStyle(.borderlessButton)
        .accessibilityLabel(label)
    }
}

/// Uniform sidebar / rail row with Poise's tapered selected highlight and >= 44pt target height.
public struct PoiseSidebarRow: View {
    @Environment(\.colorSchemeContrast) private var contrast
    private let title: String
    private let mark: String?
    private let isSelected: Bool
    private let action: () -> Void

    public init(_ title: String, mark: String? = nil, isSelected: Bool = false, action: @escaping () -> Void) {
        self.title = title
        self.mark = mark
        self.isSelected = isSelected
        self.action = action
    }

    public var body: some View {
        let shape = RoundedRectangle(cornerRadius: PoiseRadius.key, style: .continuous)
        Button(action: action) {
            HStack(spacing: PoiseSpacing.gutter) {
                if let mark {
                    PoiseMark(mark, size: 18)
                        .foregroundStyle(isSelected ? Color.poiseBone : Color.poiseInk)
                }
                Text(title)
                    .font(PoiseTypography.control)
                    .foregroundStyle(isSelected ? Color.poiseBone : Color.poiseInk)
                    .lineLimit(1)
                Spacer(minLength: PoiseSpacing.step)
                if isSelected {
                    Circle()
                        .fill(Color.poiseBone)
                        .frame(width: 4, height: 4)
                        .accessibilityHidden(true)
                }
            }
            .padding(.horizontal, PoiseSpacing.gutter)
            .frame(maxWidth: .infinity, minHeight: PoiseSpacing.control, alignment: .leading)
            .background {
                if isSelected {
                    LinearGradient(
                        colors: [Color.poiseRise, Color.poiseRise.opacity(0)],
                        startPoint: .leading,
                        endPoint: .trailing
                    )
                    .clipShape(shape)
                }
            }
            .overlay {
                if isSelected && contrast == .increased {
                    shape.strokeBorder(Color.poiseBone, lineWidth: 1)
                }
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(title)
        .accessibilityAddTraits(isSelected ? [.isSelected] : [])
    }
}

/// Coherent Poise sidebar / navigation rail with a dedicated footer for persistent Settings & Help.
public struct PoiseRail<Content: View, Footer: View>: View {
    private let title: String?
    private let content: Content
    private let footer: Footer

    public init(
        title: String? = nil,
        @ViewBuilder content: () -> Content,
        @ViewBuilder footer: () -> Footer
    ) {
        self.title = title
        self.content = content()
        self.footer = footer()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: PoiseSpacing.gutter) {
            if let title, !title.isEmpty {
                Text(title)
                    .font(PoiseTypography.sectionTitle)
                    .foregroundStyle(Color.poiseBone)
                    .padding(.horizontal, PoiseSpacing.gutter)
                    .padding(.top, PoiseSpacing.gutter)
                    .accessibilityAddTraits(.isHeader)
            }
            ScrollView {
                VStack(alignment: .leading, spacing: PoiseSpacing.step) {
                    content
                }
                .padding(.horizontal, PoiseSpacing.step * 2)
            }
            Spacer(minLength: 0)
            VStack(alignment: .leading, spacing: PoiseSpacing.step) {
                footer
            }
            .padding(.horizontal, PoiseSpacing.step * 2)
            .padding(.bottom, PoiseSpacing.gutter)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(Color.poiseShade)
    }
}

public extension PoiseRail where Footer == EmptyView {
    init(title: String? = nil, @ViewBuilder content: () -> Content) {
        self.init(title: title, content: content, footer: { EmptyView() })
    }
}

/// Calm horizontal toolbar keeping actions aligned on consistent 44pt baselines.
public struct PoiseToolbar<Actions: View>: View {
    private let title: String?
    private let subtitle: String?
    private let actions: Actions

    public init(
        title: String? = nil,
        subtitle: String? = nil,
        @ViewBuilder actions: () -> Actions
    ) {
        self.title = title
        self.subtitle = subtitle
        self.actions = actions()
    }

    public var body: some View {
        HStack(alignment: .center, spacing: PoiseSpacing.gutter) {
            if let title, !title.isEmpty {
                VStack(alignment: .leading, spacing: 2) {
                    Text(title)
                        .font(PoiseTypography.sectionTitle)
                        .foregroundStyle(Color.poiseBone)
                        .lineLimit(1)
                    if let subtitle, !subtitle.isEmpty {
                        Text(subtitle)
                            .font(PoiseTypography.label)
                            .foregroundStyle(Color.poiseMid)
                            .lineLimit(1)
                    }
                }
            }
            Spacer(minLength: PoiseSpacing.gutter)
            HStack(spacing: PoiseSpacing.gutter) {
                actions
            }
        }
        .padding(.horizontal, PoiseSpacing.wideGutter)
        .frame(minHeight: PoiseSpacing.touch)
        .background(Color.poiseGround)
    }
}
