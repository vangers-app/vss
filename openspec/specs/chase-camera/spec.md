# chase-camera Specification

## Purpose

Defines how the chase camera follows the active mechos: when it is active, where it looks, and how it reacts to turns, drift, terrain altitude and shake.

## Requirements

### Requirement: Chase camera toggle
The chase camera SHALL be on at the first start of the game. The game SHALL save the state of the chase camera in `settings.toml` (`gameplay.camera_chase`) and SHALL restore it at the next start. Each press of the `]` key and each click on the fourth item of the Cameras menu SHALL switch the chase camera on or off, both while 3D is on and while 3D is off. A switch of 3D SHALL NOT change the state of the chase camera. While the chase camera is off, the game SHALL use the native camera without changes.

While the chase camera is on, the rotation, zoom and tilt items of the Cameras menu SHALL show the off state, and the game SHALL keep the saved values of these three options. When the chase camera goes off, the three items SHALL show the saved values again. While the chase camera is on, a click on one of these three items or a press of the F5, F6 or F7 key SHALL switch the chase camera off and SHALL NOT change the saved value of the option.

When the Cameras menu script of the game data already has an item with id 4, the game SHALL use that item as the chase camera item and SHALL NOT add its own item or change the positions of the items.

#### Scenario: Switch on
- **WHEN** the chase camera is off and the player presses `]`
- **THEN** the chase camera is on and the camera heading equals the mechos heading at once

#### Scenario: Switch off
- **WHEN** the chase camera is on and the player presses `]`
- **THEN** the native camera controls the view again

#### Scenario: Classic options return
- **WHEN** rotation is on, the chase camera is on, and the player clicks the fourth item of the Cameras menu
- **THEN** the chase camera is off and the rotation item shows the on state again

#### Scenario: Classic item switches the chase camera off
- **WHEN** rotation is on, the chase camera is on, and the player clicks the rotation item or presses F5
- **THEN** the chase camera is off and rotation is still on

