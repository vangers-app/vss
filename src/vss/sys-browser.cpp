//
// Created by caiiiycuk on 16.05.2022.
//

#include "sys.h"

#include <emscripten.h>

#include <cstdlib>
#include <cstring>

#include "xgraph.h"

// clang-format off
#include "../common.h"

#include "../actint/item_api.h"
#include "../iscreen/iscreen.h"
#include "../actint/actint.h"
#include "../actint/a_consts.h"
#include "../3d/3d_math.h"
#include "../terra/vmap.h"
#include "../settings/text_encoding.h"
// clang-format on

using namespace vss;

extern actIntDispatcher *aScrDisp;
extern void aciHandleCameraEvent(int code, int data);
extern void aciChangeAviIndex(void);
extern void aciInitShopAvi(void);
extern iListElement *iShopItem;
extern int iEvLineID;
extern int iPause;
extern int aciEscaveDead;
extern int aciEscaveEmpty;
extern int aciCurAviIndex;
extern void LINE_render(int y);

extern "C" void vss_bridge_sendEvent(int code, int data) {
	if (code == EV_VSS_CAMERA_ROT_EVENT) {
		aciHandleCameraEvent(BMENU_ITEM_ROT, data);
	} else if (code == EV_VSS_CAMERA_ZOOM_EVENT) {
		aciHandleCameraEvent(BMENU_ITEM_ZOOM, data);
	} else if (code == EV_VSS_CAMERA_PERSP_EVENT) {
		aciHandleCameraEvent(BMENU_ITEM_PERSP, data);
	} else if (aScrDisp) {
		aScrDisp->send_event(code, data);
	}
}

extern "C" unsigned char *vss_bridge_getLineT(int line) {
	return vMap->lineT[line];
}

extern "C" int vss_bridge_getLineTSize() {
	return map_size_x * 2;
}

extern "C" void vss_bridge_renderLine(int line) {
	LINE_render(line);
}

extern "C" int vss_bridge_hasShopItem() {
	return iShopItem && (iEvLineID == MECHOS_MODE || iEvLineID == MECHOS_LIST_MODE);
}

extern "C" int vss_bridge_getShopItemInternalId() {
	if (vss_bridge_hasShopItem()) {
		return ((invMatrix *)iShopItem)->internalID;
	}
	return 0;
}

extern "C" int vss_bridge_getShopItemType() {
	if (vss_bridge_hasShopItem()) {
		return ((invMatrix *)iShopItem)->type;
	}
	return 0;
}

extern "C" const char *vss_bridge_getShopItemMechosName() {
	if (vss_bridge_hasShopItem()) {
		return ((invMatrix *)iShopItem)->mech_name;
	}
	return "";
}

extern "C" void vss_bridge_toggleShopAvi() {
	aciChangeAviIndex();
	aciInitShopAvi();
}

// What Avi00 of the shop screen shows now: 1 the picture of the item, 2 its description text,
// 0 nothing, because the screen is not at its place (the mechos deal moves it by 400)
extern "C" int vss_bridge_getShopAvi() {
	if (!iScrDisp || !iScrDisp->curScr || iScreenOffs != iScrDisp->curScr->ScreenOffs) {
		return 0;
	}
	return aciCurAviIndex == ACI_PICTURE_AVI_ENG ? 1 : 2;
}

// The offset of the top left pixel of the item clip of Avi00 in the 800x600 frame.
// The scripts put Avi00 at another place in each world.
extern "C" int vss_bridge_getShopAviOffset() {
	iScreenElement *clip = aScrDisp && aScrDisp->curLocData
							   ? (iScreenElement *)aScrDisp->curLocData->objList[ACI_MECHOS_AVI_ID]
							   : NULL;
	if (!clip || !clip->owner) {
		return 0;
	}
	iScreenObject *object = (iScreenObject *)clip->owner;
	return (object->PosY + clip->lY) * I_RES_X + object->PosX + clip->lX - iScreenOffs;
}

// One line for each line of the info panel. A line without an own color starts with a tab:
// InfoPanel::redraw draws its digits and $ signs in the select color, the rest in the unselect
// color.
extern "C" const char *vss_bridge_getInfoPanelText(int type) {
	static std::string text;
	text.clear();
	InfoPanel *panel = aScrDisp ? aScrDisp->get_info_panel(type) : nullptr;
	if (panel) {
		iListElement *item = panel->items->first;
		for (int index = 0; index < panel->items->Size; index++, item = item->next) {
			if (index) {
				text += '\n';
			}
			if (((InfoPanelItem *)item)->color == -1) {
				text += '\t';
			}
			text += item->ID_ptr;
		}
	}
	text = vangers::settings::cp866_to_utf8(text);
	return text.c_str();
}

