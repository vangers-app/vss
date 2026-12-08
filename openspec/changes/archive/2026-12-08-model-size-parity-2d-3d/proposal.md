# Proposal

## Why

A model has a different size on screen with 3D on and with 3D off. At one spot with the chase camera at a tilt of 30 degrees the mechos is 58 px wide with 3D off and 64 px wide with 3D on. With 3D off the game computes the sprite scale with its own formula. With 3D on the renderer applies a true perspective to a model scale that does not follow this formula.

## What Changes

- Set the 3D model scale in `Object::SyncExternalModel` to the sprite scale multiplied by the view depth of the model and divided by the focus (512). Reason: the perspective of the 3D renderer then gives the pixel size of the sprite.
- Compute this sprite scale for the plane at the model altitude, with the same limits as the sprite (`scale_real` at most 1, `scale` at most `scale_max`). Reason: the chase camera moves the focus and the zoom with the mechos altitude while 3D is on, so the stored `scale` is 5 to 20 percent low.
- Apply the scale to every model that the 3D renderer draws: the mechos of the player, other mechos, wheels, weapons and items. Reason: with 3D off one formula sizes all of them.
- Keep the physics size (`scale_real`) and the 3D terrain unchanged. `vange-rs` is not changed.

## Capabilities

### New
- `model-size-parity`: the size on screen of a model with 3D on relative to its size with 3D off.

## Out of scope

- The length of a model on screen. With 3D off every sprite is drawn from the view direction of the screen centre. With 3D on a model near the bottom edge is seen almost from above, so it is longer (83 px and 128 px at the measured spot). A scale cannot remove this difference.
- Parity while the two modes use different tilts. The chase camera limits the tilt to 30 degrees with 3D off and uses 48 degrees with 3D on.
- The sprite scale formula used with 3D off.
- The colour and the lighting of a model.
