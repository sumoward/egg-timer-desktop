# Setup and Build

Install Node.js 22+, stable Rust and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your platform. Linux builds require WebKitGTK 4.1 development files and the system tools in the [repository README](https://github.com/sumoward/egg-timer-desktop#build-from-source).

```sh
npm ci
npm test
npm run tauri -- dev
```

Build installers on their target OS: `npm run tauri -- build --bundles deb,appimage` on Linux or `npm run tauri -- build --bundles nsis` on Windows. For a universal macOS DMG, install both Rust targets (`aarch64-apple-darwin`, `x86_64-apple-darwin`) and build with `--target universal-apple-darwin --bundles dmg`. Bundles are under `src-tauri/target/`. CI uploads installers; `v*` tags publish them to GitHub Releases.
