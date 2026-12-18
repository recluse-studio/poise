import Foundation
import SwiftParser
import SwiftSyntax

final class ViewAudit: SyntaxVisitor {
    let location: SourceLocationConverter
    let wordless: Bool
    let mac: Bool
    var findings = [[String: Any]]()

    init(_ tree: SourceFileSyntax, _ file: String, _ scope: String, _ platform: String) {
        location = SourceLocationConverter(fileName: file, tree: tree)
        wordless = scope == "wordless"
        mac = platform == "macos"
        super.init(viewMode: .sourceAccurate)
    }

    func name(_ call: FunctionCallExprSyntax) -> String {
        if let member = call.calledExpression.as(MemberAccessExprSyntax.self) {
            return member.declName.baseName.text
        }
        return call.calledExpression.as(DeclReferenceExprSyntax.self)?.baseName.text ?? ""
    }

    override func visit(_ node: FunctionCallExprSyntax) -> SyntaxVisitorContinueKind {
        let base = name(node)
        var chain = [node]
        var cursor = Syntax(node)
        while let member = cursor.parent?.as(MemberAccessExprSyntax.self),
              let next = member.parent?.as(FunctionCallExprSyntax.self) {
            chain.append(next)
            cursor = Syntax(next)
        }
        let modifiers = Set(chain.map(name))
        func flag(_ code: String, _ message: String) {
            findings.append(["rule_id": code, "message": message,
                             "line": location.location(for: node.positionAfterSkippingLeadingTrivia).line])
        }
        var ancestor = node.parent
        var spoken = false
        var reduced = false
        while let parent = ancestor {
            if let call = parent.as(FunctionCallExprSyntax.self),
               ["accessibilityLabel","accessibilityHint","accessibilityValue"].contains(name(call)),
               call.arguments.contains(where: {
                   $0.position <= node.position && $0.endPosition >= node.endPosition
               }) {
                spoken = true
            }
            if let branch = parent.as(IfExprSyntax.self),
               branch.conditions.tokens(viewMode: .sourceAccurate).contains(where: { $0.text.lowercased().contains("reducemotion") }),
               branch.conditions.trimmedDescription.hasPrefix("!") ==
                   (branch.body.position <= node.position && branch.body.endPosition >= node.endPosition) {
                reduced = true
            }
            ancestor = parent.parent
        }
        let literal = node.arguments.first?.expression.as(StringLiteralExprSyntax.self)?.representedLiteralValue
        if wordless && !spoken && ["Text","Button","Label","Toggle","help","navigationTitle"].contains(base),
           let text = literal, !text.isEmpty {
            flag("VISIBLE_PROSE", "Visible literal in a wordless view")
        }
        if base == "accessibilityLabel" && literal?.trimmingCharacters(in: .whitespacesAndNewlines) == "" {
            flag("MISSING_LABEL", "Empty accessibility label")
        }
        if ["Text","TextField","Label","Button"].contains(base) && !spoken {
            if chain.contains(where: { name($0) == "frame" && $0.arguments.contains { ["width","height"].contains($0.label?.text) && $0.expression.is(IntegerLiteralExprSyntax.self) } }) {
                flag("FIXED_FRAME", "Fixed text frame prevents reflow")
            }
            if modifiers.contains("lineLimit") && !modifiers.contains("fixedSize") {
                flag("TEXT_REFLOW", "Capped lines can truncate enlarged text")
            }
        }
        if base == "dynamicTypeSize", let size = node.arguments.first?.expression,
           !size.trimmedDescription.hasSuffix("...") {
            flag("TYPE_CAP", "Type scaling has an upper bound")
        }
        if base == "repeatForever" && !reduced { flag("REPEATING_EFFECT", "Missing Reduce Motion branch") }
        if base == "sheet" && !modifiers.contains("focused") && !node.arguments.contains(where: { $0.label?.text == "onDismiss" }) {
            flag("SHEET_FOCUS", "Sheet has no focus binding or dismissal handler")
        }
        if modifiers.contains("onTapGesture") && base != "onTapGesture" && base != "Button" &&
            modifiers.isDisjoint(with: ["accessibilityAction","keyboardShortcut"]) {
            flag(mac ? "KEYBOARD_ROUTE" : "GESTURE_ROUTE", "Tap lacks an alternate action")
        }
        if mac && base == "WindowGroup" && chain.contains(where: { name($0) == "windowResizability" && $0.arguments.first?.expression.trimmedDescription == ".contentSize" }) {
            flag("WINDOW_RESIZE", "Window resizing follows fixed content")
        }
        return .visitChildren
    }
}

let args = CommandLine.arguments
let tree = Parser.parse(source: try String(contentsOfFile: args[3], encoding: .utf8))
if tree.hasError { throw CocoaError(.fileReadCorruptFile) }
let audit = ViewAudit(tree, args[3], args[1], args[2])
audit.walk(tree)
FileHandle.standardOutput.write(try JSONSerialization.data(withJSONObject: audit.findings))
