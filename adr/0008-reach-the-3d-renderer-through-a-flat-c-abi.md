# ADR-0008: Reach the 3D renderer through a flat, versioned C ABI

- Status: accepted
- Date: 2026-12-09

## Context

The 3D renderer is Rust code in the `vange-rs` submodule, which is the upstream project `kvark/vange-rs`. The engine is C++ code. Both must link into one wasm module (ADR-0003).

The binding comes from upstream pull request KranX/Vangers#517 (header comment of `vange-rs/lib/ffi/src/lib.rs`). Commit `e6268a0` enabled API version 3 in this project.

## Decision

The Rust crate `rusty-vangers` builds as a static library and exports `rv_*` functions that take an opaque context pointer, `repr(C)` structs by value and `u64` handles. CMake runs cargo and links the archive into the game. The C++ header `vange_rs.h` mirrors the Rust side by hand, and a version check at the start rejects a mismatch.

## Consequences

- `lib/renderer/src/renderer/visualbackend/rust/vange_rs.h` and `vange-rs/lib/ffi/src/lib.rs` form one ABI. A change of one needs the same change of the other and a new version value on both sides.
- The version names do not agree: the compile definition is `RV_API_3`, and the check requires the value 2 (`RustVisualBackend.cpp:31`).
- Rust reads engine memory directly. The Rust structs `Model`, `Polygon`, `Vertex` and `Normal` must match the C++ layout byte for byte.
- Rust keeps pointers to the engine `lineT` rows. The engine must call `rv_map_exit` before it frees them.
- Each `rv_*` call must come from the thread that owns the GL context. ADR-0003 gives one thread only.
- A Rust error stops the program: the profile sets `panic = "abort"`, and the FFI calls `unwrap` on its configuration files.
- The FFI reads its configuration from `res/ffi/*` in the wasm file system, which the build preloads from `vange-rs/res`.
- Each update of the submodule must check this ABI again.
- Data that only this project needs stays in this repository, not in the submodule. The render quality presets are in `app/src/render-presets.ts` for this reason (`openspec/changes/archive/2026-11-02-add-render-settings/design.md`).
