# ADR-0002: Host the wasm game in one web frontend, with Tauri as the native host

- Status: accepted
- Date: 2026-12-09

## Context

The game must run on Linux, Windows, macOS, Android and iOS. A plain browser is a planned next host. The wasm build (ADR-0001) runs in each host that supports WebGL2.

Commit `db4324a` replaced the earlier `frontend/` directory with the Tauri project in `app/`. An earlier native Android client no longer exists (`openspec/changes/archive/2026-10-30-fix-mobile-tap-mapping/proposal.md`).

## Decision

One Preact and Vite frontend in `app/` loads `vangers.mjs` and `vangers.wasm` into a canvas and starts the engine. The frontend finds its host at run time through the flag `TAURI_BUILD` and must start in a host without Tauri APIs. The Tauri 2 shell is the host for the native platforms, and the same frontend and the same wasm binary run in each host.

## Consequences

- The host sets the feature floor: WebGL2.
- The frontend starts the engine. The link uses `-sINVOKE_RUN=0`, and `app/src/main.tsx` calls `Module.callMain(args)`.
- `app/src/compat.ts` contains the host calls. Each function there has a branch for a host without Tauri.
- Three other files import the Tauri API directly: `main.tsx`, `ui/data-not-found.tsx` and `addons/app-exit.ts`. New host-specific code belongs in `compat.ts`.
- On the date of this record a host without Tauri has no source of game data: `find_install` returns `null` and the download functions throw. A browser host must supply this source (ADR-0005).
- In the Tauri host:
  - A host capability is a Tauri command or the `vfile://` scheme (`app/src-tauri/src/lib.rs`).
  - The function `allowed_local_file` limits each file read to the game data directory and the mods directory.
  - The Rust crate `tauri` and the package `@tauri-apps/api` must stay on the same minor version (`openspec/changes/archive/2026-11-06-update-tauri-2-12/design.md`).
- The wasm build writes its outputs into `app/src` and `app/public`. Git ignores these files.
