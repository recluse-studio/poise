#if os(macOS)
import AppKit
import SwiftUI
import XCTest
@testable import PoiseKit

// Read the actual SwiftUI accessibility elements in this process. The test
// neither activates a window nor changes any system accessibility setting.
final class HostedTests: XCTestCase {
    @MainActor func testAccessibleLesson() async throws {
        try await exercise(skip: false)
    }

    @MainActor func testAccessibleBookShortcut() async throws {
        try await exercise(skip: true)
    }

    @MainActor func testAccessibleDrawingNamesAndValues() async throws {
        _ = NSApplication.shared
        let names = PoiseValues.names.keys.filter { $0.contains(".") }.sorted()
        let ids = names + PoiseValues.toggleable.sorted().map { $0 + "-off" }
        let gallery = VStack(spacing: 0) {
            ForEach(ids, id: \.self) { id in
                PoiseMark(id.replacingOccurrences(of: "-off", with: ""), off: id.hasSuffix("-off"))
                    .accessibilityIdentifier(id)
            }
        }.environment(\.accessibilityEnabled, true)
        let view = NSHostingView(rootView: gallery)
        let rect = NSRect(x: 0, y: 0, width: 64, height: CGFloat(ids.count * 24))
        let window = NSWindow(contentRect: rect, styleMask: .borderless, backing: .buffered, defer: false)
        window.contentView = view
        defer { window.contentView = nil }
        view.frame = rect
        view.layoutSubtreeIfNeeded()
        window.display()
        var items = view.accessibilityChildren() ?? []
        for _ in 0..<70 {
            if items.count == ids.count { break }
            try await Task.sleep(for: .milliseconds(20))
            items = view.accessibilityChildren() ?? []
        }
        var found = Set<String>()
        for child in items {
            let mark = try XCTUnwrap(child as? NSObject)
            let id = try XCTUnwrap(string(mark, "accessibilityIdentifier"))
            let name = id.replacingOccurrences(of: "-off", with: "")
            XCTAssertTrue(found.insert(id).inserted)
            XCTAssertEqual(string(mark, "accessibilityRole"), NSAccessibility.Role.image.rawValue)
            XCTAssertEqual(string(mark, "accessibilityLabel"), PoiseValues.names[name], id)
            if PoiseValues.toggleable.contains(name) {
                let value = id.hasSuffix("-off") ? PoiseValues.Access.off : PoiseValues.Access.on
                XCTAssertEqual(string(mark, "accessibilityValue"), value, id)
            }
        }
        XCTAssertEqual(found, Set(ids))
    }

    @MainActor private func string(_ node: NSObject, _ key: String) -> String? {
        guard node.responds(to: NSSelectorFromString(key)) else { return nil }
        return node.value(forKey: key) as? String
    }

    @MainActor private func exercise(skip: Bool) async throws {
        _ = NSApplication.shared
        let rect = NSRect(x: 0, y: 0, width: 480, height: 640)
        var reads = 0
        let scene = PoiseOrientation(onRead: { reads += 1 })
            .environment(\.scenePhase, .active)
            .environment(\.accessibilityEnabled, true)
        let view = NSHostingView(rootView: scene)
        let window = NSWindow(contentRect: rect, styleMask: .borderless, backing: .buffered, defer: false)
        window.contentView = view
        defer { window.contentView = nil }
        view.frame = rect
        view.layoutSubtreeIfNeeded()
        window.display()

        @MainActor func controls() -> [NSObject] {
            view.layoutSubtreeIfNeeded()
            return (view.accessibilityChildrenInNavigationOrder() ?? []).compactMap { $0 as? NSObject }
        }
        for step in PoiseValues.opening {
            var items = controls()
            for _ in 0..<70 {
                if let tile = items.first, string(tile, "accessibilityLabel") == step.label { break }
                try await Task.sleep(for: .milliseconds(20))
                items = controls()
            }
            XCTAssertEqual(items.count, 2)
            let tile = try XCTUnwrap(items.first)
            let book = try XCTUnwrap(items.last)
            XCTAssertEqual(string(tile, "accessibilityRole"), NSAccessibility.Role.button.rawValue)
            XCTAssertEqual(string(book, "accessibilityRole"), NSAccessibility.Role.button.rawValue)
            XCTAssertEqual(string(tile, "accessibilityIdentifier"), "poise.tile")
            XCTAssertEqual(string(book, "accessibilityIdentifier"), "poise.book")
            XCTAssertEqual(string(tile, "accessibilityLabel"), step.label)
            XCTAssertEqual(string(tile, "accessibilityValue"), step.result)
            XCTAssertEqual(string(book, "accessibilityLabel"), PoiseValues.Access.skip)
            if step.id == "recovered" { break }
            let control: AnyObject = skip ? book : tile
            XCTAssertEqual(control.accessibilityPerformPress?(), true)
            if skip { break }
        }
        for _ in 0..<150 {
            if reads > 0 { break }
            try await Task.sleep(for: .milliseconds(20))
        }
        XCTAssertEqual(reads, 1)
    }
}
#endif
