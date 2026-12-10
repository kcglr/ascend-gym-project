import UIKit
import WebKit
import Capacitor
import AppIntents

// The app's page learns the phone's whole list of preferred languages before its own script runs (a web view by
// itself names only the first one), so that "Automatic" can take the second when the app does not speak the first.
class BridgeVC: CAPBridgeViewController {
    override func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        let configuration = super.webViewConfiguration(for: instanceConfiguration)
        let list = (try? JSONSerialization.data(withJSONObject: Locale.preferredLanguages)).flatMap { String(data: $0, encoding: .utf8) } ?? "[]"
        configuration.userContentController.addUserScript(WKUserScript(source: "window.PhoneLanguages=\(list);", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // A cold start that was asked for a screen from outside: the page reads it once its save is in (ui/main.js).
        if let route = Launch.pending {
            Launch.pending = nil
            configuration.userContentController.addUserScript(WKUserScript(source: "window.LaunchTo='\(route)';", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        return configuration
    }
}

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        // Opened by a link or from the icon's menu: the route goes to the page as it starts.
        if let item = connectionOptions.shortcutItem { Launch.pending = Launch.route(of: item) }
        if let url = connectionOptions.urlContexts.first?.url, let route = Launch.route(of: url) { Launch.pending = route }
        #if DEBUG
        // Only in the test build: the simulator check starts the app with "--route count", the way a cold start from the
        // icon's menu or Siri arrives, because a simulator stops a link at iOS's "Open in ...?" question.
        let args = ProcessInfo.processInfo.arguments
        if let at = args.firstIndex(of: "--route"), at + 1 < args.count, Launch.routes.contains(args[at + 1]) { Launch.pending = args[at + 1] }
        #endif

        window = UIWindow(windowScene: windowScene)
        let bridge = BridgeVC()
        Launch.bridge = bridge
        window?.rootViewController = bridge
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        if let url = URLContexts.first?.url, let route = Launch.route(of: url) { Launch.go(route); return }
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    // The icon's long-press menu while the app is already running.
    func windowScene(_ windowScene: UIWindowScene, performActionFor shortcutItem: UIApplicationShortcutItem, completionHandler: @escaping (Bool) -> Void) {
        guard let route = Launch.route(of: shortcutItem) else { completionHandler(false); return }
        Launch.go(route)
        completionHandler(true)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

// ---------- the rep counter from outside the app (A-125) ----------
// The counter is what is used most, so it can be opened without finding it: from the icon's long-press menu ("Count reps",
// Info.plist), from a link betterbyday://count, and from Siri, Spotlight, Shortcuts and the Action Button (the App
// Shortcut below). Every way ends in the page's window.launchTo('count'). Only a route the page knows is passed on;
// anything else is left alone.
@MainActor
enum Launch {
    static let routes: Set<String> = ["count"]
    static var pending: String?
    static weak var bridge: BridgeVC?

    static func route(of url: URL) -> String? {
        guard url.scheme == "betterbyday", let host = url.host, routes.contains(host) else { return nil }
        return host
    }
    static func route(of item: UIApplicationShortcutItem) -> String? { routes.contains(item.type) ? item.type : nil }

    // A running page is told at once. A page still on its way is asked again a moment later, for a few seconds: the
    // web view may not have drawn it yet when Siri or the Action Button opens the app.
    static func go(_ route: String, tries: Int = 20) {
        guard routes.contains(route) else { return }
        guard let web = bridge?.webView else {
            if tries > 0 { later { go(route, tries: tries - 1) } } else { pending = route }
            return
        }
        web.evaluateJavaScript("window.launchTo ? window.launchTo('\(route)') : 0") { result, _ in
            let told = (result as? NSNumber)?.intValue == 1
            if !told && tries > 0 { Task { @MainActor in later { go(route, tries: tries - 1) } } }
        }
    }
    private static func later(_ run: @escaping @MainActor () -> Void) {
        Task { @MainActor in
            try? await Task.sleep(nanoseconds: 400_000_000)
            run()
        }
    }
}

@available(iOS 16.0, *)
struct CountRepsIntent: AppIntent {
    static var title: LocalizedStringResource = "Count reps"
    static var description = IntentDescription("Opens the rep counter on your next exercise.")
    static var openAppWhenRun: Bool = true

    @MainActor
    func perform() async throws -> some IntentResult {
        Launch.go("count")
        return .result()
    }
}

@available(iOS 17.0, *)
struct AppShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: CountRepsIntent(), phrases: ["Count reps in \(.applicationName)", "Start counting in \(.applicationName)"], shortTitle: "Count reps", systemImageName: "hand.tap")
    }
}
