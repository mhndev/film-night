#!/usr/bin/env python3
"""Build a signed Film Night widget or update one explicitly selected Samsung TV."""
import argparse
import ipaddress
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / 'app'
WIDGET = ROOT / 'dist' / 'FilmNight.wgt'
FILES = ('config.xml index.html icon.png screen.css library.js hls.min.js '
         'HLS-LICENSE.txt mediabunny.min.js MEDIABUNNY-LICENSE.txt vault.js platform.js adapter.js core.js playback.js options.js catalog.js sync.js titles.js artwork.js series.js feeds.js people.js stars.js actors.js franchises.js collection-index.js collections.js discovery.js search-index.js viewers.js watching.js screens.js qr.js together.js launch.js test.mp4').split()


def tool(name):
    sdk = Path(os.environ.get('TIZEN_STUDIO', str(Path.home() / 'Library/Developer/SamsungTV/tizen-studio')))
    for folder in (sdk / 'tools', sdk / 'tools/ide/bin'):
        binary = folder / name
        if binary.is_file():
            return str(binary)
    found = shutil.which(name)
    if not found:
        sys.exit(f'Cannot find {name}. Set TIZEN_STUDIO to your SDK folder or adjust PATH.')
    return found


def run(cmd, *args, capture=False):
    return subprocess.run([tool(cmd), *map(str, args)], check=True, text=True,
                          stdout=subprocess.PIPE if capture else None).stdout


def check_tv(host, model):
    address = ipaddress.IPv4Address(host)
    if not any(address in ipaddress.ip_network(n) for n in ('10.0.0.0/8','172.16.0.0/12','192.168.0.0/16')):
        sys.exit('Use the private IPv4 address shown in the TV network settings.')
    serial = f'{address}:26101'
    def connected():
        for line in run('sdb', 'devices', capture=True).splitlines():
            parts = line.split()
            if len(parts) >= 3 and parts[:2] == [serial, 'device']:
                if parts[2] != model:
                    sys.exit(f'Expected {model}, found {parts[2]}. Check the TV before continuing.')
                return True
        return False
    if not connected():
        run('sdb', 'connect', serial)
    if not connected():
        sys.exit('TV unavailable. Check Developer Mode, the Host PC IP and the network.')
    print(f'Connected to {model}', flush=True)
    return serial


def samsung_source(name):
    # A private index may be used for a local TV, never for a hosted build.
    local = ROOT / 'search-index.local.js'
    if name == 'search-index.js' and local.is_file():
        return local
    return APP / name


def build(profile):
    WIDGET.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=WIDGET.parent) as temp:
        stage = Path(temp) / 'app'
        out = Path(temp) / 'package'
        (stage / 'art').mkdir(parents=True)
        out.mkdir()
        files = FILES + ['art/' + p.name for p in (APP / 'art').glob('*.webp')]
        for name in files:
            if samsung_source(name).is_symlink():
                sys.exit(f'Unexpected symlink in {name}')
            shutil.copyfile(samsung_source(name), stage / name)
        run('tizen', 'build-web', '--', stage)
        run('tizen', 'package', '-t', 'wgt', '-s', profile, '-o', out, '--', stage / '.buildResult')
        widgets = list(out.glob('*.wgt'))
        if len(widgets) != 1:
            sys.exit('Expected one signed widget. Check the Tizen CLI output.')
        with zipfile.ZipFile(widgets[0]) as package:
            if package.testzip() or not {'author-signature.xml','signature1.xml'} <= set(package.namelist()):
                sys.exit('Missing signature files or damaged package.')
            for name in files:
                if package.read(name) != samsung_source(name).read_bytes():
                    sys.exit(f'Package differs from source in {name}')
        widgets[0].replace(WIDGET)
    print(f'Built {WIDGET}', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['check','build','install'])
    parser.add_argument('--tv', help='TV LAN IPv4 address')
    parser.add_argument('--model', help='Exact device name in sdb devices')
    parser.add_argument('--profile', default='FilmNightTV', help='Samsung signing profile')
    args = parser.parse_args()
    if args.action != 'build':
        if not (args.tv and args.model):
            parser.error('check and install require --tv and --model')
        serial = check_tv(args.tv, args.model)
        if args.action == 'check':
            return
    build(args.profile)
    if args.action == 'install':
        # Recheck the device after signing. Never uninstall to recover an error.
        check_tv(args.tv, args.model)
        app_id = ET.parse(APP / 'config.xml').find('{http://tizen.org/ns/widgets}application').attrib['id']
        run('tizen', 'install-permit', '-s', serial)
        run('tizen', 'install', '-s', serial, '-n', WIDGET.name, '--', WIDGET.parent)
        run('tizen', 'run', '-s', serial, '-p', app_id)


if __name__ == '__main__':
    main()
