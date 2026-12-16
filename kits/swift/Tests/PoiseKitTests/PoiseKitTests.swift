import XCTest
import SwiftUI
@testable import PoiseKit

final class PoiseKitTests: XCTestCase {
    func testHintAnnouncementsAndContrast() {
        let hints = HintLadderController()
        XCTAssertEqual(hints.accessibleAnnouncement, PoiseValues.Access.lessonHints[0])
        for index in 0...3 {
            XCTAssertEqual(HintLadderStep(rawValue: index)?.accessibleAnnouncement, PoiseValues.Access.lessonHints[index])
        }
        XCTAssertEqual(PoiseMotion.brightness(seconds: 0, waiting: true, reduced: false, highContrast: true),
                       PoiseValues.Luminance.contrastLow)
        XCTAssertEqual(PoiseMotion.brightness(seconds: 1, waiting: true, reduced: false),
                       PoiseMotion.brightness(seconds: 3, waiting: true, reduced: false))
    }

    func testCoreGeometryAndAccessibleNames() {
        let names = PoiseValues.names.filter { $0.key.contains(".") }
        XCTAssertEqual(names.count, 29)
        for (key,name) in names {
            XCTAssertFalse(name.isEmpty)
            let paths = LineIconPaths.strokePaths(for: key, in: CGSize(width: 24, height: 24))
            XCTAssertFalse(paths.isEmpty)
            for stroke in paths {
                XCTAssertTrue(stroke.filled ? stroke.lineWidth == 0 : [1,1.5].contains(stroke.lineWidth))
                XCTAssertTrue(CGRect(x: 0, y: 0, width: 24, height: 24).contains(stroke.path.boundingBoxOfPath))
            }
        }
        XCTAssertEqual(PoiseValues.toggleable.count, 3)
    }

    func testOffStateAddsExactlyOneHairline() {
        for name in PoiseValues.toggleable {
            let size = CGSize(width: 48, height: 48)
            let paths = LineIconPaths.strokePaths(for: name, in: size, includeOffSlash: true)
            XCTAssertEqual(paths.count, PoiseValues.paths(name).count + 1)
            XCTAssertEqual(paths.last?.lineWidth, 2)
        }
    }

    func testOnlyOneQuestionBreathes() {
        let policy = AttentionPolicy(.local)
        XCTAssertFalse(policy.ask("first"))
        XCTAssertFalse(policy.ask("second"))
        policy.advance(milliseconds: 1999)
        XCTAssertNil(policy.breathingOwner)
        policy.advance(milliseconds: 1)
        XCTAssertEqual(policy.breathingOwner, "first")
        policy.resolve("first")
        XCTAssertNil(policy.breathingOwner)
        policy.advance(milliseconds: 2000)
        XCTAssertEqual(policy.breathingOwner, "second")
        policy.recording = true
        XCTAssertNil(policy.breathingOwner)
        policy.recording = false
        policy.advance(milliseconds: 2000)
        policy.reduceMotion = true
        XCTAssertNil(policy.breathingOwner)

        let live = AttentionPolicy(.live)
        XCTAssertFalse(live.ask("first"))
        XCTAssertFalse(live.ask("second"))
        live.advance(milliseconds: 60000)
        XCTAssertEqual(live.waitingCount, 2)
        XCTAssertNil(live.breathingOwner)
        live.resolve("first")
        live.advance(milliseconds: 60000)
        XCTAssertNil(live.breathingOwner)
    }

    func testBreathIsStationaryAndStops() {
        let low = PoiseMotion.brightness(seconds: 0, waiting: true, reduced: false)
        XCTAssertLessThan(low, 1)
        XCTAssertEqual(PoiseMotion.brightness(seconds: 2, waiting: true, reduced: false), 1)
        XCTAssertEqual(PoiseMotion.brightness(seconds: 4, waiting: true, reduced: false), low, accuracy: 0.0001)
        XCTAssertEqual(PoiseMotion.brightness(seconds: 0, waiting: true, reduced: true), 1)
        XCTAssertEqual(PoiseMotion.brightness(seconds: 0, waiting: false, reduced: false), 1)
        XCTAssertTrue(PoiseBrightness.allCases.allSatisfy { !$0.label.isEmpty })
    }

