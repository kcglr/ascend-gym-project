import UIKit
import WebKit
import Capacitor

// The app's page learns the phone's whole list of preferred languages before its own script runs (a web view by
// itself names only the first one), so that "Automatic" can take the second when the app does not speak the first.
class BridgeVC: CAPBridgeViewController {
    override func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        let configuration = super.webViewConfiguration(for: instanceConfiguration)
        let list = (try? JSONSerialization.data(withJSONObject: Locale.preferredLanguages)).flatMap { String(data: $0, encoding: .utf8) } ?? "[]"
        configuration.userContentController.addUserScript(WKUserScript(source: "window.PhoneLanguages=\(list);", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        return configuration
    }
}

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = BridgeVC()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
