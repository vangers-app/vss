# ADR-0010: Drive both renderers from one engine camera

- Status: accepted
- Date: 2026-12-09

## Context

Two renderers draw the same world (ADR-0007), and the player can change the terrain path with the `\` key at run time. The `vange-rs` renderer has its own camera code, which includes a chase camera.

The OpenSpec change `2026-12-07-ignition-chase-camera` examined a free camera position and kept the orbit model of the engine: a free position breaks `calc_view_factors` and the object visibility test (`proposal.md` of that change, commit `dc13b4a`).

## Decision

The engine camera state with its orbit model (`TurnAngle`, `SlopeAngle`, `ViewX`, `ViewY`, `ViewZ`, `focus`) is the only camera. The engine derives the 3D camera from this state in each frame (`src/road.cpp`). Camera behavior changes this state and does not touch the 3D renderer.

## Consequences

- The camera has no roll and no free position.
- Each camera feature must work in both render modes.
- The chase camera is a TypeScript addon that changes the engine camera state in the `camera` quant (ADR-0004). The quant payload field `use3d` gives the current mode.
- The camera code and the HUD code of `vange-rs` are not in use.
- A 3D value that depends on the camera comes from the 2D value. The 3D model scale comes from the sprite scale formula (`src/3d/3dobject.cpp`, commit `144b8c9`), so a change of the 2D formula must update that code.
- The map wraps and the 3D renderer does not, so the engine puts each model on the camera side of the map edge (`src/3d/3dobject.cpp`).
- The specifications `openspec/specs/chase-camera/spec.md` and `openspec/specs/model-size-parity/spec.md` give the limits.
