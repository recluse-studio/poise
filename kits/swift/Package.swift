// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "PoiseKit",
    platforms: [
        .macOS(.v14),
        .iOS(.v17)
    ],
    products: [
        .library(name: "PoiseKit", targets: ["PoiseKit"])
    ],
    targets: [
        .target(name: "PoiseKit", resources: [.copy("Poise.html"), .copy("Fonts")]),
        .testTarget(name: "PoiseKitTests", dependencies: ["PoiseKit"])
    ]
)
