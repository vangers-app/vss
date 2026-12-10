# ADR-0004: Use the JavaScript engine of the host as the script runtime, through quants

- Status: accepted
- Date: 2026-12-09

## Context

The script subsystem `vss` first embedded the Duktape 2.7.0 interpreter in the engine. In the wasm build the host already supplies a JavaScript engine, and the frontend is TypeScript code in the same page.

Commits `bba767f`, `ee69d6b` and `bf5393f` split the subsystem into two backends and sent the wasm backend to the JavaScript of the page. `app/src/addons/README.md` declares the Duktape runtime deprecated.

A "quant" is a named event that the engine emits at a fixed point of its code.

## Decision

The JavaScript engine of the host is the script runtime of the game. The engine emits synchronous quants, and a TypeScript listener can return fields that replace engine values or can prevent the engine action. The frontend calls the engine only through start arguments, through files that it writes into the wasm file system before the start, and through the exported `vss_bridge_*` functions.

## Consequences

- The contract uses only Emscripten and standard JavaScript. It does not depend on the host (ADR-0002).
- Addons are TypeScript modules compiled into the frontend bundle. The game loads no user script at run time (ADR-0006).
- `src/vss/quant-names.h` lists the 19 quant names. The type `VssQuantMap` in `app/src/addons/vss.ts` mirrors them.
- A new quant or a new payload field needs three edits: the C++ emit site, `quant-names.h` and `VssQuantMap`.
- A listener runs inside the frame and must be cheap. The `redraw` quant fires for each UI element.
- Only the `file_open` quant can be asynchronous (ADR-0005).
- A new exported function needs an entry in `EXPORTED_FUNCTIONS` (`src/CMakeLists.txt:227`) and in the type `VssModule` (`app/src/vss-browser.ts`).
- A start argument applies only after a page reload.
- Game behavior can live in TypeScript. The chase camera and the mobile traction control already do (`app/src/addons/`).
- The Duktape backend compiles only in non-Emscripten builds (`src/CMakeLists.txt:116-131`). ADR-0001 makes it unused code.
