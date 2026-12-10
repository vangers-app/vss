## Context

The project had no `adr/` directory before this change, so no ADR record is in force and none constrains this change.

Sources of the research:

- the code: `src/`, `lib/`, `app/`, `overrides/`, `cmake/`, `patches/`, both submodules (`vange-rs`, `wgpu`);
- the build configuration: the root `CMakeLists.txt`, `src/CMakeLists.txt`, `.github/workflows/tauri-release.yml`;
- the documents: `AGENTS.md`, `README.md`, `LICENSES.md`, `app/src/addons/README.md`, the three `multiplayer-*.md` documents;
- 11 archived changes and 9 specifications in `openspec/`;
- the git history of the branch `wip-js-runtime-alpha` at commit `eb9c3da`.

The research did not run the build or the game. GitHub was not queried: the state of branches, variables and pull requests comes from local references.

The next step of the project is a run of the same wasm build in a plain browser. The term "host" in the records means the program that runs the web frontend: the WebView of the Tauri shell today, then a browser.

## Goals / Non-Goals

**Goals:**

- Record the architecture decisions that are already in force in the code and constrain future changes.
- Give each record a checkable source: a file path, a commit hash or an archived change.
- Separate a confirmed motive from a motive inferred from the code.
- No record forbids a run of the game in a browser.
- The documentation of the fork's own code does not contradict the code.

**Non-Goals:**

- Make new decisions or revisit the decisions in force.
- Change the behavior of the game or the build. The code changes only in comments.
- Edit upstream files, submodules and archived changes.
- Record plans, the development process, the distribution method and temporary states as decisions.

## Decisions

### D1. Selection criteria

A record is created when a decision satisfies all the conditions:

1. It defines the structure of the system: a component, a boundary between components, a contract or an execution technology.
2. It constrains future changes beyond the change that introduced it.
3. It is made and written in a source, not derived as a generalization.
4. It is not temporary.

Rejected candidates and the reason:

| Candidate | Reason |
|---|---|
| Record decisions as ADRs | Process. `openspec/schemas/adr/schema.yaml` already sets the rule |
| Upstream KranX/Vangers through merge, one clang-format | Git process and code style |
| `vange-rs` as upstream plus rebase | Submodule process. The architectural remainder (project data does not go into the submodule) moved to 0008 |
| Game data is downloaded from a CDN | Distribution method. The specification `game-data-download` fixes it |
| The wgpu fork and its substitution at build time | Implementation detail. One line in 0009 mentions it |
| Three settings stores | Not one decision, but the result of three independent tactical changes (`settings.toml` from upstream, commits `5a1ccfc` and `773b733`, the specification `render-settings`) |
| Dependency stubs, no multiplayer | Temporary state |
| One CI workflow for all platforms | Release engineering. The specifications `android-build` and `ios-build` fix it |
| "2D is the reference for 3D" | A generalization of the record author, not written in the sources. The confirmed part stays: one camera (0010) |
| Audio buffer size, terrain texture format, render presets | Tactical decisions. Specifications fix them |

### D2. Set of records

| ADR | Decision | Main sources |
|---|---|---|
| 0001 | The game builds only for `wasm32-unknown-emscripten` | `AGENTS.md`, commit `158f2d5` |
| 0002 | One web frontend runs the wasm game, Tauri is the host for the native platforms | `app/src/main.tsx`, `app/src/compat.ts` |
| 0003 | One single-threaded wasm module with Asyncify, the engine owns the main loop | `src/CMakeLists.txt:216-243`, `lib/xtool/xtcore.cpp:342` |
| 0004 | The JS engine of the host runs the scripts, the link with the engine goes through quants | `src/vss/`, `app/src/addons/vss.ts` |
| 0005 | Game files go into MEMFS on demand through the `file_open` quant | commit `11477ae`, `app/src/fs-loader.ts` |
| 0006 | Mods: built-in addons and declarative mods without code | `app/src/addons/README.md`, `mod-behaviors.ts` |
| 0007 | The software 2D renderer stays, 3D draws only the terrain and the models | `lib/xgraph/xgraph.cpp`, `src/road.cpp` |
| 0008 | The 3D renderer is reached only through a flat, versioned C ABI | `vange_rs.h`, `vange-rs/lib/ffi/src/lib.rs` |
| 0009 | wgpu runs on the GLES3 context of the engine, without WebGPU | `vange-rs/lib/ffi/src/lib.rs:248-263` |
| 0010 | One engine camera drives both renderers | archived change `ignition-chase-camera`, `src/road.cpp` |
| 0011 | The mobile UI is a layer over the engine, not a second implementation of the screens | `app/src/mobile/`, the specification `mobile-tap-mapping` |

