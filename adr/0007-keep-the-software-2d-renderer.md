# ADR-0007: Keep the software 2D renderer and composite it over the 3D frame

- Status: accepted
- Date: 2026-12-09

## Context

The original renderer runs on the CPU and draws into 8-bit indexed surfaces with a palette. The `vange-rs` renderer draws the world in 3D on the GPU.

The 3D renderer is limited by the GPU: one frame takes about 100 ms on an integrated AMD GPU. The 2D renderer is the only way to play on a weak GPU (`openspec/changes/archive/2026-11-02-add-render-settings/proposal.md`).

## Decision

The software 2D renderer stays complete and is the default. The 3D renderer draws only the terrain and the model instances, directly into the default framebuffer. The engine owns the window, the GLES 3.0 context and the frame: it uploads the 2D frame as one texture and blends it over the 3D frame, with palette index 0 as the transparent color.

## Consequences

- The 2D frame always covers the 3D frame. No depth test exists between them.
- Each new visual needs a decision about its renderer. An object with a 3D instance must hide its sprite (`src/3d/optimize.cpp`).
- The software renderer draws the HUD, the menus, the escave screens, the text and the cursor.
- The `\` key changes the terrain path at run time (`src/road.cpp`), so both paths must work in one session.
- Game code calls the 3D renderer only through `AbstractVisualBackend` (`lib/renderer/src/renderer/visualbackend/`).
- The argument `-no3d` selects `DummyVisualBackend`, which returns zero handles. The engine selects the backend one time at the start, so a change needs a restart.
- The engine has no fallback when `rv_init` fails.
- Palette index 0 cannot be a visible color in a composited layer.
- The compositor must repair the GL state that wgpu leaves: the sampler on texture unit 0 and the vertex array object (`GLES3Compositor.cpp`, commit `57fbbdd`).
