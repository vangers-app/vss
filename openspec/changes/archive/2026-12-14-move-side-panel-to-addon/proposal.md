# Proposal

## Why

The side panels of the Escave and of the story (ADR-0012) read the engine through twelve direct calls from the mobile layer and set two engine flags through exported setters. No addon owns this state, so the feature is outside the addon contract of ADR-0004 and ADR-0006.

## What Changes

- A new built-in addon `side-panel` owns the state of the three panels. It reads the engine through `vss` and sends the state to the interface when it changes.
- The engine asks for the place of the scaled 2D screen with a new quant `scaled_screen` in each frame of this screen. The flag `scaled_align` and its setter go away. A quant per frame also covers a window resize, which the quant `scaled_renderer` does not report.
- The engine asks whether to close the question menu with a new quant `question_menu`. The flag `aciQuestMenuCloses` and its setter go away.
- The panel components draw the state they receive. The mobile layer has no direct call to the engine for the panels.
- The two user actions without a key (question subject, item clip switch) go to the addon through a new action queue of the addon `ui` object: `Api.sendAction(name, value)` in the interface, `ui.actions(name)` in the addon. Before this change the only path from the interface to an addon was the storage update, which stores the value and keeps only the last one.
- A new ADR supersedes ADR-0012.

## Capabilities

### New

None

### Modified

- `escave-side-panel`: a new requirement states that the panel shows the engine state of the drawn frame.

## Out of scope

- A change of the look or of the content of the panels.
- A listener channel that calls an addon outside a quant.
