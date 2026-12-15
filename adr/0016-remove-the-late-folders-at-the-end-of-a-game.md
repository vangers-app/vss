# ADR-0016: Remove the late folders at the end of a game and show a loading frame during a long feed of an escave

- Status: accepted
- Date: 2026-12-15

## Context

ADR-0015 removes the files of a late folder from MEMFS when the engine leaves the folder. Two cases stayed open.

When a game ends, the files of its last world and of its last escave stay in MEMFS until the next game loads a world. The player can stay in the main menu with these files in memory.

The game removes the escave folders in `GameQuantRTO::Init`, so each entry into an escave from the road feeds the folder of the escave again. `EscaveRTO::Ready` draws no frame during this feed. On the desktop the feed takes 0.03 s. On a slow host the last frame of the game stays on the screen for the time of the feed, and the game looks stalled.

## Decision

- `LoadingRTO3::Init` sends the quant `files_drop` for all late folders, with no exception, after `FreeAll` and `aciFreeAll`. Each end of a game that returns to the main menu starts this object: the death of the player, the abort of a game in a world, in an escave and in the first escave. The engine holds no open file of a late folder at this point. `FreeAll` deletes the map of the world, which closes its files, and a game that ends in the first escave has no map of a world. The escave closed its map before, in `EscaveOutRTO::Finished` or in `FirstEscaveOutRTO::Finit`.
- `FirstEscaveRTO::Init` does not send the quant `files_drop`. The quant of `LoadingRTO3::Init` removes the folder that a game ended in an escave left in MEMFS.
- `EscaveRTO::Ready` draws the loading message once when the feed of the escave folder is not ready 100 ms after its start (`ESCAVE_FEED_MESSAGE_MS`). A shorter feed keeps the last frame of the game on the screen, so a fast host shows no loading frame between the game and the escave.

## Consequences

- These statements of ADR-0015 do not hold:
  - `FirstEscaveRTO::Init` sends the quant `files_drop`, and a game that ended in an escave left the folder of that escave in MEMFS.
  - Two worlds and one escave folder are in MEMFS when the player ends a game, loads a saved game of another world and the game loads that world.
  - A return to an escave reads its folder while the last frame of the game is on the screen, because `EscaveRTO::Ready` draws no loading frame. This holds only for the first 100 ms of the feed.
- The limit of 164 MiB of ADR-0015 for the fed files stays. Two worlds are in MEMFS only during a passage.
- After the end of a game MEMFS holds the start set and the common set of ADR-0014 and the files that the engine wrote. On the desktop a death in Necross changed the files in MEMFS from 121.6 MiB to 92.3 MiB.
- A new game or a load of a saved game after the end of a game reads the folder of the escave and the folder of the world again, under the loading messages.
- An exit from a game to the main menu that does not start `LoadingRTO3` needs its own `files_drop` quant, or the folders of the game stay in MEMFS until the next load of a world. No such exit exists now: the other exits end the application.