    func testOrientationAndRecovery() {
        var demo = PoiseLesson()
        XCTAssertEqual(demo.step.mark, "act.tap")
        demo.advance(milliseconds: 27000)
        XCTAssertEqual(demo.hint, 0)
        demo.act()
        XCTAssertEqual(demo.step.id, "preview")
        XCTAssertTrue(demo.answering)
        demo.advance(milliseconds: 140)
        XCTAssertFalse(demo.answering)
        XCTAssertFalse(demo.settled)
        demo.advance(milliseconds: 600)
        XCTAssertTrue(demo.settled)
        demo.act()
        XCTAssertEqual(demo.step.mark, "sys.undo")
        XCTAssertEqual(demo.step.effect, "placed")
        demo.act()
        XCTAssertEqual(demo.step.id, "recovered")
        XCTAssertEqual(demo.step.mark, "act.place")
        demo.advance(milliseconds: 999)
        XCTAssertFalse(demo.reading)
        demo.advance(milliseconds: 1)
        XCTAssertTrue(demo.reading)
        demo.replay()
        XCTAssertEqual(demo, PoiseLesson())
    }

    func testSkipAndLabelCoverage() {
        for i in 0...3 {
            var lesson = PoiseLesson()
            for _ in 0..<i { lesson.act() }
            XCTAssertFalse(lesson.step.label.isEmpty)
            XCTAssertFalse(lesson.step.result.isEmpty)
            XCTAssertNotEqual(lesson.step.label, PoiseValues.Access.skip)
            lesson.skip()
            XCTAssertTrue(lesson.reading)
        }
    }

    @MainActor func testFirstHintIsVisibleOnAnAlreadySelectedTile() {
        for state in [PoiseBrightness.rest, .active] {
            for high in [false, true] {
                let base = PoiseTileStyle(state).wash(pressed: false, highContrast: high)
                let style = PoiseTileStyle(state, hinted: true)
                let hint = style.wash(pressed: false, highContrast: high)
                XCTAssertGreaterThan(hint, base)
                XCTAssertEqual(hint, PoiseValues.Luminance.hintWash)
                XCTAssertGreaterThan(style.wash(pressed: true, highContrast: high), hint)
            }
        }
    }

    func testChosenHintLadder() {
        var demo = PoiseLesson()
        demo.act()
        demo.advance(milliseconds: 9999)
        XCTAssertEqual(demo.hint, 0)
        demo.advance(milliseconds: 1)
        XCTAssertEqual(demo.hint, 1)
        demo.advance(milliseconds: 8000)
        XCTAssertEqual(demo.hintMarks, ["placed"])
        demo.advance(milliseconds: 8000)
        XCTAssertEqual(demo.hintMarks, ["act.place", "state.flow", "placed"])
        demo.act()
        XCTAssertEqual(demo.hint, 0)
    }

    func testOrdinaryPausesStayQuiet() {
        let hints = HintLadderController()
        XCTAssertEqual(hints.advance(by: 30), .idle)
        hints.guidedLesson = true
        for _ in 0..<3 { hints.recordWrongAttempt() }
        XCTAssertEqual(hints.currentStep, .pulse)
        hints.resetTurn()
        hints.recordSuccess()
        hints.recordSuccess()
        XCTAssertTrue(hints.retired)
        XCTAssertEqual(hints.advance(by: 30), .idle)
    }

    func testRetentionPreservesEditsAfterUnknownReply() {
        let state = RetentionStateController()
        state.markWorkingEdit()
        let token = state.beginCommit()
        state.markWorkingEdit()
        XCTAssertTrue(state.loseContact(token: token))
        XCTAssertEqual(state.beginCommit(), 0)
        XCTAssertFalse(state.ackCommit(token: token+1))
        XCTAssertTrue(state.ackCommit(token: token))
        XCTAssertEqual(state.retainedRevision, 1)
        XCTAssertEqual(state.revision, 2)
        XCTAssertEqual(state.state, .workingUncommitted)
        XCTAssertNotNil(PoiseValues.names[state.state.canonicalIconID])
        XCTAssertFalse(state.state.accessibleStatusLabel.isEmpty)
    }

    func testNoticeOncePerAbsence() {
        let policy = AttentionPolicy(.connected)
        policy.allowNotice = true
        policy.away = true
        XCTAssertTrue(policy.ask("a"))
        XCTAssertFalse(policy.ask("b"))
        policy.away = false
        policy.mode = .live
        policy.away = true
        XCTAssertFalse(policy.ask("c"))
        XCTAssertEqual(policy.waitingCount, 3)
    }

    func testOfflineBook() throws {
        XCTAssertEqual(PoiseBook.url.fragment, "cover")
        let book = try String(contentsOfFile: PoiseBook.url.path, encoding: .utf8)
        XCTAssertTrue(book.contains("data-poise-wordless"))
        XCTAssertTrue(book.contains("archive/read/unified"))
        XCTAssertTrue(book.contains(PoiseValues.Access.skip))
    }
}
