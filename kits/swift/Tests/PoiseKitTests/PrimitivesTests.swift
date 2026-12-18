import SwiftUI
import XCTest
@testable import PoiseKit

final class PrimitivesTests: XCTestCase {
    func testFullPaletteSpacingRadiusAndRoomBreakpoints() {
        // Palette tokens exist for every surface and ink role
        let surfaces: [Color] = [
            .poiseHollow, .poiseGround, .poiseShade,
            .poiseLift, .poiseOverlay, .poiseRise,
        ]
        let inks: [Color] = [
            .poiseFaint, .poiseDim, .poiseMid, .poiseInk, .poiseBone,
        ]
        XCTAssertEqual(surfaces.count, 6)
        XCTAssertEqual(inks.count, 5)

        // Geometry constants match UNIFIED_SPEC.md §1
        XCTAssertEqual(PoiseSpacing.step, 4)
        XCTAssertEqual(PoiseSpacing.gutter, 12)
        XCTAssertEqual(PoiseSpacing.wideGutter, 20)
        XCTAssertEqual(PoiseSpacing.control, 44)
        XCTAssertEqual(PoiseSpacing.touch, 60)
        XCTAssertEqual(PoiseRadius.panel, 14)
        XCTAssertEqual(PoiseRadius.sheet, 20)

        // Adaptive room layout folds inspector < 1000 and collapses to single <= 680
        XCTAssertEqual(PoiseRoomColumnMode.forWidth(1200), .threeColumn)
        XCTAssertEqual(PoiseRoomColumnMode.forWidth(999), .twoColumn)
        XCTAssertEqual(PoiseRoomColumnMode.forWidth(680), .singleColumn)

        // Surface containers instantiate cleanly
        let panel = PoisePanel(role: .lift) {
            PoiseSectionHeader("Workspace", subtitle: "One room for active work.")
        }
        XCTAssertNotNil(panel)
    }

    func testCopyContractButtonsFieldsAndDisclosures() {
        // Generic button labels and vague disclosures must be rejected
        XCTAssertFalse(PoiseCopyContract.buttonProblems("OK").isEmpty)
        XCTAssertFalse(PoiseCopyContract.buttonProblems("Submit").isEmpty)
        XCTAssertTrue(PoiseCopyContract.buttonProblems("Save document").isEmpty)

        XCTAssertFalse(PoiseCopyContract.disclosureProblems("More information").isEmpty)
        XCTAssertFalse(PoiseCopyContract.disclosureProblems("Advanced").isEmpty)
        XCTAssertTrue(PoiseCopyContract.disclosureProblems("Export formatting").isEmpty)

        // Multi-sentence prose walls in hints must be rejected
        XCTAssertFalse(PoiseCopyContract.hintProblems("First sentence explains the setting. Second sentence adds extra prose. Third sentence is a wall.").isEmpty)
        XCTAssertTrue(PoiseCopyContract.hintProblems("Saved locally on this Mac.").isEmpty)

        // Controls instantiate cleanly with Poise button roles
        let primary = PoiseButtonStyle(.primary)
        let secondary = PoiseButtonStyle(.secondary)
        let quiet = PoiseButtonStyle(.quiet)
        let destructive = PoiseButtonStyle(.destructive)
        XCTAssertEqual(primary.role, .primary)
        XCTAssertEqual(secondary.role, .secondary)
        XCTAssertEqual(quiet.role, .quiet)
        XCTAssertEqual(destructive.role, .destructive)
    }

    func testSettingsBudgetAndAlignedSettingsPrimitives() {
        // Valid calm settings budget
        let clean = PoiseSettingsBudget(
            sections: [
                .init(title: "Writing", controls: [
                    .init(label: "Font size", hint: "Scales editor prose."),
                    .init(label: "Line width"),
                    .init(label: "Spell check"),
                ]),
                .init(title: "Files", controls: [
                    .init(label: "Default folder"),
                ]),
            ],
            hasResetToDefaults: true
        )
        XCTAssertTrue(clean.isValid, "Expected clean settings budget, got: \(clean.problems)")

        // Overloaded settings without reset and with duplicated OS accessibility toggle must fail
        let bloated = PoiseSettingsBudget(
            sections: [
                .init(title: "Advanced", controls: [
                    .init(label: "Reduce motion"),
                    .init(label: "Enable telemetry"),
                    .init(label: "Option 3"),
                    .init(label: "Option 4"),
                    .init(label: "Option 5"),
                    .init(label: "Option 6"),
                    .init(label: "Option 7"),
                ]),
            ],
            hasResetToDefaults: false
        )
        XCTAssertFalse(bloated.isValid)
        XCTAssertTrue(bloated.problems.contains { $0.localizedCaseInsensitiveContains("reset") })
        XCTAssertTrue(bloated.problems.contains { $0.localizedCaseInsensitiveContains("accessibility") })
        XCTAssertTrue(bloated.problems.contains { $0.localizedCaseInsensitiveContains("controls") })

        // Settings shell instantiates cleanly
        let page = PoiseSettingsPage(title: "Settings", onResetDefaults: {}, onHowItWorks: {}) {
            PoiseSettingsSection("Writing") {
                PoiseActionRow("Default folder", value: "Documents", buttonTitle: "Choose") {}
            }
        }
        XCTAssertNotNil(page)
    }

