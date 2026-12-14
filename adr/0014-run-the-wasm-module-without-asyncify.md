# ADR-0014: Run the wasm module without Asyncify and feed the game files before the engine opens them

- Status: accepted, supersedes ADR-0003, ADR-0005
- Date: 2026-12-14
- Supersedes: ADR-0003, ADR-0005

## Context

The engine is a synchronous C++ program. ADR-0003 let it block on file reads and on timers: `-sASYNCIFY=1` suspended the wasm stack at each wait and gave the frame to the host. ADR-0005 used this for the game data: each file open suspended the stack while the frontend read the file from the host.

Asyncify had a cost. It instrumented 5650 of the 7952 functions of the module, and `vangers.wasm` was 11.8 MB. JavaScript could not call into the module during an unwind, so a listener inside `XGR_Screen::flip` could not open a game file (ADR-0013). Each file open was one round trip to the host with a suspended stack. The build uses `-fwasm-exceptions`, and the linker warned that Asyncify is not compatible with it.

The suspension points of the build were few: the file open, `SDL_GL_SwapWindow`, `SDL_Delay` and `html::emSleep()`. The main loop already returned to the host once per frame. So the engine can run without a suspension when the files are in the file system before an open and when no loop waits for time inside one wasm call.

This record keeps the single-threaded module of ADR-0003 and the MEMFS file system of ADR-0005. It replaces the suspension of ADR-0003 and the on-demand file path of ADR-0005.

## Decision

The game links as one wasm module that runs on the main thread of the page, without pthreads, without Asyncify and without JSPI. A wasm call never suspends: the engine returns to the host once per frame, and code that waits for files or for time runs one step per frame. The frontend writes each game file into MEMFS before the engine opens it, and a file open is synchronous.

- The C++ engine keeps the game loop and all game logic. The host schedules each iteration of `normal_loop()` through `emscripten_set_main_loop` (`lib/xtool/xtcore.cpp`). The `Timer` of the runtime object limits the quants, at most one quant per host frame.
- The wasm file system is the in-memory MEMFS, and the build does not preload game data. The preloads are `vange-rs/res` and the chase camera menu icon `data/actint/cam_c.bml`, packed as `vangers.data` (`src/CMakeLists.txt`).
- The frontend puts each game file into one of four groups by its relative path (`app/src/fs-loader.ts`). The sizes are those of the Steam data on the date of this record (261 MiB, 1659 files):
  - The start set (24 MiB, 456 files): the files that the engine opens outside a loading screen. The frontend writes them before it calls `main` (`feedStart` in `app/src/main.tsx`). The set has the root files, the main menu, the sound effects, the fonts, the side pictures, the saved games, the menu music, the `world.ini` of each world and the folders of the enabled mods.
  - The common set (68 MiB, 519 files): the other files outside the late folders. `LoadingRTO1` asks for it.
  - The late folders (160 MiB, 677 files): one folder for each world (`thechain/<world>/`) and one for the screens of each escave (`resource/iscreen/ldata/lN/`). Only a request for the folder itself feeds it.
  - The files that the frontend does not feed (9 MiB, 7 files): the files that the engine never opens, and `options.dat` and `controls.dat`. The import of the legacy settings reads these two with `std::filesystem`, without a `file_open` quant, and they were never in MEMFS before this record.
- A runtime object has the step `Ready` (`lib/xtool/xtcore.h`). The loop calls `Ready` once per frame until it returns true, then it calls `Init`. `Ready` names the files of the phase with `sys_filesQuant(prefix)`. The quant `files` starts the reads of the files below the prefix that are not in MEMFS, and it answers `ready` only when none is left (`feedFiles`).
- The quant `file_open` is synchronous. Its default listener changes the path to lower case with forward slashes and returns the MEMFS path of a file of the host. It reports a console error with the path and the runtime object when the file is on the host and not in MEMFS. The engine then finds no file.
- A loop that waited for time inside one wasm call is a state machine that the frame loop steps:
  - The world change through a passage (`ChangeWorldReady` and `PassageQuant` in `src/units/hobj.cpp`). The passage picture is the loading screen. The world loads when its folder is in MEMFS and the picture was on the screen for its time.
  - The gate of an escave (`aciShowLocationQuant` in `src/iscreen/iscr_fnc.cpp`).
- A flip inside a blocking call does not reach the screen. A phase that blocks the loop draws its loading frame and returns to the host first. `LoadingRTO2::Ready` does this, and the step `Finished` of a runtime object does it for `EscaveOutRTO`: the loop calls `Finished` once per frame after the last quant until it returns true, then it calls `Finit`.
- The palette fades `i_slake_pal` and `i_evince_pal` set their end state at once. No frame showed between their steps.

