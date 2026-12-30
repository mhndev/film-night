#!/usr/bin/env python3
"""Exercise the local Android TV or Fire OS APK on a dedicated Android TV emulator."""
import argparse
from pathlib import Path
import re
import subprocess
import time

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('target', choices=['android', 'fireos'])
    parser.add_argument('--serial', required=True, help='Dedicated emulator serial, such as emulator-5588')
    args = parser.parse_args()
    if not re.fullmatch('emulator-[0-9]+', args.serial):
        parser.error('Use a dedicated local TV emulator')
    app = 'io.github.mhndev.filmnight' + ('.fire' if args.target == 'fireos' else '')
    out = ROOT/'dist'/'checks'/args.target
    out.mkdir(parents=True, exist_ok=True)

    def adb(*commands, timeout=60):
        return subprocess.check_output(['adb', '-s', args.serial, *commands], timeout=timeout)

    def shell(*commands):
        return adb('shell', *commands).decode().strip()

    def focused():
        if not any(app+'/' in line and 'mCurrentFocus=' in line
                   for line in shell('dumpsys','window','windows').splitlines()):
            # Some OS versions omit the current focus in the windows subset.
            if not any(app+'/' in line and 'mCurrentFocus=' in line
                       for line in shell('dumpsys','window').splitlines()):
                raise SystemExit('Film Night lost focus. Stopping before the next key or capture.')

    def capture(name, keys=(), delay=2):
        if keys:
            focused()
            shell('input','keyevent',*map(str,keys))
        time.sleep(delay)
        focused()
        png = adb('exec-out','screencap','-p')
        if not png.startswith(b'\x89PNG'):
            raise SystemExit('No emulator capture')
        (out/(name+'.png')).write_bytes(png)
        print(name, flush=True)

    if shell('getprop','ro.kernel.qemu') != '1' or shell('getprop','sys.boot_completed') != '1':
        raise SystemExit('Wait for a booted emulator')
    if 'feature:android.hardware.type.television' not in shell('pm','list','features'):
        raise SystemExit('Use a TV system image, not just a widescreen profile')
    print('TV emulator API', shell('getprop','ro.build.version.sdk'), flush=True)
    package = ROOT/'dist'/args.target/('FilmNight-'+args.target+'-debug.apk')
    if b'Success' not in adb('install','-r',str(package),timeout=180):
        raise SystemExit('APK installation failed')
    intent = ['-a','android.intent.action.MAIN','-c','android.intent.category.LEANBACK_LAUNCHER']
    activity = shell('cmd','package','resolve-activity','--brief',*intent,'-p',app).splitlines()[-1]
    if not activity.startswith(app+'/'):
        raise SystemExit('No TV launcher activity')
    shell('am','force-stop',app)
    if 'Status: ok' not in shell('am','start','-W',*intent,'-n',activity):
        raise SystemExit('TV launcher failed')
    capture('home',delay=9)
    capture('details',[22,23])
    capture('back',[4])
    # Left opens the side menu on Home. Profile and settings is the last entry.
    capture('settings',[21,20,20,20,20,20,20,23,20,20,20,20,20])
    focused()
    shell('input','keyevent','23')
    time.sleep(6)
    capture('paused',[127])
    capture('returned',[4])
    print('Review the six frames in',out.relative_to(ROOT),'for focus, video time and Back behavior.')


if __name__ == '__main__':
    main()
