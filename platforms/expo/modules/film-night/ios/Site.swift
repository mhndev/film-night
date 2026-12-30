import Foundation
import UIKit

/// Requests to the movie site, with the same limits as Site.java and Posters.java.
final class Site: NSObject, URLSessionTaskDelegate, @unchecked Sendable {
  static let shared = Site()
  private static let origin = "https://lisa.andrei-tarkovsky.net"

  /// Carries a short reason for the viewer. Never put a path, query or page text in it.
  struct Refused: Error { let reason: String }

  static func owns(_ url: URL) -> Bool {
    url.scheme == "https" && url.host == "lisa.andrei-tarkovsky.net" && url.port == nil && url.user == nil && url.password == nil
  }

  private let pages: URLSession
  private let pictures: URLSession
  private let lock = NSLock()
  private var pausedUntil = Date.distantPast

  private override init() {
    let setup = URLSessionConfiguration.default
    setup.timeoutIntervalForRequest = 12
    setup.timeoutIntervalForResource = 18
    setup.urlCache = nil
    pages = URLSession(configuration: setup)
    let art = URLSessionConfiguration.default
    art.timeoutIntervalForRequest = 12
    art.httpMaximumConnectionsPerHost = 4
    art.requestCachePolicy = .returnCacheDataElseLoad
    art.urlCache = URLCache(memoryCapacity: 8_000_000, diskCapacity: 80_000_000, directory: nil)
    pictures = URLSession(configuration: art)
    super.init()
    // The site's first-visit script stores the display scale here. Its iframe cannot.
    let storage = HTTPCookieStorage.shared
    if storage.cookies(for: URL(string: Self.origin)!)?.contains(where: { $0.name == "scr" }) != true,
       let cookie = HTTPCookie(properties: [.domain: "lisa.andrei-tarkovsky.net", .path: "/", .name: "scr", .value: "3",
                                            .secure: "TRUE", .expires: Date(timeIntervalSinceNow: 31_536_000)]) {
      storage.setCookie(cookie)
    }
  }

  func page(_ path: String, form: String?) async throws -> String {
    guard path.hasPrefix("/"), !path.hasPrefix("//"), path.rangeOfCharacter(from: CharacterSet(charactersIn: "\\\r\n")) == nil,
          let url = URL(string: Self.origin + path), Self.owns(url),
          form == nil || path == "/user/login/" && form!.utf8.count <= 8192 else { throw Refused(reason: "bad request") }
    var request = URLRequest(url: url)
    if let form {
      request.httpMethod = "POST"
      request.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
      request.httpBody = Data(form.utf8)
    }
    let (data, response) = try await pages.data(for: request, delegate: self)
    try Self.check(response)
    guard data.count <= 4_000_000 else { throw Refused(reason: "too large") }
    return String(decoding: data, as: UTF8.self)
  }

  func poster(_ path: String) async throws -> (data: Data, type: String) {
    guard path.range(of: #"^/img/[0-9]{2,4}-[0-9]{2,4}/[a-f0-9]{32}\.jpg(\.webp)?$"#, options: .regularExpression) != nil,
          lock.withLock({ Date() > pausedUntil }) else { throw Refused(reason: "unavailable") }
    let request = URLRequest(url: URL(string: Self.origin + path)!)
    let (data, response) = try await pictures.data(for: request, delegate: self)
    if (response as? HTTPURLResponse)?.statusCode == 429 { lock.withLock { pausedUntil = Date(timeIntervalSinceNow: 65) } }
    do {
      try Self.check(response)
      // A missing or signed-out poster arrives as status 200 with a few bytes of text.
      guard data.count > 100, data.count <= 3_000_000, let type = Self.type(data) else { throw Refused(reason: "not a picture") }
      return (data, type)
    } catch {
      pictures.configuration.urlCache?.removeCachedResponse(for: request)
      throw error
    }
  }

  private static func check(_ response: URLResponse) throws {
    guard let http = response as? HTTPURLResponse else { throw Refused(reason: "no reply") }
    if (300..<400).contains(http.statusCode), let next = http.value(forHTTPHeaderField: "Location"),
       let url = URL(string: next, relativeTo: http.url), !owns(url.absoluteURL) {
      throw Refused(reason: "redirect \(url.scheme ?? "") \(url.host ?? "")")
    }
    guard http.statusCode == 200 else { throw Refused(reason: "HTTP \(http.statusCode)") }
  }

  private static func type(_ data: Data) -> String? {
    let start = [UInt8](data.prefix(12))
    if start[0] == 0xff, start[1] == 0xd8 { return "image/jpeg" }
    if start[0..<4].elementsEqual("RIFF".utf8), start[8..<12].elementsEqual("WEBP".utf8) { return "image/webp" }
    if start[1..<4].elementsEqual("PNG".utf8) { return "image/png" }
    return nil
  }

  // Follow redirects only inside the movie site.
  func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                  newRequest request: URLRequest) async -> URLRequest? {
    request.url.map(Self.owns) == true ? request : nil
  }
}
