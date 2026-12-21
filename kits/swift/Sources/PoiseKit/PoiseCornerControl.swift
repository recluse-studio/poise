import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

// MARK: - Universal One-Thumb Corner Control (Games, Tools, Utilities & Microapps)

private struct PoiseHapticsEnabledKey: EnvironmentKey {
    /// Poise UNIFIED_SPEC: optional interface vibration starts off; an app opts in from its Haptics setting.
    static let defaultValue = false
}

public extension EnvironmentValues {
    /// The app's Haptics setting, as the Poise corner control sees it. Off unless the app sets it.
    /// Apps pass their own setting with `.poiseHapticsEnabled(settings.hapticsOn)`.
    var poiseHapticsEnabled: Bool {
        get { self[PoiseHapticsEnabledKey.self] }
        set { self[PoiseHapticsEnabledKey.self] = newValue }
    }
}

public extension View {
    /// Tells Poise controls (the corner control) whether the app's Haptics setting is on.
    func poiseHapticsEnabled(_ enabled: Bool) -> some View { environment(\.poiseHapticsEnabled, enabled) }
}

/// Pure rule for every haptic the corner control can play.
public enum PoiseCornerHaptics {
    public enum Event: CaseIterable, Sendable { case actionTap, secondRowOpened, secondRowClosed }
    /// A haptic plays only when the app's Haptics setting is on.
    public static func shouldPlay(_ event: Event, hapticsEnabled: Bool) -> Bool { hapticsEnabled }
}

/// Dominant-thumb placement for the universal Recluse Studio corner control.
public enum PoiseHandedness: String, Codable, CaseIterable, Sendable {
    case right
    case left

    public var mirrored: PoiseHandedness { self == .right ? .left : .right }
    public var cornerAlignment: Alignment { self == .right ? .bottomTrailing : .bottomLeading }
    public var horizontalAlignment: HorizontalAlignment { self == .right ? .trailing : .leading }
}

/// One action in either the primary row or the flick-up second row of `PoiseCornerControl`.
/// Uses only canonical Recluse Studio marks from `PoiseValues.names`.
public struct PoiseCornerAction: Identifiable, Equatable, Sendable {
    public let id: String
    public let mark: String
    public let label: String
    public let isToggleOff: Bool
    public let isPrimary: Bool

    public init(
        id: String,
        mark: String,
        label: String? = nil,
        isToggleOff: Bool = false,
        isPrimary: Bool = false
    ) {
        precondition(Self.isValidMark(mark), "PoiseCornerAction requires a canonical PoiseValues.names mark, got '\(mark)'")
        self.id = id
        self.mark = mark
        self.label = label ?? PoiseValues.names[mark] ?? id
        self.isToggleOff = isToggleOff && PoiseValues.toggleable.contains(mark)
        self.isPrimary = isPrimary
    }

    public static func isValidMark(_ mark: String) -> Bool {
        PoiseValues.names[mark] != nil
    }
}

/// Pure gesture evaluator for flicking up to reveal the second row (or down to dismiss).
public struct PoiseCornerFlickDetector: Equatable, Sendable {
    public static let minFlickDistance: Double = 36.0
    public static let dragRevealDistance: Double = 64.0
    public static let maxFlickDurationMs: Double = 220.0
    public static let maxConeDegrees: Double = 35.0

    public enum Outcome: Equatable, Sendable {
        case openSecondRow
        case closeSecondRow
        case none
    }

    /// Evaluates a drag/flick vector in screen coordinates (positive dx right, positive dy down).
    public static func evaluate(dx: Double, dy: Double, durationMs: Double) -> Outcome {
        let distance = hypot(dx, dy)
        guard distance >= minFlickDistance else { return .none }
        let absX = abs(dx)
        let absY = abs(dy)
        guard absY > 0 else { return .none }
        let angleFromVerticalDeg = atan2(absX, absY) * 180.0 / .pi
        guard angleFromVerticalDeg <= maxConeDegrees else { return .none }

        let isFastFlick = durationMs > 0 && durationMs <= maxFlickDurationMs
        let isLongVerticalDrag = absY >= dragRevealDistance
        guard isFastFlick || isLongVerticalDrag else { return .none }

        return dy < 0 ? .openSecondRow : .closeSecondRow
    }
}

