# Oceanborn development brief

Start by pulling main, reading docs/GAME_DESIGN.md, docs/ROADMAP.md and art/REQUESTS.md, then play the root demo in landscape. Preserve the playable baseline at every milestone. The four images under art/references are visual targets. Three are also runtime dependencies with hard-coded pixel coordinates in game.js. Keep their paths and dimensions intact.

First task: improve the sea battle before expanding the map. Separate simulation, rendering and pointer controls without changing timing. Implement directional broadsides with a visible firing arc and optional assisted targeting. Keep the current single-button auto-fire accessible. Add a training toggle for rain and a frame-time counter. Prevent enemy overlap with HUD and shore. Keep the camera stable during aiming. Use original painted pixel sprites for ships. Request missing art via art/REQUESTS.md with exact frame sizes and anchors.

Test two fingers steering and firing, cooldowns, switching apps, landscape rotation, win, loss and restart. Report actual device, browser and observed FPS. Target 60 FPS with a 30 FPS fallback. Avoid claiming iPhone performance from desktop tests. Keep the release static, free of secrets and playable without a backend. Ask Azlan before public deployment or paid services.
