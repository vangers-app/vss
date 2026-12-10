# ADR Review Manifest

## ADR Review Completed

- Date: 2026-12-09
- Reviewer: Claude Fable 5.2 (OpenCode agent)
- Change: record-existing-architecture-decisions

## In-Force ADR Context Reviewed

- None: no existing repository-level ADRs were present.

## Repository-Level ADRs Created

- adr/0001-build-the-game-only-for-wasm32-emscripten.md - the game builds only for `wasm32-unknown-emscripten`, the host is not fixed
- adr/0002-host-the-wasm-game-in-one-web-frontend.md - one web frontend runs the wasm game, Tauri is the host for the native platforms
- adr/0003-link-one-single-threaded-wasm-module.md - one single-threaded wasm module with Asyncify, the engine keeps the main loop
- adr/0004-use-the-host-js-engine-as-the-script-runtime.md - the JS engine of the host runs the scripts, the link goes through quants
- adr/0005-feed-game-files-into-the-wasm-file-system-on-demand.md - game files go into MEMFS on demand
- adr/0006-limit-mods-to-addons-and-declarative-data.md - mods: built-in addons and declarative mods without code
- adr/0007-keep-the-software-2d-renderer.md - the software 2D renderer stays and is composited over the 3D frame
- adr/0008-reach-the-3d-renderer-through-a-flat-c-abi.md - the 3D renderer is reached through a flat, versioned C ABI
- adr/0009-run-wgpu-on-the-engine-gles3-context.md - wgpu runs on the GLES3 context of the engine, without WebGPU
- adr/0010-drive-both-renderers-from-one-engine-camera.md - one engine camera drives both renderers
- adr/0011-build-the-mobile-ui-as-an-overlay-over-the-engine.md - the mobile UI is a layer over the engine

## Notes

- All 11 records describe decisions made before this change. The change introduces no new decisions.
- The first version had 19 records. The revision rejected 8: they described a process, distribution, an implementation detail, a temporary state or a generalization without a source (`design.md`, D1).
- Each record was checked for compatibility with a run in a browser (`design.md`, D3).
- The mark `Inferred` was in two places of record 0009. The project author confirmed the motive to reject WebGPU, and a reference to OpenGL ES 3.0.6 §4.2.1 gives the reason for the wgpu-hal fix (task 1.1).
- The project author confirmed the set of 11 records (task 1.2).
- Record 0005 names the requirement "savegames survive a restart" and the fact that the code does not satisfy it. The storage for savegames is not selected, so no separate record exists (task 1.3).
- The records are in English, because an accepted record is immutable (`design.md`, D6).
