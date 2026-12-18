import UIKit
import Capacitor
import GameKit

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
        bridge?.registerPluginInstance(GameCenterPlugin())
        GameCenterPlugin.signIn(from: self) // at launch, like other games: the "welcome back" banner, or Apple's sign-in sheet once
    }
}

// Game Center: sign-in at launch, the weekly cup's score, and Apple's leaderboard sheet (www/gamecenter.js).
// The leaderboard itself (a recurring weekly one) is set up in App Store Connect; its id comes from the page.
@objc(GameCenterPlugin)
class GameCenterPlugin: CAPPlugin, CAPBridgedPlugin, GKGameCenterControllerDelegate {
    let identifier = "GameCenterPlugin"
    let jsName = "GameCenter"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "submit", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnPromise),
    ]

    // Set once: Game Center calls it again whenever the player's sign-in changes. A sheet it hands over is shown;
    // a player who closes it just plays without Game Center.
    static func signIn(from host: UIViewController) {
        GKLocalPlayer.local.authenticateHandler = { [weak host] sheet, _ in
            guard let sheet = sheet else { return }
            DispatchQueue.main.async { host?.present(sheet, animated: true) }
        }
    }

    @objc func status(_ call: CAPPluginCall) {
        let me = GKLocalPlayer.local
        call.resolve(["signedIn": me.isAuthenticated, "name": me.isAuthenticated ? me.displayName : ""])
    }

    @objc func submit(_ call: CAPPluginCall) {
        guard let board = call.getString("leaderboard"), let score = call.getInt("score"), score >= 0 else { return call.reject("leaderboard and score needed") }
        guard GKLocalPlayer.local.isAuthenticated else { return call.resolve(["sent": false]) }
        GKLeaderboard.submitScore(score, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [board]) { error in
            if let error = error { call.reject(error.localizedDescription) } else { call.resolve(["sent": true]) }
        }
    }

    @objc func show(_ call: CAPPluginCall) {
        guard let board = call.getString("leaderboard") else { return call.reject("leaderboard needed") }
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated, let host = self.bridge?.viewController else { return call.resolve(["shown": false]) }
            let sheet = GKGameCenterViewController(leaderboardID: board, playerScope: .global, timeScope: .allTime)
            sheet.gameCenterDelegate = self
            host.present(sheet, animated: true)
            call.resolve(["shown": true])
        }
    }

    func gameCenterViewControllerDidFinish(_ gameCenterViewController: GKGameCenterViewController) {
        gameCenterViewController.dismiss(animated: true)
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
