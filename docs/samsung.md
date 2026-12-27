# Install or update on a Samsung TV

[Home](../README.md) · [Compatibility](compatibility.md) · [Troubleshooting](support.md)

The computer signs and transfers a widget. After launch the TV talks directly to the website. You only need the computer again for development, diagnostics or updates.

## 1. Prepare the computer

1. On a Mac, install the [Samsung TV SDK](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/installing-tv-sdk.html). In Package Manager include the TV extension, web development CLI, device tools and Samsung Certificate Extension. Use releases compatible with your computer and TV.
2. Install Python 3.9 or newer. The installer uses only the standard library. Node is optional for building and is used by the automated tests.
3. Clone the private repository with an authorized GitHub account. Run all commands from its root.

```sh
git clone https://github.com/mhndev/film-night.git
cd film-night
python3 --version
tizen version
sdb version
```

If either executable is missing, set the SDK location for this shell. Replace the first path if necessary. The script recognizes the original Mac installation below and can also use tools on PATH.

```sh
export TIZEN_STUDIO="$HOME/Library/Developer/SamsungTV/tizen-studio"
export PATH="$TIZEN_STUDIO/tools:$TIZEN_STUDIO/tools/ide/bin:$PATH"
```

## 2. Identify both network addresses

Connect the TV and computer to the same trusted local network. On macOS, use **System Settings → Network → active connection → Details → TCP/IP**. On the TV, open **Settings → All Settings → Connection → Network → Network Status → IP Settings**. Menu names vary by firmware.

| Address | Where to enter it |
| --- | --- |
| Computer's local IPv4 | The TV's **Host PC IP** field. Enter the four groups separately. |
| TV's local IPv4 | Device Manager and the installer's `--tv` argument. |

Neither field uses a public internet address. Check the addresses again after a router or Wi-Fi change. Guest networks with client isolation can block the connection.

## 3. Enable Developer Mode

On the reference QN90F open **Home → Apps → App Settings**. With the app list visible, enter **12345**. Use the on-screen number pad if your remote lacks number keys. Choose **On**, enter the computer address, press **OK** and restart the TV as prompted. Reopen Apps to verify the change. See [Samsung's TV device instructions](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/tv-device.html) for other layouts.

Use Tizen Studio Device Manager to add the TV IP and port `26101`, then connect. Alternatively run these commands in the same terminal. Replace the example address with the TV's actual address.

```sh
TV_IP='192.168.1.50'
sdb connect "$TV_IP:26101"
sdb devices
sdb -s "$TV_IP:26101" capability
```

Look for a row in state `device`. Copy the device name in the third column exactly. Check `platform_version` in the capability output. Only use a TV you recognize.

## 4. Set up signing

Open **Certificate Manager → + → Samsung → TV**. Create a profile named `FilmNightTV` or choose your own profile name. Sign in to Samsung when prompted.

- **New installation** — Create an author certificate. Save its password in a password manager and keep an encrypted backup of the certificate outside Git.
- **Updating the existing TV** — Use the original author certificate. On another computer import it instead of creating a replacement. Preserve the package ID `FNight9q2A` and application ID `FNight9q2A.FilmNight`.
- **Distributor certificate** — Include the connected TV's DUID. Add each additional test device to the distributor certificate before signing for it. Keep certificate files and identifiers private.

Check `tizen security-profiles list` locally. See [Samsung's certificate guide](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/creating-certificates.html). A website login, Samsung developer sign-in and GitHub account each serve a separate purpose.

## 5. Build and install

Use the model name reported by `sdb devices`. The example is the reference TV. Keep the variable from step 3 in the same terminal.

```sh
MODEL='GQ85QN90FATXZG'
python3 scripts/tv.py check --tv "$TV_IP" --model "$MODEL"
python3 scripts/tv.py build --profile FilmNightTV
python3 scripts/tv.py install --tv "$TV_IP" --model "$MODEL" --profile FilmNightTV
```

**Check** verifies the exact device and performs no install. **Build** creates `dist/FilmNight.wgt` without contacting the TV. **Install** includes a fresh build, so the separate build step is optional. It checks the device again, requests installation permission, installs the signed widget and launches Film Night. Finish watching before updating since this can restart the app.

The helper stages only the required runtime files and verifies their bytes and the presence of both signature files. The TV validates the signatures. A signed widget may contain identifying certificate information. Keep it local.

## 6. Verify and maintain

1. Confirm Film Night opens, Back reaches Home and the remote can focus each button.
2. Select the blue face in the top bar and **Test player**. The 30-second local clip is silent by design.
3. Play an authorized online title, sign in if prompted and check audio. Test a 10-second skip, a hold and Resume.
4. Let the Mac sleep and start a different title. The app should still work.

To update, run `git pull --ff-only`, check the version in `app/config.xml`, then repeat step 5 using the same author. Avoid uninstalling to fix a signing error. Removing the app can erase login, progress, preferences and caches. If a rollback is needed, rebuild the last working source with an incremented widget version and the same author. Verify compatibility with saved data first.
