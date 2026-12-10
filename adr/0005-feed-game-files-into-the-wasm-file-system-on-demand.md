# ADR-0005: Feed game files into the wasm file system on demand

- Status: accepted
- Date: 2026-12-09

## Context

The game data is about 170 MB and lives outside the wasm module. An earlier build put the Steam data into the wasm package with `--preload-file`.

Commit `11477ae` removed that preload and added the on-demand path. Commit `8387f56` added the placeholder files.

## Decision

The wasm file system is the in-memory MEMFS, and the build does not preload game data. On each engine file open, the `file_open` quant asks the frontend for the file: the frontend gets the bytes from the host, writes them into MEMFS and returns the path. The synchronous C++ open waits for the answer through Asyncify (ADR-0003).

## Consequences

- Each engine read path must call `sys_fileOpenQuant`. A direct `fopen` finds no file and bypasses mods.
- The current callers are in `lib/xtool/xstream/xsenlv.cpp`, `lib/xgraph/xbmp.cpp`, `lib/xsound/ogg_stream.cpp` and `src/sound/music.cpp`.
- The frontend needs two things from the host: a list of the available files and the bytes of one file. In the Tauri host these are `find_install` and `read_file` in `app/src/compat.ts`, and the bytes come from the host disk.
- A new host supplies its own source for the list and the bytes. The quant and the engine side do not change.
- A directory listing works only for the empty placeholder files that the frontend creates for `/data.vot/` paths.
- Both sides change each path to lower case with forward slashes.
- The files of an enabled mod replace game files with the same relative path (ADR-0006).
- The frontend reads each file whole into wasm memory.
- The quant redirects reads only. Engine writes go to MEMFS. The code has one persistence path: a copy of `settings.toml` in `localStorage` (commit `773b733`).
- Savegames (`savegame/save*`, `src/actint/ascr_fnc.cpp`) go to MEMFS too, so the current code loses them at a restart. The project requires that savegames survive a restart. The storage for savegames is not decided.
- The preloads are `vange-rs/res` and the chase camera menu icon `data/actint/cam_c.bml`, packed as `vangers.data` (`src/CMakeLists.txt:218`).
