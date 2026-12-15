# PULSAR · Offline music visualizer

[Русский README](README.md) · [MIT](LICENSE)

PULSAR turns an MP3 playlist or live audio input into a full-screen visual show. The controls are in Russian. The app runs locally with Web Audio and WebGL 2. A Canvas 2D fallback animates a spectrum and particles over still images.

### Quick start

1. Download and extract the repository ZIP. Open **app/index.html** in a desktop browser. The single HTML file includes the fonts, sounds, textures and shaders.
2. Press **Space** to play the built-in track, or drop your own MP3 files into the window. Press **I** for a live input. Allow microphone access when prompted.
3. Press **P** to open a separate output window, move it onto the projector and press **F** in that window. The original window remains the controller.
4. Press **S** to check the renderer, frame rate and quality. Auto mode steps from 1080p to 900p and 720p under load. Run the section benchmark while playing music to check the target machine.

| Key | Action |
|---|---|
| Space, M | Play or pause the player, mute the player |
| I | Switch between the player and a microphone or line input |
| O, L | Add music, open the playlist |
| 1–8, Page Up or Page Down | Select a scene, change collections |
| Left or Right, A | Cycle scenes, toggle automatic switching |
| R, S | Adjust audio response, open settings |
| F, P, H | Full screen, projector window, hide controls |

All 40 scenes share the same 64-band spectrum and percussion envelopes. Drop **app/Remix.json** onto the controller to add eight variations. The interface accepts one local pack at a time. See [the scene guide](docs/SCENES.md) for the JSON schema and GLSL entry point.

The player pauses after a successful input connection. Switching back releases capture and resumes playback if the player was running. The app processes input locally without recording or monitoring the microphone through speakers. Check browser and system permissions if microphone access is unavailable.

### Development

The application is ready to use. Only developers rebuilding or testing the source need Python 3.9+ and Node.js 18+. From the repository root, run `python scripts/assemble.py` to build the standalone page and `python scripts/check.py` to verify it and run the test suite.

Created by mr. Pako and AI agents. Manrope is distributed under [SIL OFL 1.1](app/assets/OFL.txt).