    func testNavigationChromeAndCappedMenuContract() {
        // Clean flat menu with <= 8 items passes
        let cleanMenu = PoiseMenuContract(items: [
            .init(title: "Duplicate draft"),
            .init(title: "Export PDF"),
            .init(title: "Move to archive"),
        ])
        XCTAssertTrue(cleanMenu.isValid, "Expected clean menu, got: \(cleanMenu.problems)")

        // Menu with > 8 items, nested submenu, or buried Help/Settings must fail
        let bloatedMenu = PoiseMenuContract(
            items: [
                .init(title: "Action 1"),
                .init(title: "Action 2"),
                .init(title: "Action 3"),
                .init(title: "Action 4"),
                .init(title: "Action 5"),
                .init(title: "Action 6"),
                .init(title: "Action 7"),
                .init(title: "Action 8"),
                .init(title: "Help"),
            ],
            hasNestedSubmenus: true
        )
        XCTAssertFalse(bloatedMenu.isValid)
        XCTAssertTrue(bloatedMenu.problems.contains { $0.localizedCaseInsensitiveContains("8") })
        XCTAssertTrue(bloatedMenu.problems.contains { $0.localizedCaseInsensitiveContains("submenu") })
        XCTAssertTrue(bloatedMenu.problems.contains { $0.localizedCaseInsensitiveContains("Help") })

        // Rail and toolbar instantiate cleanly
        let rail = PoiseRail(title: "Portia") {
            PoiseSidebarRow("Drafts", mark: "sys.book", isSelected: true) {}
        } footer: {
            PoiseSidebarRow("Settings", isSelected: false) {}
        }
        let toolbar = PoiseToolbar(title: "Chapter 1") {
            Button("Export PDF") {}.buttonStyle(PoiseButtonStyle(.secondary))
        }
        XCTAssertNotNil(rail)
        XCTAssertNotNil(toolbar)
    }

    func testFeedbackConfirmationNoticeEmptyStateAndHelpPrimitives() {
        // Truthful destructive confirmation passes
        let validConfirm = PoiseConfirmationContent(
            title: "Delete Chapter 3?",
            consequence: "Removes the file from this project folder.",
            recovery: "Restore it from Trash within 30 days.",
            confirmTitle: "Delete Chapter 3"
        )
        XCTAssertTrue(validConfirm.isValid, "Expected valid confirmation, got: \(validConfirm.problems)")

        // Vague confirmation with generic button label fails
        let vagueConfirm = PoiseConfirmationContent(
            title: "Are you sure?",
            consequence: "",
            recovery: "",
            confirmTitle: "OK"
        )
        XCTAssertFalse(vagueConfirm.isValid)
        XCTAssertTrue(vagueConfirm.problems.contains { $0.localizedCaseInsensitiveContains("Are you sure") })
        XCTAssertTrue(vagueConfirm.problems.contains { $0.localizedCaseInsensitiveContains("Generic button") })

        // Empty state rejects hype and exclamation marks
        let hypeEmpty = PoiseEmptyStateContent(
            title: "Welcome!",
            message: "Unleash your amazing writing workflow!",
            actionTitle: "New draft"
        )
        XCTAssertFalse(hypeEmpty.isValid)

        let calmEmpty = PoiseEmptyStateContent(
            title: "No drafts yet",
            message: "Start a new draft or open an existing folder.",
            actionTitle: "New draft"
        )
        XCTAssertTrue(calmEmpty.isValid, "Expected calm empty state, got: \(calmEmpty.problems)")

        // Notice uses Poise's 8-second undo window
        XCTAssertEqual(PoiseNotice.undoDurationMilliseconds, PoiseValues.Time.undo)

        let help = PoiseHelpEntry(action: {})
        XCTAssertNotNil(help)
    }
}
