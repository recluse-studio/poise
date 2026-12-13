import Foundation
import Combine

/// 4-step wordless hint ladder matching UNIFIED_SPEC.md and Godot's PoiseHintLadder.
public enum HintLadderStep: Int, Equatable, Comparable, Sendable {
    case idle = 0
    case pulse = 1
    case spotlight = 2
    case ghostHand = 3

    public static func < (lhs: HintLadderStep, rhs: HintLadderStep) -> Bool {
        lhs.rawValue < rhs.rawValue
    }

    public var cueName: String {
        switch self {
        case .idle: return "idle"
        case .pulse: return "pulse"
        case .spotlight: return "spotlight"
        case .ghostHand: return "ghost_hand"
        }
    }

    public var accessibleAnnouncement: String { PoiseValues.Access.lessonHints[rawValue] }
}

/// Manages 0s -> 10s (or 3 wrong attempts) -> +8s spotlight -> +8s ghost hand escalation,
/// auto-retiring after 2 unaided successes while preserving manual help escape.
public final class HintLadderController: ObservableObject {
    public static let pulseDelayS: Double = Double(PoiseValues.Lesson.firstHint) / 1000
    public static let spotlightDelayS: Double = pulseDelayS + Double(PoiseValues.Lesson.nextHint) / 1000
    public static let ghostHandDelayS: Double = spotlightDelayS + Double(PoiseValues.Lesson.nextHint) / 1000
    public static let wrongAttemptThreshold: Int = PoiseValues.Lesson.misses
    public static let unaidedRetireThreshold: Int = PoiseValues.Lesson.mastery

    @Published public private(set) var currentStep: HintLadderStep = .idle
    @Published public private(set) var idleSeconds: Double = 0.0
    @Published public private(set) var wrongAttempts: Int = 0
    @Published public private(set) var unaidedSuccesses: Int = 0
    @Published public private(set) var retired: Bool = false
    @Published public private(set) var manualOverrideActive: Bool = false
    @Published public var reduceMotion: Bool = false
    /// Opt in only for a chosen lesson. A gesture demonstration runs at most once.
    @Published public var guidedLesson: Bool = false {
        didSet { if !guidedLesson { resetTurn() } }
    }

    public init() {}

    @discardableResult
    public func advance(by delta: Double) -> HintLadderStep {
        guard guidedLesson && delta.isFinite && delta > 0 else { return currentStep }
        if retired && !manualOverrideActive {
            return currentStep
        }
        idleSeconds += delta
        evaluateEscalation()
        return currentStep
    }

    @discardableResult
    public func recordWrongAttempt() -> HintLadderStep {
        guard guidedLesson else { return currentStep }
        wrongAttempts += 1
        if !retired && currentStep == .idle && wrongAttempts >= Self.wrongAttemptThreshold {
            currentStep = .pulse
            if idleSeconds < Self.pulseDelayS {
                idleSeconds = Self.pulseDelayS
            }
        }
        return currentStep
    }

    public func recordSuccess(aided: Bool = false) {
        if !aided && currentStep == .idle && !manualOverrideActive {
            unaidedSuccesses += 1
            if unaidedSuccesses >= Self.unaidedRetireThreshold {
                retired = true
            }
        }
        resetTurn()
    }

    @discardableResult
    public func requestManualHelp() -> HintLadderStep {
        manualOverrideActive = true
        if let next = HintLadderStep(rawValue: currentStep.rawValue + 1) {
            currentStep = next
        }
        return currentStep
    }

    public func resetTurn() {
        idleSeconds = 0.0
        wrongAttempts = 0
        manualOverrideActive = false
        currentStep = .idle
    }

    public var isLoopingAnimation: Bool {
        false  // .pulse is the original identifier for the steady highlight
    }

    public var accessibleAnnouncement: String { currentStep.accessibleAnnouncement }

    private func evaluateEscalation() {
        guard !manualOverrideActive else { return }
        let next: HintLadderStep
        if idleSeconds >= Self.ghostHandDelayS {
            next = .ghostHand
        } else if idleSeconds >= Self.spotlightDelayS {
            next = .spotlight
        } else if idleSeconds >= Self.pulseDelayS || wrongAttempts >= Self.wrongAttemptThreshold {
            next = .pulse
        } else {
            next = .idle
        }
        if next > currentStep {
            currentStep = next
        }
    }
}
