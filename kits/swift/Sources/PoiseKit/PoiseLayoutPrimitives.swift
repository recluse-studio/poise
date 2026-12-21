import SwiftUI

// MARK: - Full Poise Palette, Geometry, Typography & Room Layout (UNIFIED_SPEC.md §1)

public extension Color {
    static let poiseHollow = Color(poiseHex: PoiseValues.Surfaces.hollow)
    static let poiseShade = Color(poiseHex: PoiseValues.Surfaces.shade)
    static let poiseLift = Color(poiseHex: PoiseValues.Surfaces.lift)
    static let poiseOverlay = Color(poiseHex: PoiseValues.Surfaces.overlay)
    static let poiseRise = Color(poiseHex: PoiseValues.Surfaces.rise)

    static let poiseFaint = Color(poiseHex: PoiseValues.Inks.faint)
    static let poiseDim = Color(poiseHex: PoiseValues.Inks.dim)
    static let poiseMid = Color(poiseHex: PoiseValues.Inks.mid)
    static let poiseInk = Color(poiseHex: PoiseValues.Inks.ink)
}

/// Semantic elevation surfaces from UNIFIED_SPEC.md §1.
public enum PoiseSurfaceRole: String, CaseIterable, Sendable {
    case hollow, ground, shade, lift, overlay, rise

    public var color: Color {
        switch self {
        case .hollow: return .poiseHollow
        case .ground: return .poiseGround
        case .shade: return .poiseShade
        case .lift: return .poiseLift
        case .overlay: return .poiseOverlay
        case .rise: return .poiseRise
        }
    }
}

/// Poise spacing and hit-target constants derived from `PoiseValues.Geometry`.
public enum PoiseSpacing {
    public static let step = CGFloat(PoiseValues.Geometry.step)
    public static let gutter = CGFloat(PoiseValues.Geometry.gutters[0])
    public static let wideGutter = CGFloat(PoiseValues.Geometry.gutters[1])
    public static let control = CGFloat(PoiseValues.Geometry.control)
    public static let touch = CGFloat(PoiseValues.Geometry.touch)
    public static let scrollFade = CGFloat(PoiseValues.Geometry.scrollFade)
    public static let columnFold = CGFloat(PoiseValues.Geometry.columnFold)
    public static let singleColumn = CGFloat(PoiseValues.Geometry.singleColumn)
}

/// Poise corner radii derived from `PoiseValues.Radius`.
public enum PoiseRadius {
    public static let key = CGFloat(PoiseValues.Radius.key)
    public static let field = CGFloat(PoiseValues.Radius.field)
    public static let panel = CGFloat(PoiseValues.Radius.panel)
    public static let composer = CGFloat(PoiseValues.Radius.composer)
    public static let sheet = CGFloat(PoiseValues.Radius.sheet)
    public static let button = CGFloat(PoiseValues.Radius.button)
}

/// Poise typography roles honoring UNIFIED_SPEC.md §1 (serif reading/titles >= 16pt, monospace controls >= 12pt).
public enum PoiseTypography {
    #if os(macOS)
    // macOS has no Dynamic Type and sets its text styles smaller than iOS (body 13, footnote 10),
    // which would put reading below 16 pt and labels below Poise's 12-point minimum. Fixed sizes
    // keep the spec's floors on the Mac.
    public static let title = Font.system(.title2, design: .serif)
    public static let sectionTitle = Font.system(size: CGFloat(PoiseValues.Geometry.inputText), weight: .semibold, design: .serif)
    public static let reading = Font.system(size: CGFloat(PoiseValues.Geometry.inputText), design: .serif)
    public static let control = Font.system(size: CGFloat(PoiseValues.Geometry.minText), design: .monospaced)
    public static let label = Font.system(size: CGFloat(PoiseValues.Geometry.minText), design: .monospaced)
    public static let value = Font.system(size: CGFloat(PoiseValues.Geometry.minText), design: .monospaced).monospacedDigit()
    #else
    public static let title = Font.system(.title2, design: .serif)
    public static let sectionTitle = Font.system(.headline, design: .serif)
    public static let reading = Font.system(.body, design: .serif)
    public static let control = Font.system(.callout, design: .monospaced)
    public static let label = Font.system(.footnote, design: .monospaced)
    public static let value = Font.system(.footnote, design: .monospaced).monospacedDigit()
    #endif
}

