import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = DuskBridgeViewController()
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

// The app's own plugins live here so the Xcode project needs no new files.
class DuskBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(BuildEnvPlugin())
    }
}

// Tells a TestFlight (or Xcode) install from an App Store one without asking Apple's servers:
// those installs carry a receipt file named "sandboxReceipt", App Store installs one named "receipt".
// (StoreKit's AppTransaction asks the App Store and was refused on TestFlight phones, 2026-12-08.)
@objc(BuildEnvPlugin)
class BuildEnvPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "BuildEnvPlugin"
    let jsName = "BuildEnv"
    let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "get", returnType: CAPPluginReturnPromise)]

    @objc func get(_ call: CAPPluginCall) {
        call.resolve(["receipt": Bundle.main.appStoreReceiptURL?.lastPathComponent ?? ""])
    }
}
