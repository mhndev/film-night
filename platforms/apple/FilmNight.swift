import SwiftUI
import AVKit

@main
struct FilmNight: App {
    var body: some Scene {
        WindowGroup {
            if let catalog = Catalog.bundled {
                Library(catalog:catalog).preferredColorScheme(.dark)
            } else {
                Text("Catalog missing. Rebuild the Apple TV target.")
            }
        }
    }
}

struct Playback: Identifiable {
    let url: URL
    let id = UUID()
}
struct Cinema: View {
    @Environment(\.dismiss) private var dismiss
    @State private var advanced = false
    @State private var player: AVPlayer
    init(_ url: URL) {
        let item = AVPlayerItem(url:url)
        if !url.isFileURL { item.preferredForwardBufferDuration = 300 }
        let player = AVPlayer(playerItem:item)
        player.automaticallyWaitsToMinimizeStalling = true
        _player = State(initialValue:player)
    }
    var body: some View {
        VideoPlayer(player:player).ignoresSafeArea()
            .overlay(alignment:.topLeading) {
                if ProcessInfo.processInfo.arguments.contains("-verifyPlayback") {
                    Text(advanced ? "Playback advanced" : "Opening clip")
                        .accessibilityIdentifier(advanced ? "clip.advanced" : "clip.opening")
                        .padding(24)
                        .task {
                            while !Task.isCancelled {
                                if player.currentTime().seconds > 1 {
                                    advanced = true
                                    return
                                }
                                try? await Task.sleep(for:.milliseconds(200))
                            }
                        }
                }
            }
            .onExitCommand { dismiss() }
            .onAppear { player.play() }.onDisappear { player.pause() }
    }
}
struct Poster: View {
    let item: Title
    var body: some View {
        ZStack {
            Color(white:0.14)
            Text(item.title).multilineTextAlignment(.center).padding(18)
            if item.art.hasPrefix("art/"), let image=UIImage(contentsOfFile:Catalog.resource(item.art).path) {
                Image(uiImage:image).resizable().scaledToFill()
            } else if item.art.hasPrefix("https://") {
                AsyncImage(url:URL(string:item.art)) { phase in
                    if let image=phase.image { image.resizable().scaledToFill() }
                }
            }
        }
        .aspectRatio(2/3,contentMode:.fit).clipShape(RoundedRectangle(cornerRadius:14))
    }
}
struct Strip: View {
    let name:String
    let items:[Title]
    var body: some View {
        if !items.isEmpty {
            VStack(alignment:.leading,spacing:15) {
                Text(name).font(.headline)
                ScrollView(.horizontal) {
                    LazyHStack(spacing:34) {
                        ForEach(items) { item in
                            NavigationLink(value:item) {
                                VStack(alignment:.leading,spacing:10) {
                                    Poster(item:item).frame(width:235,height:352)
                                    Text(item.title).lineLimit(1).font(.caption)
                                    Text(item.year).foregroundStyle(.secondary).font(.caption2)
                                }.frame(width:235,alignment:.leading)
                            }.buttonStyle(.card)
                        }
                    }.padding(.vertical,24)
                }.scrollClipDisabled()
            }
        }
    }
}

struct ActorDirectory: View {
    let catalog: Catalog
    @State private var query = ""
    var body: some View {
        let term = query.trimmingCharacters(in:.whitespacesAndNewlines)
        let results = catalog.actors.filter { person in
            term.isEmpty || ([person.name] + person.aliases).contains { $0.localizedStandardContains(term) }
        }
        ScrollView {
            VStack(alignment:.leading,spacing:30) {
                Text("Actors").font(.title.bold())
                TextField("Search actors",text:$query)
                if results.isEmpty { Text("No matches. Try a surname.") }
                LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:30),count:6),spacing:36) {
                    ForEach(results) { person in
                        NavigationLink(value:person) {
                            VStack(alignment:.leading,spacing:8) {
                                AsyncImage(url:URL(string:"https://image.tmdb.org/t/p/w342/" + person.photo)) { phase in
                                    if let image = phase.image { image.resizable().scaledToFill() }
                                    else { Color(white:0.15) }
                                }.frame(width:235,height:285).clipped()
                                Text(person.name).font(.caption).lineLimit(1).minimumScaleFactor(0.7)
                                Text(person.known).font(.caption2).foregroundStyle(.secondary).lineLimit(1)
                            }.frame(width:235,alignment:.leading)
                        }.buttonStyle(.card)
                    }
                }
            }.padding(52)
        }
        .navigationDestination(for:ActorProfile.self) { person in
            Strip(name:person.name,items:catalog.titles(person.ids)).padding(52)
        }
    }
}