/// Pure layout rules for mirroring rows and enforcing touch/pointer target floors.
public enum PoiseCornerLayout {
    public static let maxPrimaryActions = 4
    public static let maxSecondaryActions = 5

    /// Target square size: 60 pt for touch (iOS), 44 pt minimum for pointer (macOS).
    public static func targetSize(isTouch: Bool) -> CGFloat {
        isTouch ? PoiseSpacing.touch : PoiseSpacing.control
    }

    /// The flick-up handle (CC-5 tap alternative). The drawn capsule and its strip stay small; only the hit area grows.
    public static let handleVisualHeight: CGFloat = 24
    /// Invisible hit-area height: the CC-3 floor, 60 pt on touch and 44 pt for pointer.
    public static func handleHitHeight(isTouch: Bool) -> CGFloat { max(targetSize(isTouch: isTouch), PoiseSpacing.control) }
    /// Invisible hit-area minimum width: the same floor.
    public static func handleHitWidth(isTouch: Bool) -> CGFloat { max(targetSize(isTouch: isTouch), PoiseSpacing.control) }

    /// Orders actions so index 0 (the highest-frequency action) sits closest to the outer thumb corner.
    /// For right-thumb placement, index 0 is rightmost; for left-thumb placement, index 0 is leftmost.
    public static func ordered(_ actions: [PoiseCornerAction], handedness: PoiseHandedness) -> [PoiseCornerAction] {
        handedness == .right ? Array(actions.reversed()) : actions
    }
}

