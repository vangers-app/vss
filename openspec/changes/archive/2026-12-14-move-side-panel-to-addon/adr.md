# ADR Review Manifest

## ADR Review Completed

- Date: 2026-12-14
- Reviewer: Claude Fable 5.2 (OpenCode agent)
- Change: move-side-panel-to-addon

## In-Force ADR Context Reviewed

- adr/0001-build-the-game-only-for-wasm32-emscripten.md - the change builds only for the wasm target
- adr/0002-host-the-wasm-game-in-one-web-frontend.md - the addon and the panel are part of the one web frontend
- adr/0003-link-one-single-threaded-wasm-module.md - no relation to the change
- adr/0004-use-the-host-js-engine-as-the-script-runtime.md - the two new quants and the remaining exported functions follow the contract of the record
- adr/0005-feed-game-files-into-the-wasm-file-system-on-demand.md - no relation to the change
- adr/0006-limit-mods-to-addons-and-declarative-data.md - the state of the panel moves into a built-in addon
- adr/0007-keep-the-software-2d-renderer.md - the 2D renderer still draws the three screens
- adr/0008-reach-the-3d-renderer-through-a-flat-c-abi.md - no relation to the change
- adr/0009-run-wgpu-on-the-engine-gles3-context.md - no relation to the change
- adr/0010-drive-both-renderers-from-one-engine-camera.md - no relation to the change
- adr/0011-build-the-mobile-ui-as-an-overlay-over-the-engine.md - the panel buttons still send synthetic keys, and the canvas still fills the viewport
- adr/0012-show-engine-text-in-an-html-panel-beside-the-2d-screen.md - the record that this change replaces

## Repository-Level ADRs Created

- adr/0013-give-the-side-panel-state-to-an-addon.md - a built-in addon owns the state of the side panel, the engine asks it through the quants `scaled_screen` and `question_menu`, the interface draws the state that the addon sends, and user actions reach the addon through an action queue of the `ui` object. Supersedes ADR-0012.

## Notes

- ADR-0013 repeats the decisions of ADR-0012 about the look and the content of the panels, because a superseded record is no longer in force.
- ADR-0004 names 19 quants. The count is now 21, and ADR-0013 records it.