// One line for each item of the question menus, a subject line starts with a tab
extern "C" const char *vss_bridge_getQuestions() {
	static std::string text;
	text.clear();
	fncMenuSet *set = aScrDisp ? aScrDisp->qMenu : nullptr;
	// SAFETY: fncMenuSet::finit deletes the menus and keeps qMenu, FMC_DATA_INIT tells that they
	// exist
	if (set && (set->flags & FMC_DATA_INIT)) {
		fncMenu *menu = (fncMenu *)set->items->first;
		for (int menuIndex = 0; menuIndex < set->items->Size;
			menuIndex++, menu = (fncMenu *)menu->next) {
			fncMenuItem *item = (fncMenuItem *)menu->items->first;
			for (int itemIndex = 0; itemIndex < menu->items->Size;
				itemIndex++, item = (fncMenuItem *)item->next) {
				if (!text.empty()) {
					text += '\n';
				}
				if (menu == set->qMenu) {
					text += '\t';
				}
				text += item->name;
			}
		}
	}
	text = vangers::settings::cp866_to_utf8(text);
	return text.c_str();
}

extern "C" int vss_bridge_getQuestionIndex() {
	fncMenuSet *set = aScrDisp ? aScrDisp->qMenu : nullptr;
	return set && (set->flags & FMC_DATA_INIT) ? set->qMenu->curFunction : -1;
}

extern "C" void vss_bridge_setQuestionIndex(int index) {
	fncMenuSet *set = aScrDisp ? aScrDisp->qMenu : nullptr;
	if (set && (set->flags & FMC_DATA_INIT) && set->qMenu->get_fnc_item(index)) {
		set->qMenu->curFunction = index;
		set->qMenu->init_curItem();
		set->qMenu->init_redraw();
		set->build();
		set->set_redraw();
	}
}

// Mirrors iQuantSecond and iKeyTrap (src/iscreen/iscr_fnc.cpp): false while the engine drops
// the key and mouse presses for the current iScreen
static bool screenTakesInput() {
	return iScrDisp && iScrDisp->curScr && !iPause && !iScrDisp->ActiveEv &&
		   !(iScrDisp->flags & (SD_EXIT | SD_INPUT_STRING | SD_LOCK_EVENTS));
}

// Mirrors the lock rule of iScreen::CheckScanCode (src/iscreen/iscreen.cpp): true when the
// engine starts now the event that the script binds to a key of the named object.
// shortcut: does not repeat the search of the object by scancode and the focus rule of the
// Enter and Space keys; upgrade when two objects of one screen share a key of a panel button
static bool objectTakesKeys(const char *name) {
	iScreenObject *object =
		screenTakesInput() ? (iScreenObject *)iScrDisp->curScr->get_object(name) : NULL;
	return object && !(object->flags & OBJ_LOCKED);
}

// Mirrors aciAskQuestion (src/actint/ascr_fnc.cpp): true when the engine asks now the selected
// subject of the question menu at the key of Button05
extern "C" int vss_bridge_canAskQuestion() {
	return aScrDisp && aScrDisp->get_info_panel(ACI_ANSWER_PANEL) && aScrDisp->qMenu &&
		   (aScrDisp->qMenu->flags & FMC_DATA_INIT) && !aciEscaveDead && !aciEscaveEmpty &&
		   objectTakesKeys("Button05");
}

// The Text00 object of the current iScreen while it shows the story of a new game
static iScreenObject *storyPage() {
	return iScrDisp && iScrDisp->curScr && iScrDisp->curText
			   ? (iScreenObject *)iScrDisp->curScr->get_object("Text00")
			   : NULL;
}

// The story page on the current iScreen, as iTextData::copy put it there: the title with a
// leading '\t', then one line for each paragraph. Empty when the iScreen shows no story.
extern "C" const char *vss_bridge_getStoryText() {
	static std::string text;
	text.clear();
	iScreenObject *page = storyPage();
	if (!page) {
		return "";
	}
	iStringElement *title = (iStringElement *)iScrDisp->curScr->get_object("TextTitle00");
	if (title) {
		text += '\t';
		text += title->string;
	}
	bool paragraph = false;
	iScreenElement *element = (iScreenElement *)page->ElementList->first;
	for (int index = 0; index < page->ElementList->Size; index++) {
		const char *line = element->type == I_STRING_ELEM ? ((iStringElement *)element)->string
						   : element->type == I_S_STRING_ELEM
							   ? ((iS_StringElement *)element)->string
							   : "";
		// The files hold lines cut for the 800x600 screen, an empty line ends a paragraph
		bool empty = !line[strspn(line, " ")];
		if (!empty) {
			if (!text.empty()) {
				text += paragraph ? ' ' : '\n';
			}
			text += line;
		}
		paragraph = !empty;
		element = (iScreenElement *)element->next;
	}
	text = vangers::settings::cp866_to_utf8(text);
	return text.c_str();
}

