# Tasks

## 1. FFI color target

- [x] 1.1 The FFI declares the GL default framebuffer as a Unorm color target and the palette follows it, verified by the host-side `cargo test` of `vange-rs` (`format_tests`) and by "Palette colors reach the screen unchanged"
- [x] 1.2 The emscripten build (`ninja vangers`) links and the map draws in the Tauri desktop app without render errors, verified by "Flat lit terrain in both renderers"
- [x] 1.3 A screenshot of the same map position in 2D and 3D shows the same brightness of flat lit terrain, verified by "No global darkening"
- [x] 1.4 The unbaked terrain lighting is scaled by `c_UnbakedExposure` so the mean brightness of flat terrain in 3D is within 20% of 2D, verified by "Flat lit terrain in both renderers"

## 2. Follow-up check

- [x] 2.1 Shadows, fog and water looked at in 3D after the fix; a visibly wrong value is noted as a separate change, verified by "Shadowed terrain"

## 3. Upstream

- [x] 3.1 The fix is committed in the `vange-rs` submodule on a branch and a pull request is open against `kvark/vange-rs`, verified by the PR URL
- [x] 3.2 The submodule pointer in this repository points at the pushed fix commit, verified by `git submodule status`
