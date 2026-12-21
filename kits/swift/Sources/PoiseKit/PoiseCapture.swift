#if os(macOS)
import AppKit
import SwiftUI

/// In-process, offscreen capture for a host's macOS UI tests.
/// Use disposable local data. The tree retains accessible names and omits editable values.
@MainActor
public enum PoiseCapture {
    public enum Failure: Error { case invalidSize, invalidName, noBitmap, noAccessibleContent }

    /// Renders without activating a window or asking for permission to record the desktop.
    public static func write<Content: View>(
        _ id: String, to folder: URL, size: CGSize, largeText: Bool = false,
        touch: Bool = false, settle: Duration = .milliseconds(180),
        @ViewBuilder content: () -> Content
    ) async throws {
        guard id.range(of: #"^[a-z0-9][a-z0-9_-]{0,99}$"#, options: .regularExpression) != nil else {
            throw Failure.invalidName
        }
        guard (32...4096).contains(size.width), (32...4096).contains(size.height) else {
            throw Failure.invalidSize
        }
        _ = NSApplication.shared
        let bounds = NSRect(origin: .zero, size: size)
        let root = content()
            .environment(\.accessibilityEnabled, true)
            .environment(\.scenePhase, .active)
            .environment(\.dynamicTypeSize, largeText ? .accessibility5 : .large)
            .font(largeText ? .system(size: NSFont.systemFontSize * 2) : .body)
            .frame(width: size.width, height: size.height)
        let view = NSHostingView(rootView: root)
        view.sizingOptions = []
        let window = NSWindow(contentRect: bounds, styleMask: .borderless, backing: .buffered, defer: false)
        window.isReleasedWhenClosed = false
        window.contentView = view
        defer { window.contentView = nil; window.close() }
        view.frame = bounds
        view.layoutSubtreeIfNeeded()
        window.display()
        try await Task.sleep(for: settle)
        view.layoutSubtreeIfNeeded()
        window.display()
        guard let bitmap = view.bitmapImageRepForCachingDisplay(in: bounds) else { throw Failure.noBitmap }
        view.cacheDisplay(in: bounds, to: bitmap)
        guard let image = bitmap.cgImage, let png = bitmap.representation(using: .png, properties: [:]) else {
            throw Failure.noBitmap
        }

        let pixels = Sample(image)
        var tree: [[String: Any]] = []
        var controls: [[String: Any]] = []
        var findings: [[String: String]] = []
        var visited: [ObjectIdentifier: NSObject] = [:]
        var measuredText = 0
        let targets: Set<String> = ["AXButton", "AXCheckBox", "AXRadioButton", "AXSwitch", "AXTextField",
            "AXComboBox", "AXSlider", "AXMenuButton", "AXPopUpButton", "AXLink", "AXDisclosureTriangle"]
        let minimum: CGFloat = touch ? 60 : 44

        func visit(_ node: NSObject, parent: Int, scroll: Bool) {
            let key = ObjectIdentifier(node)
            guard visited[key] == nil else { return }
            visited[key] = node
            func attr(_ key: String) -> Any? {
                node.responds(to: NSSelectorFromString(key)) ? node.value(forKey: key) : nil
            }
            let role = attr("accessibilityRole") as? String ?? "AXGroup"
            let names = ["accessibilityLabel", "accessibilityTitle"] + (role == "AXStaticText" ? ["accessibilityValue"] : [])
            let name = names.compactMap { attr($0) as? String }.first(where: { !$0.isEmpty }) ?? ""
            let identifier = attr("accessibilityIdentifier") as? String ?? ""
            let index = tree.count
            var row: [String: Any] = ["id": index, "parent": parent, "name": name, "role": role, "identifier": identifier]
            func issue(_ rule: String, _ message: String) {
                findings.append(["rule": rule, "element": name.isEmpty ? (identifier.isEmpty ? role : identifier) : name,
                                 "message": message])
            }
            if let frame = (attr("accessibilityFrame") as? NSValue)?.rectValue, !frame.isEmpty {
                let rect = view.convert(window.convertFromScreen(frame), from: nil)
                let top = view.isFlipped ? rect.minY : size.height - rect.maxY
                let box = CGRect(x: rect.minX, y: top, width: rect.width, height: rect.height)
                row["x"] = box.minX
                row["y"] = box.minY
                row["width"] = box.width
                row["height"] = box.height
                if bounds.intersects(box) {
                    if !scroll && !bounds.insetBy(dx: -1, dy: -1).contains(box) {
                        issue("CLIPPED_CONTENT", "The accessible frame extends beyond the window.")
                    }
                    if targets.contains(role) {
                        let adequate = min(box.width, box.height) >= minimum - 0.5
                        row["adequate"] = adequate
                        controls.append(row)
                        if name.isEmpty { issue("ACCESSIBLE_NAME", "Give this control a spoken name.") }
                        if !adequate {
                            issue("TARGET_SIZE", "\(Int(box.width)) × \(Int(box.height)) pt, minimum \(Int(minimum)) pt.")
                        }
                    }
                    if role == "AXStaticText" || role == "AXButton" || role == "AXCheckBox" {
                        if let ratio = pixels.contrast(in: box.intersection(bounds), viewport: size) {
                            measuredText += 1
                            row["sampledContrast"] = ratio
                            if ratio < 3 {
                                issue("CONTRAST", "The brightest and darkest visible pixels are less than 3 to 1 apart.")
                            }
                        }
                    }
                }
            }
            tree.append(row)
            if let area = node as? NSScrollView, let document = area.documentView {
                for child in document.accessibilityChildren() ?? [] {
                    if let obj = child as? NSObject { visit(obj, parent: index, scroll: true) }
                }
            }
            let selectors = ["accessibilityChildren", "accessibilityChildrenInNavigationOrder", "accessibilityContents"]
            for selector in selectors {
                let children = (attr(selector) as? [Any] ?? []).compactMap { $0 as? NSObject }
                if children.isEmpty { continue }
                for child in children { visit(child, parent: index, scroll: scroll || role == "AXScrollArea") }
                break
            }
        }
        for node in (view.accessibilityChildren() ?? []).compactMap({ $0 as? NSObject }) { visit(node, parent: -1, scroll: false) }
        // SwiftUI exposes some scroll contents only through AppKit hit testing.
        // Probe inside the host, without a global accessibility session.
        if tree.contains(where: { $0["role"] as? String == "AXScrollArea" }) {
            for x in stride(from: CGFloat(10), to: size.width, by: 24) {
                for y in stride(from: CGFloat(8), to: size.height, by: 16) {
                    let point = window.convertPoint(toScreen: view.convert(NSPoint(x: x, y: y), to: nil))
                    guard let item = view.accessibilityHitTest(point) as? NSObject, item !== view,
                          item !== window, item.responds(to: NSSelectorFromString("accessibilityRole")) else { continue }
                    let role = item.value(forKey: "accessibilityRole") as? String ?? ""
                    if role == "AXStaticText" || targets.contains(role) {
                        visit(item, parent: -1, scroll: true)
                    }
                }
            }
        }
        guard !tree.isEmpty else { throw Failure.noAccessibleContent }
        let record: [String: Any] = [
            "engine": "swiftui", "id": id, "width": size.width, "height": size.height,
            "scale": largeText ? 2 : 1, "touch": touch, "tree": tree, "controls": controls,
            "checks": ["targets": "measured", "clipping": "measured", "accessibility": "measured",
                       "contrast": measuredText > 0 ? "measured" : "unresolved"],
            "contrastSamples": measuredText, "findings": findings
        ]
        let json = try JSONSerialization.data(withJSONObject: record, options: [.prettyPrinted, .sortedKeys])
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        try png.write(to: folder.appendingPathComponent(id + ".png"), options: .atomic)
        try json.write(to: folder.appendingPathComponent(id + ".json"), options: .atomic)
    }

