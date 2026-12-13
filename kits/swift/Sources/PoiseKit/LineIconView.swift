import SwiftUI
import CoreGraphics

enum Primitive {
    case line(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)
    case polyline([CGPoint], Bool, CGFloat)
    case rect(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)
    case circle(CGFloat, CGFloat, CGFloat, CGFloat, Bool)
    case arc(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)
}

public enum LineIconPaths {
    public static func strokePaths(
        for iconID: String, in size: CGSize, includeOffSlash: Bool = false
    ) -> [(path: CGPath, lineWidth: CGFloat, filled: Bool)] {
        let box = CGFloat(PoiseValues.Geometry.iconGrid)
        let scale = min(size.width, size.height) / box
        var transform = CGAffineTransform(a: scale, b: 0, c: 0, d: scale,
            tx: (size.width - box * scale) / 2, ty: (size.height - box * scale) / 2)
        var parts = PoiseValues.paths(iconID)
        if includeOffSlash && PoiseValues.toggleable.contains(iconID) {
            parts += PoiseValues.offSlash
        }
        return parts.map { primitive in
            let p = CGMutablePath()
            let width: CGFloat
            switch primitive {
            case let .line(x, y, xx, yy, w):
                p.move(to: CGPoint(x: x, y: y))
                p.addLine(to: CGPoint(x: xx, y: yy))
                width = w
            case let .polyline(points, closed, w):
                p.addLines(between: points)
                if closed { p.closeSubpath() }
                width = w
            case let .arc(x, y, radius, start, end, w):
                p.addArc(center: CGPoint(x: x, y: y), radius: radius, startAngle: start * .pi / 180,
                         endAngle: end * .pi / 180, clockwise: false)
                width = w
            case let .rect(x, y, wide, high, radius, w):
                p.addRoundedRect(in: CGRect(x: x, y: y, width: wide, height: high),
                                 cornerWidth: radius, cornerHeight: radius)
                width = w
            case let .circle(x, y, r, w, fill):
                p.addEllipse(in: CGRect(x: x-r, y: y-r, width: 2*r, height: 2*r))
                width = fill ? 0 : w
            }
            return (p.copy(using: &transform)!, scale * width, width == 0)
        }
    }
}

/// A standalone drawing has a spoken name. A parent button can supply a more precise action.
public struct PoiseMark: View {
    let name: String
    let size: CGFloat
    let off: Bool
    let label: String
    let ink: Color

    public init(_ name: String, size: CGFloat = 24, off: Bool = false,
                label: String? = nil, ink: Color = .poiseBone) {
        precondition(PoiseValues.names[name] != nil && (!off || PoiseValues.toggleable.contains(name)))
        self.name = name
        self.size = size
        self.off = off
        self.label = label ?? PoiseValues.names[name]!
        self.ink = ink
    }

    public var body: some View {
        Canvas { context, extent in
            for piece in LineIconPaths.strokePaths(for: name, in: extent, includeOffSlash: off) {
                if piece.filled {
                    context.fill(Path(piece.path), with: .color(ink))
                } else {
                    context.stroke(Path(piece.path), with: .color(ink),
                                   style: StrokeStyle(lineWidth: piece.lineWidth, lineCap: .round, lineJoin: .round))
                }
            }
        }
        .frame(width: size, height: size)
        .accessibilityElement(children: .ignore)
        .accessibilityAddTraits(.isImage)
        .accessibilityLabel(Text(label))
        .accessibilityValue(Text(PoiseValues.toggleable.contains(name)
            ? (off ? PoiseValues.Access.off : PoiseValues.Access.on) : ""))
    }
}
