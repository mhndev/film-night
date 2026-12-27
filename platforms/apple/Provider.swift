import Foundation
import JavaScriptCore

struct Title: Codable, Identifiable, Hashable {
    let id, title, kind, year, overview, path, art: String
    let rating: Double
    let aliases: [String]
    var label: String {
        [year, kind == "film" ? "Movie" : "Series", rating > 0 ? "★ \(rating) IMDb" : ""]
            .filter { !$0.isEmpty }.joined(separator: "   ·   ")
    }
}
struct Row: Codable, Identifiable {
    let name: String
    let ids: [String]
    var id: String { name }
}
struct ActorProfile: Codable, Identifiable, Hashable {
    let name, photo, known: String
    let tmdb: Int
    let ids, aliases: [String]
    var id: Int { tmdb }
}
struct Catalog: Codable {
    let actors: [ActorProfile]
    let actorEntries: [Title]
    let entries: [Title]
    let rows, families: [Row]
    static func resource(_ path: String) -> URL {
        Bundle.main.bundleURL.appendingPathComponent("apple-res").appendingPathComponent(path)
    }
    static let bundled = try? JSONDecoder().decode(Catalog.self, from: Data(contentsOf: resource("catalog.json")))
    func titles(_ ids: [String]) -> [Title] {
        ids.compactMap { id in entries.first { $0.id == id } ?? actorEntries.first { $0.id == id } }
    }
    // Only the immutable bundled source is evaluated. Pass the catalog and
    // search string as values, never as JavaScript source.
    private static let search: JSValue? = {
        guard let context = JSContext(),
              let script = try? String(contentsOf: resource("core.js"), encoding:.utf8),
              let data = try? String(contentsOf: resource("catalog.json"), encoding:.utf8) else { return nil }
        context.evaluateScript(script)
        return context.objectForKeyedSubscript("createCatalogSearch")?.call(withArguments:[data])
    }()
    func matching(_ term:String) -> [Title] {
        guard let ids = Self.search?.call(withArguments:[term])?.toArray() as? [String] else {
            return entries.filter { $0.title.localizedCaseInsensitiveContains(term) }
        }
        return titles(ids)
    }
}

struct Stream: Identifiable {
    let id, path: String
    var season = 0
    var episode = 0
    var cut = ""
}

