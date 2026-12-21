#if os(macOS)
import SwiftUI
import XCTest
@testable import PoiseKit

final class CaptureTests: XCTestCase {
    @MainActor func testPoiseCaptureMeasuresActualButtonsAndOmitsEditableValues() async throws {
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: folder) }
        try await PoiseCapture.write("compact", to: folder, size: .init(width: 390, height: 480), largeText: true) {
            ScrollView {
                VStack(spacing: 20) {
                    Text("Notebook")
                    Button("Save note") {}.buttonStyle(PoiseButtonStyle(.primary))
                    Button("Go") {}.buttonStyle(.plain).frame(width: 24, height: 24)
                        .accessibilityIdentifier("undersized")
                    TextField("Title", text: .constant("Private text for capture tests"))
                }.padding(20)
            }.background(Color.poiseGround).environment(\.colorScheme, .dark)
        }
        let image = try Data(contentsOf: folder.appendingPathComponent("compact.png"))
        XCTAssertEqual(Array(image.prefix(8)), [137,80,78,71,13,10,26,10])
        let data = try Data(contentsOf: folder.appendingPathComponent("compact.json"))
        let report = try XCTUnwrap(JSONSerialization.jsonObject(with: data) as? [String: Any])
        XCTAssertEqual(report["engine"] as? String, "swiftui")
        XCTAssertEqual(report["scale"] as? Int, 2)
        let checks = try XCTUnwrap(report["checks"] as? [String: String])
        XCTAssertEqual(checks["contrast"], "measured")
        let tree = try XCTUnwrap(report["tree"] as? [[String: Any]])
        XCTAssertTrue(tree.contains { $0["name"] as? String == "Notebook" })
        let controls = try XCTUnwrap(report["controls"] as? [[String: Any]])
        XCTAssertTrue(controls.contains { $0["name"] as? String == "Save note" && $0["adequate"] as? Bool == true })
        let findings = try XCTUnwrap(report["findings"] as? [[String: String]])
        XCTAssertTrue(findings.contains { $0["rule"] == "TARGET_SIZE" && $0["element"] == "Go" })
        XCTAssertFalse(String(decoding: data, as: UTF8.self).contains("Private text for capture tests"))
    }

    @MainActor func testCaptureRejectsUnsafeNameAndInvalidDimensions() async throws {
        let folder = FileManager.default.temporaryDirectory
        do {
            try await PoiseCapture.write("../bad", to: folder, size: .init(width: 300, height: 300)) { Text("Test") }
            XCTFail("An invalid state name was accepted")
        } catch PoiseCapture.Failure.invalidName {}
        do {
            try await PoiseCapture.write("bad", to: folder, size: .zero) { Text("Test") }
            XCTFail("A zero-sized image was accepted")
        } catch PoiseCapture.Failure.invalidSize {}
    }
}
#endif
