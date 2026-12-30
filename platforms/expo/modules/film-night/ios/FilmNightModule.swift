import ExpoModulesCore

public class FilmNightModule: Module {
  public func definition() -> ModuleDefinition {
    Name("FilmNight")
    View(FilmNightView.self) {
      Events("onWatching")
      AsyncFunction("back") { (view: FilmNightView) in view.back() }
    }
  }
}