// 1 when iScreenDispatcher::copy_text_prev has no page to go back to from the current story page
extern "C" int vss_bridge_isStoryFirstPage() {
	iScreenObject *page = storyPage();
	return page && iScrDisp->curText->curLine <= page->ElementList->Size &&
		   iScrDisp->curText->ID <= (lang() != RUSSIAN ? iTEXT_ENG1_ID : iTEXT_RUS1_ID);
}

// The actions of the story screen that the engine accepts now, as bits: 1 previous page
// (PrevText) or, on the first page, the main menu (event of the iScreen), 2 next page
// (NextText), 4 start of the game (PlayBT)
extern "C" int vss_bridge_getStoryActions() {
	if (!storyPage()) {
		return 0;
	}
	return ((vss_bridge_isStoryFirstPage() ? screenTakesInput() : objectTakesKeys("PrevText"))
				   ? 1
				   : 0) |
		   (objectTakesKeys("NextText") ? 2 : 0) | (objectTakesKeys("PlayBT") ? 4 : 0);
}

// clang-format breaks the JavaScript in EM_JS bodies: `===` becomes `== =`.
// clang-format off
EM_JS(int, vss_browser_init_scripts, (const char* folder), {
  if (globalThis.__vssBrowser && globalThis.__vssBrowser.initScripts) {
    return globalThis.__vssBrowser.initScripts(UTF8ToString(folder)) === false
               ? 0
               : 1;
  }
  return 0;
});

EM_JS(int, vss_browser_quant_begin, (const char* name), {
  if (globalThis.__vssBrowser && globalThis.__vssBrowser.beginQuant) {
    return globalThis.__vssBrowser.beginQuant(UTF8ToString(name)) || 0;
  }
  return 0;
});

EM_JS(void, vss_browser_quant_prop_int,
      (int id, const char* name, int value), {
        if (globalThis.__vssBrowser && globalThis.__vssBrowser.setProp) {
          globalThis.__vssBrowser.setProp(id, UTF8ToString(name), value);
        }
      });

EM_JS(void, vss_browser_quant_prop_bool,
      (int id, const char* name, int value), {
        if (globalThis.__vssBrowser && globalThis.__vssBrowser.setProp) {
          globalThis.__vssBrowser.setProp(id, UTF8ToString(name), value != 0);
        }
      });

EM_JS(void, vss_browser_quant_prop_string,
      (int id, const char* name, const char* value), {
        if (globalThis.__vssBrowser && globalThis.__vssBrowser.setProp) {
          globalThis.__vssBrowser.setProp(id, UTF8ToString(name),
                                          UTF8ToString(value));
        }
      });

EM_JS(void, vss_browser_quant_prop_buffer,
      (int id, const char* name, void* value, int size), {
        if (globalThis.__vssBrowser && globalThis.__vssBrowser.setProp) {
          globalThis.__vssBrowser.setProp(
              id, UTF8ToString(name), HEAPU8.subarray(value, value + size));
        }
      });

EM_JS(int, vss_browser_quant_send, (int id), {
  if (globalThis.__vssBrowser && globalThis.__vssBrowser.sendQuant) {
    return globalThis.__vssBrowser.sendQuant(id) || 0;
  }
  return 0;
});

EM_JS(int, vss_browser_result_handled, (int id), {
  if (globalThis.__vssBrowser && globalThis.__vssBrowser.isResultHandled) {
    return globalThis.__vssBrowser.isResultHandled(id) ? 1 : 0;
  }
  return 0;
});

EM_JS(int, vss_browser_result_prevent_default, (int id), {
  if (globalThis.__vssBrowser && globalThis.__vssBrowser.isPreventDefault) {
    return globalThis.__vssBrowser.isPreventDefault(id) ? 1 : 0;
  }
  return 0;
});

EM_JS(int, vss_browser_result_get_int,
      (int id, const char* name, int defaultValue), {
        if (globalThis.__vssBrowser && globalThis.__vssBrowser.getInt) {
          return globalThis.__vssBrowser.getInt(id, UTF8ToString(name),
                                                defaultValue);
        }
        return defaultValue;
      });

EM_JS(int, vss_browser_result_get_bool,
      (int id, const char* name, int defaultValue), {
        if (globalThis.__vssBrowser && globalThis.__vssBrowser.getBool) {
          return globalThis.__vssBrowser.getBool(id, UTF8ToString(name),
                                                 defaultValue != 0)
                     ? 1
                     : 0;
        }
        return defaultValue;
      });

EM_JS(char*, vss_browser_result_get_string,
      (int id, const char* name, const char* defaultValue), {
        var value = UTF8ToString(defaultValue);
        if (globalThis.__vssBrowser && globalThis.__vssBrowser.getString) {
          value =
              globalThis.__vssBrowser.getString(id, UTF8ToString(name), value);
        }
        var size = lengthBytesUTF8(value) + 1;
        var result = _malloc(size);
        stringToUTF8(value, result, size);
        return result;
      });

