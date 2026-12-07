# Proposal

## Why

The chase camera toggled by `]` feels static compared to the chase camera of the racing game Ignition. It eases the position per frame with integer rounding, loses the mechos heading while controls are locked, ignores terrain altitude, and overwrites the native camera shake.

## What Changes

- Replace the camera model in `app/src/addons/classic-racing-camera.ts` with the Ignition model. Keep the `]` toggle and the addon id.
- Attach the focus rigidly to the mechos. Only the camera heading lags (time constant 0.21 s).
- Offset the focus ahead of the mechos along the camera heading, not the mechos heading. Reason: the mechos then stays at its screen point and its body rotates on screen during a turn, as in Ignition.
- Add drift swing: the camera goes toward a top-down view centred on the mechos when the travel direction leaves the camera heading. Reason: Vangers has no road, so the travel direction replaces the Ignition road direction.
- Compensate terrain altitude so that it does not shift the mechos on screen. Follow altitude changes with a 0.68 s time constant.
- Smooth by elapsed wall-clock time, not per frame. Clamp one step to 100 ms.
- Add `unitZ`, `unitTurn`, `shakeX`, `shakeY`, `turnKick` to the `camera` quant in `src/units/mechos.cpp`. Reason: the native `viewX - unitX` mixes shake with the native position spring, so the addon needs the shake step and the turn impulse as separate values.
- Add `stepX`, `stepY`, `xsize`, `ysize` and `use3d` to the `camera` quant. Reason: only the game knows the map height for a wrap-aware mechos move, and the addon needs the map window size to convert the zoom to map units and to place the mechos at a fixed part of the screen height. The `\` key switches 3D in a running game, so the addon takes the render mode from the payload and not from the settings.
- Draw a 3D model on the side of the map seam where the camera focus is. Reason: the map wraps and the 3D renderer does not, so a focus ahead of the mechos crosses the seam first and the mechos disappears.
- Limit `vrtMap::request` to the line buffer size around the focus. Reason: with the horizon in the frame the software projection asks for more map lines than the buffer holds.
- Take the mechos heading from `unitTurn`. Remove the `mechos_traction` listener from the addon.
- Keep the orbit camera model (`turnAngle`, `slopeAngle`, `viewX`, `viewY`, `z`). Reason: the Ignition pose has no roll, and a free camera pose breaks `calc_view_factors` and the object visibility test.
- Keep the chase camera available while 3D is off, and limit its tilt there to 30 degrees, the native camera limit. Reason: the 2D renderer draws screen rows above the horizon as mirrored terrain, and at 30 degrees the horizon stays outside a map window up to 1773 px high.
- Keep tunables on `window` for tuning in a running game.

## Capabilities

### New
- `chase-camera`: the behavior of the chase camera that follows the active mechos.

### Modified

None.

## Out of scope

- The horizon in the frame while 3D is on. At 48 degrees a map window higher than 922 px shows the horizon at the top edge.
- The Ignition start swoop, the wreck tilt, the camera nod from the mechos body angle, and the track slope term.
- Speed-dependent zoom or field of view. Ignition does not have them.
- The mobile "Camera zoom out" setting. The chase camera keeps its own distance, as it does today.
- The camera turn mode of the `traction` addon. The chase camera result already overrides it while the chase camera is on.
