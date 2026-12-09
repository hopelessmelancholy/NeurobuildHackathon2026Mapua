# Pawmigo: desktop prototype (NeuroBuild 2026, Group 4)

A focus buddy for students with ADHD. You type the task, it becomes small levels, and a pet keeps you company in an always-on-top overlay while you work.

## Run it on Windows (no install)
1. Unzip `Pawmigo-win.zip`.
2. Open the folder and double-click **Pawmigo.exe**.
3. If Windows shows "Windows protected your PC", click **More info**, then **Run anyway**. The app is not code-signed yet.

## Run from source (any OS)
Needs Node.js 18 or newer.
```
npm install
npm start
```

## New in 0.5 (presentation build)
- **Stronger look-away alert:** at 3 s the overlay turns amber and the pet notices, with a soft note. At 7 s a coral-and-gold banner glows and pulses ("Hey! Eyes back on your mission?" plus your next mission), with a clear chime. The overlay and outside pet jump to the front, and the chime repeats once at 15 s. When you look back, the overlay turns green: "Welcome back!" Colors are warm amber and coral, never red.
- **Sound library:** every event has its own tune (begin, mission done, level up, final boss, check-in, app switch, look-away, alert, welcome back, stuck, tips, breaks, calm break, shop buy, equip). Four sound styles: Soft bells, Marimba, Retro game, Pillow (quietest).
- **Pet voice:** pets "talk" in a short babble when they speak (cat: high chirps; puppy: low barks). Questions go up at the end. Choose Pet talk, Short chirp or Off.
- **Calm background music** made by the app, repeating quietly: Lo-fi piano, Rain and pads, or Music box. Plays during focus (default), always, or off. It gets quieter while the pet talks or an alert plays.
- **Sound settings:** Settings → Sound has on/off switches, three volume sliders, style choices and test buttons. The music-note button on the overlay turns all sound on or off.
- **Demo mode:** "Watch the demo" on the welcome screen, or Demo controls → "Run demo mode". It runs a 12-step tour in about 80 seconds: plan, overlay, missions, look-away alert, YouTube nudge, Stuck tips, level clear, automatic break, movement break, summary and pet shop. A purple caption explains each step. Press "Stop demo" anytime; your settings come back afterwards.

## New in 0.4 (final build)
- **AI via DeepSeek on OpenCode Go** (default): Settings → AI planning → "OpenCode Go · DeepSeek", then paste your OpenCode Go API key. It uses `https://opencode.ai/zen/go/v1` with the model `deepseek-v4.1-flash` (set `AI_MODEL` to change it). OpenAI is still an option. OpenCode Go has no moderation endpoint, so safety comes from the built-in word screen, the planner's refusal rules and the second AI review.
- **ActivityWatch** (optional, Settings → Tracking): reads the free ActivityWatch app at `localhost:5600`. With its browser extension (aw-watcher-web) it sees which website tab is open, so tab switches inside the browser count too. It also adds away-from-keyboard detection.
- **Pet outside the overlay** (Settings → Look and feel): a bigger pet sits on the desktop (bottom right). You can drag it, and its speech bubble shows nudges with buttons. Click its name to open the missions.
- **Pet shop** (simulation): treats come from levels (+1) and finished sessions (+2). Buy outfits (party hat, bow, flower, glasses, scarf, crown) and overlay colors, or reserve a future pet. Demo controls include "+5 treats".
- **No emojis**: all symbols are drawn line icons.

## New in 0.3
- **No time limit** by default (timer counts up). 25, 45 or 60 minutes are optional.
- **Automatic breaks by age**: 6–9 = 10 min focus / 3 min break, 10–13 = 15/4, 14–17 = 20/5, 18+ = 25/5. They can be turned off in Settings.
- **Follow-the-star calibration**: the team repo's 5-point monitor-edge calibration, shown full screen when you press Begin (with Skip). Redo it from the main window.
- **Pet reacts when you look away**: it looks curious after 5 s, makes a soft "hm?" sound at 10 s, and says "There you are!" when you return. The gentle nudge comes at 20 s.
- **Stuck** shows real tips (a smaller first step plus 2 tips for the task type), with "Another tip".
- **Sound effects** for the pet talking, missions done, level clear, look-away, nudges, breaks and tips (mute in Settings).
- **Moving pet** (gentle bobbing plus little actions now and then). Choose "Still pet" in Settings if preferred.
- **Overlay**: drag its bottom-left corner to resize, and use A− / A+ for text size.
- **Fonts**: Lexend (default), Atkinson Hyperlegible, OpenDyslexic or System. Pet can read messages aloud.
- Bigger buttons and text for younger students.