#ifdef __EMSCRIPTEN__
EM_ASYNC_JS(char*, vss_browser_result_get_string_async,
      (int id, const char* name, const char* defaultValue), {
        var value = UTF8ToString(defaultValue);
        if (globalThis.__vssBrowser && globalThis.__vssBrowser.getStringAsync) {
          value = await globalThis.__vssBrowser.getStringAsync(
              id, UTF8ToString(name), value);
        }
        var size = lengthBytesUTF8(value) + 1;
        var result = _malloc(size);
        stringToUTF8(value, result, size);
        return result;
      });
#endif

EM_JS(void, vss_browser_result_release, (int id), {
  if (globalThis.__vssBrowser && globalThis.__vssBrowser.releaseResult) {
    globalThis.__vssBrowser.releaseResult(id);
  }
});
// clang-format on

Context::Context() {}

Context::~Context() {}

Sys::Sys(): context(nullptr) {}

Sys::~Sys() {}

void Sys::initScripts(const char *folder, void (*init)(std::shared_ptr<Context> &)) {
	scriptsFolder = folder;
	if (folder[0] == '\0') {
		context = std::shared_ptr<Context>(nullptr);
	} else {
		context = std::make_shared<Context>();
		if (init) {
			init(context);
		}
		if (!vss_browser_init_scripts(folder)) {
			context = std::shared_ptr<Context>(nullptr);
		}
	}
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

QuantResult::QuantResult(std::shared_ptr<Context> &context)
	: context(context), ctx(nullptr), resultId(0), notHandled(true), preventDefault(false) {}

QuantResult::~QuantResult() {
	if (resultId != 0) {
		vss_browser_result_release(resultId);
	}
}

bool QuantResult::isNotHandled() {
	return notHandled;
}

bool QuantResult::isPreventDefault() {
	return preventDefault;
}

int QuantResult::getInt(const char *name, int defaultValue) {
	if (!notHandled) {
		return vss_browser_result_get_int(resultId, name, defaultValue);
	}
	return defaultValue;
}

bool QuantResult::getBool(const char *name, bool defaultValue) {
	if (!notHandled) {
		return vss_browser_result_get_bool(resultId, name, defaultValue) != 0;
	}
	return defaultValue;
}

const char *QuantResult::getString(const char *name, const char *defaultValue) {
	if (notHandled) {
		return defaultValue;
	}
	auto value = vss_browser_result_get_string(resultId, name, defaultValue);
	stringValue = value;
	free(value);
	return stringValue.c_str();
}

#ifdef __EMSCRIPTEN__
const char *QuantResult::getStringAsync(const char *name, const char *defaultValue) {
	if (notHandled) {
		return defaultValue;
	}
	auto value = vss_browser_result_get_string_async(resultId, name, defaultValue);
	stringValue = value;
	free(value);
	return stringValue.c_str();
}
#endif

QuantBuilder::QuantBuilder(std::shared_ptr<Context> &context, const char *eventName)
	: context(context), ctx(nullptr), quantId(0), valid(context != nullptr) {
	if (valid) {
		quantId = vss_browser_quant_begin(eventName);
		valid = quantId != 0;
	}
}

QuantBuilder &QuantBuilder::prop(const char *name, void *value, int size) {
	if (valid) {
		vss_browser_quant_prop_buffer(quantId, name, value, size);
	}
	return *this;
}

QuantBuilder &QuantBuilder::prop(const char *name, int value) {
	if (valid) {
		vss_browser_quant_prop_int(quantId, name, value);
	}
	return *this;
}

QuantBuilder &QuantBuilder::prop(const char *name, bool value) {
	if (valid) {
		vss_browser_quant_prop_bool(quantId, name, value);
	}
	return *this;
}

QuantBuilder &QuantBuilder::prop(const char *name, const char *value) {
	if (valid) {
		vss_browser_quant_prop_string(quantId, name, value);
	}
	return *this;
}

QuantResult QuantBuilder::send() {
	auto result = QuantResult(context);
	if (valid) {
		result.resultId = vss_browser_quant_send(quantId);
		result.notHandled = !vss_browser_result_handled(result.resultId);
		result.preventDefault = vss_browser_result_prevent_default(result.resultId) != 0;
	}
	return result;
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
	static std::string resultFile;
	auto result = sys().quant(FILE_OPEN_QUANT).prop("file", file).prop("flags", (int)flags).send();

#ifdef __EMSCRIPTEN__
	resultFile = result.getStringAsync("file", file);
#else
	resultFile = result.getString("file", file);
#endif
	return resultFile.c_str();
}
