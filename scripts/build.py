#!/usr/bin/env python3
"""Build a target locally. Never connect to a TV, publish files or upload credentials."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import zipfile

import tv

ROOT = tv.ROOT
DIST = ROOT / 'dist'
PORTS = ROOT / 'platforms'
VERSION = json.loads((ROOT / 'package.json').read_text())['version']
TARGETS = json.loads((PORTS/'targets.json').read_text())
if not all(t.isascii() and t.replace('-','').isalnum() for t in TARGETS):
    raise ValueError('Invalid target name')
APP_ID = 'io.github.mhndev.filmnight'


def run(*args, cwd=ROOT):
    print('+', *args, flush=True)
    subprocess.run(args, cwd=cwd, check=True)


def reset(folder):
    # Only replace generated target folders. Leave other builds and user files alone.
    if folder.parent != DIST or folder.name not in (*TARGETS,'android-res','apple-res') or folder.is_symlink():
        raise ValueError('Unsafe output directory')
    if folder.exists():
        shutil.rmtree(folder)
    folder.mkdir(parents=True)


def stage(target, folder):
    (folder/'art').mkdir(parents=True)
    for name in tv.FILES + ['art/'+p.name for p in tv.APP.glob('art/*.webp')]:
        if name == 'config.xml':
            continue
        if name == 'adapter.js':
            src = ROOT/TARGETS[target]['adapter']
            if src.suffix!='.js' or src.is_symlink() or not src.resolve().is_relative_to(PORTS):
                raise ValueError('Invalid adapter path')
            shutil.copyfile(src, folder/name)
            continue
        src = tv.APP/name
        if not src.is_file() or src.is_symlink() or src.resolve().parent not in (tv.APP,tv.APP/'art'):
            raise ValueError('Unexpected runtime file')
        shutil.copyfile(src, folder/name)
    index = folder/'index.html'
    text = index.read_text().replace('<html lang="en">',f'<html lang="en" data-platform="{target}">')
    if f'data-platform="{target}"' not in text:
        raise ValueError('Missing platform attribute')
    # Respect the display density reported by Android and 720p TV browsers.
    index.write_text(text.replace('width=1920,','width=device-width,'))


def shell(target, folder):
    """Pages for the Expo and Electron apps, with touch and mouse input added."""
    stage(target,folder)
    for name in ('touch.js','touch.css'):
        shutil.copyfile(PORTS/'universal'/name,folder/name)
    index = folder/'index.html'
    text = index.read_text()
    for before, after in [('initial-scale=1"','initial-scale=1,maximum-scale=1,viewport-fit=cover"'),
                          ('</head>','<link rel="stylesheet" href="touch.css"></head>'),
                          ('</body>','<script src="touch.js"></script></body>')]:
        if text.count(before)!=1:
            raise ValueError('Unexpected launch page')
        text = text.replace(before,after)
    index.write_text(text)
    return folder


def bundle(folder, path):
    with zipfile.ZipFile(path, 'w', compression=zipfile.ZIP_DEFLATED) as z:
        for f in sorted(folder.rglob('*')):
            if f.is_file():
                z.write(f,f.relative_to(folder))


def android(target, out):
    stage(target,out/'assets')
    res = DIST/'android-res'
    reset(res)
    (res/'drawable-nodpi').mkdir()
    shutil.copyfile(tv.APP/'icon.png',res/'drawable-nodpi/icon.png')
    flavor = TARGETS[target]['flavor']
    project = PORTS/'android'
    run(os.environ.get('GRADLE','gradle'), '--no-daemon','--max-workers=2',
        *(['--offline'] if os.environ.get('GRADLE_OFFLINE')=='1' else []),
        'assemble'+flavor.capitalize()+'Debug',cwd=project)
    apk, = (project/'build/outputs/apk'/flavor/'debug').glob('*.apk')
    with zipfile.ZipFile(apk) as z:
        if z.testzip() or z.read('assets/index.html')!=(out/'assets/index.html').read_bytes() or 'classes.dex' not in z.namelist():
            raise ValueError('APK packaging failed')
    return Path(shutil.copyfile(apk,out/('FilmNight-'+target+'-debug.apk')))


def webos(out):
    app = out/'app'
    stage('webos',app)
    info = json.loads((PORTS/'webos/appinfo.json').read_text())
    info.update(id=APP_ID,version=VERSION)
    (app/'appinfo.json').write_text(json.dumps(info,indent=2))
    service = out/(APP_ID+'.pages')
    service.mkdir()
    for name in ['package.json','package-lock.json','services.json','service.js','provider.js']:
        shutil.copyfile(PORTS/'webos/service'/name,service/name)
    run('npm','ci','--omit=dev','--ignore-scripts','--no-audit','--no-fund','--no-bin-links',cwd=service)
    run('ares-package',app,service,'-o',out)
    package, = out.glob('*.ipk')
    run('ares-package','-i',package)
    return package


def apple(out, sdk):
    resources = DIST/'apple-res'
    reset(resources)
    (resources/'art').mkdir()
    for src in [tv.APP/'test.mp4', *tv.APP.glob('art/*.webp')]:
        if src.is_symlink() or not src.is_file() or src.resolve().parent not in (tv.APP,tv.APP/'art'):
            raise ValueError('Unexpected media')
        shutil.copyfile(src,resources/src.relative_to(tv.APP))
    catalog = subprocess.check_output(['node',ROOT/'scripts/catalog.cjs'])
    (resources/'catalog.json').write_bytes(catalog)
    shutil.copyfile(tv.APP/'core.js',resources/'core.js')
    run('xcodebuild','-project',PORTS/'apple/FilmNight.xcodeproj','-target','FilmNight',
        '-sdk',sdk,'-configuration','Debug','-jobs','2','CODE_SIGNING_ALLOWED=NO',
        'MARKETING_VERSION='+VERSION,'SYMROOT='+str(out/'products'),'OBJROOT='+str(out/'intermediates'),
        'CONFIGURATION_BUILD_DIR='+str(out),'build')
    app = out/'FilmNight.app'
    if (app/'apple-res/catalog.json').read_bytes()!=catalog or not (app/'FilmNight').is_file():
        raise ValueError('Incomplete Apple TV bundle')
    return app


def build(target,profile):
    spec = TARGETS[target]
    builder = spec['builder']
    if builder=='tizen':
        tv.build(profile)
        return tv.WIDGET
    out = DIST/target
    reset(out)
    if builder=='apk':
        return android(target,out)
    if builder=='ipk':
        return webos(out)
    if builder=='hosted':
        stage(target,out/'site')
        path=out/('FilmNight-'+target+'.zip')
        bundle(out/'site',path)
        return path
    if builder=='shell':
        return shell(target,out/'site')
    if builder=='xcode':
        return apple(out,spec['sdk'])
    raise ValueError(target)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('targets',nargs='+',choices=TARGETS)
    parser.add_argument('--profile',default='FilmNightTV',help='Samsung signing profile')
    args=parser.parse_args()
    if DIST.is_symlink():
        parser.error('dist must be a local directory')
    failed=[]
    for target in dict.fromkeys(args.targets):
        try:
            path=build(target,args.profile)
            if not path.exists():
                raise ValueError('No build output')
            digest=hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else 'application bundle'
            print(f'BUILT {target} {VERSION}  {path.relative_to(ROOT)}  {digest}',flush=True)
        except (OSError,ValueError,subprocess.CalledProcessError,SystemExit) as exc:
            print(f'FAILED {target}: {exc}',flush=True)
            failed.append(target)
    if failed:
        raise SystemExit('Failed targets: '+', '.join(failed))


if __name__=='__main__':
    main()
