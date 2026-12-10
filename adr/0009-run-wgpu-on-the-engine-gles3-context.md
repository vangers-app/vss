# ADR-0009: Run wgpu on the GLES3 context of the engine

- Status: accepted
- Date: 2026-12-09

## Context

The `vange-rs` renderer uses wgpu. The engine composites the 2D frame over the 3D frame in one GL framebuffer (ADR-0007), so both renderers must draw into the same context.

A WebGPU surface cannot share a frame with the GLES compositor of the engine, and not each target host supports WebGPU.

## Decision

The FFI builds a wgpu-hal GLES adapter from the GL loader function of the engine (`Adapter::new_external`) and wraps the default framebuffer as the color target and the depth target. wgpu creates no surface and no swapchain, and the project does not use WebGPU.

## Consequences

- The only graphics requirement on a host is WebGL2.
- The renderer is limited to WebGL2 features: the device limits are `downlevel_webgl2_defaults()`, with no compute shaders and no storage buffers.
- The 3D terrain uses the `RayTraced` mode (`vange-rs/res/ffi/render-compat.ron`). The modes `Scattered` and `RayVoxelTraced` are not available.
- The link pins WebGL 2 and needs `-sFULL_ES3=1` and `-sGL_ENABLE_GET_PROC_ADDRESS=1` (`src/CMakeLists.txt:219-221,234`).
- A window resize must call `rv_resize`, which creates the framebuffer views again.
- The two renderers share the GL state, so each can change state that the other uses (ADR-0007).
- The FFI declares the color target as `Rgba8Unorm`, because the WebGL default framebuffer is never sRGB and the surface path is not in use (commit `c4ef2eb` in `vange-rs`).
- Emscripten does not have three EGL entry points that wgpu-hal references. `EmscriptenRustCompat.cpp` supplies stubs for them.
- The project carries one wgpu-hal fix for the default framebuffer in the `wgpu/` submodule (commit `18d1f7e47`). The fix passes `BACK` instead of `COLOR_ATTACHMENT0` for the default framebuffer. OpenGL ES 3.0.6 §4.2.1, which WebGL 2 follows for `drawBuffers`, permits only `BACK` or `NONE` as the draw buffer of the default framebuffer.
