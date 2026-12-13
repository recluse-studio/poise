import Foundation
import SwiftUI

/// v0.1.2 working-vs-retained state machine matching Godot's PoiseRetentionState.
public enum RetentionState: Equatable, Sendable {
    case retainedClean
    case workingUncommitted
    case connectedPending
    case parkedRecovery
    case outcomeUnknown

    public var canonicalIconID: String {
        switch self {
        case .retainedClean: return "sys.save"
        case .workingUncommitted: return "state.target"
        case .connectedPending: return "state.target"
        case .parkedRecovery, .outcomeUnknown: return "state.blocked"
        }
    }

    public var auraID: String {
        switch self {
        case .retainedClean: return "aura.confirmed"
        case .workingUncommitted: return "aura.ambient"
        case .connectedPending: return "aura.ambient"
        case .parkedRecovery, .outcomeUnknown: return "aura.caution"
        }
    }

    public var accessibleStatusLabel: String {
        PoiseValues.Access.retention[String(describing: self)]!
    }
}

public final class RetentionStateController: ObservableObject {
    @Published public private(set) var state: RetentionState = .retainedClean
    @Published public private(set) var revision: Int = 0
    @Published public private(set) var retainedRevision: Int = 0
    @Published public private(set) var pendingToken: Int = 0
    @Published public private(set) var rejectedStaleAckCount: Int = 0

    private var committedRevision: Int = 0
    private var nextToken: Int = 1

    public init() {}

    @discardableResult
    public func markWorkingEdit() -> Int {
        revision += 1
        if state == .retainedClean {
            state = .workingUncommitted
        }
        return revision
    }

    @discardableResult
    public func beginCommit() -> Int {
        if pendingToken != 0 || revision == retainedRevision {
            return 0
        }
        pendingToken = nextToken
        nextToken += 1
        committedRevision = revision
        state = .connectedPending
        return pendingToken
    }

    @discardableResult
    public func loseContact(token: Int) -> Bool {
        guard token == pendingToken, token > 0 else { return false }
        state = .outcomeUnknown
        return true
    }

    @discardableResult
    public func ackCommit(token: Int) -> Bool {
        guard token == pendingToken, token > 0 else {
            rejectedStaleAckCount += 1
            return false
        }
        retainedRevision = committedRevision
        pendingToken = 0
        state = (revision == retainedRevision) ? .retainedClean : .workingUncommitted
        return true
    }

    @discardableResult
    public func failCommit(token: Int) -> Bool {
        guard token == pendingToken, token > 0 else {
            rejectedStaleAckCount += 1
            return false
        }
        pendingToken = 0
        state = .parkedRecovery
        return true
    }

    @discardableResult
    public func retryFromParked() -> Int {
        guard state == .parkedRecovery else { return 0 }
        return beginCommit()
    }
}

/// Wordless SwiftUI view displaying v0.1.2 working-vs-retained state with VoiceOver semantics
/// and Reduce Motion static equivalence.
public struct RetentionIndicatorView: View {
    @ObservedObject public var controller: RetentionStateController
    public let size: CGFloat
    public let reduceMotionOverride: Bool?

    public init(controller: RetentionStateController, size: CGFloat = 28, reduceMotionOverride: Bool? = nil) {
        self.controller = controller
        self.size = size
        self.reduceMotionOverride = reduceMotionOverride
    }

    public var body: some View {
        PoiseMark(controller.state.canonicalIconID, size: size)
        .frame(minWidth: CGFloat(PoiseValues.Geometry.control), minHeight: CGFloat(PoiseValues.Geometry.control))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(controller.state.accessibleStatusLabel))
    }
}