struct Library: View {
    let catalog: Catalog
    @FocusState private var testFocused:Bool
    @State private var query=""
    @State private var playback:Playback?
    @AppStorage("savedIDs") private var saved=""
    var body: some View {
        NavigationStack {
            ScrollView {
                LazyVStack(alignment:.leading,spacing:35) {
                    HStack {
                        Text("FILM NIGHT").font(.title.bold()).foregroundStyle(Color.red)
                        Spacer()
                        NavigationLink("Actors") { ActorDirectory(catalog:catalog) }
                        Button("Test player") { playback=Playback(url:Catalog.resource("test.mp4")) }.focused($testFocused)
                        Button("Clear session") { Site.shared.forget() }
                    }
                    TextField("Search movies and series", text:$query)
                    if query.isEmpty {
                        Strip(name:"My List on this Apple TV",items:catalog.titles(saved.components(separatedBy:",")))
                        ForEach(catalog.rows) { row in
                            Strip(name:row.name,items:catalog.titles(row.ids))
                        }
                        ForEach(catalog.families) { row in
                            Strip(name:row.name,items:catalog.titles(row.ids))
                        }
                    } else {
                        let found = catalog.matching(query)
                        if found.isEmpty { Text("No match in the bundled catalog.") }
                        Strip(name:"Search results",items:found)
                    }
                }.padding(52)
            }
            .navigationDestination(for:Title.self) { item in Detail(item:item,catalog:catalog) }
            .fullScreenCover(item:$playback, onDismiss:{testFocused=true}) { Cinema($0.url) }
        }
    }
}
struct Detail: View {
    let item:Title
    let catalog:Catalog
    @AppStorage("savedIDs") private var saved=""
    @State private var streams:[Stream]=[]
    @State private var playback:Playback?
    @State private var busy=false
    @State private var login=false
    @State private var username=""
    @State private var password=""
    @State private var message=""
    @State private var task:Task<Void,Never>?
    private var ids:[String] { saved.split(separator:",").map(String.init) }
    private func start(_ stream:Stream?=nil) {
        if busy { return }
        busy=true
        message=""
        task=Task { @MainActor in
            defer { busy=false; password="" }
            do {
                if login {
                    try await Site.shared.login(username,password)
                    login=false
                }
                let results:[Stream]
                if let stream { results=[stream] }
                else { results=try await Site.shared.choices(item) }
                try Task.checkCancellation()
                if item.kind == "series" && stream == nil { streams=results;return }
                let url=try await Site.shared.media(results[0])
                try Task.checkCancellation()
                playback=Playback(url:url)
            } catch SiteFailure.login {
                login=true
                message="Sign in to lisa.andrei-tarkovsky.net. The session lasts until you clear it or quit."
            } catch {
                if !Task.isCancelled { message="No supported stream available. Check access and try another title." }
            }
        }
    }
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:44) {
                HStack(spacing:75) {
                    Poster(item:item).frame(width:360,height:540)
                    VStack(alignment:.leading,spacing:24) {
                        Text(item.title).font(.title.bold())
                        Text(item.label).foregroundStyle(.secondary)
                        Text(item.overview).lineLimit(4)
                        if !message.isEmpty { Text(message).font(.caption) }
                        if login {
                            TextField("Email or username",text:$username)
                            SecureField("Password",text:$password)
                        }
                        HStack(spacing:42) {
                            Button(login ? "Sign in" : (item.kind == "film" ? "Play" : "Episodes")) { start() }
                                .disabled(busy)
                            Button(ids.contains(item.id) ? "Remove from My List" : "+ My List") {
                                saved=(ids.contains(item.id) ? ids.filter { $0 != item.id } : ids+[item.id]).joined(separator:",")
                            }
                            if busy { ProgressView() }
                        }
                    }
                }
                ForEach(Array(Set(streams.map(\.season))).sorted(),id:\.self) { season in
                    Text(season == 0 ? "Episodes" : "Season \(season)").font(.headline)
                    ForEach(streams.filter { $0.season == season }) { stream in
                        Button(stream.episode == 0 ? "Stream \(stream.id)" : "Episode \(stream.episode)   \(stream.cut)") { start(stream) }
                    }
                }
                if let family=catalog.families.first(where:{$0.ids.contains(item.id)}) {
                    Strip(name:family.name,items:catalog.titles(family.ids.filter{$0 != item.id}))
                }
            }.padding(60)
        }
        .onDisappear { task?.cancel();password="" }
        .fullScreenCover(item:$playback) { Cinema($0.url) }
    }
}
