# 🚿 Shataf Tycoon 3D — شطافة

A 3D tycoon game in the browser: run a shataf (bidet sprayer) store, build factories, deliver orders, grow an empire. English and Arabic.

**Play:** https://enimri.github.io/shataf-tycoon/

Built with Three.js; no install or build step. To run locally, serve the folder (e.g. `python -m http.server`) and open `index.html`.

## Desktop build (Windows / Mac / Linux)

The `desktop/` folder wraps the game in Electron so it runs as a normal app (ready for Steam).

```
cd desktop
npm install
npm start        # play the desktop version
npm run dist     # build an installer into desktop/dist
```

`npm start` / `npm run dist` first copy the game into `desktop/game` and download a local copy of
three.js, so the desktop build works offline. F11 toggles fullscreen.