### Requirement: Tilt limit while 3D is off
While 3D is off and the chase camera is on, the camera tilt SHALL be the smaller of the computed tilt and 30 degrees from vertical, so that the horizon stays outside the frame. While 3D is on, the tilt SHALL NOT be limited. The camera SHALL use the render mode of the current frame, because the `\` key switches 3D in a running game.

#### Scenario: Straight drive while 3D is off
- **WHEN** 3D is off and the mechos drives straight with no drift
- **THEN** the tilt is 30 degrees and every screen row shows terrain below the horizon

#### Scenario: 3D switched in a running game
- **WHEN** the chase camera is on and the player switches 3D off with the `\` key
- **THEN** the tilt goes to 30 degrees from the next camera update and the mechos is at its straight-drive screen point

#### Scenario: Straight drive while 3D is on
- **WHEN** 3D is on and the mechos drives straight with no drift
- **THEN** the tilt is 48 degrees

### Requirement: Focus follows the mechos without lag
While the chase camera is on, the camera focus SHALL equal the mechos position plus an offset ahead of the mechos along the camera heading. The focus SHALL NOT lag behind the mechos position. With no drift, the computed camera tilt SHALL be 48 degrees from vertical, and the mechos SHALL be below the screen centre by 0.64 of half the map window height, at any map window size.

#### Scenario: Straight drive on flat terrain
- **WHEN** the mechos drives straight on flat terrain at any constant speed
- **THEN** the mechos stays at the same point of the lower part of the screen

#### Scenario: Window shape
- **WHEN** the mechos drives straight on flat terrain in a wide map window and later in a 4:3 map window
- **THEN** the mechos is below the screen centre by the same part of half the map window height in both windows

#### Scenario: Mechos position jumps
- **WHEN** the mechos position changes by more than 400 map units between two camera updates
- **THEN** the camera heading and focus take their target values at once, without easing

### Requirement: Camera heading lags behind the mechos heading
While the chase camera is on, the camera heading SHALL approach the mechos heading exponentially with a time constant of 0.21 s of elapsed time. The result SHALL NOT depend on the frame rate. One update SHALL count at most 100 ms of elapsed time. The heading SHALL follow the mechos heading while player controls are locked.

#### Scenario: Step turn
- **WHEN** the mechos heading changes by 90 degrees at once and then stays constant
- **THEN** after 0.21 s the camera heading has covered 63 percent of the 90 degrees, within 5 percent, at both 20 and 60 frames per second

#### Scenario: Turn rotates the mechos on screen
- **WHEN** the mechos turns and the camera heading has not yet reached the mechos heading
- **THEN** the mechos stays at its straight-drive screen point and its body is rotated on screen by the heading difference, until the turn ends

#### Scenario: Controls are locked
- **WHEN** player controls are locked and the mechos heading changes
- **THEN** the camera heading follows the mechos heading

### Requirement: Drift swing
While the chase camera is on, the camera SHALL compute a drift amount equal to the squared sine of the angle between the camera heading and the travel direction of the mechos. The drift amount SHALL be 0 while the mechos stands still. As the smoothed drift amount goes from 0 to 1, the computed tilt SHALL go from 48 to 8 degrees from vertical and the screen offset of the mechos from the screen centre SHALL go to 0. The drift amount SHALL be smoothed with a time constant of 0.68 s.

#### Scenario: Travel along the camera heading
- **WHEN** the mechos moves forward or backward along the camera heading
- **THEN** the drift amount is 0 and the tilt stays at 48 degrees

#### Scenario: Sideways slide
- **WHEN** the mechos slides at 90 degrees to the camera heading for 3 s
- **THEN** the tilt is within 3 degrees of 8 degrees and the mechos is near the screen centre

#### Scenario: Mechos stands still
- **WHEN** the mechos does not move or moves slower than 30 map units per second
- **THEN** the drift amount is 0

### Requirement: Terrain altitude compensation
While the chase camera is on, a constant mechos altitude SHALL NOT change the screen point of the mechos. While 3D is on, the camera SHALL follow a change of the mechos altitude with a time constant of 0.68 s, so that a jump or a drop moves the mechos on screen for a short time. While 3D is off, the renderer draws the mechos at its map position at any altitude, so the camera SHALL NOT use the altitude.

#### Scenario: Same screen point on low and high terrain
- **WHEN** the mechos drives straight on flat terrain at altitude 20 and later on flat terrain at altitude 200
- **THEN** the mechos is at the same screen point in both cases, within 2 percent of the screen height

#### Scenario: Jump
- **WHEN** 3D is on and the mechos altitude rises quickly during a jump
- **THEN** the mechos moves up on screen and returns to its screen point within 3 s after the altitude stops changing

### Requirement: Camera distance follows the zoom level
While the chase camera is on, the camera distance SHALL equal the tunable camera distance multiplied by the zoom level of the native camera, both while 3D is on and while 3D is off. The zoom level SHALL be 1 at the default zoom of the native camera. The zoom-in key (`=`), the zoom-out key (`-`), the standard-zoom key (`0`) and the zoom buttons of the mobile controls SHALL change this one zoom level with the step and the limits of the native camera. The game SHALL save the zoom level and SHALL use it for both cameras. A changed zoom level SHALL apply from the next camera update, without easing.

In the HD screen mode (screen width 1280) the zoom level goes from 0.8 to 2.4. With the camera distance 700 the distance goes from 560 to 1680, one key step changes it by 7, and the standard-zoom key sets it to 1120.

#### Scenario: Zoom in to the limit
- **WHEN** the chase camera is on in the HD screen mode and the player holds `=` until the view stops changing
- **THEN** the camera distance is 0.8 of the tunable camera distance

#### Scenario: Zoom out to the limit
- **WHEN** the chase camera is on in the HD screen mode and the player holds `-` until the view stops changing
- **THEN** the camera distance is 2.4 of the tunable camera distance

#### Scenario: Zoom level is shared
- **WHEN** the player changes the zoom while the chase camera is on and then switches the chase camera off
- **THEN** the native camera uses the changed zoom level

### Requirement: Native shake stays visible
While the chase camera is on, the native camera vibration SHALL shift the view by the same map distance as with the native camera, and a native camera turn impulse SHALL rotate the view and then decay with the heading time constant.

#### Scenario: Vibration
- **WHEN** an event starts the native camera vibration while the chase camera is on
- **THEN** the view shakes until the vibration ends

#### Scenario: Turn impulse
- **WHEN** an event sends a native camera turn impulse while the chase camera is on
- **THEN** the view rotates by the impulse and returns to the mechos heading

### Requirement: Models at the map seam while 3D is on
The map wraps at its edges. While 3D is on, a model SHALL be drawn on the side of the map seam where the camera focus is, so that a model stays visible when the focus and the model are on different sides of the seam.

#### Scenario: Focus crosses the seam before the mechos
- **WHEN** 3D is on, the chase camera is on and the mechos drives across the map seam
- **THEN** the mechos stays visible at its screen point during the whole crossing

### Requirement: Map lines in memory
The game SHALL hold all map lines of the current world in memory from the world entry, and the 3D renderer SHALL have the data of all of them. A view SHALL NOT make the game load or unload map lines.

#### Scenario: Horizon in frame
- **WHEN** the camera tilt and the map window height put the horizon in the frame
- **THEN** the game continues to run and every map line in the view has its data

### Requirement: Tunable parameters
The straight-drive tilt, the camera distance, the screen offset of the mechos and the two time constants SHALL be changeable in a running game without a rebuild. A changed value SHALL apply from the next camera update.

#### Scenario: Change the distance in a running game
- **WHEN** the developer changes the camera distance value while the chase camera is on
- **THEN** the camera uses the new distance from the next camera update
