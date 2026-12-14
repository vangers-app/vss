# Tasks

## 1. Engine

- [x] 1.1 The engine asks for the place of the scaled 2D screen in each frame and has no flag for it, verified by the requirement "The side panel touches the drawn 2D screen" and by `ninja vangers` in `emscripten/` ends with exit code 0
- [x] 1.2 The engine asks whether to close the question menu and has no flag for it, verified by the requirement "The question choice ends on a second press and after an answer"
- [x] 1.3 The C++ sources keep the project format, verified by the clang-format 22.1.5 check of all tracked C and C++ files ends with exit code 0

## 2. Addon and interface

- [x] 2.1 The addon `side-panel` owns the state of the three panels and sends it when it changes, verified by the requirement "The side panel shows the state of the drawn frame"
- [x] 2.2 The panel components draw the received state, and the mobile layer has no direct engine call for the panels, verified by the requirements of `escave-side-panel` and by `npx tsc --noEmit` and `npx vite build` in `app/` end with exit code 0
- [x] 2.3 The settings of the panels reach the addon without a restart, verified by the scenarios "Side right", "Panels turned off" and "Panels turned on again"
- [x] 2.4 A direct touch maps to the moved 2D screen, verified by the scenarios "Direct tap on a 2D screen moved to the left edge", "Direct tap on a 2D screen moved to the right edge" and "Direct tap after a window resize in the game" of `mobile-tap-mapping`
- [x] 2.5 The interface sends a user action to an addon through the action queue of the `ui` object, and `app/src/addons/README.md` describes it, verified by the scenario "Question subject" and by `npx tsc --noEmit` in `app/` ends with exit code 0

## 3. Records

- [x] 3.1 ADR-0013 supersedes ADR-0012, verified by the `Supersedes` field of the record and by the review manifest of this change
