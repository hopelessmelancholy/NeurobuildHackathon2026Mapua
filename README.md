# Pawmigo

<img src="docs/assets/pawmigo-logo.png" alt="Pawmigo logo" width="180">

Pawmigo is a student focus companion designed to help students go from planning a study session to finishing it. The planned Tauri desktop app combines AI-assisted task planning, timely distraction nudges, and a virtual pet that grows as students build study habits.

**Current demo:** the **Pawmigo v0.5.0 Electron desktop prototype** ([`pawmigo/`](pawmigo/) and Windows `Pawmigo.exe` on [GitHub Releases](https://github.com/hopelessmelancholy/NeurobuildHackathon2026Mapua/releases/tag/v0.5.0)), alongside the earlier [`neuropet/`](neuropet/) web UI and Python backend for native Windows tracking, plus a standalone Rust ActivityWatch smoke-test tool. The planned Tauri rewrite remains a future product goal.

## Made by NeuroBuild Group 4

- Nethanel Venedict C. Galicia
- Loragene Mallillin
- Charlene H. Balba
- Jom Lui Bautista Mendoza
- Jean Angelo G. Enriquez

Faculty lead: Nicholas Dale D. Talubo

## Product vision (planned)

- **Readability for neurodivergent students:** use Lexend typography in the planned desktop UI to support visual tracking and reduce reading load. These are design goals, not measured accessibility outcomes.
- **AI-powered task structuring:** students enter broad assignments, and a planned AI agent helps break them into prioritized subtasks with time estimates, reducing decision fatigue and the friction of getting started.
- **Dual-layer focus monitoring:** during timed study blocks, the planned app checks ActivityWatch active windows against a customizable blocklist of distracting sites and apps, with optional webcam gaze estimation to detect visual drift.
- **Real-time gaze intervention:** when a user opens a blocked site or appears to lose visual focus, the intended virtual pet appears near the estimated point of gaze to deliver an immediate, low-friction nudge back to work. Gaze location is approximate, not exact eye position.
- **Privacy-first local architecture:** Tauri with a Rust backend is the target for low system overhead. Gaze computations are intended to run locally, with no video recording, storage, or cloud transmission as design goals. These are goals for the planned product, not audited guarantees for the current prototype.
- **Gamified habit loop:** completing focus sessions is meant to advance the virtual pet and earn customization rewards, turning daily study sessions into a longer-term habit.

## Project layout

| Part | Location | Start here |
| --- | --- | --- |
| Pawmigo desktop prototype v0.5.0 (Electron app) | [`pawmigo/`](pawmigo/) | [Overview](PAWMIGO.md) · [Run from source](pawmigo/README.md) |
| Windows build (`Pawmigo.exe`, no install) | GitHub Releases (`v0.5.0`) | [Download `Pawmigo-win.zip`](https://github.com/hopelessmelancholy/NeurobuildHackathon2026Mapua/releases/tag/v0.5.0) |
| Pawmigo web UI, virtual pet, and browser gaze prototype | [`neuropet/src/`](neuropet/src/) | [Prototype setup](neuropet/README.md) |
| Python API and native Windows activity tracking | [`neuropet/backend/`](neuropet/backend/) | [Windows backend setup](neuropet/README.md#native-windows-quick-start-full-camera--active-app--alt-tab-tracking) |
| Standalone Rust ActivityWatch client and smoke-test CLI | [`src/`](src/) and [`tests/`](tests/) | [ActivityWatch setup](#windows-demo-activitywatch-setup) |
| Hackathon presentation | [`presentation.html`](presentation.html) | Open in a browser |

The prototype's Python backend handles native Windows activity tracking. It can also [display ActivityWatch's last recorded app and idle status](neuropet/README.md#optional-show-activitywatch-status-in-pawmigo) when enabled. The Rust client remains a separate smoke-test tool.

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
