## Context

The mobile UI is an overlay over the engine (ADR-0011). The 2D renderer draws the 800x600 screens (ADR-0007), and the frontend talks to the engine through quants and exported `vss_bridge_*` functions (ADR-0004). On a phone the engine upscales the 2D screen and centers it, and the text stays small. The code of this change is written and accepted. This document records how it works.

## Goals / Non-Goals

**Goals:**
- Readable text on the advisor screen, the shop screen and the story screen of a new game, drawn by the browser at the resolution of the screen.
- The panel and the 2D screen always show the same state.
- No change without the panel.

**Non-Goals:**
- A replacement of the engine UI: the 2D screen stays complete and tappable.
- A refit of the 2D screen after a window resize in the game.

## Decisions

- **HTML panel, not text drawn by the engine.** The engine draws text with bitmap fonts at 800x600. The browser draws vector text at the screen resolution. Alternative: a larger engine font. Rejected: the 2D screen has no free room.
- **The engine moves the 2D screen, the frontend asks for it.** `XGR_Screen::flip` has an alignment (left, center, right) that `vss_bridge_setScaledAlign` sets. `Bridge.map2Window` repeats it. Alternative: a CSS shift of the canvas. Rejected: ADR-0011 requires that the canvas fills the viewport.
- **The panel polls exported functions each frame and keeps no state.** The text, the question menu, the clip state and the button states come from the engine. Alternative: quants at each change. Rejected: the engine changes these values in many places, and a missed emit leaves the panel stale.
- **Buttons send the keys of the iScreen scripts.** The wasm build loads compiled scripts from the game data, so a script edit does not reach the users. Where the engine has no key, an exported function does the action: selection of a question subject, switch of the item clip.
- **One engine flag for the question menu.** `aciQuestMenuCloses` makes the engine close the question menu at the second `EV_SHOW_QUESTS` and after an answer. The panel sets it while it is on the screen. Alternative: close the list only in the panel. Rejected: the menu on the 2D screen stays open and disagrees with the panel.
- **The panel width comes from the drawn 2D screen.** `Bridge.scaledScreenWidth` uses the renderer size and the window size, the numbers of `map2Window`. The engine fits the hd surface to the window only in the main menu, so the window height alone gives a wrong width after a resize.
- **The item description is the clip rectangle on a canvas.** The description exists only as a 340x255 clip. `vss_bridge_getShopAviOffset` gives its place, which differs between the worlds. The text rectangle inside the clip differs between the items, so the panel shows the whole clip, and only when it is at least 1.25 times larger than on the 2D screen.
- **All look code is in one file,** `app/src/mobile/controls/side-panel.tsx`, so the three panels share one layout rule and one font rule.

## Risks / Trade-offs

- [The bridge functions repeat conditions of the engine: input gates of iScreen, the lock rule of a script object, the first page rule of the story] → Each function names the engine function it repeats. `adr/0012` lists the pairs.
- [`Bridge.map2Window` and `XGR_Screen::flip` must use the same alignment] → `adr/0012` names the pair. The scenarios of `mobile-tap-mapping` give numbers for both edges.
- [The engine cuts a phrase that is longer than its info panel, and the HTML panel shows the same cut text] → Accepted: the panel does not change the dialogue.
- [After an answer the menu button appears where the ask button was, and a late second tap opens the pause screen] → Accepted by the project author in the manual check.
- [No automated test covers the panel: the project has no test runner for `app/`] → The project author checked the behavior by hand in the desktop run with `VITE_MOBILE=1`.
