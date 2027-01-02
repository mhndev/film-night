package io.github.mhndev.filmnight

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class FilmNightModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("FilmNight")
    View(FilmNightView::class) {
      Events("onWatching")
      AsyncFunction("back") { view: FilmNightView -> view.press("key:'Escape',keyCode:27") }
      OnViewDestroys { view: FilmNightView -> view.close() }
    }
  }
}
