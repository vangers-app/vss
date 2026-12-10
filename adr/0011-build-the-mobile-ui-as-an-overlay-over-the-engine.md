# ADR-0011: Build the mobile UI as an overlay over the engine

- Status: accepted
- Date: 2026-12-09

## Context

On a phone the player has no mouse and no keyboard, and the original game screens are too small for touch. The engine has no touch UI: it reads the pointer and the keys from SDL3 events and draws its own screens.

The interface `Api` in `app/src/mobile/` comes from a native Android client that no longer exists. `BrowserMobileApi` is its only implementation (`openspec/changes/archive/2026-10-30-fix-mobile-tap-mapping/proposal.md`).

## Decision

The mobile UI is a layer of the frontend over the running engine, and it is not a second implementation of the game screens. For input, the layer dispatches synthetic DOM mouse events and keyboard events, which SDL3 reads as real events, and it replaces the driving controls through a quant. For output, the layer hides engine UI objects through quants and shows rectangles of the engine frame in DOM canvases.

## Consequences

- The engine gets no touch-specific code. It ignores the mouse motion that SDL makes from touch events (`lib/xgraph/xgraph.cpp`).
- The layer uses only DOM events and quants (ADR-0004), so it does not depend on the host.
- `openspec/specs/mobile-tap-mapping/spec.md` is the normative behavior for taps.
- Pointer coordinates cross the boundary in pixels of the hd surface. `app/src/mobile/letterbox.ts` repeats the letterbox formula of `lib/xgraph/xgraph.cpp`. A change of one needs the same change of the other.
- The canvas must fill the viewport, and its pixel size must equal its CSS size. CSS letterboxing or a device pixel ratio scale breaks the tap position.
- The layer sends a `mousemove` event before each press, because the engine takes the press position from the last motion event.
- A new mobile key needs a row in the scancode table (`app/src/mobile/mobile-api.ts`).
- The virtual joystick replaces `traction` and `rudder` through the `mechos_traction` quant (`app/src/addons/traction.ts`).
- The layer depends on the names of engine script objects and on the pixel positions of engine UI elements (`app/src/addons/redraw-quant.ts`, `frame-info.ts`). A change in the `data/iscreen` scripts breaks the mobile UI without an error.
