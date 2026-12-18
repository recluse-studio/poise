# PoiseKit

Add this directory as a local Swift package and link the PoiseKit product. It supports macOS 14 and iOS 17 or newer. The first view loads its own offline book after the lesson. Supply `PoiseOrientation(onRead: openGuide)` to let the host choose the destination.

```swift
import SwiftUI
import PoiseKit

struct Introduction: View {
    var body: some View { PoiseOrientation() }
}

struct UndoTile: View {
    let undo: () -> Void
    var body: some View {
        PoiseSurface {
            Button(action: undo) {
                PoiseMark("sys.undo")
            }
            .buttonStyle(PoiseTileStyle(.rest))
            .accessibilityLabel("Undo placement")
        }
    }
}
```

Use `PoiseValues` for names and values and `PoiseMotion` for timing. Enable `.waiting` only for the eligible owner. Use an accessible value for the current result. Preserve the native Button and focus chain. `PoiseBook` opens the readable edition directly. The resource carries the research library, artwork and third-party notices. Keep it private.

Run `swift test` in this directory on macOS with the Apple SDK installed. The tests press both buttons through the Mac accessibility interface. They check the order of the controls, the spoken results, the 29 drawing names and all three off states. A listening pass on a real device still matters.

## First-run orientation

Every Recluse Studio app adopts the first-run orientation primitive (UNIFIED_SPEC.md §3). A brand-new person sees one calm screen once; any dismissal is stored in `UserDefaults`; Settings → How it works reopens it with a **Done** button.

```swift
let howItWorks = PoiseFirstRunContent(
    appName: "Sample",
    summary: "Sample turns notes into tidy lists on your device.",
    steps: ["Type a note.", "Tap Sort to group it.", "Find every list in the Files app."]
)

struct Root: View {
    @State private var orientation: PoiseFirstRunPresentation?
    var body: some View {
        Home(openHowItWorks: { orientation = .reopened })   // Settings → How it works
            .poiseFirstRun(howItWorks, presentation: $orientation)
    }
}
```

`PoiseFirstRunContent.problems` lists any copy that breaks the rules (one sentence, two or three steps, no hype or exclamation marks); assert it is empty in a host test. `PoiseFirstRunModel` and `PoiseFirstRunStore` expose the same state without SwiftUI. Use `PoiseFirstRun.settingsTitle` for the Settings row and pass `showOnLaunch: false` only in fixtures and UI tests.

## App UI/UX Primitives

Compose everyday app surfaces directly from `PoiseKit` instead of hand-rolling SwiftUI forms, sidebars, menus, or alerts:

- **Tokens & Layout**: `Color.poiseHollow` / `.poiseGround` / `.poiseShade` / `.poiseLift` / `.poiseOverlay` / `.poiseRise` / `.poiseFaint` / `.poiseDim` / `.poiseMid` / `.poiseInk` / `.poiseBone`, `PoiseSpacing`, `PoiseRadius`, `PoiseTypography`, `PoisePanel`, `PoiseSectionHeader`, and adaptive `PoiseRoomLayout`.
- **Actions & Inputs**: `PoiseButtonStyle` (`.primary`, `.secondary`, `.quiet`, `.destructive`, ≥ 44pt / 60pt touch targets), `PoiseField` (≥ 16pt editable text), `PoiseDisclosure`, and `PoiseCopyContract`.
- **Settings Kit**: `PoiseSettingsPage`, `PoiseSettingsSection`, `PoiseSettingsRow`, `PoiseToggleRow`, `PoisePickerRow`, `PoiseSliderRow`, `PoiseActionRow`, `PoiseResetBar`, and `PoiseSettingsBudget` (self-validating cap: ≤ 5 sections, ≤ 6 controls/section, ≤ 15 total controls, reset required at ≥ 3 controls).
- **Navigation & Chrome**: `PoiseRail` (dedicated footer for persistent Settings & Help), `PoiseSidebarRow` (uniform ≥ 44pt height, tapered active highlight), `PoiseToolbar`, `PoiseMenu`, and `PoiseMenuContract` (≤ 8 items, zero nested submenus, never buries Help or Settings).
- **Feedback & Overlays**: `PoiseConfirmation` + `PoiseConfirmationContent`, `PoiseNotice` (8-second undo window), `PoiseEmptyState` + `PoiseEmptyStateContent`, and `PoiseHelpEntry`.

