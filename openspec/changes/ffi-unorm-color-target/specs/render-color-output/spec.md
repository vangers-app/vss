# Spec Delta

## Purpose

Defines how the colors of the 3D renderer reach the screen so that a palette entry looks the same in 3D and in the classic 2D renderer.

## ADDED Requirements

### Requirement: Palette colors reach the screen unchanged
When the game runs in the web build (WebGL default framebuffer), the 3D renderer SHALL write palette colors to the screen without a transfer function: a fully lit, unshadowed surface that maps to palette entry N SHALL show the same RGB value as the 2D renderer shows for entry N.

#### Scenario: Flat lit terrain in both renderers
- **WHEN** the same map position is viewed on flat, unshadowed terrain in 2D and then in 3D with the same palette
- **THEN** the mean screen RGB of that terrain in 3D is within 20% of the 2D value and has the same hue (the 3D value is the brightest gradient entry scaled by the unbaked exposure, not the exact 2D ramp entry)

#### Scenario: No global darkening
- **WHEN** a palette entry with channel value 128 is drawn by the 3D renderer at full light
- **THEN** the screen shows a channel value near 128, not near 55 (the value a linear write of a decoded sRGB sample produces)

### Requirement: Shading operates on the stored palette values
The 3D renderer SHALL apply its lighting multipliers (ambient, shadow, diffuse, fog, water) directly to the stored palette values, with no sRGB decode before shading and no encode after it.

#### Scenario: Shadowed terrain
- **WHEN** a terrain cell is in full shadow and the ambient floor is 0.25
- **THEN** the screen RGB of that cell is 0.25 of the palette value of the cell, not the sRGB encoding of a linear 0.25