## The flow
1. Age band, then optional tracking (app switch check, camera check-ins).
2. Choose your companion (orange tabby or spotted puppy) and name it.
3. **What are we finishing today?** Type the task, optionally paste notes, then pick time and energy and tap **Plan it**.
4. **Here's a plan**: a quest map of levels. Use **Edit**, **Regenerate**, or "Let your pet pick" a starting mission.
5. **Looks good · Start focus**: the main window minimizes and the **overlay** appears at the top right. It shows the pet, the timer, a progress bar and the current level's missions.
   - **Begin** starts the timer (+XP for starting).
   - Tick missions as you finish them, in any order.
   - **–** or **Ctrl+Shift+Space** shrinks the overlay to a small bar.
   - **Stuck** gives a smaller first step, **Take 5** starts a break, and **Pause** and **End** do what they say.
6. Nudges (gentle, at most one every 2 minutes, and each type can be turned off):
   - About 20 s on a "side quest" app (YouTube, TikTok, games…): "Back to it?" with **I'll close it** or **Still need it**.
   - Lots of app switching: offers a smaller step.
   - Camera (optional): looking away while not typing for 20 s, or no face for 45 s.
   - Restlessness (camera motion, or the backend's alt-tab and cursor fidgeting): offers a **1-minute movement break** or **slow breathing**.
   - A timed check-in every 10 minutes (adjustable), and optional eye, stretch, water and meal reminders.
7. **Summary**: time focused, missions done, nudges handled, a focus timeline, "What I noticed", and treats/XP.

**Demo controls** (bottom left of the main window during focus) trigger each nudge on demand for judges.

## Team repo integration (hopelessmelancholy/NeurobuildHackathon2026Mapua, branch ven-neuropet-prototype)
- `neuro/tracker.js` and `neuro/gazeModel.js` are copied from `neuropet/src/` (NeuroTracker, AttentionEngine). Only the import and model paths in `tracker.js` changed, so it runs offline. The model `models/face_landmarker.task` also comes from the repo.
- **Built-in camera engine** (default): runs the repo's MediaPipe tracker inside the overlay. No Python is needed. It uses a quick 3-second center calibration when you press Begin, and the repo's rule: "away" means off-screen AND not typing.
- **NeuroPet backend engine** (Settings → Camera and activity engine): connects to the repo's Python server at `ws://127.0.0.1:8000/ws`, which provides MobileOne-S0 gaze, RetinaFace restlessness and Windows active-app/alt-tab/idle tracking. Start it from the repo's `neuropet` folder:
  ```
  py -3.12 -m pip install -r backend/requirements.txt
  py -3.12 -m uvicorn backend.server:app --host 127.0.0.1 --port 8000
  ```
  When it is connected, its activity data replaces the app's own app monitor, and movement breaks send `start_break`/`stop_break` to verify movement.
- Without the backend, the app's own monitor (PowerShell, built into Windows) reads which app is in front.

## AI planning (opt-in)
Settings → AI planning. Choose OpenCode Go (DeepSeek) or OpenAI and paste that service's API key; it is stored encrypted by the operating system and never reaches the app pages. Plans pass an AI safety check (moderation), a rule check (2 to 5 levels, first step 5 minutes or less, fits the time) and a second AI review, and are regenerated once if needed. With AI off, a built-in planner makes the plan and nothing leaves the device.

## Privacy and safeguards (from the team's Rules and Safeguards doc)
- Camera: no video is recorded, stored or sent. It is an estimate only and fails soft to timer-only.
- Window titles are read only to classify the app in memory. Only app names such as "YouTube" are kept, in the session's notes.
- Everything stays on this device. **Settings → Your data** lets you view or delete it and set how long history is kept.
- No punishment: XP is never lost, breaks never cost progress, the pet never gets sick or sad, and missed days cost nothing.
- Under 18: camera and AI need a parent or guardian's OK (prototype placeholder).
- Crisis phrases show NCMH Crisis Hotline information (1553, 0917-899-8727; 911 for emergencies) instead of a plan.

## Known limits
- Windows-first. On macOS, the app check uses `osascript` and may ask for Accessibility permission. On Linux it needs `xdotool`.
- Not code-signed. Only .txt files are read for notes (paste text from PDFs).
- Camera calibration is center-only. The repo's 5-point edge calibration is not wired in yet.
