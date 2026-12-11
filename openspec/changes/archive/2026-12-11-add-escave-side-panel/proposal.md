# Proposal

## Why

On a phone the engine draws the 800x600 2D screen upscaled and centered, so the text of the Escave advisor, of the shop and of the new game story is too small to read. A phone screen is wider than 4:3, and the free width at both sides of the 2D screen stays unused. The code of this change is already written and accepted by the project author. The change records its behavior.

## What Changes

- On a wide window the mobile layer moves the 2D screen to one window edge and shows an HTML side panel in the free width: the advisor text with the question choice, the shop item characteristics with the item description, the story page of a new game.
- The panel reads the engine state each frame and keeps no copy of it, so the panel and the 2D screen never disagree. `adr/0012` records this decision.
- A direct touch on the moved 2D screen maps with the same alignment that the engine uses to draw it.
- While the advisor panel is on the screen, the engine closes its question menu at the second press of its questions button and after an answer.
- Two settings: the side of the 2D screen (default: left) and the switch that turns the side panels off (default: on).
- `VITE_MOBILE=1` starts the mobile layer on a desktop, to check it without a phone.

## Capabilities

### New

- `escave-side-panel`: when the side panel shows, where it stands, what it shows on the advisor, shop and story screens, and how its buttons follow the engine state.

### Modified

- `mobile-tap-mapping`: the requirement "Direct touches in scaled renderer mode are translated to 2D screen coordinates" no longer states that the 2D screen is always centered. The 2D screen stands at the window center or at a window edge, and a direct touch maps to the place where the engine draws it.

## Out of scope

- Without the side panel (narrow window, or the panels turned off) the screens keep the on-screen buttons and the behavior they had before this change.
- The engine does not refit the 2D screen to the window after a resize in the game. The side panel follows the drawn screen. The refit is not part of this change.
- Input of a savegame name on a phone.
