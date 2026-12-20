# Testing

`npm test` runs the Node suite in `test/timer.test.js`: presets, deadlines, pause/resume, acknowledging or canceling, and the separately started bath. The [desktop workflow](https://github.com/sumoward/egg-timer-desktop/actions/workflows/desktop.yml) repeats these tests and builds the Linux, universal macOS and Windows bundles.

[PR #1](https://github.com/sumoward/egg-timer-desktop/pull/1) records a Linux release build and full six-minute UI run. Manual checks included counting down while minimized, one timer at a time, explicit bath start and cancellation without a later alarm. Windows and macOS were built in CI, not run by a tester. Real suspend/resume was not verified.
