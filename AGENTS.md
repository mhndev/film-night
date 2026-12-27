# Film Night

For development, Samsung TV connection checks and authorized in-place updates, read [the Film Night TV skill](skills/film-night-tv/SKILL.md). The portable commands run from this repository's root. Keep device settings, account data, signed packages and certificates out of Git.

For other TVs, read [platform builds](docs/ports.md) and identify the installed OS first. Use `python3 scripts/build.py TARGET` for local builds. Use the Samsung workflow only for Samsung. Report the exact scope of testing, especially whether the physical TV played an online title. Never publish device builds or deploy a hosted app without authorization.

Keep platform-specific keys, host services and exit behavior in [adapters](docs/adapters.md). Run `npm test` and verify selected builds using `python3 scripts/check-builds.py TARGET`. Use a disposable emulator for the remote checks.