/// Universal Recluse Studio one-thumb corner control for SwiftUI apps (iOS & macOS).
/// - Anchors to bottom-right or bottom-left corner based on `handedness`.
/// - Primary row holds 1-4 core actions directly under the thumb.
/// - Flicking up (or tapping the quiet expand handle) reveals the second row of options.
/// - Uses only canonical `PoiseMark` icons, Poise surfaces, 140ms/600ms motion, and >=44pt/60pt targets.
public struct PoiseCornerControl: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.colorSchemeContrast) private var contrast
    @Environment(\.poiseHapticsEnabled) private var hapticsEnabled

    @Binding public var handedness: PoiseHandedness
    public let primaryActions: [PoiseCornerAction]
    public let secondaryActions: [PoiseCornerAction]
    public let isTouch: Bool
    public let onSelect: (PoiseCornerAction) -> Void

    @State private var isSecondRowOpen = false
    @State private var dragStartTime: Date? = nil

    public init(
        handedness: Binding<PoiseHandedness>,
        primaryActions: [PoiseCornerAction],
        secondaryActions: [PoiseCornerAction],
        isTouch: Bool = Self.defaultIsTouch,
        onSelect: @escaping (PoiseCornerAction) -> Void
    ) {
        self._handedness = handedness
        self.primaryActions = Array(primaryActions.prefix(PoiseCornerLayout.maxPrimaryActions))
        self.secondaryActions = Array(secondaryActions.prefix(PoiseCornerLayout.maxSecondaryActions))
        self.isTouch = isTouch
        self.onSelect = onSelect
    }

    public static var defaultIsTouch: Bool {
        #if os(iOS)
        return true
        #else
        return false
        #endif
    }

    private var surfaceFill: Color {
        Color(poiseHex: PoiseValues.Surfaces.lift).opacity(contrast == .increased ? 0.96 : 0.88)
    }

    private var borderStroke: Color {
        Color.poiseBone.opacity(contrast == .increased ? 0.45 : 0.16)
    }

    public var body: some View {
        ZStack(alignment: handedness.cornerAlignment) {
            if isSecondRowOpen {
                Color.clear
                    .contentShape(Rectangle())
                    .ignoresSafeArea()
                    .onTapGesture { setSecondRow(open: false) }
                    .accessibilityHidden(true)
            }

            VStack(alignment: handedness.horizontalAlignment, spacing: PoiseSpacing.step * 2) {
                if isSecondRowOpen && !secondaryActions.isEmpty {
                    rowView(actions: secondaryActions, isSecondary: true)
                        .transition(reduceMotion ? .opacity : .move(edge: .bottom).combined(with: .opacity))
                }

                primaryClusterView
            }
            .padding(PoiseSpacing.gutter)
            .gesture(flickGesture)
            .animation(reduceMotion ? nil : PoiseMotion.answer, value: isSecondRowOpen)
            .animation(reduceMotion ? nil : PoiseMotion.settle, value: handedness)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: handedness.cornerAlignment)
        #if os(macOS)
        .onExitCommand { if isSecondRowOpen { setSecondRow(open: false) } }
        #endif
    }

    private var primaryClusterView: some View {
        VStack(alignment: handedness.horizontalAlignment, spacing: PoiseSpacing.step) {
            if !secondaryActions.isEmpty {
                Button {
                    setSecondRow(open: !isSecondRowOpen)
                } label: {
                    let hitHeight = PoiseCornerLayout.handleHitHeight(isTouch: isTouch)
                    let grow = max(0, hitHeight - PoiseCornerLayout.handleVisualHeight)
                    HStack(spacing: PoiseSpacing.step) {
                        Capsule()
                            .fill(Color.poiseBone.opacity(isSecondRowOpen ? 0.85 : 0.42))
                            .frame(width: 28, height: 3)
                    }
                    .frame(minWidth: PoiseCornerLayout.handleHitWidth(isTouch: isTouch))
                    .frame(height: PoiseCornerLayout.handleVisualHeight)
                    // Larger invisible hit area, grown upward only so it never covers the primary row below.
                    .contentShape(HandleHitShape(growUp: grow))
                }
                .buttonStyle(.plain)
                .accessibilityLabel(Text(isSecondRowOpen ? "Hide options row" : "Show options row"))
                .accessibilityHint(Text("Or flick up from the corner control"))
            }

            rowView(actions: primaryActions, isSecondary: false)
        }
    }

    private func rowView(actions: [PoiseCornerAction], isSecondary: Bool) -> some View {
        let ordered = PoiseCornerLayout.ordered(actions, handedness: handedness)
        let target = PoiseCornerLayout.targetSize(isTouch: isTouch)
        let markSize: CGFloat = isTouch ? 24 : 20

        return HStack(spacing: PoiseSpacing.step) {
            ForEach(ordered) { item in
                Button {
                    triggerHaptic()
                    onSelect(item)
                    if isSecondary {
                        setSecondRow(open: false)
                    }
                } label: {
                    PoiseMark(
                        item.mark,
                        size: markSize,
                        off: item.isToggleOff,
                        label: item.label,
                        ink: item.isPrimary ? Color.poiseGround : Color.poiseBone
                    )
                    .frame(width: target, height: target)
                    .background(
                        RoundedRectangle(cornerRadius: PoiseRadius.panel - 2, style: .continuous)
                            .fill(item.isPrimary ? Color.poiseBone : Color.clear)
                    )
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel(Text(item.label))
                .accessibilityAddTraits(.isButton)
                // The action's id, so assistive tools and an app's own tests can find it.
                .accessibilityIdentifier(item.id)
            }
        }
        .padding(PoiseSpacing.step)
        .background(
            RoundedRectangle(cornerRadius: PoiseRadius.panel, style: .continuous)
                .fill(surfaceFill)
        )
        .overlay(
            RoundedRectangle(cornerRadius: PoiseRadius.panel, style: .continuous)
                .strokeBorder(borderStroke, lineWidth: CGFloat(PoiseValues.Geometry.hairline))
        )
    }

    private var flickGesture: some Gesture {
        DragGesture(minimumDistance: 12, coordinateSpace: .local)
            .onChanged { _ in
                if dragStartTime == nil { dragStartTime = Date() }
            }
            .onEnded { value in
                let elapsedMs = (Date().timeIntervalSince(dragStartTime ?? Date())) * 1000.0
                dragStartTime = nil
                let outcome = PoiseCornerFlickDetector.evaluate(
                    dx: Double(value.translation.width),
                    dy: Double(value.translation.height),
                    durationMs: max(1, elapsedMs)
                )
                switch outcome {
                case .openSecondRow:
                    if !secondaryActions.isEmpty { setSecondRow(open: true) }
                case .closeSecondRow:
                    setSecondRow(open: false)
                case .none:
                    break
                }
            }
    }

    private func setSecondRow(open: Bool) {
        guard isSecondRowOpen != open else { return }
        isSecondRowOpen = open
        triggerHaptic(open ? .secondRowOpened : .secondRowClosed)
    }

    private func triggerHaptic(_ event: PoiseCornerHaptics.Event = .actionTap) {
        guard PoiseCornerHaptics.shouldPlay(event, hapticsEnabled: hapticsEnabled) else { return }
        #if os(iOS)
        let generator = UIImpactFeedbackGenerator(style: .light)
        generator.impactOccurred()
        #endif
    }
}