The numbers do not change after the archive.

### D3. The records are host-neutral

Each record was checked for compatibility with a run in a browser:

| ADR | Result of the check |
|---|---|
| 0001 | Fixes the build target, not the host. A change is checked "in a supported host", and the list of hosts can grow |
| 0002 | Tauri is named the host of the native platforms, not the only host. The frontend must start without the Tauri API (`TAURI_BUILD`) |
| 0003 | Without threads the module needs no COOP and COEP headers, so a plain web server can serve it |
| 0004 | The contract uses only Emscripten and standard JavaScript |
| 0005 | The quant does not depend on the host. The host supplies the file list and the bytes |
| 0006 | The rule does not depend on the host. The download of the mod archive is described as a detail of the Tauri host |
| 0007–0010 | Require only WebGL2 from the host |
| 0011 | The layer uses only DOM events and quants |

The records name two places that a browser host must close: the source of game data (0002, 0005) and the direct imports of the Tauri API outside `compat.ts` (0002). These are facts about the current code, not prohibitions.

### D4. Merge of related decisions

Candidates are merged into one record when they cannot change independently:

- ownership of the main loop, no threads and Asyncify → 0003;
- the double renderer, ownership of the frame and the composition → 0007;
- the build of the Rust static library from CMake and the shape of the ABI → 0008;
- input and output of the mobile UI → 0011.

### D5. Format and source marks

The `adr` schema sets the record format: `Status`, `Date`, `Context`, `Decision`, `Consequences`. Sources are in the text in parentheses. A motive without a source has the mark `Inferred`.

The `Date` field contains the date of the record, `2026-12-09`. The `Context` section names the commit or the change in which the decision appeared.

### D6. Language of the records

The `adr/*.md` files are in English. Reason: the schema forbids edits of an accepted record, so a translation at archive time is not possible. The change artifacts are written in Russian and translated at archive time.

### D7. Moment of immutability

The records of this change can be edited until its archive. After the archive the schema rule applies: a change of a decision is a new record with the `Supersedes` field.

### D8. The code is the only source of truth for the documentation

When a document contradicts the code, the document changes. The code does not change. When two documents contradict each other, the one that agrees with the code is right. A contradiction is in the fix list only when a specific code file confirms it.

Fixes:

| Document | What is written | What the code does | Fix |
|---|---|---|---|
| `README.html5.md`, section Testing | Run `yarn run vite` and open `localhost:1420` in the browser | Without Tauri `find_install` returns `null`, and the game starts without data (`app/src/compat.ts`, `app/src/main.tsx:56-67`) | Run through `yarn tauri dev`. State that a plain browser has no source of data |
| `README.html5.md`, Prerequisites | The Steam version is necessary "to package data" | The data is not packaged: it is read from a Steam install or downloaded (`app/src-tauri/src/lib.rs`) | Describe both sources of data |
| `README.md`, section "Mobile APP" | The packaging and the URL of the data are described as a step for mobile platforms | Each platform downloads the data (`download_game_data` in `lib.rs`, the screen "Game data not found") | Move the game data into a section common to all platforms |
| `src/vss/README.md` | "Native implementation of scripting system based on duktape", a link to `scripting/README.md` | In the supported build the quants go to the JavaScript of the host (`sys-browser.cpp`). Duktape builds only outside Emscripten (`src/CMakeLists.txt:116-131`). The file `scripting/README.md` does not exist | Describe both backends. Point the link to `app/src/addons/README.md` |
| `lib/xsound/xsound.cpp:368`, comment | "the emscripten SDL2 port" | The build uses the SDL3 port (`CMakeLists.txt:82`) | SDL2 → SDL3 |
| `app/src/addons/vss-default-options.ts:3-5,16`, comment | The engine values come from `options.dat` | The engine keeps its settings in `settings.toml`. `options.dat` stays only as the source of a one-time import (`src/settings/legacy_settings_import.cpp`) | `options.dat` → `settings.toml` |
| `lib/renderer/src/renderer/visualbackend/rust/vange_rs.h:6-8`, comment | "stub file for the upcoming vange-rs library bindings" | It is the ABI header in use (`adr/0008`) | Describe the file as the ABI header that mirrors `vange-rs/lib/ffi/src/lib.rs` |
| `app/src/fs-loader.ts:20`, comment | The file is read "via the `vfile://` scheme" | Under Tauri the read goes through the command `read_local_file`. `vfile://` stays only in the branch without Tauri (`app/src/compat.ts`) | Refer to `read_file` from `compat.ts` |
| `openspec/specs/ios-build/spec.md:40` | iOS 15.2 is necessary for the "OPFS sync access handle" | OPFS is not mounted: nothing imports `app/src/opfs-worker.ts`, and no `FS.mount` call exists | The MODIFIED delta in this change removes the justification. The value 15.2 stays |
| `openspec/specs/render-color-output/spec.md`, the requirement "Shading operates on the stored palette values" and the scenario "Shadowed terrain" | Lighting applies to the palette values without sRGB decode and encode | The terrain shader calculates light in linear space and encodes the result to sRGB (`vange-rs/res/shader/terrain/locals.inc.wgsl:44-51`). `object.wgsl` has no encode | The REMOVED delta in this change removes the requirement. The requirement "Palette colors reach the screen unchanged" keeps the observable behavior |

