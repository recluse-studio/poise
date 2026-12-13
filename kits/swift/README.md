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
