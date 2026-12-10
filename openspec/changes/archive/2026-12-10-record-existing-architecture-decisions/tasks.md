# Tasks

## 1. Review of the records by the project author

- [x] 1.1 Both `Inferred` statements in `adr/0009` are confirmed or corrected, verified by `grep -rn "Inferred" adr/`: each place found has a decision of the author
- [x] 1.2 The set of 11 records is confirmed, verified by a comparison of `ls adr/` with the list in `adr.md`
- [x] 1.3 The open question from `design.md` (savegames in the wasm build) has an answer, and the answer is in `adr/0005`, verified by the Open Questions section in `design.md` is empty or removed

## 2. Documentation agrees with the code

- [x] 2.1 `README.html5.md` and `README.md` describe the run and the game data as the code implements them (rows 1–3 of the table in `design.md` D8), verified by each changed statement is named together with the code file that confirms it
- [x] 2.2 `src/vss/README.md` describes both script backends and has no broken links, verified by each relative link of the file points to an existing path
- [x] 2.3 Four comments in the fork code are fixed and the C++ files are formatted, verified by `grep -n "SDL2 port" lib/xsound/xsound.cpp`, `grep -n "options.dat" app/src/addons/vss-default-options.ts`, `grep -n "stub file" lib/renderer/src/renderer/visualbackend/rust/vange_rs.h`, `grep -n "vfile://" app/src/fs-loader.ts` find nothing, and `clang-format --dry-run --Werror` passes on the changed C++ files
- [x] 2.4 The specification `ios-build` does not justify the iOS version through OPFS, verified by the requirement "The iOS app launches in the game orientation" and both its scenarios
- [x] 2.5 The specification `render-color-output` has no requirement that contradicts the terrain shader, verified by the requirement "Palette colors reach the screen unchanged" stays the only one and `openspec validate --specs` passes after the sync

## 3. Records connected to the work

- [x] 3.1 `AGENTS.md` contains a link to `adr/` and the rule "read the records before an architectural change", verified by `grep -n "adr/" AGENTS.md`
- [x] 3.2 The change passes validation, verified by `openspec validate record-existing-architecture-decisions`
