// One APK for phones, tablets and Android TV. TVs need a launcher entry and a banner.
const {withAndroidManifest, withDangerousMod} = require('expo/config-plugins');
const fs = require('node:fs'), path = require('node:path');

module.exports = config => {
  config = withAndroidManifest(config, mod => {
    const manifest = mod.modResults.manifest, app = manifest.application[0];
    const features = (manifest['uses-feature'] ??= []);
    for (const name of ['android.software.leanback', 'android.hardware.touchscreen'])
      if (!features.some(f => f.$['android:name'] === name))
        features.push({$: {'android:name': name, 'android:required': 'false'}});
    app.$['android:banner'] = '@drawable/tv_banner';
    const main = app.activity.find(a => a.$['android:name'] === '.MainActivity');
    const launch = main['intent-filter'].find(f => f.category?.some(c => c.$['android:name'] === 'android.intent.category.LAUNCHER'));
    const tv = 'android.intent.category.LEANBACK_LAUNCHER';
    if (!launch.category.some(c => c.$['android:name'] === tv)) launch.category.push({$: {'android:name': tv}});
    return mod;
  });
  return withDangerousMod(config, ['android', mod => {
    const folder = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res/drawable-xhdpi');
    fs.mkdirSync(folder, {recursive: true});
    fs.copyFileSync(path.join(mod.modRequest.projectRoot, 'assets/tv-banner.png'), path.join(folder, 'tv_banner.png'));
    return mod;
  }]);
};
