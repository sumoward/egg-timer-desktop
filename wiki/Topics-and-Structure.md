# Topics and Structure

`ui/timer.js` is the pure deadline-based state machine. `ui/app.js` restores and saves state in WebView localStorage, renders the countdown, and plays the bundled bell. `ui/index.html`, `ui/styles.css` and `ui/assets/` contain the interface, fonts, audio and license notices.

`src-tauri/src/main.rs` exposes `set_alarm` and runs a native alarm watcher independent of redraws. At the deadline it emits `alarm-due`, requests window attention and tries to send a system notification. The single-instance plugin reveals the existing window. `src-tauri/tauri.conf.json` configures the bundles and minimum macOS version.
