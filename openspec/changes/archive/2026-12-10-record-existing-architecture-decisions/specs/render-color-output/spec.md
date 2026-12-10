# Spec Delta

## REMOVED Requirements

### Requirement: Shading operates on the stored palette values
**Reason**: The requirement contradicts the code. The terrain shader calculates the lighting in linear space and encodes the result to sRGB when it writes to the Unorm target (`vange-rs/res/shader/terrain/locals.inc.wgsl`, function `encode_output`). Thus the scenario "Shadowed terrain" does not hold: a shadowed cell is not equal to 0.25 of the palette value. The requirement also describes the implementation, not the observable behavior.
**Migration**: The requirement "Palette colors reach the screen unchanged" and its scenarios "Flat lit terrain in both renderers" and "No global darkening" keep the observable behavior.
