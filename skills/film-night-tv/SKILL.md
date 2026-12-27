---
name: film-night-tv
description: Maintain the Film Night Samsung Tizen app, check the Mac-to-TV developer connection, troubleshoot an unreachable QN90F, or build, sign, install and verify a requested update. Use for Film Night development and deployment on the user's Samsung TV.
---

# Film Night TV

Work from a local checkout of `mhndev/film-night`. Look for `scripts/tv.py`, `app/config.xml` and `tests/` in the current repository or under `$HOME/Documents/Codex/*/*/outputs/FilmNight` on this Mac. Check the origin and `git status -sb`. Preserve existing changes. If multiple checkouts disagree, resolve the intended checkout before editing. A new computer can clone the public source but still needs a local signing profile for deployment. Historical `work/` experiments are obsolete.

## Change and test

- Read `docs/development.md` for the file map and `docs/design.md` for site, sign-in and local progress behavior. Keep the player on the TV, usable with the D-pad and Back while the Mac sleeps.
- Use Node 24 or later. Run `npm ci --ignore-scripts` when dependencies are absent or stale, then `npm test`. For visual changes preview only `app/` with `python3 -m http.server 8080 --bind 127.0.0.1 --directory app`. Check focus, Enter, arrows and Escape at 16:9. Stop the preview when done.
- For a release, align the versions in `app/config.xml`, `package.json` and `package-lock.json`. Update tests, remote guide and release notes as appropriate. Never add passwords, login responses, network addresses, certificates, session data or widgets to Git. Use the existing TV login vault and synthetic test fixtures. This repository is public. Review the full diff and screenshots for private data before publishing requested changes.

## Identify this TV

Run these checks on the Mac on the same local network. A remote agent needs access to that Mac or another authorized development machine on the LAN.

```sh
ipconfig getifaddr en0
dscacheutil -q host -a name Samsung.local
sdb devices
```

Use the Mac's active LAN interface if it differs from en0. The TV's **Host PC IP** is the Mac's LAN IPv4. The installation target is the **TV's own IPv4**. Confirm that address in Settings → All Settings → Connection → Network → Network Status → IP Settings when discovery is stale or ambiguous. Bonjour can return a cached address even when the TV is offline.

Set `TV_IP` to that verified TV address. The reference TV reports model `GQ85QN90FATXZG` over SDB. For a different TV follow `docs/samsung.md` and confirm its actual model and signing setup.

```sh
python3 scripts/tv.py check --tv "$TV_IP" --model GQ85QN90FATXZG
```

If unavailable, check the TV is awake on the same non-isolated network. On this TV open Apps → App Settings, enter 12345, verify Developer Mode and Host PC IP, then restart after any change. An incomplete ARP entry on the same subnet suggests checking connectivity and address first. Retry after a change. Stop on model mismatch or persistent failure and report the specific blocker. Avoid network sweeps and unattended installation loops.

## Package and deploy

For a build without installation run `python3 scripts/tv.py build --profile FilmNightTV`. The output is `dist/FilmNight.wgt`. The helper checks staged files and signature entries. Samsung tools on this Mac live under `$HOME/Library/Developer/SamsungTV/tizen-studio`. Preserve the existing author certificate, package ID and app ID. The distributor certificate must cover the selected device.

For an authorized TV update after tests and device verification, run from the project root. This command builds again, checks the model, installs in place and launches Film Night. It may interrupt playback.

```sh
python3 scripts/tv.py install --tv "$TV_IP" --model GQ85QN90FATXZG --profile FilmNightTV
```

Check the actual installer and launch results. When available, verify the running state with the Samsung application endpoint.

```sh
curl --noproxy '*' -fsS --max-time 4 "http://$TV_IP:8001/api/v2/applications/FNight9q2A.FilmNight" | python3 -c 'import json,sys; d=json.load(sys.stdin); print({k:d.get(k) for k in ("running","visible")})'
```

The optional status endpoint cannot prove the installed version or playback. Report build, install, launch and real remote testing separately. If an update fails, consult `docs/support.md`. Do not uninstall, reset the TV or replace signing credentials as an automatic recovery step. Uninstalling can erase the saved login and watch progress.
