## MODIFIED Requirements

### Requirement: Direct touches in scaled renderer mode are translated to 2D screen coordinates
When the engine reports that scaled renderer mode is on (the 800x600 2D screen is drawn upscaled, centred in the window or moved to a window edge when the mobile UI asks for it, and the engine treats the frame for the frames and the mouse positions in 800x600 coordinates), the system SHALL translate a direct viewport touch from surface coordinates into 2D screen coordinates by the same rule by which the engine places the 2D screen in the window, including the move to a window edge. Coordinates computed from a frame SHALL be passed without this transform: the frame is cut from the rendered frame in the same space in which the engine reads the mouse. When the mode is off, direct touches SHALL be passed in surface coordinates. The mode flag SHALL come from the engine, not be computed in the UI.

#### Scenario: Direct tap on a main menu item
- **WHEN** scaled renderer mode is on, the surface is 1280x960, and the user touches the viewport point corresponding to surface point `(878, 533)`
- **THEN** the game receives the 2D screen coordinates `(549, 333)`, and the game cursor appears at the touch point

#### Scenario: Tap on the shop frame in scaled mode
- **WHEN** scaled renderer mode is on and the user touches the shop frame point corresponding to `(185, 305)` in frame space
- **THEN** the game receives the coordinates `(185, 305)` without additional scaling, and the game cursor in the frame image appears at the touch point

#### Scenario: Switching between the 2D menu and the 3D road
- **WHEN** the engine turns scaled renderer off when driving out onto the road
- **THEN** subsequent direct touches are passed in surface coordinates without the 2D screen transform

#### Scenario: Direct tap on a 2D screen moved to the left edge
- **WHEN** scaled renderer mode is on, the window is 1600x720, the 2D screen is moved to the left window edge and drawn 960x720, and the user touches the window point `(480, 360)`
- **THEN** the game receives the 2D screen coordinates `(400, 300)`

#### Scenario: Direct tap on a 2D screen moved to the right edge
- **WHEN** scaled renderer mode is on, the window is 1600x720, the 2D screen is moved to the right window edge and drawn 960x720, and the user touches the window point `(1120, 360)`
- **THEN** the game receives the 2D screen coordinates `(400, 300)`

#### Scenario: Direct tap after a window resize in the game
- **WHEN** the window was resized to 2000x1043 in the game, the 2D screen is moved to the left window edge and drawn 1250x937.5 with equal bands above and below it, and the user touches the centre of the drawn 2D screen
- **THEN** the game receives the 2D screen coordinates `(400, 300)`
