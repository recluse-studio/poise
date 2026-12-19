import XCTest
import SwiftUI
import CoreText
@testable import PoiseKit

final class CornerControlFixTests: XCTestCase {
    // Fix 1: the flick-up handle's hit target meets CC-3 / CC-5 without a bulkier look.
    func testHandleHitAreaMeetsTargetFloors() {
        XCTAssertGreaterThanOrEqual(PoiseCornerLayout.handleHitHeight(isTouch: false), 44)
        XCTAssertGreaterThanOrEqual(PoiseCornerLayout.handleHitWidth(isTouch: false), 44)
        XCTAssertGreaterThanOrEqual(PoiseCornerLayout.handleHitHeight(isTouch: true), 60)
        XCTAssertGreaterThanOrEqual(PoiseCornerLayout.handleHitWidth(isTouch: true), 60)
    }

    func testHandleLooksUnchangedAndHitAreaGrowsUpwardOnly() {
        XCTAssertEqual(PoiseCornerLayout.handleVisualHeight, 24, "the drawn strip keeps its slim height")
        for touch in [false, true] {
            let strip = CGRect(x: 0, y: 100, width: 60, height: PoiseCornerLayout.handleVisualHeight)
            let grow = PoiseCornerLayout.handleHitHeight(isTouch: touch) - PoiseCornerLayout.handleVisualHeight
            let hit = HandleHitShape(growUp: grow).path(in: strip).boundingRect
            XCTAssertGreaterThanOrEqual(hit.height, touch ? 60 : 44)
            XCTAssertEqual(hit.maxY, strip.maxY, "hit area does not extend down over the primary row")
            XCTAssertEqual(hit.minX, strip.minX)
            XCTAssertEqual(hit.width, strip.width)
            XCTAssertTrue(hit.contains(CGPoint(x: 30, y: strip.minY - grow + 1)))
        }
    }

    // Fix 2: haptics respect the app's Haptics setting everywhere in the corner control.
    func testNoCornerHapticPlaysWhenHapticsSettingIsOff() {
        for event in PoiseCornerHaptics.Event.allCases {
            XCTAssertFalse(PoiseCornerHaptics.shouldPlay(event, hapticsEnabled: false), "\(event)")
            XCTAssertTrue(PoiseCornerHaptics.shouldPlay(event, hapticsEnabled: true), "\(event)")
        }
        XCTAssertEqual(PoiseCornerHaptics.Event.allCases.count, 3, "action tap, second row open, second row close")
    }

    func testHapticsSettingDefaultsToOffAndCanBeSet() {
        var env = EnvironmentValues()
        XCTAssertFalse(env.poiseHapticsEnabled, "Poise: optional interface vibration starts off")
        env.poiseHapticsEnabled = true
        XCTAssertTrue(env.poiseHapticsEnabled)
    }

    func testEveryHapticCallInCornerControlGoesThroughTheGate() throws {
        let src = URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
            .appendingPathComponent("Sources/PoiseKit/PoiseCornerControl.swift")
        let text = try String(contentsOf: src, encoding: .utf8)
        let calls = text.components(separatedBy: "impactOccurred").count - 1
        XCTAssertEqual(calls, 1, "one haptic call site, inside triggerHaptic")
        XCTAssertTrue(text.contains("guard PoiseCornerHaptics.shouldPlay(event, hapticsEnabled: hapticsEnabled) else { return }"))
    }

    // Fix 3: orientation text uses the bundled Poise serif (Libre Bodoni), with a system-serif fallback.
    func testPoiseSerifIsBundledAndRegistered() {
        XCTAssertEqual(PoiseSerif.bundledFontURLs.count, 2)
        XCTAssertTrue(PoiseSerif.isAvailable)
        for name in [PoiseSerif.regularName, PoiseSerif.italicName] {
            let font = CTFontCreateWithName(name as CFString, 17, nil)
            XCTAssertEqual(CTFontCopyFamilyName(font) as String, PoiseSerif.familyName)
            XCTAssertEqual(CTFontCopyPostScriptName(font) as String, name)
        }
    }

    func testOrientationTextUsesPoiseSerifNotSystemFonts() throws {
        let src = URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
            .appendingPathComponent("Sources/PoiseKit/PoiseFirstRun.swift")
        let text = try String(contentsOf: src, encoding: .utf8)
        for system in [".font(.largeTitle.weight", ".font(.title3)\n", ".font(.body)\n", ".font(.headline)\n"] {
            XCTAssertFalse(text.contains(system), "orientation still uses system font \(system)")
        }
        XCTAssertEqual(text.components(separatedBy: ".font(PoiseSerif.font(").count - 1, 4)
    }

    func testSerifFontsResolveForEveryOrientationStyle() {
        for style in [Font.TextStyle.largeTitle, .title3, .body, .headline] {
            _ = PoiseSerif.font(style)
            XCTAssertGreaterThan(PoiseSerif.baseSize(style), 0)
        }
    }
}
