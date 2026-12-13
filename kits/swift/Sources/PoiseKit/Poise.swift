import SwiftUI

public extension Color {
    init(poiseHex value: String) {
        let rgb = UInt32(value.dropFirst(), radix: 16)!
        self.init(.sRGB, red: Double(rgb >> 16) / 255, green: Double((rgb >> 8) & 255) / 255,
                  blue: Double(rgb & 255) / 255)
    }
    static let poiseGround = Color(poiseHex: PoiseValues.Surfaces.ground)
    static let poiseBone = Color(poiseHex: PoiseValues.Inks.bone)
}

public enum PoiseBrightness: String, CaseIterable, Sendable {
    case disabled, quiet, rest, active, waiting

    public var label: String { PoiseValues.Access.states[rawValue]! }
    public var opacity: Double {
        switch self {
        case .disabled: return PoiseValues.Luminance.disabled
        case .quiet: return PoiseValues.Luminance.quiet
        case .rest: return PoiseValues.Luminance.rest
        case .active, .waiting: return PoiseValues.Luminance.active
        }
    }
}

public enum PoiseMotion {
    static func curve(_ points: [Double], _ ms: Int) -> Animation {
        let seconds: TimeInterval = Double(ms) / 1000.0
        return Animation.timingCurve(points[0], points[1], points[2], points[3], duration: seconds)
    }
    public static let answer = curve(PoiseValues.Curves.answer, PoiseValues.Time.answer)
    public static let settle = curve(PoiseValues.Curves.settle, PoiseValues.Time.settle)

    public static func brightness(seconds: Double, waiting: Bool, reduced: Bool, highContrast: Bool = false) -> Double {
        guard waiting && !reduced else { return 1 }
        let low = highContrast ? PoiseValues.Luminance.contrastLow : PoiseValues.Luminance.breathLow
        let cycle = (seconds * 1000 / Double(PoiseValues.Time.breath)).truncatingRemainder(dividingBy: 1)
        let phase = 1 - abs(2 * cycle - 1)
        if phase <= 0 { return low }
        if phase >= 1 { return 1 }
        // Solve the same cubic timing function used by CSS and the Godot tile.
        let points = PoiseValues.Curves.breath
        func cubic(_ t: Double, _ a: Double, _ b: Double) -> Double {
            let u = 1 - t
            return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t
        }
        var lower = 0.0
        var upper = 1.0
        for _ in 0..<14 {
            let t = (lower + upper) / 2
            if cubic(t, points[0], points[2]) < phase { lower = t } else { upper = t }
        }
        return low + (1 - low) * cubic((lower + upper) / 2, points[1], points[3])
    }
}

public struct PoiseSurface<Content: View>: View {
    private let content: Content
    public init(@ViewBuilder content: () -> Content) { self.content = content() }
    public var body: some View {
        ZStack {
            Color.poiseGround.ignoresSafeArea()
            content.foregroundStyle(Color.poiseBone)
        }
    }
}

/// Pass waiting only for the eligible owner returned by AttentionPolicy.
public struct PoiseTileStyle: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.colorSchemeContrast) private var contrast
    @Environment(\.scenePhase) private var scene
    @Environment(\.isEnabled) private var enabled
    private let state: PoiseBrightness
    private let answer: Bool
    private let hinted: Bool

    public init(_ state: PoiseBrightness = .rest, answering: Bool = false, hinted: Bool = false) {
        self.state = state
        self.answer = answering
        self.hinted = hinted
    }

    func wash(pressed: Bool, highContrast: Bool) -> Double {
        let light = PoiseValues.Luminance.self
        if pressed { return light.pressWash }
        if hinted { return light.hintWash }
        if highContrast { return light.contrastWash }
        return state == .active ? light.liftedWash : light.wash
    }

    public func makeBody(configuration: Configuration) -> some View {
        let pressed = configuration.isPressed || answer
        let waiting = enabled && state == .waiting && scene == .active && !pressed && !reduceMotion
        let level = wash(pressed: pressed, highContrast: contrast == .increased)
        return TimelineView(.animation(minimumInterval: 1.0 / 30, paused: !waiting)) { timeline in
            configuration.label
                .opacity((enabled ? state : .disabled).opacity * PoiseMotion.brightness(
                    seconds: timeline.date.timeIntervalSinceReferenceDate, waiting: waiting,
                    reduced: reduceMotion, highContrast: contrast == .increased))
        }
        .frame(minWidth: CGFloat(PoiseValues.Geometry.touch), minHeight: CGFloat(PoiseValues.Geometry.touch))
        .background {
            RoundedRectangle(cornerRadius: CGFloat(PoiseValues.Radius.sheet), style: .continuous)
                .fill(Color.poiseBone.opacity(level))
                .animation(reduceMotion ? nil : (pressed ? PoiseMotion.answer : PoiseMotion.settle), value: level)
        }
        .contentShape(Rectangle())
    }
}

public struct PoiseStep: Equatable, Sendable {
    public let id, mark, effect, label, result, next: String
}

/// The opening is the only surface that starts as an unanswered choice.
/// The first activation opts into the short lesson.
public struct PoiseLesson: Equatable, Sendable {
    public private(set) var position = 0
    public private(set) var elapsed = 0
    public private(set) var reading = false
    public var step: PoiseStep { PoiseValues.opening[position] }
    public var hint: Int {
        guard !reading, step.id == "preview" || step.id == "committed",
              elapsed >= PoiseValues.Lesson.firstHint else { return 0 }
        return min(3, 1 + (elapsed - PoiseValues.Lesson.firstHint) / PoiseValues.Lesson.nextHint)
    }
    public var answering: Bool { position > 0 && elapsed < PoiseValues.Time.answer && !reading }
    public var settled: Bool { position == 0 || elapsed >= PoiseValues.Time.answer + PoiseValues.Time.settle }
    public var hintMarks: [String] {
        guard hint >= 2 else { return [] }
        let result = step.id == "preview" ? PoiseValues.opening[2].effect : PoiseValues.opening[1].mark
        return hint == 2 ? [result] : [step.mark, "state.flow", result]
    }

    public init() {}
    public mutating func act() {
        guard !reading else { return }
        if step.next == "reading" { skip(); return }
        position += 1
        elapsed = 0
    }
    public mutating func advance(milliseconds: Int) {
        guard !reading, milliseconds > 0 else { return }
        elapsed += milliseconds
        if step.id == "recovered" && elapsed >= PoiseValues.Time.check { skip() }
    }
    public mutating func skip() { reading = true }
    public mutating func replay() { self = Self() }
}