## Consequences

- The engine, the renderer and the audio mixer share one thread and one frame budget. The game stops when the host stops its animation frames.
- The module needs no cross-origin isolation headers. A plain web server can serve it, and so can the Tauri scheme.
- Audio mixes on the main thread, so the audio period is 2048 frames (`openspec/specs/web-audio-output/spec.md`). The Emscripten AudioWorklet option needs pthreads and is not available.
- These link settings belong to this decision (`src/CMakeLists.txt`):
  - `-sMIN_WEBGL_VERSION=2`, `-sMAX_WEBGL_VERSION=2`, `-sFULL_ES3=1`
  - `-fwasm-exceptions`
  - `-sINITIAL_MEMORY=512MB`, `-sALLOW_MEMORY_GROWTH=1`
  - `-sEXPORT_ES6=1`, `-sINVOKE_RUN=0`
  - no `-sASYNCIFY`, no `-sJSPI`, no `EM_ASYNC_JS`
- `vangers.wasm` is 8.6 MB instead of 11.8 MB.
- C++ code must not wait inside one wasm call. `SDL_Delay`, `SDL_WaitEvent` and a loop that polls the clock block the page, because nothing suspends them. A new wait is a state that the frame loop steps.
- The module still imports `emscripten_sleep`, because the SDL3 port calls it behind `emscripten_has_asyncify()`. This function returns 0, so no call runs.
- A loading phase blocks the main thread while the engine loads. The screen shows the frame that the engine flipped before the block. A new phase that blocks for a visible time must flip its loading frame and return to the host first.
- Each engine read path must call `sys_fileOpenQuant`. A direct `fopen` bypasses the path mapping and the mods. The current callers are in `lib/xtool/xstream/xsenlv.cpp`, `lib/xgraph/xbmp.cpp`, `lib/xsound/ogg_stream.cpp`, `lib/xtool/iniparser/iniparser.c` and `src/sound/music.cpp`.
- A file that the engine opens must be in a group that is in MEMFS at that time. A new file outside a loading screen needs an entry in the start list of `app/src/fs-loader.ts`. A new loading phase needs a `Ready` step that names its files. The console error of the `file_open` listener shows a file that has no such group.
- The start set delays the start of the game by its read time. The common set and each late folder delay their loading phase.
- The reads of one group run in parallel without a limit. A read that fails counts as fed, and the frontend reports a console error. The engine then finds no file.
- A file stays in MEMFS after its feed. MEMFS keeps the bytes in JavaScript memory, outside the wasm heap. The memory grows with each world that the player visits, up to the size of the game data.
- A directory listing shows the real files of a folder that is in MEMFS. The empty placeholder files of ADR-0005 for `/data.vot/` paths do not exist.
- The frontend needs two things from the host: a list of the available files and the bytes of one file. In the Tauri host these are `find_install` and `read_file` in `app/src/compat.ts`, and the bytes come from the host disk. A new host supplies its own source for the list and the bytes. The quants and the engine side do not change.
- The files of an enabled mod replace game files with the same relative path (ADR-0006). The frontend merges them into the file list before the start feed, so the groups apply to them. The statement of ADR-0006 that the file overlay uses the on-demand file path of ADR-0005 does not hold.
- The behavior `random-file` of a mod answers `file_open` synchronously with a path below `/__mods/`. The frontend feeds the folders of such a mod with the start set.
- Every quant is synchronous. The statement of ADR-0004 that the `file_open` quant can be asynchronous does not hold.
- `src/vss/quant-names.h` and `VssQuantMap` list 22 quants: the 21 quants of ADR-0013 and the quant `files`.
- A listener inside `XGR_Screen::flip` can open a game file that is in MEMFS. The statement of ADR-0013 that an action of the panel must not open a game file there does not hold.
- The quant `file_open` redirects reads only. Engine writes go to MEMFS. The code has one persistence path: a copy of `settings.toml` in `localStorage` (commit `773b733`).
- Savegames (`savegame/save*`, `src/actint/ascr_fnc.cpp`) go to MEMFS too, so the current code loses them at a restart. The project requires that savegames survive a restart. The storage for savegames is not decided. The start set has the folder `savegame/` of the host, so a saved game that the host supplies loads.
- The network game does not run in the wasm build: `overrides/sdl3_net` opens no socket. Its wait loops (`CHECK_TIMER` in `src/network.h`) poll the clock without a yield. A network game in the wasm build needs these loops as state machines first.
