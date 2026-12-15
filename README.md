# egg, exactly. — desktop

A little timer for a better breakfast. Part of Brian’s [egg timer collection](https://sumoward.github.io/egg-timer-site/), built with Tauri for Windows, macOS and Linux. No account or network needed to use the timer.

![Egg, exactly. running on Linux, ready to start a six-minute timer](docs/01-idle.png)

Linux screenshots: [Countdown](docs/02-running.png) · [Cooking alarm](docs/03-alarm.png) · [Ice bath](docs/04-ice-bath.png).

## Download and install

Get the installer for your system from [GitHub Releases](https://github.com/sumoward/egg-timer-desktop/releases/latest). To try a development build, sign into GitHub, open a successful [Desktop installers workflow run](https://github.com/sumoward/egg-timer-desktop/actions/workflows/desktop.yml), and download and extract the artifact for your system.

| System | Install and run |
| --- | --- |
| **Windows 10 or 11, x64** | Run the `-setup.exe` installer. Then open **Egg, exactly** from Start. This unsigned build may trigger SmartScreen. If you trust the download and your system permits it, choose **More info → Run anyway**. The installer uses Microsoft Edge WebView2 and can fetch it if it’s missing. |
| **macOS 12.3 or later, Apple silicon or Intel** | Open the universal `.dmg`, drag **Egg, exactly** into Applications, then open it there. The app is not notarized. If Gatekeeper blocks it and you trust the download, first attempt to open the app, then use **System Settings → Privacy & Security → Open Anyway** if macOS offers it. |
| **Linux, x64** | On Ubuntu/Debian, open your downloads folder in a terminal and run `sudo apt install "./YOUR-FILE.deb"` (substitute the downloaded filename). Then open **Egg, exactly** from the app menu. Or make the portable `.AppImage` executable with `chmod +x "./YOUR-FILE.AppImage"`, then double-click it or run it from the terminal. AppImage may require FUSE 2 support (for example `libfuse2` on Ubuntu 22.04 or `libfuse2t64` on 24.04). |

## Cook

Lower **large, fridge-cold eggs into already-boiling water** and start the timer when they go in. Keep a gentle boil. Choose **soft (6 min / 360 s)**, **medium (8 min / 480 s)** or **hard (11 min / 660 s)**. Size, altitude and preference can change your timing.

When time is up, the app tries to bring its window forward and send a system notification. The bell loops until you choose **Stop alarm**, and the alert stays in the app until then. Transfer the eggs to ice water, then choose **Start 2-min ice bath** when ready. The **120-second** bath does not start automatically. Only one timer can run at a time, and pausing it does not pause cooking.

The app saves an absolute deadline on this computer, so minimizing, sleeping, or reopening doesn’t add time. Keep the app open, the computer awake and the volume on for an on-time alarm. If the deadline passes while asleep or closed, you’ll see the missed alarm when the app resumes or reopens. System settings can suppress notifications or prevent apps from stealing focus; the in-app alert remains. If audio playback is blocked, choose **Enable alarm sound**. Manual system-clock changes affect the countdown.

## Build from source

Install Node.js 22+, stable Rust and the [Tauri platform prerequisites](https://v2.tauri.app/start/prerequisites/). On Ubuntu 22.04:

```sh
sudo apt update
sudo apt install libwebkit2gtk-4.1-dev build-essential libssl-dev libayatana-appindicator3-dev librsvg2-dev patchelf
```

```sh
npm ci
npm test
npm run tauri -- dev
```

For installers, build locally on the target OS:

```sh
# Linux
npm run tauri -- build --bundles deb,appimage
# macOS (universal)
rustup target add aarch64-apple-darwin x86_64-apple-darwin
npm run tauri -- build --target universal-apple-darwin --bundles dmg
# Windows
npm run tauri -- build --bundles nsis
```

Find the installers under `src-tauri/target/` in the corresponding `release/bundle/` folder. GitHub Actions builds each platform on pull requests and on the default branch; pushing a `v*` tag publishes those installers to Releases.

## Credits

The deadline timer, bell, app icon and cream, terracotta and yolk-gold design come from the [web app](https://github.com/sumoward/egg-timer-web) and [Chrome extension](https://github.com/sumoward/egg-timer-chrome). DM Sans and Libre Caslon Display are bundled with their licenses in `ui/assets/`. The app is [MIT licensed](LICENSE).

## Documentation

- [Wiki](https://github.com/sumoward/egg-timer-desktop/wiki) — project notes and AI lessons learned. In-repo seed pages are under [`wiki/`](wiki/Home.md) until published to the GitHub wiki.
- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- Licence: MIT — see [`LICENSE`](LICENSE).
