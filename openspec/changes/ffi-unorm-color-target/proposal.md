# Proposal

## Why

The 3D renderer draws the map much darker than the 2D renderer with the same palette. The FFI (`vange-rs/lib/ffi/src/lib.rs`) declares the GL default framebuffer as `Rgba8UnormSrgb`, so the palette is sampled as sRGB (decoded to linear) and the shaders write linear values. The WebGL default framebuffer is never sRGB and the FFI does not go through the wgpu surface, so nothing encodes the output back. Linear values reach the screen as if they were sRGB, which darkens every pixel by roughly a 2.2 power.

## What Changes

- Declare the FFI color target as `Rgba8Unorm`. `Palette::format_for_target` then picks an `Rgba8Unorm` palette, so palette entries pass through unchanged and the shaders shade in gamma space, as the original 2D renderer does with its palette ramp.
- Lighting multipliers (`c_TerrainAmbient`, fog color, water color) now act in gamma space. Keep their values; tune them in a follow-up only when the shadows or water look wrong after the fix.
- With the gamma fixed, the unbaked terrain lighting (brightest gradient entry × diffuse) draws flat ground about twice as bright as the 2D renderer, which lands flat ground mid-gradient (measured 2D ~34 vs 3D ~70 in 8-bit gray on the same spot). Keep the unbaked model and halve its output with a constant `c_UnbakedExposure = 0.5` in `res/shader/terrain/color.inc.wgsl`, so flat ground matches 2D on average. Slopes and shadows still follow the unbaked model, not the 2D ramp.

## Capabilities

### New
- `render-color-output`: palette colors of the 3D renderer reach the screen unchanged, equal to the 2D renderer for the same palette entry.

## Out of scope

- The standalone `vange-rs` binaries and the `bin/web` target keep their sRGB swapchain and linear lighting. Only the FFI target changes.
- Shadow depth, fog and water color tuning.
