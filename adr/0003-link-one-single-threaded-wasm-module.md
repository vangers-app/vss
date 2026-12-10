# ADR-0003: Link the game as one single-threaded wasm module with Asyncify

- Status: accepted
- Date: 2026-12-09

## Context

The engine is a synchronous C++ program. It owns the function `normal_loop()`, and it blocks on file reads and on timers. The main thread of a web page must not block.

Threads in wasm need `SharedArrayBuffer`, which needs COOP and COEP response headers (`openspec/changes/archive/2026-11-02-fix-web-audio-crackle/design.md`). Commit `3fe7e97` added the browser loop support.

## Decision

The game links as one wasm module that runs on the main thread of the page, without pthreads. The C++ engine keeps the game loop and all game logic, and the host schedules each iteration through `emscripten_set_main_loop`. A blocking wait in the engine yields to the host through `-sASYNCIFY=1`.

## Consequences

- The engine, the renderer and the audio mixer share one thread and one frame budget.
- The game stops when the host stops its animation frames.
- The module needs no cross-origin isolation headers. A plain web server can serve it, and so can the Tauri scheme.
- Each new blocking wait in C++ must yield through Asyncify, as `html::emSleep()` does (`lib/xtool/html5.cpp`).
- JavaScript must not call into the wasm module during an Asyncify unwind.
- Audio mixes on the main thread, so the audio period is 2048 frames (`openspec/specs/web-audio-output/spec.md`). The Emscripten AudioWorklet option needs pthreads and is not available.
- These link settings belong to this decision (`src/CMakeLists.txt:216-243`):
  - `-sMIN_WEBGL_VERSION=2`, `-sMAX_WEBGL_VERSION=2`, `-sFULL_ES3=1`
  - `-fwasm-exceptions`
  - `-sINITIAL_MEMORY=512MB`, `-sALLOW_MEMORY_GROWTH=1`
  - `-sEXPORT_ES6=1`, `-sINVOKE_RUN=0`
- The build does not use JSPI.
