## Context

ADR-0012 built the side panels as Preact components that poll twelve exported functions each animation frame through `app/src/mobile/mobile-api.ts`. Two exported setters wrote engine flags: `XGR_Screen::scaled_align` and `aciQuestMenuCloses`. ADR-0004 gives another contract: the engine emits quants, and a TypeScript listener answers them. ADR-0006 puts such listeners into built-in addons. ADR-0011 keeps the mobile UI an overlay whose input is synthetic DOM events.

## Goals / Non-Goals

**Goals:**
- One addon owns the state of the three panels and the two engine decisions.
- The panel components draw the received state.
- The behaviour of `openspec/specs/escave-side-panel` and `openspec/specs/mobile-tap-mapping` does not change.

**Non-Goals:**
- A new look or new content of a panel.
- A way to call an addon outside a quant.

## Decisions

- **The place of the 2D screen is the answer to a quant per frame.** `XGR_Screen::flip` emits `scaled_screen` in each frame of scaled renderer mode with the window size, the renderer size and the width of the 2D screen, and uses the answer `align` in the same frame. Alternative: an answer to `scaled_renderer`. That quant comes only when the mode changes, and the place also depends on the window size and on a setting. Alternative: keep the flag and the setter. A flag that one frontend sets is the pattern that ADR-0004 replaces.
- **The addon reads the engine in the `scaled_screen` listener.** The panels exist only on the scaled 2D screen, so this quant is the clock of the panel: no cost in the 3D game, and the state belongs to the frame that the engine composes. Alternative: a push quant at each engine change (phrase, menu, clip, page). It needs emit sites in many engine functions for the same result.
- **The addon sends one state object, only when it differs from the last one.** `ui.sendObject` carries `{ type: "side_panel", panel }`. The interface keeps the last state in `Bridge` and gives it to the frame components as a prop.
- **The question menu rule is the answer to a quant.** `aciBuildQuestList` and `aciAskQuestion` emit `question_menu` and close the menu when the answer has `close`. The addon answers `close` while the advisor panel shows.
- **The two actions without a key use an action queue of the `ui` object.** The interface calls `Api.sendAction("side-panel", value)`. The mobile api keeps the values of each name in a queue in memory. The addon `side-panel` takes them with `ui.actions("side-panel")` in the next `scaled_screen`, in the order of the taps, and calls the engine through `vss`. Alternative: the storage update (`setStorageItem`), the path of the settings. It stores the last action in `localStorage`, a second action in the same tick replaces the first, and the action waits for the copy in `tick`. Alternative: a direct `vss` call from the component. It keeps an engine call in the interface. Alternative: a listener that the interface calls at once. An addon then runs outside a quant, and `initScripts` needs one more list of listeners to remove.
- **A panel selects its frame at once and leaves 32 ms late.** The mobile layer changes the ui type 32 ms after the event. The panel state names the screen itself, so the frame of the panel shows in the frame in which the 2D screen moves. The panel leaves together with the ui type, so the on-screen buttons of the old ui type do not show for two frames.
- **The end of scaled renderer mode hides the panel.** The engine leaves the mode without one more `scaled_screen`, so the addon listens to `scaled_renderer` and sends the state without a panel. Without this the last state keeps the panel over the 3D game.

## Risks / Trade-offs

- [A listener runs in each frame of the 2D screen and calls up to five exported functions] → The poll of ADR-0012 made the same calls each animation frame. The listener sends nothing when the state did not change.
- [An exception in a listener stops the engine] → The listener catches every exception of its engine calls and answers "no panel", which shows the on-screen buttons.
- [An action runs inside `XGR_Screen::flip`] → It must not open a game file there, because an asynchronous `file_open` listener unwinds the wasm stack. The two actions of the panel open no file.
- [The engine centers the 2D screen in the frame of the last panel state, and the panel leaves 32 ms later, so it covers a part of the centered screen for two frames] → Under ADR-0012 the screen and the panel changed in the same render. An answer `align` that the addon holds for two more frames would remove the step and add state to the addon. The owner decides when the step is visible.
- [A name that no addon takes fills its queue] → By convention the name is the id of the addon, and the addon takes its queue in each frame of the 2D screen.

## Open Questions

- None.
