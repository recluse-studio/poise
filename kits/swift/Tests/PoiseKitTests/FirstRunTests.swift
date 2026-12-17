import XCTest
@testable import PoiseKit

final class FirstRunTests: XCTestCase {
    private let sample = PoiseFirstRunContent(
        appName: "Sample",
        summary: "Sample turns notes into tidy lists on your device.",
        steps: ["Type a note.", "Tap Sort to group it.", "Find every list in the Files app."]
    )

    private func freshDefaults(_ name: String = #function) -> UserDefaults {
        let suite = "poise.tests.firstRun." + name
        let defaults = UserDefaults(suiteName: suite)!
        defaults.removePersistentDomain(forName: suite)
        return defaults
    }

    func testValidContent() {
        XCTAssertEqual(sample.problems, [])
        XCTAssertTrue(sample.isValid)
        XCTAssertEqual(sample.enterTitle, "Start")
        XCTAssertEqual(sample.spokenStep(1), "Step 2 of 3. Tap Sort to group it.")
    }

    func testContentRules() {
        func problems(summary: String = "Sample sorts notes.", steps: [String] = ["One.", "Two."]) -> [String] {
            PoiseFirstRunContent(appName: "Sample", summary: summary, steps: steps).problems
        }
        XCTAssertEqual(problems(), [])
        XCTAssertTrue(problems(steps: ["Only one."]).contains { $0.hasPrefix("steps must number") })
        XCTAssertTrue(problems(steps: ["1.", "2.", "3.", "4."]).contains { $0.hasPrefix("steps must number") })
        XCTAssertTrue(problems(steps: ["One.", " "]).contains("step 2 is empty"))
        XCTAssertTrue(problems(summary: "Sample sorts notes. It also syncs.").contains("summary must be one sentence"))
        XCTAssertTrue(problems(summary: "Sample sorts notes").contains("summary must end with a period"))
        XCTAssertTrue(problems(summary: "").contains("summary is empty"))
        XCTAssertTrue(problems(summary: "Sample is an amazing way to sort notes.").contains { $0.contains("marketing") })
        XCTAssertTrue(problems(steps: ["Go!", "Two."]).contains("step 1 uses an exclamation mark"))
        XCTAssertTrue(problems(summary: String(repeating: "a", count: 200) + ".").contains { $0.contains("longer than") })
        XCTAssertTrue(PoiseFirstRunContent(appName: "", summary: "A.", steps: ["1.", "2."]).problems.contains("appName is empty"))
    }

    func testButtonTitles() {
        XCTAssertEqual(PoiseFirstRunPresentation.firstLaunch.buttonTitle(for: sample), "Start")
        XCTAssertEqual(PoiseFirstRunPresentation.reopened.buttonTitle(for: sample), "Done")
        let custom = PoiseFirstRunContent(appName: "A", summary: "A b.", steps: ["1.", "2."], enterTitle: "Open Library")
        XCTAssertEqual(PoiseFirstRunPresentation.firstLaunch.buttonTitle(for: custom), "Open Library")
        XCTAssertEqual(PoiseFirstRun.settingsTitle, "How it works")
    }

    func testModelShowsOnceThenOnlyOnRequest() {
        var model = PoiseFirstRunModel(seen: false)
        XCTAssertEqual(model.presentation, .firstLaunch)
        XCTAssertTrue(model.dismiss())
        XCTAssertNil(model.presentation)
        XCTAssertTrue(model.seen)
        model.reopen()
        XCTAssertEqual(model.presentation, .reopened)
        XCTAssertFalse(model.dismiss())
        XCTAssertNil(model.presentation)

        let returning = PoiseFirstRunModel(seen: true)
        XCTAssertNil(returning.presentation)
        XCTAssertFalse(returning.isPresented)
    }

    func testStorePersistsDismissal() {
        let defaults = freshDefaults()
        let store = PoiseFirstRunStore(defaults: defaults, key: "k")
        XCTAssertTrue(store.shouldShowOnLaunch)
        XCTAssertFalse(store.hasSeen)
        store.markSeen()
        XCTAssertFalse(store.shouldShowOnLaunch)
        // A later launch reads the same defaults and stays quiet.
        let relaunch = PoiseFirstRunStore(defaults: defaults, key: "k")
        XCTAssertFalse(relaunch.shouldShowOnLaunch)
        XCTAssertEqual(PoiseFirstRunModel(seen: relaunch.hasSeen).presentation, nil)
        // Keys are independent per app.
        XCTAssertTrue(PoiseFirstRunStore(defaults: defaults, key: "other").shouldShowOnLaunch)
        relaunch.reset()
        XCTAssertTrue(store.shouldShowOnLaunch)
        XCTAssertEqual(PoiseFirstRunStore().key, PoiseFirstRun.defaultKey)
    }
}