/// Ready-to-run demo view showing the universal corner control in right- or left-thumb mode.
public struct PoiseCornerControlDemo: View {
    @State private var handedness: PoiseHandedness = .right
    @State private var soundOff = false
    @State private var lastAction: String = "Flick up or tap the handle for the second row."

    public init() {}

    public var body: some View {
        PoiseSurface {
            ZStack {
                VStack(alignment: .leading, spacing: PoiseSpacing.gutter) {
                    Text("Poise Corner Control")
                        .font(PoiseTypography.title)
                    Text(lastAction)
                        .font(PoiseTypography.reading)
                        .foregroundStyle(Color.poiseBone.opacity(PoiseValues.Luminance.quiet))
                    Button("Switch to \(handedness.mirrored.rawValue) thumb") {
                        handedness = handedness.mirrored
                    }
                    .buttonStyle(PoiseButtonStyle(.secondary))
                }
                .frame(maxWidth: PoiseSpacing.singleColumn, maxHeight: .infinity, alignment: .topLeading)
                .padding(PoiseSpacing.wideGutter)

                PoiseCornerControl(
                    handedness: $handedness,
                    primaryActions: [
                        PoiseCornerAction(id: "run", mark: "act.run", label: "Run", isPrimary: true),
                        PoiseCornerAction(id: "place", mark: "act.place", label: "Place"),
                        PoiseCornerAction(id: "undo", mark: "sys.undo", label: "Undo")
                    ],
                    secondaryActions: [
                        PoiseCornerAction(id: "hint", mark: "sys.hint", label: "Hint"),
                        PoiseCornerAction(id: "sound", mark: "sys.sound", label: "Sound", isToggleOff: soundOff),
                        PoiseCornerAction(id: "save", mark: "sys.save", label: "Save"),
                        PoiseCornerAction(id: "door", mark: "nav.door", label: "Studio & Help")
                    ]
                ) { action in
                    if action.id == "sound" { soundOff.toggle() }
                    lastAction = "Selected: \(action.label) (\(action.mark))"
                }
            }
        }
    }
}

/// The handle's hit shape: the drawn strip plus growUp points above it. Invisible; layout is unchanged.
struct HandleHitShape: Shape {
    let growUp: CGFloat
    func path(in rect: CGRect) -> Path {
        Path(CGRect(x: rect.minX, y: rect.minY - growUp, width: rect.width, height: rect.height + growUp))
    }
}
