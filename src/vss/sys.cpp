//
// Created by caiiiycuk on 16.05.2022.
//

#include "sys.h"

#include <duktape.h>

#include <memory>

#include "sys-bridge.h"
#include "sys-modules.h"
#include "xgraph.h"

using namespace vss;

Context::Context() {
	ctx = duk_create_heap(nullptr, nullptr, nullptr, nullptr, [](void *udata, const char *msg) {
		ErrH.Abort(msg);
	});

	initModules(ctx);
	initBridge(ctx);
}

Context::~Context() {
	duk_destroy_heap(ctx);
}

Sys::Sys(): context(nullptr) {}

Sys::~Sys() {}

void Sys::initScripts(const char *folder, void (*init)(std::shared_ptr<Context> &)) {
	scriptsFolder = folder;

	if (strlen(folder) == 0) {
		context = std::shared_ptr<Context>(nullptr);
		return;
	}

	context = std::make_shared<Context>();
	if (init) {
		init(context);
	}
	setScriptsFolder(context->ctx, folder);
}

std::string Sys::getScriptsFolder() {
	return scriptsFolder;
}

QuantBuilder Sys::quant(const char *eventName) {
	return QuantBuilder(context, eventName);
}

Sys &vss::sys() {
	static Sys sys;
	return sys;
}

void sys_initScripts(const char *folder) {
	sys().initScripts(folder);
}

bool sys_readyQuant() {
	auto result = sys().quant(READY_QUANT).send();
	return !result.isPreventDefault();
}

void sys_tickQuant() {
	sys().quant(TICK_QUANT).send();
}

void sys_scaledRendererQuant(bool enabled) {
	static bool current = false;
	if (current == enabled) {
		return;
	}
	current = enabled;

	sys().quant(SCALED_RENDERER_QUANT).prop("enabled", enabled).send();
}

void sys_runtimeObjectQuant(int runtimeObjectId) {
	static int currentRuntimeObjectId = -1;
	if (currentRuntimeObjectId == runtimeObjectId) {
		return;
	}
	currentRuntimeObjectId = runtimeObjectId;

	sys().quant(RUNTIME_OBJECT_QUANT).prop("runtimeObjectId", runtimeObjectId).send();
}

void sys_frameQuant(void *frame, int width, int height, int bpp) {
	sys()
		.quant(FRAME_QUANT)
		.prop("frame", frame, width * height * bpp)
		.prop("width", width)
		.prop("height", height)
		.prop("bpp", bpp)
		.send();
}

// Where the scaled 2D screen goes in the window: -1 left, 0 center, 1 right.
// The sizes let a listener find the free width: the renderer fits the window with one scale.
int sys_scaledScreenQuant(
	int windowWidth,
	int windowHeight,
	int rendererWidth,
	int rendererHeight,
	int screenWidth
) {
	return sys()
		.quant(SCALED_SCREEN_QUANT)
		.prop("windowWidth", windowWidth)
		.prop("windowHeight", windowHeight)
		.prop("rendererWidth", rendererWidth)
		.prop("rendererHeight", rendererHeight)
		.prop("screenWidth", screenWidth)
		.send()
		.getInt("align", 0);
}

// True when the engine must close the open question menu
bool sys_questionMenuQuant() {
	return sys().quant(QUESTION_MENU_QUANT).send().getBool("close", false);
}

extern "C" const char *sys_fileOpenQuant(const char *file, unsigned flags) {
	auto result =
		sys().quant(FILE_OPEN_QUANT).prop("file", file).prop("flags", (duk_int_t)flags).send();

	return result.getString("file", file);
}

// False while the frontend still writes the game files of the prefix into the file system
bool sys_filesQuant(const char *prefix) {
	return sys().quant(FILES_QUANT).prop("prefix", prefix).send().getBool("ready", true);
}

// The frontend removes the game files of the late folders below the prefix from the file
// system, except the folder `except`. A later sys_filesQuant of a folder loads its files again.
void sys_filesDropQuant(const char *prefix, const char *except) {
	sys().quant(FILES_DROP_QUANT).prop("prefix", prefix).prop("except", except).send();
}