The `render-color-output` requirement is removed, not modified. Reasons: it describes the implementation, and a MODIFIED delta must keep the scenario "Shadowed terrain", which the code does not satisfy. The change `ffi-unorm-color-target` was archived on 2026-12-09 without an edit, so the requirement is in the main specification at that time.

Contradictions that are not in the fix list, and the reason:

| Contradiction | Reason |
|---|---|
| `INSTALL`, `packaging/`, `vcpkg.json` describe native builds, `AGENTS.md` forbids them | They contradict a document, not the code: the native CMake branches exist. The files come from upstream. The project author decided not to touch them |
| `README.md` promises "first-class modding support", the code has one mod archive and two behaviors | The project author kept the phrase as a statement of the project goal |
| `proposal.md` of the archived change `ffi-unorm-color-target` says "the shaders shade in gamma space" | History is not edited |
| The workflows `oss_windows_*` and `clang_format.yml` do not run in this repository | It is CI code from upstream, not documentation |
| `multiplayer-network-refactor-plan.md` refers to `README.md#server` | The file comes from upstream |
| `vange-rs/lib/ffi/src/lib.rs:3` names the old path of the header | Submodule. The fix goes through a pull request to upstream |
| Archived changes mention OPFS, `option_env!`, "SDL2 port" | History is not edited |
| The define `RV_API_3` with the version value 2 | A contradiction inside the code |
| `app/src-tauri/Cargo.toml` and `tauri.conf.json` name `caiiiycuk/vss`, `origin` is `vangers-app/vss` | Configuration, not documentation. The author must say which address is correct |
| The comment at `tauri-release.yml:44` about the `macos-13` runner | The code does not show why the target is disabled |
| `RustVisualBackend::map_update_palette` allocates the palette on each frame and does not free it | A code defect. The research did not reproduce it |

## Risks / Trade-offs

- [A motive is inferred from the code and can be wrong] → two such places existed, both in record 0009. The author confirmed the motive to reject WebGPU. A reference to OpenGL ES 3.0.6 §4.2.1 now gives the reason for the wgpu-hal fix. The records have no `Inferred` marks.
- [A record fixes a state that the author considers temporary] → the author confirmed the set of 11 records.
- [Savegames are lost at a restart] → by the code the engine writes `savegame/save*` to MEMFS, and no persistent storage path exists for them. A run did not check this. The author answered: savegames must survive a restart. Record 0005 names this requirement and the current gap. No separate storage record exists, because the decision is not made: the change that implements the storage will record it.
- [A comment fix in a C++ file breaks the format] → task 2.3 runs `clang-format` on the changed files.
- [Removal of the `render-color-output` requirement drops the check of model lighting] → the requirement "Palette colors reach the screen unchanged" stays and covers the observable result.
- [A README fix records a state that the browser run will change] → the text describes the current code. The browser change will update the README together with the code.
- [The records become outdated when the code changes] → the `adr` schema requires a read of `adr/` in each change. The link in `AGENTS.md` covers work outside OpenSpec.
