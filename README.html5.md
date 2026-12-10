# Prerequisites
1. Check out this repository with submodules
2. The app needs the original game data. It uses the first source that exists:
   - the `data` folder in the app data directory, which the **Download game data** button fills (see "Game data" in `README.md`)
   - the `data` folder of a Steam install of Vangers


# Build for WebAssembly

```
mkdir emscripten
cd emscripten
emcmake cmake -GNinja -DCMAKE_BUILD_TYPE=MinSizeRel ..
ninja -j<n>
```

# Testing

```
cd app
yarn
yarn tauri dev
```

The Tauri app starts the Vite server on `localhost:1420` and opens the game in its WebView.

A plain browser on `localhost:1420` has no source of game data: outside Tauri the frontend gets no file list and the game starts without data.