# Poise App Enforcement & Migration Checklist

> **Binding standard for Gamedevbot and every bot building or maintaining a Recluse Studio app** (games, tools, utilities, microapps — iOS and macOS).
> No custom HUDs, no one-off menus, no SF Symbol icon drift, and no wordless-to-the-point-of-confusion openings.

---

## Canonical Paths

### On Drew's Mac (LaCie)
- **Poise repo**: `/Volumes/LaCie/drewwiberg-lacie/poise`
- **Orientation, Story & Corner Control Standard**: `/Volumes/LaCie/drewwiberg-lacie/poise/docs/ORIENTATION_AND_STORY.md`
- **Universal SwiftUI Corner Control (`PoiseKit`)**: `/Volumes/LaCie/drewwiberg-lacie/poise/kits/swift/Sources/PoiseKit/PoiseCornerControl.swift`
- **Orientation & Story Validators (`PoiseKit`)**: `/Volumes/LaCie/drewwiberg-lacie/poise/kits/swift/Sources/PoiseKit/PoiseOrientationRules.swift`
- **Default Icon Set (`PoiseMark`)**: `/Volumes/LaCie/drewwiberg-lacie/poise/kits/swift/Sources/PoiseKit/LineIconView.swift` & `PoiseValues.swift`
- **Game Shell (extends PoiseKit)**: `/Volumes/LaCie/drewwiberg-lacie/recluse-games/kit/shell` (`Sources/ShellUI/ArcControls.swift`, `Sources/ShellCore/ArcLayout.swift`)

### On GitHub
- **Poise**: `https://github.com/recluse-studio/poise` (`main` branch)
- **Recluse Games**: `https://github.com/recluse-studio/recluse-games` (`main` branch)

---

## Rules Every Bot Must Enforce

1. **No Signature UI/UX Deviation**: Every app uses Poise surfaces (`Color.poiseGround`), bone ink (`Color.poiseBone`), Poise typography (`PoiseTypography`), Poise motion (`140 ms` answer / `600 ms` settle), and default `PoiseMark` icons only.
2. **One-Thumb Corner Control Everywhere**:
   - **Games on `RecluseShell`**: keep all play controls inside `recluse-games/kit/shell` (`ArcControlsView` + flick-up ring/second row + tap/Reduced-Motion fallback + right/left thumb). Do not add parallel HUD bars or custom pause menus.
   - **Non-game SwiftUI apps (tools, utilities, microapps, iOS & macOS)**: drop in `PoiseCornerControl` from `PoiseKit` (`handedness: .right | .left`, primary row of 1-4 core actions, flick-up second row of 1-5 options, tap/accessibility toggle fallback, `PoiseMark` icons only).
3. **Effective Orientation (Supersedes Wordless-Only)**: Every app must pass `OR-1` through `OR-8` in `docs/ORIENTATION_AND_STORY.md`: wordless by default, one concept at a time (*kishotenketsu*), calm <= 8-word fallback if a new user stalls > 8 s or misses twice, and verified cold-start comprehension within 60 s.
4. **Sparse, Elegant Story & Framing**: Every game's premise/beats and every utility's framing copy must pass `PoiseStoryRules.validate` (`ST-1`..`ST-6`: epigraph <= 12 words, beat <= 24 words, micro-caption <= 8 words, tool framing <= 14 words, zero `!`).
5. **Local Verification Only (No GitHub Actions)**: Run `swift test` locally on the Mac (`swift test --package-path /Volumes/LaCie/drewwiberg-lacie/poise/kits/swift -j 2` and `swift test --package-path /Volumes/LaCie/drewwiberg-lacie/recluse-games/kit/shell -j 2`). Never add, edit, or dispatch `.github/workflows` files.

---

## Migration Inventory

### Games (Owned by Gamedevbot)
All six active puzzle/arcade games on `RecluseShell` plus legacy game repos:
1. **Windowfold** - `/Volumes/LaCie/drewwiberg-lacie/recluse-windowfold` (SwiftUI / `RecluseShell`) - Gamedevbot
2. **Bellstep** - `/Volumes/LaCie/drewwiberg-lacie/recluse-bellstep` (SwiftUI / `RecluseShell`) - Gamedevbot
3. **Dusk Warren** - `/Volumes/LaCie/drewwiberg-lacie/recluse-dusk-warren` (SwiftUI / `RecluseShell`) - Gamedevbot
4. **Inkcross** - `/Volumes/LaCie/drewwiberg-lacie/recluse-inkcross` (SwiftUI / `RecluseShell`) - Gamedevbot
5. **Islethread** - `/Volumes/LaCie/drewwiberg-lacie/recluse-islethread` (SwiftUI / `RecluseShell`) - Gamedevbot
6. **Galaxis** - `/Volumes/LaCie/drewwiberg-lacie/recluse-galaxis` (SwiftUI / `RecluseShell`) - Gamedevbot
7. *Older / parked game repos (when resumed)*: **Disquiet** (`/Volumes/LaCie/drewwiberg-lacie/disquiet`), **Dimloom / DarkLamps** (`/Volumes/LaCie/drewwiberg-lacie/dimloom`), **Aftertone** (`/Volumes/LaCie/drewwiberg-lacie/aftertone`, Godot), **Infini-Wizard** (`/Volumes/LaCie/drewwiberg-lacie/Infini-Wizard`), **Wiretinker** (`/Volumes/LaCie/drewwiberg-lacie/wiretinker`) - Gamedevbot / Drew.

### Non-Game Apps, Tools, Utilities & Microapps (Move onto `PoiseCornerControl` + Orientation/Framing Rules)
1. **Nightfern** (`recluse-hush`, sleep & ambient sound mixer, iOS/iPadOS SwiftUI) - `/Volumes/LaCie/drewwiberg-lacie/recluse-hush` - Owner: **Systembot** (App Store income trio; overseen by Masterbot)
2. **Stillfence** (`recluse-threshold`, focus & screen-time blocker, iOS/iPadOS SwiftUI) - `/Volumes/LaCie/drewwiberg-lacie/recluse-threshold` - Owner: **Systembot** (App Store income trio; overseen by Masterbot)
3. **Mothscan** (`recluse-scan`, document scanner & PDF tool, iOS/iPadOS SwiftUI) - `/Volumes/LaCie/drewwiberg-lacie/recluse-scan` - Owner: **Systembot** (App Store income trio; overseen by Masterbot)
4. **Portia Writer** (Markdown writing app, macOS/iOS/iPadOS SwiftUI) - `/Volumes/LaCie/drewwiberg-lacie/Portia` - Owner: **Systembot** (with Drew; active App Store product)
5. **Understory** (coding/agent workspace app, macOS) - `/Volumes/LaCie/drewwiberg-lacie/understory` - Owner: **Systembot** (with Drew)
6. **Cassette** (external-drive local LLM runner/app, macOS) - `/Volumes/LaCie/drewwiberg-lacie/cassette` - Owner: **Systembot** (with Drew)
7. **Glassport Swift** (iOS/macOS utility) - `/Volumes/LaCie/drewwiberg-lacie/glassport-swift` - Owner: **Systembot** (with Drew)
8. **Kintsugi Synth** (Swift audio instrument/utility) - `/Volumes/LaCie/drewwiberg-lacie/kintsugi-synth` - Owner: **Systembot** / **Gamedevbot** (with Drew)
