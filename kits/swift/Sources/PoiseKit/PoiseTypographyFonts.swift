import SwiftUI
import CoreText

/// The Poise serif: Libre Bodoni, the "Bodoni" face the Poise design book sets its titles and prose in
/// (book/vendor/LibreBodoni-*.ttf, SIL Open Font License; the licence ships beside the fonts in Fonts/).
/// Bundled with PoiseKit and registered for this process on first use. If the bundled files are missing
/// or fail to register, every call falls back to the system serif, so text always renders.
public enum PoiseSerif {
    public static let familyName = "Libre Bodoni"
    public static let regularName = "LibreBodoni-Regular"
    public static let italicName = "LibreBodoni-Italic"

    /// True when the bundled Poise serif is registered and usable.
    public static var isAvailable: Bool { registered }

    /// The bundled font files, for hosts that want to register or inspect them.
    public static var bundledFontURLs: [URL] {
        ["LibreBodoni-Variable", "LibreBodoni-Italic-Variable"].compactMap {
            Bundle.module.url(forResource: $0, withExtension: "ttf", subdirectory: "Fonts")
                ?? Bundle.module.url(forResource: $0, withExtension: "ttf")
        }
    }

    private static let registered: Bool = {
        let urls = bundledFontURLs
        guard urls.count == 2 else { return false }
        for url in urls {
            var error: Unmanaged<CFError>?
            if !CTFontManagerRegisterFontsForURL(url as CFURL, .process, &error) {
                // Already registered (for example by the host app) is fine; anything else means fall back.
                let code = error.map { CFErrorGetCode($0.takeRetainedValue()) } ?? 0
                if code != CTFontManagerError.alreadyRegistered.rawValue { return false }
            }
        }
        return resolves(regularName) && resolves(italicName)
    }()

    private static func resolves(_ name: String) -> Bool {
        let font = CTFontCreateWithName(name as CFString, 12, nil)
        return (CTFontCopyPostScriptName(font) as String) == name
    }

    /// The Poise serif at a Dynamic Type text style, or the system serif if the bundled face is unavailable.
    public static func font(_ style: Font.TextStyle, italic: Bool = false) -> Font {
        guard registered else { return .system(style, design: .serif).italic(italic) }
        return .custom(italic ? italicName : regularName, size: baseSize(style), relativeTo: style)
    }

    /// The Poise serif at a fixed point size, or the system serif if the bundled face is unavailable.
    public static func font(size: CGFloat, italic: Bool = false) -> Font {
        guard registered else { return .system(size: size, design: .serif).italic(italic) }
        return .custom(italic ? italicName : regularName, size: size)
    }

    /// Default point sizes of the Dynamic Type styles on iOS (macOS is close), used as the custom font's base size.
    static func baseSize(_ style: Font.TextStyle) -> CGFloat {
        switch style {
        case .largeTitle: return 34
        case .title: return 28
        case .title2: return 22
        case .title3: return 20
        case .headline, .body: return 17
        case .callout: return 16
        case .subheadline: return 15
        case .footnote: return 13
        case .caption: return 12
        case .caption2: return 11
        @unknown default: return 17
        }
    }
}

private extension Font {
    func italic(_ on: Bool) -> Font { on ? self.italic() : self }
}
