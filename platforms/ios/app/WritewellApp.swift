// Writewell for iPhone and iPad — by Tanzir Ahmed.
import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  func application(_ application: UIApplication,
                   didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
    let window = UIWindow(frame: UIScreen.main.bounds)
    window.rootViewController = WebViewController()
    window.makeKeyAndVisible()
    self.window = window
    return true
  }
}

final class WebViewController: UIViewController, WKNavigationDelegate, WKUIDelegate {
  private let web = WKWebView(frame: .zero, configuration: WKWebViewConfiguration())

  override func loadView() {
    web.navigationDelegate = self
    web.uiDelegate = self
    web.backgroundColor = UIColor(red: 0.99, green: 0.99, blue: 0.98, alpha: 1)
    view = web
  }

  override func viewDidLoad() {
    super.viewDidLoad()
    guard let www = Bundle.main.url(forResource: "www", withExtension: nil) else { return }
    web.loadFileURL(www.appendingPathComponent("index.html"), allowingReadAccessTo: www)
  }

  // GitHub and "Support for Buying Coffee" open in Safari.
  func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
               decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
    if let url = action.request.url, url.scheme == "http" || url.scheme == "https", action.targetFrame?.isMainFrame != false {
      UIApplication.shared.open(url)
      decisionHandler(.cancel)
      return
    }
    decisionHandler(.allow)
  }

  func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
               for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
    if let url = action.request.url { UIApplication.shared.open(url) }
    return nil
  }
}