#if os(macOS)
import AppKit
import SwiftUI

final class FirstRunHostedTests: XCTestCase {
    private let content = PoiseFirstRunContent(appName: "Sample", summary: "Sample sorts notes on your device.",
                                               steps: ["Type a note.", "Tap Sort.", "Find lists in Files."])

    @MainActor private func string(_ node: NSObject, _ key: String) -> String? {
        guard node.responds(to: NSSelectorFromString(key)) else { return nil }
        return node.value(forKey: key) as? String
    }

    @MainActor private func tree(_ node: NSObject) -> [NSObject] {
        guard node.responds(to: NSSelectorFromString("accessibilityChildren")),
              let kids = node.value(forKey: "accessibilityChildren") as? [Any] else { return [] }
        let objects = kids.compactMap { $0 as? NSObject }
        return objects + objects.flatMap { tree($0) }
    }

    @MainActor private func host<V: View>(_ view: V, width: CGFloat = 320, height: CGFloat = 480) -> (NSHostingView<V>, NSWindow) {
        _ = NSApplication.shared
        let host = NSHostingView(rootView: view)
        let rect = NSRect(x: 0, y: 0, width: width, height: height)
        let window = NSWindow(contentRect: rect, styleMask: .borderless, backing: .buffered, defer: false)
        window.contentView = host
        host.frame = rect
        host.layoutSubtreeIfNeeded()
        window.display()
        return (host, window)
    }

    @MainActor private func nodes(_ view: NSView, until done: ([NSObject]) -> Bool) async throws -> [NSObject] {
        var found: [NSObject] = []
        for _ in 0..<100 {
            view.layoutSubtreeIfNeeded()
            found = tree(view)
            if done(found) { break }
            try await Task.sleep(for: .milliseconds(20))
        }
        return found
    }

    @MainActor func testStepsReadInOrderAndReflowAtLargestText() async throws {
        // macOS keeps a fixed text size, so narrow the column instead: the
        // same copy must wrap to more lines rather than clip or truncate,
        // which is what larger Dynamic Type sizes ask of it on iOS.
        let wide = NSHostingView(rootView: PoiseFirstRunText(content: content).frame(width: 320))
        let narrow = NSHostingView(rootView: PoiseFirstRunText(content: content).frame(width: 120))
        XCTAssertGreaterThan(narrow.fittingSize.height, wide.fittingSize.height)
        XCTAssertLessThanOrEqual(narrow.fittingSize.width, 120.5)

        let (view, window) = host(PoiseFirstRunText(content: content).environment(\.accessibilityEnabled, true))
        defer { window.contentView = nil }
        let found = try await nodes(view) { $0.contains { self.string($0, "accessibilityLabel")?.hasPrefix("Step 3") == true } }
        let labels = found.compactMap { string($0, "accessibilityLabel") }.filter { $0.hasPrefix("Step") }
        XCTAssertEqual(labels, ["Step 1 of 3. Type a note.", "Step 2 of 3. Tap Sort.", "Step 3 of 3. Find lists in Files."])
        let header = found.first { string($0, "accessibilityValue") == "Sample" || string($0, "accessibilityLabel") == "Sample" }
        XCTAssertNotNil(header)
    }

    @MainActor func testOneButtonDismisses() async throws {
        var dismissed = 0
        let screen = PoiseFirstRunView(content, presentation: .reopened) { dismissed += 1 }
            .environment(\.dynamicTypeSize, .accessibility5)
            .environment(\.accessibilityEnabled, true)
        let (view, window) = host(screen)
        defer { window.contentView = nil }
        let found = try await nodes(view) { $0.contains { self.string($0, "accessibilityIdentifier") == PoiseFirstRun.buttonIdentifier } }
        let buttons = found.filter { string($0, "accessibilityRole") == NSAccessibility.Role.button.rawValue }
        XCTAssertEqual(buttons.count, 1)
        let button = try XCTUnwrap(buttons.first)
        XCTAssertEqual(string(button, "accessibilityIdentifier"), PoiseFirstRun.buttonIdentifier)
        XCTAssertEqual(string(button, "accessibilityLabel"), "Done")
        let control: AnyObject = button
        XCTAssertEqual(control.accessibilityPerformPress?(), true)
        for _ in 0..<50 where dismissed == 0 { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertEqual(dismissed, 1)
    }
}
#endif
