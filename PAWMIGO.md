# Pawmigo: desktop focus buddy (Group 4)

Pawmigo is a desktop app for students with ADHD, built for the NeuroBuild AI Challenge. It turns any study task into small levels and missions. While the student works, a pet stays on screen in a small overlay and checks in now and then. It never shames or punishes.

## What it does
- **Plans:** turns a task (and pasted notes) into levels of 2 to 4 short missions. It uses DeepSeek through OpenCode Go, with a built-in planner as backup. Every plan is double-checked.
- **Focus overlay:** a small always-on-top window with the timer, missions, a Stuck button with tips, breaks and the pet.
- **Gentle tracking (all optional):** app switching, ActivityWatch browser tabs, and camera look-away using this repo's NeuroTracker/AttentionEngine or the NeuroPet backend.
- **Look-away alert:** the pet notices at 3 seconds, then a colored alert and chime appear at 7 seconds.
- **Breaks matched to age**, movement and breathing breaks, and reminders for eyes, water and stretching.
- **Rewards:** XP for starting and for coming back, plus treats for a simulated pet shop (outfits and overlay colors).
- **Sound:** a distinct tune for each event, a voice for the pet, and calm background music, all adjustable in Settings.
- **Demo mode:** an 80-second guided tour of the features for presenting.

## Safeguards
Data stays on the computer, and every tracking feature is opt-in. Video is never recorded or sent. Users can view and delete their data. The wording is non-shaming and fits the user's age. Pawmigo is a support tool, not a diagnostic tool.

## Status
Prototype version 0.5.0, built with Electron. The source code is in [`pawmigo/`](pawmigo/) ([run from source](pawmigo/README.md)), and the standalone Windows build (`Pawmigo-win.zip`, containing `Pawmigo.exe`) is attached on the [v0.5.0 GitHub Release](https://github.com/hopelessmelancholy/NeurobuildHackathon2026Mapua/releases/tag/v0.5.0).
