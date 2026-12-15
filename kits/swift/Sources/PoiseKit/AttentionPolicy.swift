import Foundation

/// One policy per workspace or session. A true result indicates eligibility
/// only. The host retains control of rendering, permissions and delivery.
public final class AttentionPolicy {
    public enum Mode: Sendable { case practice, live, local, connected }

    public var mode: Mode {
        didSet { if oldValue != mode { inputReceived() } }
    }
    public var recording = false {
        didSet { if oldValue && !recording { inputReceived() } }
    }
    public var allowNotice = false
    public var away = false {
        didSet {
            if oldValue && !away {
                notified = false
                inputReceived()
            }
        }
    }
    public var busy = false {
        didSet { if oldValue != busy { inputReceived() } }
    }
    public var reduceMotion = false {
        didSet { if oldValue && !reduceMotion { inputReceived() } }
    }
    private var notified = false
    private var time = 0
    private var quietAt = 0
    private var questions: [String] = []
    private var arrival: [String: Int] = [:]
    private var bells: Set<String> = []

    public init(_ activity: Mode = .local) { mode = activity }

    public func advance(milliseconds: Int) {
        if milliseconds > 0 { time += milliseconds }
    }

    public func inputReceived() {
        quietAt = time + PoiseValues.Time.pause
    }

    public var breathingOwner: String? {
        guard mode != .live, !busy, !recording, !away, !reduceMotion, time >= quietAt,
              let key = questions.first, let start = arrival[key],
              time - start >= PoiseValues.Time.pause else { return nil }
        return key
    }

    public var waitingCount: Int { questions.count }

    @discardableResult
    public func ask(_ key: String) -> Bool {
        guard !key.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty, arrival[key] == nil else { return false }
        questions.append(key)
        arrival[key] = time
        return notice()
    }

    public func resolve(_ key: String) {
        if arrival.removeValue(forKey: key) != nil {
            questions.removeAll { $0 == key }
            inputReceived()
        }
    }

    public func requestBell(_ key: String, enabled: Bool = true) {
        if enabled && !key.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            bells.insert(key)
        } else {
            bells.remove(key)
        }
    }

    @discardableResult
    public func complete(_ key: String) -> Bool {
        guard arrival[key] == nil, bells.remove(key) != nil else { return false }
        return notice()
    }

    private func notice() -> Bool {
        guard mode == .local || mode == .connected, away, !busy, !recording, allowNotice, !notified else { return false }
        notified = true
        return true
    }
}
