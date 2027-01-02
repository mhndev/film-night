import AVFoundation
import ExpoModulesCore
import WebKit

/// Shows the packaged pages and answers their requests for movie-site pages.
final class FilmNightView: ExpoView, WKNavigationDelegate, WKScriptMessageHandler {
  private static let home = URL(string: "filmnight://app/index.html")!
  private let onWatching = EventDispatcher()
  private let page: WKWebView

  required init(appContext: AppContext? = nil) {
    let setup = WKWebViewConfiguration()
    setup.allowsInlineMediaPlayback = true
    setup.mediaTypesRequiringUserActionForPlayback = []
    setup.setURLSchemeHandler(PageFiles(), forURLScheme: "filmnight")
    page = WKWebView(frame: .zero, configuration: setup)
    super.init(appContext: appContext)
    setup.userContentController.add(Relay(self), name: "filmnight")
    clipsToBounds = true
    page.navigationDelegate = self
    page.isOpaque = false
    page.backgroundColor = .clear
    page.scrollView.isScrollEnabled = false
    page.scrollView.bounces = false
    page.scrollView.contentInsetAdjustmentBehavior = .never
    page.allowsLinkPreview = false
    addSubview(page)
    // Site posters need the session, which WebKit leaves out. Stop the direct request here;
    // adapter.js then asks PageFiles for the picture.
    let rule = #"[{"trigger":{"url-filter":"^https://lisa\\.andrei-tarkovsky\\.net/img/"},"action":{"type":"block"}}]"#
    WKContentRuleListStore.default().compileContentRuleList(forIdentifier: "posters", encodedContentRuleList: rule) { [weak self] list, _ in
      guard let self else { return }
      if let list { self.page.configuration.userContentController.add(list) }
      self.page.load(URLRequest(url: Self.home))
    }
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    page.frame = bounds
  }

  func back() {
    page.evaluateJavaScript("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))")
  }

  func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
    let url = action.request.url
    let main = action.targetFrame?.isMainFrame ?? true
    decisionHandler(main && url == Self.home || !main && url.map(Site.owns) == true ? .allow : .cancel)
  }

  // iOS can end the page's process in the background.
  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
    onWatching(["value": false])
    webView.load(URLRequest(url: Self.home))
  }

  func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
    guard message.frameInfo.isMainFrame, message.frameInfo.securityOrigin.protocol == "filmnight",
          let text = message.body as? String,
          let query = (try? JSONSerialization.jsonObject(with: Data(text.utf8))) as? [String: Any] else { return }
    if let value = query["watching"] as? Bool {
      if value { try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .moviePlayback) }
      onWatching(["value": value])
      return
    }
    guard let id = query["id"] as? Int, let path = query["path"] as? String else { return }
    let form = query["body"] as? String
    Task { @MainActor [weak self] in
      var reply: [String: Any] = ["id": id]
      do {
        reply["text"] = try await Site.shared.page(path, form: form)
        reply["returnValue"] = true
      } catch { // No request or response data in logs.
        reply["reason"] = (error as? Site.Refused)?.reason ?? "Connection failed"
      }
      guard let data = try? JSONSerialization.data(withJSONObject: reply) else { return }
      _ = try? await self?.page.callAsyncJavaScript(
        "window.filmNightReceive(reply)", arguments: ["reply": String(decoding: data, as: UTF8.self)], contentWorld: .page)
    }
  }
}

/// The content controller keeps its handler alive. This keeps the view free to go.
private final class Relay: NSObject, WKScriptMessageHandler {
  private weak var target: WKScriptMessageHandler?
  init(_ target: WKScriptMessageHandler) { self.target = target }
  func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
    target?.userContentController(controller, didReceive: message)
  }
}

/// Serves the packaged files and site posters on the page's own address.
private final class PageFiles: NSObject, WKURLSchemeHandler {
  private static let types = ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8",
                              "webp": "image/webp", "png": "image/png", "mp4": "video/mp4", "txt": "text/plain; charset=utf-8"]
  private let folder = Bundle.main.bundleURL.appendingPathComponent("site")
  // WebKit raises an exception when a stopped request gets an answer.
  private var open = Set<ObjectIdentifier>()

  func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
    let key = ObjectIdentifier(task)
    open.insert(key)
    guard let url = task.request.url, url.host == "app" else { return send(task, 404) }
    let name = String(url.path.dropFirst())
    if name.hasPrefix("site-img/") {
      Task { @MainActor in
        let picture = try? await Site.shared.poster("/img/" + name.dropFirst(9))
        self.send(task, picture == nil ? 404 : 200, picture?.data ?? Data(), type: picture?.type ?? "text/plain")
      }
      return
    }
    guard name.range(of: "^(art/)?[a-zA-Z0-9._-]+$", options: .regularExpression) != nil, !name.contains(".."),
          let data = try? Data(contentsOf: folder.appendingPathComponent(name), options: .mappedIfSafe) else { return send(task, 404) }
    let type = Self.types[(name as NSString).pathExtension] ?? "application/octet-stream"
    if let range = task.request.value(forHTTPHeaderField: "Range"), range.hasPrefix("bytes=") {
      let ends = range.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false)
      guard ends.count == 2, let first = Int(ends[0]) else { return send(task, 416) }
      let last = min(data.count - 1, Int(ends[1]) ?? Int.max)
      guard first <= last else { return send(task, 416) }
      return send(task, 206, data.subdata(in: first..<last + 1), type: type, range: "bytes \(first)-\(last)/\(data.count)")
    }
    send(task, 200, data, type: type)
  }

  func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) { open.remove(ObjectIdentifier(task)) }

  private func send(_ task: WKURLSchemeTask, _ status: Int, _ data: Data = Data(), type: String = "text/plain", range: String? = nil) {
    guard open.remove(ObjectIdentifier(task)) != nil, let url = task.request.url else { return }
    var headers = ["Content-Type": type, "Content-Length": String(data.count), "Accept-Ranges": "bytes"]
    headers["Content-Range"] = range
    task.didReceive(HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: headers)!)
    task.didReceive(data)
    task.didFinish()
  }
}
