# Tasks

## 1. The 2D screen beside the panel

- [x] 1.1 The engine draws the scaled 2D screen at the window center or at a window edge, and a direct touch maps to it, verified by the scenarios "Direct tap on a 2D screen moved to the left edge", "Direct tap on a 2D screen moved to the right edge" and "Direct tap after a window resize in the game" of `mobile-tap-mapping`
- [x] 1.2 The side panel shows only with room beside the 2D screen and touches the drawn 2D screen, verified by the requirements "The side panel shows when the window has room beside the 2D screen" and "The side panel touches the drawn 2D screen"
- [x] 1.3 One file holds the look of the panel, and the text scales and scrolls, verified by the requirements "The panel text scales with the panel width" and "Long panel content scrolls like a browser page"

## 2. The three panels

- [x] 2.1 The advisor panel shows the phrase and the question choice, verified by the requirements "The advisor panel shows the phrase of the advisor" and "The advisor panel shows the question choice of the engine"
- [x] 2.2 The engine closes the question menu while the advisor panel shows, verified by the requirement "The question choice ends on a second press and after an answer"
- [x] 2.3 The shop panel shows the characteristics and the description, verified by the requirements "The shop panel shows the item characteristics in the colors of the engine" and "The description button switches the item clip"
- [x] 2.4 The story panel shows the page of the engine, verified by the requirement "The story panel shows the story page of the engine"

## 3. Settings and records

- [x] 3.1 The settings screen has the side of the 2D screen and the switch of the panels, verified by the scenarios "Side right", "Panels turned off" and "Panels turned on again"
- [x] 3.2 The mobile layer starts on a desktop with `VITE_MOBILE=1`, verified by `README.md` names the command and the desktop run shows the on-screen controls
- [x] 3.3 The wasm game and the frontend build, verified by `ninja vangers` in `emscripten/` and `npx tsc --noEmit` in `app/` end with exit code 0
- [x] 3.4 The change passes validation, verified by `openspec validate add-escave-side-panel`
