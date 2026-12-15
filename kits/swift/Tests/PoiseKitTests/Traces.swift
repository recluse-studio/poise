import Foundation
#if !STANDALONE
import XCTest
@testable import PoiseKit

final class Traces: XCTestCase {
    func testSessions() throws {
        let here = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
        let paths = ["../../../../spec/traces.json","../../../poise/spec/traces.json"]
        let url = try XCTUnwrap(paths.map { here.appendingPathComponent($0) }
            .first { FileManager.default.fileExists(atPath: $0.path) })
        try SessionReplay.run(url)
    }
}
#endif

#if STANDALONE
@main
#endif
enum SessionReplay {
    static func main() throws {
        try run(URL(fileURLWithPath: "spec/traces.json"))
    }

    static func run(_ url: URL) throws {
        let traces = try JSONSerialization.jsonObject(with: Data(contentsOf: url)) as! [[Any]]
        precondition(!traces.isEmpty)
        for trace in traces {
            let policy = AttentionPolicy()
            let hints = HintLadderController()
            let doc = RetentionStateController()
            var moves = 0, token = 0, pending = 0
            var paused = false
            var state = [String:String]()
            var snapshot = Data()
            var proposals = [String]()
            for event in trace[1] as! [String] {
                let parts = event.components(separatedBy: " ")
                let arg = parts.last!
                switch parts[0] {
                case "live": policy.mode = .live
                case "ask": for i in 0..<Int(arg)! { policy.ask("q\(i)") }
                case "finish": _ = policy.complete("q0")
                case "wait":
                    policy.advance(milliseconds: Int(arg)!)
                    hints.advance(by: Double(arg)! / 1000)
                case "reduce": policy.reduceMotion = true
                case "lesson": hints.guidedLesson = true
                case "near": break
                case "miss": hints.recordWrongAttempt()
                case "win": hints.recordSuccess()
                case "act":
                    if !paused { moves += 1 }
                    hints.resetTurn()
                case "disconnect": paused = true
                case "resume": paused = false; state["player"] = arg
                case "work": state["context"] = arg; policy.busy = true
                case "edit": _ = doc.markWorkingEdit()
                case "save": pending = doc.revision; token = doc.beginCommit()
                case "ack": precondition(doc.ackCommit(token: token))
                case "lost":
                    precondition(doc.loseContact(token: token))
                    if doc.state == .outcomeUnknown && doc.pendingToken == token {
                        state["unknown"] = String(pending)
                    }
                case "cite": state["source"] = arg
                case "change": state["stale"] = String(state["source"] != arg)
                case "propose": proposals.append(arg)
                case "close": snapshot = try JSONEncoder().encode(state); state.removeAll()
                case "open": state = try JSONDecoder().decode([String:String].self, from: snapshot)
                default: fatalError(event)
                }
            }
            state["owner"] = policy.breathingOwner ?? ""
            state["waiting"] = String(policy.waitingCount)
            state["moves"] = String(moves)
            state["paused"] = String(paused)
            state["retired"] = String(hints.retired)
            state["hint"] = String(hints.currentStep.rawValue)
            state["revision"] = String(doc.revision)
            state["retained"] = String(doc.retainedRevision)
            state["proposals"] = proposals.joined(separator: ",")
            for (key,value) in trace[2] as! [String:String] {
                precondition(state[key] == value,"\(trace[0]) \(key)")
            }
        }
    }
}
