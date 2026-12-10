## Vangers: Soup Supervisor (vss)

The engine side of the scripting system: the engine sends game events (quants) to scripts and reads their results.

The build target selects the script backend (`src/CMakeLists.txt`):

- Emscripten, the only supported build: `sys-browser.cpp` sends each quant to the JavaScript engine of the host.
- Other targets: `sys.cpp` runs the scripts in the embedded [duktape](https://duktape.org/) 2.7.0.

Please format code with the repository `.clang-format` (clang-format 22.1.5) before pushing changes:

```bash
clang-format -i --style=file src/vss/*.cpp src/vss/*.h
```

Read more in [app/src/addons/README.md](../../app/src/addons/README.md)