enum SiteFailure: Error { case unavailable, login }
final class Site: NSObject, URLSessionTaskDelegate, @unchecked Sendable {
    static let shared = Site()
    private let origin = "https://lisa.andrei-tarkovsky.net"
    private lazy var client = URLSession(configuration: .ephemeral, delegate: self, delegateQueue: nil)
    private func allowed(_ url: URL?) -> Bool {
        guard let u = url else { return false }
        return u.scheme == "https" && u.host == "lisa.andrei-tarkovsky.net" && u.user == nil && u.password == nil && u.port == nil
    }
    func urlSession(_ session: URLSession, task: URLSessionTask,
                    willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(allowed(request.url) && request.httpMethod == "GET" ? request : nil)
    }
    func forget() {
        client.invalidateAndCancel()
        client = URLSession(configuration: .ephemeral, delegate: self, delegateQueue: nil)
    }
    private func page(_ path: String, form: String? = nil) async throws -> String {
        guard path.hasPrefix("/"), let url = URL(string: origin + path), allowed(url),
              form == nil || path == "/user/login/" else { throw SiteFailure.unavailable }
        var request = URLRequest(url:url,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:16)
        if let form {
            request.httpMethod = "POST"
            request.httpBody = Data(form.utf8)
            request.setValue("application/x-www-form-urlencoded",forHTTPHeaderField:"Content-Type")
        }
        let (bytes, response) = try await client.data(for:request)
        guard allowed(response.url), (response as? HTTPURLResponse)?.statusCode == 200,
              bytes.count <= 4_000_000 else { throw SiteFailure.unavailable }
        let text = String(decoding: bytes, as: UTF8.self)
        if form == nil && text.range(of:#"<input[^>]+name=['"]password['"]"#,options:[.regularExpression,.caseInsensitive]) != nil {
            throw SiteFailure.login
        }
        return text.replacingOccurrences(of:#"\/"#,with:"/").replacingOccurrences(of:"&amp;",with:"&")
            .replacingOccurrences(of:#"\u0026"#,with:"&")
    }
    func login(_ name:String,_ password:String) async throws {
        func escape(_ value:String) -> String { value.addingPercentEncoding(withAllowedCharacters:.alphanumerics) ?? "" }
        _ = try await page("/user/login/",form:"username=\(escape(name))&password=\(escape(password))")
        let home = try await page("/")
        guard home.contains("/post/film/") || home.contains("/post/series/") else { throw SiteFailure.login }
    }
    func choices(_ title: Title) async throws -> [Stream] {
        let html = try await page(title.path)
        var seen = Set<String>(), found = [Stream]()
        let links = try NSRegularExpression(pattern:#"/stream/([0-9]+)/([0-9]+)/?(?:\?[\w=&%.-]+)?"#)
        let source = html as NSString
        for match in links.matches(in:html,range:NSRange(location:0,length:source.length)) {
            let id = source.substring(with:match.range(at:1))
            guard source.substring(with:match.range(at:2)) == title.id else { continue }
            let path = source.substring(with:match.range)
            if seen.insert(id).inserted { found.append(Stream(id:id,path:path)) }
            else if path.contains("h=1080"), let pos = found.firstIndex(where:{$0.id == id}) {
                found[pos] = Stream(id:id,path:path)
            }
        }
        if found.isEmpty { throw SiteFailure.unavailable }
        if title.kind == "film" { return [found.first(where:{$0.path.contains("original") && $0.path.contains("1080")}) ?? found[0]] }
        let groups = try NSRegularExpression(pattern:#"\b(?:var|const|let)\s+STREAM\s*=\s*(\{[\s\S]*?\})\s*;"#)
        if let match = groups.firstMatch(in:html,range:NSRange(location:0,length:source.length)),
           let data = source.substring(with:match.range(at:1)).data(using:.utf8),
           let objects = try? JSONSerialization.jsonObject(with:data) as? [String:Any] {
            for (cut,parts) in objects {
                for (season,episodes) in parts as? [String:Any] ?? [:] {
                    for (number,info) in episodes as? [String:Any] ?? [:] {
                        guard let raw = (info as? [String:Any])?["id"],
                              let pos = found.firstIndex(where:{$0.id == String(describing:raw)}) else { continue }
                        found[pos].season = Int(season) ?? 0
                        found[pos].episode = Int(number) ?? 0
                        found[pos].cut = cut == "main" ? "Original" : cut.capitalized
                    }
                }
            }
        }
        return found.sorted { ($0.season,$0.episode,$0.cut) < ($1.season,$1.episode,$1.cut) }
    }
    func media(_ item: Stream) async throws -> URL {
        let html = try await page(item.path)
        let pattern = #"(?i)(?:\b(?:file|src|source|hls|playlist|url|streamUrl|manifest)["']?\s*[:=]\s*|\.loadSource\(\s*)["']([^"'\s<>]+\.(?:mp4|m3u8)(?:\?[^"'\s<>]*)?)["']"#
        let rx = try NSRegularExpression(pattern:pattern)
        let source = html as NSString
        for m in rx.matches(in:html,range:NSRange(location:0,length:source.length)) {
            let path = source.substring(with:m.range(at:1))
            if let url = URL(string:path,relativeTo:URL(string:origin+item.path))?.absoluteURL,
               url.scheme == "https", url.user == nil, url.password == nil, url.host != nil,
               path.range(of:"trailer|advert|/ads/",options:[.regularExpression,.caseInsensitive]) == nil {
                return url
            }
        }
        throw SiteFailure.unavailable
    }
}
