# AI Lessons Learned — Egg, exactly — Desktop

## Compiling for macOS does not test its WebKit runtime

[Devin Review on PR #1](https://github.com/sumoward/egg-timer-desktop/pull/1) caught that the previous macOS minimum could run a WebKit without the JavaScript support the timer uses, including `Object.hasOwn`. The agent aligned the Tauri minimum and installation docs at macOS 12.3. The Linux, macOS and Windows installer checks passed, but a successful DMG build does not exercise JavaScript on the oldest supported macOS.

## A minimized window is not a suspended machine

The Linux UI run verified the elapsed-time countdown across minimization and a real six-minute cook. The native watcher and persisted deadline avoid depending on visual ticks, but neither a minimized window nor Node tests prove physical sleep behavior or native alert delivery on Windows/macOS. Those environments were not exercised end to end.
