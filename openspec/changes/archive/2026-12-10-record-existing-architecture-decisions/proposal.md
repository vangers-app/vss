# Proposal

## Why

The architecture decisions of the project are written only in the code, in commit messages and in archived OpenSpec changes. The `adr/` directory does not exist, so the `adr` schema does not constrain new changes with any decision. Some documentation also contradicts the code and misleads the reader.

## What Changes

- Create the `adr/` directory and record 11 architecture decisions that are already made: `adr/0001` … `adr/0011`. `design.md` describes the selection criteria, the set of records and the rejected candidates.
- Each record states a decision that is already in force in the code. The change makes no new decisions and does not change the behavior of the game.
- No record forbids a run of the game in a browser: the records fix the wasm build and the contracts, not the host.
- Fix the documentation that contradicts the code. The code is the only source of truth: the text of the document changes, the code does not. `design.md`, D8 lists the fixes.
  - Documents: `README.md`, `README.html5.md`, `src/vss/README.md`.
  - Comments in four files of the fork's own code.
  - The specifications `ios-build` and `render-color-output`.
- The `adr/*.md` files are in English: an accepted record is immutable, so a translation at archive time is not possible.
- Add one link to `adr/` to `AGENTS.md`, so that the records are read outside the OpenSpec workflow too.

## Capabilities

### New

None.

### Modified

- `ios-build`: the requirement "The iOS app launches in the game orientation" no longer justifies the minimum iOS version through OPFS. The code does not mount OPFS. The value 15.2 does not change.
- `render-color-output`: the requirement "Shading operates on the stored palette values" is removed. It contradicts the terrain shader, which calculates light in linear space.

## Out of scope

- Code changes that make the code agree with the documentation. Only text changes.
- Archived changes in `openspec/changes/archive/`: they are history and are not edited.
- Files that come from upstream, and the `vange-rs` submodule: `INSTALL`, `packaging/`, `vcpkg.json`, the three `multiplayer-*.md` documents, the header comment of `vange-rs/lib/ffi/src/lib.rs`. The project author decided not to touch `INSTALL`.
- The `README.md` phrase "first-class modding support and tools for supervising the soup of creatures": the project author kept it as a statement of the project goal.
- Contradictions inside the code: the name `RV_API_3` with the version value 2, the repository address in `app/src-tauri/Cargo.toml`.
- The development process, the distribution method, release engineering and temporary states as ADR records. `design.md`, D1 lists the rejected candidates.
- An implementation of the browser run.
- Removal of dead code: the Duktape backend, the OPFS driver, the native CMake branches.
