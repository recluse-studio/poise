import XCTest
@testable import PoiseKit

final class CornerControlTests: XCTestCase {
    func testHandednessMirroringAndAlignment() {
        XCTAssertEqual(PoiseHandedness.right.mirrored, .left)
        XCTAssertEqual(PoiseHandedness.left.mirrored, .right)
        XCTAssertEqual(PoiseHandedness.right.cornerAlignment, .bottomTrailing)
        XCTAssertEqual(PoiseHandedness.left.cornerAlignment, .bottomLeading)
    }

    func testRowOrderingKeepsPrimaryActionClosestToOuterThumbCorner() {
        let actions = [
            PoiseCornerAction(id: "first", mark: "act.run", label: "Run", isPrimary: true),
            PoiseCornerAction(id: "second", mark: "act.place", label: "Place"),
            PoiseCornerAction(id: "third", mark: "sys.undo", label: "Undo")
        ]
        let rightOrdered = PoiseCornerLayout.ordered(actions, handedness: .right)
        XCTAssertEqual(rightOrdered.map(\.id), ["third", "second", "first"])
        let leftOrdered = PoiseCornerLayout.ordered(actions, handedness: .left)
        XCTAssertEqual(leftOrdered.map(\.id), ["first", "second", "third"])
    }

    func testTargetSizeFloorsMeetHIGAndPoiseTouchStandards() {
        XCTAssertGreaterThanOrEqual(PoiseCornerLayout.targetSize(isTouch: false), 44)
        XCTAssertGreaterThanOrEqual(PoiseCornerLayout.targetSize(isTouch: true), 60)
    }

    func testFlickDetectorOpensOnUpwardFlickAndClosesOnDownwardFlick() {
        XCTAssertEqual(PoiseCornerFlickDetector.evaluate(dx: 4, dy: -48, durationMs: 120), .openSecondRow)
        XCTAssertEqual(PoiseCornerFlickDetector.evaluate(dx: -6, dy: 48, durationMs: 140), .closeSecondRow)
        // Slow deliberate upward drag past dragRevealDistance also opens
        XCTAssertEqual(PoiseCornerFlickDetector.evaluate(dx: 0, dy: -72, durationMs: 450), .openSecondRow)
        // Short jitter ignored
        XCTAssertEqual(PoiseCornerFlickDetector.evaluate(dx: 0, dy: -18, durationMs: 80), .none)
        // Sideways swipe outside 35-degree cone ignored
        XCTAssertEqual(PoiseCornerFlickDetector.evaluate(dx: 80, dy: -40, durationMs: 100), .none)
    }

    func testCanonicalMarksValidation() {
        XCTAssertTrue(PoiseCornerAction.isValidMark("act.run"))
        XCTAssertTrue(PoiseCornerAction.isValidMark("sys.undo"))
        XCTAssertTrue(PoiseCornerAction.isValidMark("nav.door"))
        XCTAssertFalse(PoiseCornerAction.isValidMark("sf.gearshape"))
    }

    func testStoryRulesEnforceToneAndWordBudgets() {
        XCTAssertTrue(PoiseStoryRules.validate("A quiet house remembers every step.", slot: .openingEpigraph).isEmpty)
        XCTAssertTrue(PoiseStoryRules.validate("Drag a tile onto the lit seam.", slot: .orientationFallback).isEmpty)
        XCTAssertTrue(PoiseStoryRules.validate("Twelve minutes remain in this focus session.", slot: .appFraming).isEmpty)
        XCTAssertTrue(PoiseStoryRules.validate("The lantern cooled before dawn. Only the brass key stayed warm in your pocket.", slot: .storyBeat).isEmpty)

        // Reject exclamation marks
        XCTAssertFalse(PoiseStoryRules.validate("Tap to begin!", slot: .orientationFallback).isEmpty)
        // Reject hype words
        XCTAssertFalse(PoiseStoryRules.validate("Unlock epic focus right now.", slot: .appFraming).isEmpty)
        // Reject over-budget micro-caption (>8 words)
        XCTAssertFalse(PoiseStoryRules.validate("Please drag the glowing stone across the bridge onto the target circle now.", slot: .orientationFallback).isEmpty)
    }

    func testOrientationColdStartGateAndMicroCaptionTrigger() {
        XCTAssertFalse(PoiseOrientationGate.shouldRevealMicroCaption(stalledSeconds: 5, misses: 0))
        XCTAssertTrue(PoiseOrientationGate.shouldRevealMicroCaption(stalledSeconds: 8, misses: 0))
        XCTAssertTrue(PoiseOrientationGate.shouldRevealMicroCaption(stalledSeconds: 2, misses: 2))

        XCTAssertTrue(PoiseOrientationGate.passesColdStartGate(completedCoreAction: true, elapsedSeconds: 34))
        XCTAssertFalse(PoiseOrientationGate.passesColdStartGate(completedCoreAction: true, elapsedSeconds: 75))
        XCTAssertFalse(PoiseOrientationGate.passesColdStartGate(completedCoreAction: false, elapsedSeconds: 15))
    }
}
