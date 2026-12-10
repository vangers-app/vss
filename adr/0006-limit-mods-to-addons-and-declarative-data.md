# ADR-0006: Limit mods to built-in addons and declarative data mods

- Status: accepted
- Date: 2026-12-09

## Context

`README.md` states that the project supports modding. The earlier Duktape runtime loaded script files from a `scripting/` folder, with reload on the F8 key. ADR-0004 moved scripts into the frontend bundle.

Commit `57ca617` added the downloadable mods. A comment in `app/src/addons/mod-behaviors.ts` states the rule: the app owns the logic that changes the game, and the archive only selects and parameterizes it.

## Decision

Two classes of mods exist. A built-in addon is a TypeScript module registered in the frontend. A downloadable mod is a set of data folders with an entry in `mods.json`: the frontend puts its files over the game data by relative path and runs one behavior from a fixed set that the frontend owns.

## Consequences

- A downloadable mod cannot contain code. A new behavior needs a new release of the app.
- The current behaviors are `jump` and `random-file`.
- The `mods.json` schema is a contract with the external repository `vangers-app/vss-geerah-super-set`.
- The enable state is in `localStorage["vss:addons"]`. A new mod starts disabled. A change applies after a restart.
- The file overlay uses the on-demand file path of ADR-0005.
- In the Tauri host, the Rust command `download_mods` gets the archive from the constant `MODS_URL` and unpacks it into `app_data_dir/mods/scripts` (`app/src-tauri/src/lib.rs`). A host without Tauri returns an empty mod list (`app/src/compat.ts`).
