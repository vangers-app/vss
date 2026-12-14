import { read_file } from "./compat";

type EmscriptenFS = {
    mkdirTree(path: string): void;
    writeFile(path: string, data: Uint8Array): void;
    unlink(path: string): void;
};

// The game files on the host: relative path -> host path. The path in the emscripten FS is
// "/" + relative path.
export const localInstall = new Map<string, string>();

// The game never opens these files. The import of the legacy settings reads options.dat and
// controls.dat without a file_open quant when they are in the FS, so they stay outside.
const unused = /^(vangers(32|64)\.pdb|vangers\.ico|hd_background\.bmp|vangers_mac\.bmp|options\.dat|controls\.dat)$/;
// Only a feed of its own folder loads such a file: a world, the screens of one escave.
const late = /^(thechain\/[^/]+\/(?!world\.ini$)|resource\/iscreen\/ldata\/l\d\/(?!buttons\/|bitmap\/|border\.xbm))/;
// The game opens these files outside a loading screen, so they are in the FS before main().
const start = new RegExp("^(" + [
    "[^/]+$",
    "__mods/",
    "savegame/",
    "thechain/[^/]+/world\\.ini$",
    "resource/sound/effects/",
    "resource/iscreen/(?!ldata/l\\d/bitmap/)",
    "resource/actint/fonts/",
    "resource/actint/hd/side/",
    "resource/actint/hd/hd_background\\.bmp$",
    "resource/actint/640x480/(mouse\\.bml$|pause/|hfonts/|bitmap/)",
    "resource/actint/iscreen/",
    "resource/actint/800x600/screens/",
    "resource/music/track02\\.ogg$",
].join("|") + ")");

let fs: EmscriptenFS | null = null;
const fed = new Set<string>();
const pending = new Map<string, Promise<void>>();
// The files of the host that the engine opened for a write. They hold its data now.
const written = new Set<string>();

export function setFs(next: EmscriptenFS) {
    fs = next;
}

// A file open in the engine is synchronous: a file that is not fed does not exist for it.
export function isFed(rel: string) {
    return fed.has(rel);
}

export function keepFile(rel: string) {
    written.add(rel);
}

function load(rel: string, abs: string) {
    let promise = pending.get(rel);
    if (promise === undefined) {
        // shortcut: the reads run without a concurrency limit, add one when a host stalls on them
        promise = read_file(abs).then((bytes) => {
            fs!.mkdirTree("/" + rel.substring(0, rel.lastIndexOf("/") + 1));
            fs!.writeFile("/" + rel, new Uint8Array(bytes));
        }).catch((err) => {
            console.error("== feed failed:", abs, err);
        }).finally(() => {
            fed.add(rel);
            pending.delete(rel);
        });
        pending.set(rel, promise);
    }
    return promise;
}

export function feedStart() {
    const loads: Promise<void>[] = [];
    for (const [rel, abs] of localInstall) {
        if (start.test(rel) && !late.test(rel) && !unused.test(rel)) {
            loads.push(load(rel, abs));
        }
    }
    return Promise.all(loads);
}

// Starts the load of the files below `prefix` that are not in the FS. Returns true when none
// is left, so the engine calls it in each frame of a loading screen.
export function feedFiles(prefix: string) {
    let ready = true;
    for (const [rel, abs] of localInstall) {
        if (fed.has(rel) || !rel.startsWith(prefix) || unused.test(rel) || (late.test(rel) && !late.test(prefix))) {
            continue;
        }
        ready = false;
        load(rel, abs);
    }
    return ready;
}

// Removes the fed files of the late folders below `prefix` from the FS, except the folder
// `except`. The engine calls it when it holds no open file of these folders. A feed of a
// folder loads its files again.
export function dropFiles(prefix: string, except: string) {
    // A folder with a read in flight stays whole until the next drop
    const busy = new Set(Array.from(pending.keys(), (rel) => late.exec(rel)?.[0]));
    for (const rel of fed) {
        const folder = late.exec(rel)?.[0];
        if (folder === undefined || busy.has(folder) || written.has(rel) ||
            !rel.startsWith(prefix) || (except !== "" && rel.startsWith(except))) {
            continue;
        }
        try {
            fs!.unlink("/" + rel);
        } catch {
            // A read that failed left no file
        }
        fed.delete(rel);
    }
}