/// A raised Poise surface container with consistent radius, padding, and high-contrast border fallback.
public struct PoisePanel<Content: View>: View {
    @Environment(\.colorSchemeContrast) private var contrast
    private let role: PoiseSurfaceRole
    private let cornerRadius: CGFloat
    private let padding: CGFloat
    private let content: Content

    public init(
        role: PoiseSurfaceRole = .lift,
        cornerRadius: CGFloat = PoiseRadius.panel,
        padding: CGFloat = PoiseSpacing.wideGutter,
        @ViewBuilder content: () -> Content
    ) {
        self.role = role
        self.cornerRadius = cornerRadius
        self.padding = padding
        self.content = content()
    }

    public var body: some View {
        let shape = RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
        content
            .foregroundStyle(Color.poiseInk)
            .padding(padding)
            .background(role.color, in: shape)
            .overlay {
                if contrast == .increased {
                    shape.strokeBorder(Color.poiseBone.opacity(0.45), lineWidth: 1)
                }
            }
    }
}

/// Calm section heading that uses space rather than divider clutter.
public struct PoiseSectionHeader: View {
    private let title: String
    private let subtitle: String?

    public init(_ title: String, subtitle: String? = nil) {
        self.title = title
        self.subtitle = subtitle
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: PoiseSpacing.step) {
            Text(title)
                .font(PoiseTypography.sectionTitle)
                .foregroundStyle(Color.poiseBone)
                .accessibilityAddTraits(.isHeader)
            if let subtitle, !subtitle.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                Text(subtitle)
                    .font(PoiseTypography.label)
                    .foregroundStyle(Color.poiseMid)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Column arrangement for Poise's adaptive "single room" layout (UNIFIED_SPEC.md §1).
public enum PoiseRoomColumnMode: Equatable, Sendable {
    case threeColumn
    case twoColumn
    case singleColumn

    public static func forWidth(_ width: CGFloat) -> PoiseRoomColumnMode {
        if width <= PoiseSpacing.singleColumn {
            return .singleColumn
        }
        if width < PoiseSpacing.columnFold {
            return .twoColumn
        }
        return .threeColumn
    }
}

/// Adaptive single-room layout: work in the center, navigation left, optional detail right.
/// Folds detail below 1000pt and uses one place at a time at 680pt and below.
public struct PoiseRoomLayout<Navigation: View, Work: View, Detail: View>: View {
    private let navigationWidth: CGFloat
    private let detailWidth: CGFloat
    private let showDetail: Bool
    private let navigation: Navigation
    private let work: Work
    private let detail: Detail

    public init(
        navigationWidth: CGFloat = 240,
        detailWidth: CGFloat = 280,
        showDetail: Bool = true,
        @ViewBuilder navigation: () -> Navigation,
        @ViewBuilder work: () -> Work,
        @ViewBuilder detail: () -> Detail
    ) {
        self.navigationWidth = navigationWidth
        self.detailWidth = detailWidth
        self.showDetail = showDetail
        self.navigation = navigation()
        self.work = work()
        self.detail = detail()
    }

    public var body: some View {
        GeometryReader { proxy in
            let mode = PoiseRoomColumnMode.forWidth(proxy.size.width)
            HStack(spacing: 0) {
                if mode != .singleColumn {
                    navigation
                        .frame(width: navigationWidth)
                        .frame(maxHeight: .infinity)
                        .background(Color.poiseShade)
                }
                work
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(Color.poiseGround)
                if mode == .threeColumn && showDetail {
                    detail
                        .frame(width: detailWidth)
                        .frame(maxHeight: .infinity)
                        .background(Color.poiseShade)
                }
            }
            .foregroundStyle(Color.poiseInk)
        }
    }
}

public extension PoiseRoomLayout where Detail == EmptyView {
    init(
        navigationWidth: CGFloat = 240,
        @ViewBuilder navigation: () -> Navigation,
        @ViewBuilder work: () -> Work
    ) {
        self.init(
            navigationWidth: navigationWidth,
            detailWidth: 0,
            showDetail: false,
            navigation: navigation,
            work: work,
            detail: { EmptyView() }
        )
    }
}
