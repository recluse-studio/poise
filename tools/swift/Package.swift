// swift-tools-version: 6.0
import PackageDescription

let package = Package(name: "PoiseAnalyzer", dependencies: [
    .package(url: "https://github.com/swiftlang/swift-syntax.git", from: "600.0.0")
], targets: [
    .executableTarget(name: "PoiseAnalyzer", dependencies: [
        .product(name: "SwiftSyntax", package: "swift-syntax"),
        .product(name: "SwiftParser", package: "swift-syntax")
    ], path: ".", exclude: ["build"], sources: ["Analyze.swift"])
])
