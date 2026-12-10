# ADR-0001: Build the game only for wasm32-unknown-emscripten

- Status: accepted
- Date: 2026-12-09

## Context

The code base comes from KranX/Vangers, which builds natively for Linux, Windows and macOS. This project runs the game inside a web frontend (ADR-0002). A "host" is the program that runs this frontend: the Tauri WebView today, and a plain browser as a planned next step.

The build rule existed only as unwritten knowledge until commit `158f2d5` wrote it into `AGENTS.md` (`openspec/changes/archive/2026-11-02-rebase-vange-rs-upstream/proposal.md`).

The root `CMakeLists.txt` still contains native branches, and `tests/` builds only when the target is not Emscripten. These parts arrive with merges from upstream.

## Decision

The game and the `vange-rs` renderer build only for `wasm32-unknown-emscripten`. A native build is not supported and is not a valid check of a change. This record fixes the build target, not the host: each host that runs the web frontend runs the same wasm build.

## Consequences

- Platform-specific engine code sits behind `EMSCRIPTEN` or `__EMSCRIPTEN__`.
- Engine code must not depend on one host. The engine uses only Emscripten APIs and the quants of ADR-0004.
- A change is checked on the wasm build in a supported host. On the date of this record `AGENTS.md` names the Tauri app on desktop and on Android. A new host adds to this list and does not conflict with this record.
- Nobody maintains the native-only parts: the native CMake branches, the 12 CTest executables in `tests/`, and the Duktape script backend (ADR-0004).
- No automated test covers the wasm build. A host-side `cargo test` in `vange-rs` is a quick check only.
- A native dependency can enter the game only when it has a wasm build.
