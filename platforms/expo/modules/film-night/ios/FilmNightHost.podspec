Pod::Spec.new do |s|
  s.name           = 'FilmNightHost'
  s.version        = '1.0.0'
  s.summary        = 'Film Night pages with a private connection to the movie site'
  s.author         = 'Film Night'
  s.homepage       = 'https://github.com/mhndev/film-night'
  s.platforms      = { :ios => '16.4' }
  s.source         = { :git => '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files   = '*.swift'
  s.resources      = 'assets/site'
end
