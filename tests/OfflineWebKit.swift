import AppKit
import WebKit

// Use the system file loader, independently of Playwright and without a window.
@MainActor
final class OfflineReader: NSObject, WKNavigationDelegate {
    private let web = WKWebView(frame: CGRect(x: 0, y: 0, width: 1000, height: 740))

    func open(_ file: URL) {
        web.navigationDelegate = self
        web.loadFileURL(file, allowingReadAccessTo: file.deletingLastPathComponent())
        DispatchQueue.main.asyncAfter(deadline: .now() + 60) {
            print("Timed out opening the local reader.")
            exit(3)
        }
    }

    func webView(_ view: WKWebView, didFinish navigation: WKNavigation!) {
        Task {
            do {
                let position = "document.querySelector('[data-poise-wordless]').dataset.step"
                let activate = "document.querySelector('[data-poise-tile]').click(); "
                guard view.url?.isFileURL == true,
                      try await view.evaluateJavaScript(position) as? String == "waiting"
                else { exit(1) }
                for step in ["preview", "committed", "recovered"] {
                    let actual = try await view.evaluateJavaScript(activate + position)
                    guard actual as? String == step else { exit(1) }
                }
                for _ in 0..<60 {
                    try await Task.sleep(nanoseconds: 100_000_000)
                    let title = try await view.evaluateJavaScript("document.querySelector('main h1')?.textContent || ''")
                    if title as? String == "Poise" {
                        print("WebKit opened the Swift resource directly and completed the lesson.")
                        exit(0)
                    }
                }
                exit(1)
            } catch {
                print(error)
                exit(1)
            }
        }
    }

    func webView(_ view: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        print(error)
        exit(2)
    }
}

@main
struct CheckOfflineWebKit {
    @MainActor static func main() {
        let app = NSApplication.shared
        app.setActivationPolicy(.prohibited)
        let reader = OfflineReader()
        reader.open(URL(fileURLWithPath: CommandLine.arguments[1]))
        withExtendedLifetime(reader) { app.run() }
    }
}
