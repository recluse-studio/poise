import Foundation

// MARK: - Orientation & Sparse Story Rules (Supersedes Wordless-Only for Orientation & Story)

/// Text slots permitted under the Dec 18, 2026 Poise Orientation & Sparse Story standard.
public enum PoiseStorySlot: String, CaseIterable, Sendable {
    /// Opening premise / epigraph (<= 12 words, 1 line).
    case openingEpigraph
    /// Story beat / chapter line (<= 24 words, 1-2 short sentences).
    case storyBeat
    /// Orientation micro-caption shown only when silence fails (>8s stall or 2 misses; <= 8 words).
    case orientationFallback
    /// Calm framing line for tools, utilities & microapps (<= 14 words, 1 factual line).
    case appFraming

    public var maxWords: Int {
        switch self {
        case .openingEpigraph: return 12
        case .storyBeat: return 24
        case .orientationFallback: return 8
        case .appFraming: return 14
        }
    }

    public var maxSentences: Int {
        switch self {
        case .openingEpigraph, .orientationFallback, .appFraming: return 1
        case .storyBeat: return 2
        }
    }
}

/// Programmatic validator for sparse, elegant story and orientation fallback copy.
public enum PoiseStoryRules {
    private static let hypeWords: Set<String> = [
        "awesome", "epic", "amazing", "unlock", "supercharge", "boost", "ultimate", "magic", "wow"
    ]

    public static func wordCount(_ text: String) -> Int {
        text.split(whereSeparator: { $0.isWhitespace || $0.isNewline }).count
    }

    public static func validate(_ text: String, slot: PoiseStorySlot) -> [String] {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return ["Copy is empty for slot '\(slot.rawValue)'."] }

        var issues: [String] = []
        let words = wordCount(trimmed)
        if words > slot.maxWords {
            issues.append("Exceeds \(slot.maxWords)-word budget for \(slot.rawValue) (\(words) words).")
        }
        if trimmed.contains("!") {
            issues.append("Contains an exclamation mark; Poise tone stays quiet and unhurried.")
        }
        let sentenceCount = trimmed
            .split(whereSeparator: { $0 == "." || $0 == "?" })
            .map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
            .filter { !$0.isEmpty }
            .count
        if sentenceCount > slot.maxSentences {
            issues.append("Exceeds \(slot.maxSentences) sentence(s) for \(slot.rawValue) (\(sentenceCount) found).")
        }
        let loweredTokens = trimmed.lowercased()
            .split(whereSeparator: { !$0.isLetter && $0 != "-" })
            .map(String.init)
        if let hype = loweredTokens.first(where: { hypeWords.contains($0) }) {
            issues.append("Uses hype/marketing word '\(hype)'.")
        }
        return issues
    }
}

/// Cold-start orientation comprehension gate (OR-3 and OR-4).
public enum PoiseOrientationGate {
    /// Show calm <=8-word micro-caption if a new user stalls longer than this.
    public static let stallCaptionSeconds: Double = 8.0
    /// Show calm <=8-word micro-caption if a new user misses the same step this many times.
    public static let maxMissesBeforeCaption: Int = 2
    /// Maximum time allowed for a first-time user to complete the core action with zero outside help.
    public static let coldStartPassLimitSeconds: Double = 60.0

    public static func shouldRevealMicroCaption(stalledSeconds: Double, misses: Int) -> Bool {
        stalledSeconds >= stallCaptionSeconds || misses >= maxMissesBeforeCaption
    }

    public static func passesColdStartGate(completedCoreAction: Bool, elapsedSeconds: Double) -> Bool {
        completedCoreAction && elapsedSeconds >= 0 && elapsedSeconds <= coldStartPassLimitSeconds
    }
}
