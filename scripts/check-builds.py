#!/usr/bin/env python3
"""Verify the reviewed core and selected adapter in builds that already exist."""
import argparse
import json
from pathlib import Path
import zipfile

from tv import samsung_source

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT/'dist'
targets = json.loads((ROOT/'platforms/targets.json').read_text())
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('targets', choices=list(targets), nargs='+')
args = parser.parse_args()


def compare(target, spec, read):
    wanted = {'core.js': ROOT/'app/core.js'}
    if spec['builder'] != 'xcode':
        for name in ('platform.js', 'catalog.js', 'launch.js', 'options.js', 'playback.js', 'watching.js', 'viewers.js',
                     'feeds.js', 'stars.js', 'actors.js', 'franchises.js', 'collection-index.js', 'collections.js', 'series.js', 'sync.js', 'artwork.js', 'discovery.js', 'search-index.js', 'screens.js', 'qr.js', 'together.js', 'screen.css'):
            wanted[name] = samsung_source(name) if spec['builder'] == 'tizen' else ROOT/'app'/name
        wanted['adapter.js'] = ROOT/spec['adapter']
        if spec['builder'] != 'tizen' and f'data-platform="{target}"' not in read('index.html').decode():
            raise SystemExit(f'{target} launch page has the wrong target')
    for name, source in wanted.items():
        if read(name) != source.read_bytes():
            raise SystemExit(f'Rebuild {target}. {name} differs from {source.relative_to(ROOT)}')


for target in args.targets:
    spec = targets[target]
    builder = spec['builder']
    folder = DIST/target
    if builder in ('xcode','ipk'):
        # The LG CLI inspects the IPK separately during packaging.
        directory = folder/('FilmNight.app/apple-res' if builder == 'xcode' else 'app')
        compare(target,spec,lambda f: (directory/f).read_bytes())
        print('Checked', target, 'staged files' if builder == 'ipk' else 'bundle')
    else:
        if builder == 'tizen':
            archive = DIST/'FilmNight.wgt'
        else:
            archive, = folder.glob('*.apk' if builder == 'apk' else '*.zip')
        prefix = 'assets/' if builder == 'apk' else ''
        with zipfile.ZipFile(archive) as z:
            compare(target,spec,lambda f: z.read(prefix+f))
        print('Checked', target, 'package')