    // A conservative pixel range, not a claim that every glyph meets a contrast standard.
    private struct Sample {
        let bytes: [UInt8]
        let width: Int
        let height: Int
        static let linear: [Double] = (0...255).map {
            let c = Double($0) / 255
            return c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4)
        }
        init(_ image: CGImage) {
            let w = image.width, h = image.height
            width = w
            height = h
            var buffer = [UInt8](repeating: 0, count: w * h * 4)
            buffer.withUnsafeMutableBytes { raw in
                guard let ctx = CGContext(data: raw.baseAddress, width: w, height: h, bitsPerComponent: 8,
                    bytesPerRow: w * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!,
                    bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return }
                ctx.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h))
            }
            bytes = buffer
        }
        func contrast(in box: CGRect, viewport: CGSize) -> Double? {
            let sx = CGFloat(width) / viewport.width, sy = CGFloat(height) / viewport.height
            var low = 1.0, high = 0.0
            for y in max(0,Int(box.minY * sy))..<min(height,Int(box.maxY * sy)) {
                for x in max(0,Int(box.minX * sx))..<min(width,Int(box.maxX * sx)) {
                    let i = (y * width + x) * 4
                    guard bytes[i + 3] == 255 else { continue }
                    let value = Self.linear[Int(bytes[i])] * 0.2126 + Self.linear[Int(bytes[i + 1])] * 0.7152 +
                                Self.linear[Int(bytes[i + 2])] * 0.0722
                    low = min(low, value)
                    high = max(high, value)
                }
            }
            return low <= high ? (high + 0.05) / (low + 0.05) : nil
        }
    }
}
#endif
