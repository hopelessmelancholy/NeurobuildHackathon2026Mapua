# NeurobuildHackathon2026Mapua

## Project layout

| Part | Location | Start here |
| --- | --- | --- |
| NeuroPet web UI, virtual pet, and browser gaze tracking | [`neuropet/src/`](neuropet/src/) | [NeuroPet setup](neuropet/README.md) |
| NeuroPet Python API and native Windows activity tracking | [`neuropet/backend/`](neuropet/backend/) | [Windows backend setup](neuropet/README.md#native-windows-quick-start-full-camera--active-app--alt-tab-tracking) |
| Standalone Rust ActivityWatch client and smoke-test CLI | [`src/`](src/) and [`tests/`](tests/) | [ActivityWatch setup](#windows-demo-activitywatch-setup) |
| Hackathon presentation | [`presentation.html`](presentation.html) | Open in a browser |

NeuroPet’s Python backend handles native Windows activity tracking. It can also [display ActivityWatch’s last recorded app and idle status](neuropet/README.md#optional-show-activitywatch-status-in-neuropet) when enabled. The Rust client remains a separate smoke-test tool.

## Windows demo: ActivityWatch setup

1. On the demo PC, install [ActivityWatch v0.14.3 for Windows x64](https://github.com/ActivityWatch/activitywatch/releases/download/v0.14.3/activitywatch-v0.14.3-windows-x86_64-setup.exe).
2. Launch **ActivityWatch** from the Start menu and leave it running in the system tray.
3. Switch between two apps, then open the [ActivityWatch dashboard](http://127.0.0.1:5600/). Under **Raw Data**, check that `aw-watcher-window_…` has recent events and that `aw-watcher-afk_…` exists.

### Run the integration check

With ActivityWatch running, open PowerShell in this repository (requires Rust and Cargo) and run:

```powershell
cargo run --locked
```

Check that the output shows the latest recorded app and AFK status. Switch apps, let ActivityWatch record the change, and rerun. The command prints a single snapshot, not a live feed, and omits window titles. It reads `http://127.0.0.1:5600` without modifying ActivityWatch data, so run both on the same PC.

The Rust client is reusable by the future Tauri app. No desktop UI or blocking is included yet. Run `cargo test --locked` to check the client against a synthetic local server; ActivityWatch is not required for those tests.

Keep ActivityWatch installed separately. Do not commit its installer, databases, or real activity exports to GitHub. Window titles can contain private information; use synthetic data in demo fixtures.
