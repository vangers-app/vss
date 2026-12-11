# ADR Review Manifest

## ADR Review Completed

- Date: 2026-12-11
- Reviewer: Claude Fable 5.2 (OpenCode agent)
- Change: add-escave-side-panel

## In-Force ADR Context Reviewed

- adr/0001-build-the-game-only-for-wasm32-emscripten.md - the change builds only for the wasm target
- adr/0002-host-the-wasm-game-in-one-web-frontend.md - the panel is part of the one web frontend
- adr/0003-link-one-single-threaded-wasm-module.md - no relation to the change
- adr/0004-use-the-host-js-engine-as-the-script-runtime.md - the new exported functions follow the contract of the record
- adr/0005-feed-game-files-into-the-wasm-file-system-on-demand.md - the reason why a script edit does not reach the users
- adr/0006-limit-mods-to-addons-and-declarative-data.md - no relation to the change
- adr/0007-keep-the-software-2d-renderer.md - the 2D renderer still draws the three screens
- adr/0008-reach-the-3d-renderer-through-a-flat-c-abi.md - no relation to the change
- adr/0009-run-wgpu-on-the-engine-gles3-context.md - no relation to the change
- adr/0010-drive-both-renderers-from-one-engine-camera.md - no relation to the change
- adr/0011-build-the-mobile-ui-as-an-overlay-over-the-engine.md - the panel is a new output of the overlay, and the canvas still fills the viewport

## Repository-Level ADRs Created

- adr/0012-show-engine-text-in-an-html-panel-beside-the-2d-screen.md - the mobile layer moves the 2D screen to a window edge and shows the engine text in an HTML panel that reads the engine state each frame

## Notes

- The record 0012 was written together with the code and before this change existed. This change adopts it as its `adr` artifact. The record was not accepted before, so its text changed until the code was final.
- The record extends ADR-0011 with a new output and supersedes no record.
