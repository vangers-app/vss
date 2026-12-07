# Tasks

## 1. Camera quant payload

- [x] 1.1 The `camera` quant carries `unitZ`, `unitTurn`, `stepX`, `stepY`, `shakeX`, `shakeY`, `turnKick`, `xsize`, `ysize` and `use3d`, and the addon API types declare them, verified by `ninja vangers` and a logged payload in `yarn tauri dev`
- [x] 1.2 `vrtMap::request` asks for at most the line buffer size around the focus, verified by scenario "Horizon in frame" with a tilt sweep across the horizon limit in `yarn tauri dev`
- [x] 1.3 A 3D model is drawn on the side of the map seam where the camera focus is, verified by scenario "Focus crosses the seam before the mechos" in `yarn tauri dev`

## 2. Chase camera model

- [x] 2.1 The camera math is a pure function of the previous state, the payload and the elapsed time, with a self-check that runs it at 20 and 60 updates per second, verified by scenarios "Step turn", "Travel along the camera heading", "Sideways slide" and "Mechos stands still"
- [x] 2.2 The addon uses the new model and takes the heading from `unitTurn`, with the `mechos_traction` listener removed, verified by scenarios "Straight drive on flat terrain", "Window shape", "Turn rotates the mechos on screen", "Controls are locked" and "Mechos position jumps"
- [x] 2.3 The focus compensates the mechos altitude, verified by scenarios "Same screen point on low and high terrain" and "Jump"
- [x] 2.4 The shake step and the turn impulse reach the view, verified by scenarios "Vibration" and "Turn impulse"
- [x] 2.5 The `]` key toggles the chase camera in both render modes and the tilt is limited while 3D is off, verified by requirements "Chase camera toggle" and "Tilt limit while 3D is off", with scenario "3D switched in a running game"

## 3. Tuning in the game

- [x] 3.1 The tilt, distance, screen offset and time constants are tuned on the desktop build and the chosen values are the defaults, verified by scenario "Change the distance in a running game" and by a drive in `yarn tauri dev`
- [x] 3.2 The view shows no repeated terrain at the left and right frame edges with the default values, verified by a drive in `yarn tauri dev` on the desktop window
- [x] 3.3 The mechos does not jitter on screen at low speed with the default values, verified by a drive in `yarn tauri dev`
