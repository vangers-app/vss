# ADR-0015: Remove the files of a late folder from MEMFS when the engine leaves the folder

- Status: accepted
- Date: 2026-12-14

## Context

ADR-0014 feeds the game files into MEMFS in groups. A late folder holds the files of one world (`thechain/<world>/`) or the screens of one escave (`resource/iscreen/ldata/lN/`). The frontend feeds a late folder when the engine asks for it, and ADR-0014 keeps each file in MEMFS until the page closes. So the memory of the page grows with each world and each escave that the player visits, up to 252 MiB for the Steam data.

The engine uses one world and at most one escave at a time. It reads a file of a late folder only after the `Ready` step or the passage that asked for the folder. So the frontend can remove the files of the other late folders, and a later request feeds them again.

MEMFS keeps the bytes of a file in JavaScript memory, and the garbage collector frees them after the removal.

## Decision

The engine tells the frontend which late folders it no longer uses, and the frontend removes their files from MEMFS. The start set and the common set of ADR-0014 stay in MEMFS for the whole run.

- The quant `files_drop` has the properties `prefix` and `except`. `sys_filesDropQuant(prefix, except)` sends it (`src/vss/sys-browser.cpp`). The frontend removes the fed files of the late folders below `prefix`, except the files of the folder `except` (`dropFiles` in `app/src/fs-loader.ts`). A removed file is not fed, so the next `files` quant for its folder reads it again.
- The engine sends the quant only when it holds no open file of the folders that leave:
  - `ChangeWorld` and `GameQuantRTO::Init` send it for all late folders, with the current world as the exception (`WorldFilesDrop` in `src/units/hobj.cpp`). The game runs in one world and outside the escaves. The engine loaded the current world before the quant, and `vMap->release()` closed the map file of the previous world before that load.
  - `FirstEscaveRTO::Init` sends it for `resource/iscreen/ldata/` after the load of the escave, with the folder of the escave as the exception. A game that ended in an escave left the folder of that escave in MEMFS. `EscaveRTO` starts only from the game, which has no escave folder in MEMFS.
- The frontend removes only the files that it fed from the host. A file that the engine created is not in the list of the host, so it stays. The map of the keep mode (`output.vmt`) and the saved games are such files. A file of the host that the engine opened with `XS_OUT` holds engine data, so it stays too: the default `file_open` listener records each such open (`keepFile`). An `output.vmt` that the host supplies is such a file.
- The frontend does not remove a file of a folder while a read of that folder is in flight. The folder stays whole until the next `files_drop` quant.
- The late group of ADR-0014 does not have the `world.ini` of a world and the `buttons/`, `bitmap/` and `border.xbm` entries of an escave folder. They are in the start set or the common set, so they stay.

## Consequences

- The statement of ADR-0014 that a file stays in MEMFS after its feed does not hold for the late folders. The files that the frontend fed have a limit of 164 MiB instead of 252 MiB: the start set and the common set (92 MiB), two worlds (at most 63 MiB) and one escave folder (at most 9 MiB).
- The old world leaves MEMFS only after the load of the new world. Two worlds are in MEMFS during a passage (at most 155 MiB with the two sets). Two worlds and one escave folder are in MEMFS when the player ends a game, loads a saved game of another world and the game loads that world.
- The limit does not count the files that the engine writes. In the keep mode the engine writes one `output.vmt` for each world that the player visits, and these files stay. By the code a world of 2048x16384 gives a file of 64 MiB (`vrtMap::load` in `src/terra/vmap.cpp`). This size is not measured.
- On the desktop a run from Fostral to Necross and back had a peak of 148 MiB and ended at 119 MiB. The same run without the removal ended at 157 MiB.
- A return to a world reads its folder again under the passage picture or the loading message. A return to an escave reads its folder while the last frame of the game is on the screen, because `EscaveRTO::Ready` draws no loading frame. On the desktop the read of a world takes 0.15 s to 0.2 s and the read of an escave folder takes 0.03 s.
- An open of a removed file reports the console error of the `file_open` listener (ADR-0014), the same as a file that was never fed.
- Code that opens a file of a late folder needs a `files` request for the folder after the last `files_drop` quant that removed it. A new place where the engine changes the world or the escave needs its own `files_drop` quant, or its folders stay in MEMFS until the next one.
- A file of a late folder that the engine changes through a path without the `file_open` quant can leave MEMFS with its changes. No such path exists now.
- `src/vss/quant-names.h` and `VssQuantMap` list 23 quants: the 22 quants of ADR-0014 and the quant `files_drop`.
